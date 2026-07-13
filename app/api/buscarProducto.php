<?php
require_once '../Core/Database.php';

try {
    $pdo = (new DataBase())->getConnection();
    $term = trim($_GET['term'] ?? '');

    if ($term === '') {
        echo json_encode([]);
        exit;
    }

    
    $sql = "SELECT p.ProductoId, p.Codigo, p.Nombre, p.Marca, p.Descripcion, p.Precio, p.Stock, p.Estado
            FROM Productos p
            LEFT JOIN Categorias c ON p.CategoriaId = c.CategoriaId
            WHERE p.Estado = 'Activo'
              AND (c.CategoriaId IS NULL OR c.DeletedAt IS NULL)
              AND (p.Nombre LIKE :term
               OR p.Codigo LIKE :term
               OR p.Marca LIKE :term)
            ORDER BY p.Nombre ASC
            LIMIT 10";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([':term' => "%$term%"]);
    $productos = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($productos);
} catch (Exception $e) {
    echo json_encode(['error' => $e->getMessage()]);
}
?>
