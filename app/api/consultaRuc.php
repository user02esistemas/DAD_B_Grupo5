<?php
if (isset($_GET['ruc'])) {
    $ruc = $_GET['ruc'];
    $token = "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJlbWFpbCI6Ikdlb3JkeV8zMV8zMUBob3RtYWlsLmNvbSJ9.4murKHUg_OUBlbvhunsoa2LXrrf3Z5mGSehMX4-DTk8"; // 🔐 Tu token
    $url = "https://dniruc.apisperu.com/api/v1/ruc/$ruc?token=$token";

    $response = @file_get_contents($url);

    if ($response === FALSE) {
        echo json_encode(["success" => false, "message" => "Error al conectar con APIPERÚ"]);
        exit;
    }

    // Devuelve el resultado tal cual lo entrega la API
    echo $response;
}
?>
