<?php
require_once '../Core/Database.php';

try {
    $pdo = (new DataBase())->getConnection();
    $term = trim($_GET['term'] ?? '');
 
    if ($term === '') {
        echo json_encode([]);
        exit;
    }   
    $sql = "SELECT c.ClienteId, p.Nombre, p.Apellido, p.NumeroDocumento
            FROM Clientes c
            INNER JOIN Personas p ON c.PersonaId = p.Id
            WHERE p.NumeroDocumento LIKE :term OR p.Nombre LIKE :term OR p.Apellido LIKE :term
            LIMIT 10";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([':term' => "%$term%"]);

    $clientes = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($clientes);
} catch (Exception $e) {
    echo json_encode(['error' => $e->getMessage()]);
}
?>
