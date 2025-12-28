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

switch ($method) {
    case 'GET':
        getRenewals();
        break;
    case 'POST':
        createRenewal();
        break;
    case 'PUT':
        updateRenewal();
        break;
    default:
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Method not allowed']);
        break;
}

function getRenewals() {
    try {
        $db = Database::getInstance();
        
        // Join with salarie and contrat tables to get full information
        $sql = "SELECT r.*, s.sal_prenom, s.sal_nom, c.contrat_date_fin 
                FROM renouvellement r
                LEFT JOIN salarie s ON r.salarie_id = s.id
                LEFT JOIN contrat c ON r.contrat_id = c.id
                ORDER BY r.created_at DESC";
        
        $stmt = $db->prepare($sql);
        $stmt->execute();
        $renewals = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        echo json_encode(['success' => true, 'data' => $renewals]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Failed to fetch renewals: ' . $e->getMessage()]);
    }
}

function createRenewal() {
    try {
        $input = json_decode(file_get_contents('php://input'), true);
        
        // Validate required fields
        if (empty($input['contratId']) || empty($input['demMotif'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Contract ID and reason are required']);
            return;
        }

        $db = Database::getInstance();
        
        // Generate a unique renewal request ID
        $renewalRequestId = 'REN' . time() . rand(1000, 9999);
        
        // Insert renewal request
        $stmt = $db->prepare("INSERT INTO renouvellement (salarie_id, contrat_id, dem_renouvellement_id, dem_date_souhaitee, dem_motif, statut, created_at) VALUES (?, ?, ?, ?, ?, 'pending', NOW())");
        $result = $stmt->execute([
            $input['salarieId'] ?? null,
            $input['contratId'],
            $renewalRequestId,
            $input['demDateSouhaitee'] ?? null,
            $input['demMotif']
        ]);
        
        if ($result) {
            $renewalId = $db->lastInsertId();
            echo json_encode(['success' => true, 'message' => 'Renewal request created', 'id' => $renewalId]);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => 'Failed to create renewal request']);
        }
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Failed to create renewal: ' . $e->getMessage()]);
    }
}

function updateRenewal() {
    try {
        $input = json_decode(file_get_contents('php://input'), true);
        
        // Validate required fields
        if (empty($input['id']) || empty($input['statut'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'ID and status are required']);
            return;
        }

        $db = Database::getInstance();
        
        // Update renewal request status
        $stmt = $db->prepare("UPDATE renouvellement SET statut = ?, reviewed_at = NOW(), chef_avis = ? WHERE id = ?");
        $result = $stmt->execute([
            $input['statut'],
            $input['comment'] ?? null,
            $input['id']
        ]);
        
        if ($result) {
            echo json_encode(['success' => true, 'message' => 'Renewal request updated']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => 'Failed to update renewal request']);
        }
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Failed to update renewal: ' . $e->getMessage()]);
    }
}