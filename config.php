<?php
declare(strict_types=1);
return [
  'dsn' => getenv('DB_DSN') ?: 'mysql:host=127.0.0.1;dbname=spiderman_nyu;charset=utf8mb4',
  'user' => getenv('DB_USER') ?: 'root',
  'password' => getenv('DB_PASSWORD') ?: '',
];