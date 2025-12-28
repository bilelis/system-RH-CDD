-- Drop database if it exists with wrong name
DROP DATABASE IF EXISTS `RH-CDD`;
DROP DATABASE IF EXISTS `rh-cdd`;

-- Create database with correct name (no hyphens in MySQL)
CREATE DATABASE IF NOT EXISTS `rh_cdd` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE `rh_cdd`;

-- Users table (for authentication)
CREATE TABLE IF NOT EXISTS users (
id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    role ENUM('employee', 'secretary', 'manager', 'director', 'admin') DEFAULT 'employee',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Salarie table (employees)
CREATE TABLE IF NOT EXISTS salarie (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    sal_nom VARCHAR(255) NOT NULL,
    sal_prenom VARCHAR(255) NOT NULL,
    sal_adresse TEXT,
    sal_tel VARCHAR(20),
    sal_date_naissance DATE,
    sal_niveau_etude VARCHAR(100),
    sal_specialite VARCHAR(100),
    sal_service_rattachement VARCHAR(100),
    sal_mission TEXT,
    email VARCHAR(255) UNIQUE,
    user_id CHAR(36),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_email (email),
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Contrat table (contracts)
CREATE TABLE IF NOT EXISTS contrat (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    salarie_id CHAR(36) NOT NULL,
    contrat_date_debut DATE NOT NULL,
    contrat_date_fin DATE,
    contrat_duree VARCHAR(50),
    contrat_salaire DECIMAL(10, 2),
    contrat_statut_signature BOOLEAN DEFAULT FALSE,
    contrat_type VARCHAR(20) DEFAULT 'CDD',
    pdf_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (salarie_id) REFERENCES salarie(id) ON DELETE CASCADE,
    INDEX idx_salarie_id (salarie_id),
    INDEX idx_date_debut (contrat_date_debut),
    INDEX idx_date_fin (contrat_date_fin)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Renouvellement table (renewal requests)
CREATE TABLE IF NOT EXISTS renouvellement (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    salarie_id CHAR(36) NOT NULL,
    contrat_id CHAR(36),
    dem_renouvellement_id VARCHAR(50) UNIQUE,
    dem_date_souhaitee DATE,
    dem_motif TEXT,
    chef_avis TEXT,
    statut ENUM('pending', 'approved', 'refused') DEFAULT 'pending',
    reviewed_by CHAR(36),
    reviewed_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (salarie_id) REFERENCES salarie(id) ON DELETE CASCADE,
    FOREIGN KEY (contrat_id) REFERENCES contrat(id) ON DELETE SET NULL,
    FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_salarie_id (salarie_id),
    INDEX idx_statut (statut)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Chef Service table
CREATE TABLE IF NOT EXISTS chef_service (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    chef_nom VARCHAR(255) NOT NULL,
    chef_prenom VARCHAR(255) NOT NULL,
    chef_adresse TEXT,
    chef_email VARCHAR(255) UNIQUE,
    user_id CHAR(36),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Directeur SRH table
CREATE TABLE IF NOT EXISTS directeur_srh (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    dir_nom VARCHAR(255) NOT NULL,
    dir_prenom VARCHAR(255) NOT NULL,
    dir_date_naissance DATE,
    dir_adresse TEXT,
    dir_tel VARCHAR(20),
    dir_email VARCHAR(255) UNIQUE,
    user_id CHAR(36),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Administrateur table
CREATE TABLE IF NOT EXISTS administrateur (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    adm_login VARCHAR(255) NOT NULL UNIQUE,
    adm_email VARCHAR(255) UNIQUE,
    user_id CHAR(36),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Session table
CREATE TABLE IF NOT EXISTS session (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    session_id VARCHAR(255) NOT NULL UNIQUE,
    user_id CHAR(36),
    salarie_id CHAR(36),
    last_login TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (salarie_id) REFERENCES salarie(id) ON DELETE CASCADE,
    INDEX idx_session_id (session_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create default admin user (password: admin123)
INSERT INTO users (email, password_hash, full_name, role) 
VALUES ('admin@congelem.f', 'admin123', 'Administrateur', 'admin')
ON DUPLICATE KEY UPDATE email=email;
