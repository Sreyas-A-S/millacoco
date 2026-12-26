<?php

declare(strict_types=1);

return [
    'app' => [
        'name' => 'Millacoco Admin',
        'env' => 'production', // 'development' or 'production'
        'debug' => false,      // Display detailed errors only in local development
        'base_url' => '/mc-desk',
    ],
    'db' => [
        'driver' => 'sqlite',
        'path' => __DIR__ . '/../database/millacoco.sqlite',
    ],
    'jwt' => [
        'secret' => (function (): string {
            $envSecret = getenv('JWT_SECRET');
            if (is_string($envSecret) && strlen($envSecret) >= 32) {
                return $envSecret;
            }
            $secretFile = __DIR__ . '/.jwt_secret';
            if (file_exists($secretFile)) {
                $stored = trim((string)file_get_contents($secretFile));
                if (strlen($stored) >= 32) {
                    return $stored;
                }
            }
            $generated = bin2hex(random_bytes(32));
            @file_put_contents($secretFile, $generated, LOCK_EX);
            @chmod($secretFile, 0600);
            return $generated;
        })(),
        'algorithm' => 'HS256',
        'expiry' => 86400, // 24 hours in seconds
        'issuer' => 'millacoco-admin',
    ],
];
