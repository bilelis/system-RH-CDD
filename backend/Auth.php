<?php
require_once 'config.php';
require_once 'Database.php';
require_once 'JWT.php';

class Auth
{
    private $db;

    public function __construct()
    {
        $this->db = Database::getInstance()->getConnection();
    }

    public function register($email, $password, $fullName, $role = 'employee')
    {
        try {
            // Validate role
            $validRoles = ['employee', 'secretary', 'manager', 'director', 'admin'];
            if (!in_array($role, $validRoles)) {
                throw new Exception("Invalid role");
            }

            // Check if user exists
            $stmt = $this->db->prepare("SELECT id FROM users WHERE email = ?");
            $stmt->execute([$email]);
            if ($stmt->fetch()) {
                throw new Exception("User already exists");
            }

            // Hash password
            $passwordHash = password_hash($password, PASSWORD_BCRYPT);

            // Insert user
            $stmt = $this->db->prepare("
                INSERT INTO users (id, email, password_hash, full_name, role) 
                VALUES (UUID(), ?, ?, ?, ?)
            ");
            $stmt->execute([$email, $passwordHash, $fullName, $role]);

            // Get user ID
            $userId = $this->db->lastInsertId();

            // If employee role, create salarie record
            if ($role === 'employee') {
                $nameParts = explode(' ', $fullName, 2);
                $prenom = $nameParts[0];
                $nom = isset($nameParts[1]) ? $nameParts[1] : '';

                $stmt = $this->db->prepare("
                    INSERT INTO salarie (id, sal_prenom, sal_nom, email, user_id) 
                    VALUES (UUID(), ?, ?, ?, ?)
                ");
                $stmt->execute([$prenom, $nom, $email, $userId]);
            }

            return [
                'success' => true,
                'message' => 'User registered successfully'
            ];
        } catch (Exception $e) {
            return [
                'success' => false,
                'message' => $e->getMessage()
            ];
        }
    }

    public function login($email, $password)
    {
        try {
            $stmt = $this->db->prepare("
                SELECT id, email, password_hash, full_name, role 
                FROM users 
                WHERE email = ?
            ");
            $stmt->execute([$email]);
            $user = $stmt->fetch();

            if (!$user || !password_verify($password, $user['password_hash'])) {
                throw new Exception("Invalid credentials");
            }

            // Create JWT token
            $payload = [
                'user_id' => $user['id'],
                'email' => $user['email'],
                'role' => $user['role'],
                'exp' => time() + JWT_EXPIRATION
            ];

            $token = JWT::encode($payload);

            // Create session
            $sessionId = bin2hex(random_bytes(32));
            $stmt = $this->db->prepare("
                INSERT INTO session (id, session_id, user_id, last_login) 
                VALUES (UUID(), ?, ?, NOW())
            ");
            $stmt->execute([$sessionId, $user['id']]);

            return [
                'success' => true,
                'token' => $token,
                'user' => [
                    'id' => $user['id'],
                    'email' => $user['email'],
                    'name' => $user['full_name'],
                    'role' => $user['role']
                ]
            ];
        } catch (Exception $e) {
            return [
                'success' => false,
                'message' => $e->getMessage()
            ];
        }
    }

    public function verifyToken($token)
    {
        $payload = JWT::decode($token);
        if (!$payload) {
            return false;
        }

        // Verify user still exists
        $stmt = $this->db->prepare("SELECT id, role FROM users WHERE id = ?");
        $stmt->execute([$payload['user_id']]);
        $user = $stmt->fetch();

        if (!$user) {
            return false;
        }

        return $payload;
    }

    public function logout($token)
    {
        $payload = $this->verifyToken($token);
        if (!$payload) {
            return ['success' => false, 'message' => 'Invalid token'];
        }

        // Delete sessions
        $stmt = $this->db->prepare("DELETE FROM session WHERE user_id = ?");
        $stmt->execute([$payload['user_id']]);

        return ['success' => true, 'message' => 'Logged out successfully'];
    }
}
