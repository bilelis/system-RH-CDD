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
            // Get all contracts with employee details
            $query = "
                SELECT 
                    c.id,
                    c.contrat_date_debut,
                    c.contrat_date_fin,
                    c.contrat_statut_signature,
                    c.contrat_salaire,
                    c.contrat_type,
                    c.pdf_url,
                    c.salarie_id,
                    s.sal_prenom,
                    s.sal_nom,
                    s.sal_mission,
                    s.sal_service_rattachement
                FROM contrat c
                LEFT JOIN salarie s ON c.salarie_id = s.id
            ";

            // If employee, only show their contracts
            if ($user['role'] === 'employee') {
                $query .= " WHERE s.email = ?";
                $stmt = $db->prepare($query);
                $stmt->execute([$user['email']]);
            } else {
                $stmt = $db->query($query);
            }

            $contracts = $stmt->fetchAll();

            echo json_encode([
                'success' => true,
                'data' => $contracts
            ]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        }
        break;

    case 'POST':
        try {
            // Only HR staff can create contracts
            if (!in_array($user['role'], ['secretary', 'manager', 'director', 'admin'])) {
                http_response_code(403);
                echo json_encode(['success' => false, 'message' => 'Forbidden']);
                exit();
            }

            $stmt = $db->prepare("
                INSERT INTO contrat (
                    id, salarie_id, contrat_date_debut, contrat_date_fin,
                    contrat_salaire, contrat_type, pdf_url, contrat_statut_signature
                ) VALUES (UUID(), ?, ?, ?, ?, ?, ?, FALSE)
            ");

            $stmt->execute([
                $input['salarie_id'],
                $input['contrat_date_debut'],
                $input['contrat_date_fin'],
                $input['contrat_salaire'] ?? null,
                $input['contrat_type'] ?? 'CDD',
                $input['pdf_url'] ?? null
            ]);

            echo json_encode([
                'success' => true,
                'message' => 'Contract created successfully'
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
