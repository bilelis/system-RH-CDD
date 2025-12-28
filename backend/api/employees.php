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
$db = Database::getInstance()->getConnection();

// Verify authentication
$token = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
$token = str_replace('Bearer ', '', $token);
$user = $auth->verifyToken($token);

if (!$user) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit();
}

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true);

switch ($method) {
    case 'GET':
        try {
            $query = "SELECT * FROM salarie";

            // If employee, only show their own record
            if ($user['role'] === 'employee') {
                $query .= " WHERE email = ?";
                $stmt = $db->prepare($query);
                $stmt->execute([$user['email']]);
            } else {
                $stmt = $db->query($query);
            }

            $employees = $stmt->fetchAll();

            echo json_encode([
                'success' => true,
                'data' => $employees
            ]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        }
        break;

    case 'POST':
        try {
            // Only HR staff can create employees
            if (!in_array($user['role'], ['secretary', 'manager', 'director', 'admin'])) {
                http_response_code(403);
                echo json_encode(['success' => false, 'message' => 'Forbidden']);
                exit();
            }

            $stmt = $db->prepare("
                INSERT INTO salarie (
                    id, sal_prenom, sal_nom, email, sal_tel, sal_adresse,
                    sal_date_naissance, sal_niveau_etude, sal_specialite,
                    sal_service_rattachement, sal_mission
                ) VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ");

            $stmt->execute([
                $input['sal_prenom'],
                $input['sal_nom'],
                $input['email'],
                $input['sal_tel'] ?? null,
                $input['sal_adresse'] ?? null,
                $input['sal_date_naissance'] ?? null,
                $input['sal_niveau_etude'] ?? null,
                $input['sal_specialite'] ?? null,
                $input['sal_service_rattachement'] ?? null,
                $input['sal_mission'] ?? null
            ]);

            echo json_encode([
                'success' => true,
                'message' => 'Employee created successfully'
            ]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Method not allowed']);
}
