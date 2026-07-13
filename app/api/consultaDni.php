<?php
header('Content-Type: application/json; charset=utf-8');

if (isset($_GET['dni'])) {
    $dni = trim($_GET['dni']);
    
    // Validar que sea un DNI válido (8 dígitos)
    if (!preg_match('/^\d{8}$/', $dni)) {
        echo json_encode([
            "success" => false, 
            "message" => "DNI inválido. Debe tener 8 dígitos."
        ]);
        exit;
    }
    $token = "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJlbWFpbCI6Ikdlb3JkeV8zMV8zMUBob3RtYWlsLmNvbSJ9.4murKHUg_OUBlbvhunsoa2LXrrf3Z5mGSehMX4-DTk8";
    $url = "https://dniruc.apisperu.com/api/v1/dni/$dni?token=$token";

    // Usar cURL en lugar de file_get_contents
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false); // Para evitar problemas con SSL en localhost
    curl_setopt($ch, CURLOPT_TIMEOUT, 10); // Timeout de 10 segundos
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Accept: application/json'
    ]);
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $error = curl_error($ch);
    curl_close($ch);

    if ($response === false || $httpCode !== 200) {
        echo json_encode([
            "success" => false, 
            "message" => "Error al conectar con la API: " . ($error ?: "Código HTTP $httpCode")
        ]);
        exit;
    }
    
    // Decodificar y verificar la respuesta
    $data = json_decode($response, true);
    
    if (isset($data['success']) && $data['success'] === false) {
        echo json_encode([
            "success" => false,
            "message" => $data['message'] ?? "DNI no encontrado"
        ]);
        exit;
    }
    
    // Retornar los datos tal como vienen de la API
    echo $response;
} else {
    echo json_encode([
        "success" => false,
        "message" => "Parámetro DNI no proporcionado"
    ]);
}
?>
