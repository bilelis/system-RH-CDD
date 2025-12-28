<?php
// Database configuration
define('DB_HOST', 'localhost');
define('DB_NAME', 'rh_cdd');
define('DB_USER', 'root');
define('DB_PASS', 'ba336158@gmail.com');
define('DB_CHARSET', 'utf8mb4');

// JWT Secret Key
define('JWT_SECRET', 'your-secret-key-change-this-in-production');
define('JWT_EXPIRATION', 86400); // 24 hours

// CORS Settings
define('ALLOWED_ORIGINS', ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:5173', 'http://localhost:5174']);

// File Upload Settings
define('UPLOAD_DIR', __DIR__ . '/uploads/contracts/');
define('MAX_FILE_SIZE', 10485760); // 10MB

// Email Settings (for Resend or SMTP)
define('RESEND_API_KEY', 're_123456789');
define('FROM_EMAIL', 'noreply@congelem.fr');
define('FROM_NAME', 'CONGELEM RH');
