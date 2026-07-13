<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'facturacion_service' => [
        'url'     => env('FACTURACION_SERVICE_URL', 'http://127.0.0.1:8100'),
        'api_key' => env('FACTURACION_SERVICE_KEY'),
    ],

    'auth_service' => [
        'url'        => env('AUTH_SERVICE_URL', 'http://127.0.0.1:8101'),
        'api_key'    => env('AUTH_SERVICE_KEY'),
        'jwt_secret' => env('JWT_SECRET'),
    ],

    // Clave que deben mandar los clientes externos (app Android, web de clientes)
    // en el header X-API-Key para consumir routes/api.php.
    'mobile_api' => [
        'key' => env('MOBILE_API_KEY'),
    ],

    'ollama' => [
        'url'   => env('OLLAMA_URL', 'http://127.0.0.1:11434/api/chat'),
        'model' => env('OLLAMA_MODEL', 'llama3.2:3b'),
    ],

    'openwa' => [
        'url' => env('OPENWA_URL', 'http://127.0.0.1:2785'),
        'key' => env('OPENWA_API_KEY'),
        'session' => env('OPENWA_SESSION_NAME', 'sistemas'),
    ],

];
