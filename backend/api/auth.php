<?php
require_once '../config.php';
require_once '../Database.php';
require_once '../Auth.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: ' . (in_array($_SERVER['HTTP_ORIGIN'] ?? '', ALLOWED_ORIGINS) ? $_SERVER['HTTP_ORIGIN'] : '*'));
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$auth = new Auth();
$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true);

switch ($method) {
    case 'POST':
        $action = $_GET['action'] ?? '';

        if ($action === 'register') {
            $result = $auth->register(
                $input['email'] ?? '',
                $input['password'] ?? '',
                $input['fullName'] ?? '',
                $input['role'] ?? 'employee'
            );
            echo json_encode($result);
        } elseif ($action === 'login') {
            $result = $auth->login(
                $input['email'] ?? '',
                $input['password'] ?? ''
            );
            echo json_encode($result);
        } elseif ($action === 'logout') {
            $token = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
            $token = str_replace('Bearer ', '', $token);
            $result = $auth->logout($token);
            echo json_encode($result);
        } else {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Invalid action']);
        }
        break;

    case 'GET':
        // Verify token
        $token = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
        $token = str_replace('Bearer ', '', $token);
        $payload = $auth->verifyToken($token);

        if ($payload) {
            echo json_encode([
                'success' => true,
                'user' => $payload
            ]);
        } else {
            http_response_code(401);
            echo json_encode(['success' => false, 'message' => 'Invalid token']);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Method not allowed']);
}
