# PHP Backend for RH-CDD Management System

## 📋 Overview
Complete PHP REST API backend with MySQL database for HR Contract Management System.

## 🚀 Installation

### Prerequisites
- PHP 7.4 or higher
- MySQL 5.7 or higher
- Apache/Nginx web server
- Composer (optional, for dependencies)

### Setup Steps

1. **Database Setup**
   ```bash
   # Import the database schema
   mysql -u root -p < backend/database.sql
   ```

2. **Configure Database**
   Edit `backend/config.php` and update:
   ```php
   define('DB_HOST', 'localhost');
   define('DB_NAME', 'rh_cdd');
   define('DB_USER', 'your_username');
   define('DB_PASS', 'your_password');
   ```

3. **Create Uploads Directory**
   ```bash
   mkdir -p backend/uploads/contracts
   chmod 755 backend/uploads
   ```

4. **Configure Web Server**
   
   **For Apache (.htaccess):**
   ```apache
   RewriteEngine On
   RewriteCond %{REQUEST_FILENAME} !-f
   RewriteCond %{REQUEST_FILENAME} !-d
   RewriteRule ^api/(.*)$ api/$1.php [L,QSA]
   ```

   **For Nginx:**
   ```nginx
   location /api/ {
       try_files $uri $uri.php =404;
       fastcgi_pass unix:/var/run/php/php7.4-fpm.sock;
       fastcgi_index index.php;
       include fastcgi_params;
   }
   ```

5. **Update Frontend API URL**
   Create `.env` in frontend:
   ```
   VITE_API_URL=http://localhost/backend/api
   ```

## 📁 Project Structure

```
backend/
├── config.php              # Configuration
├── Database.php            # Database singleton
├── JWT.php                 # JWT utilities
├── Auth.php                # Authentication logic
├── database.sql            # Database schema
├── api/
│   ├── auth.php           # Auth endpoints
│   ├── contracts.php      # Contracts CRUD
│   ├── employees.php      # Employees CRUD
│   └── renewals.php       # Renewals CRUD
└── uploads/
    └── contracts/         # PDF storage
```

## 🔌 API Endpoints

### Authentication

**Register**
```http
POST /api/auth?action=register
Content-Type: application/json

{
  "email": "user@congelem.fr",
  "password": "password123",
  "fullName": "John Doe",
  "role": "employee"
}
```

**Login**
```http
POST /api/auth?action=login
Content-Type: application/json

{
  "email": "user@congelem.fr",
  "password": "password123"
}
```

**Verify Token**
```http
GET /api/auth
Authorization: Bearer <token>
```

### Contracts

**Get All Contracts**
```http
GET /api/contracts
Authorization: Bearer <token>
```

**Create Contract**
```http
POST /api/contracts
Authorization: Bearer <token>
Content-Type: application/json

{
  "salarie_id": "uuid",
  "contrat_date_debut": "2024-01-01",
  "contrat_date_fin": "2024-12-31",
  "contrat_salaire": 3000,
  "contrat_type": "CDD"
}
```

### Employees

**Get All Employees**
```http
GET /api/employees
Authorization: Bearer <token>
```

**Create Employee**
```http
POST /api/employees
Authorization: Bearer <token>
Content-Type: application/json

{
  "sal_prenom": "John",
  "sal_nom": "Doe",
  "email": "john.doe@congelem.fr",
  "sal_tel": "0612345678",
  "sal_mission": "Developer",
  "sal_service_rattachement": "IT"
}
```

## 🔐 Security Features

- ✅ JWT-based authentication
- ✅ Password hashing with bcrypt
- ✅ Role-based access control (RBAC)
- ✅ SQL injection prevention (prepared statements)
- ✅ CORS configuration
- ✅ Input validation

## 👥 User Roles

- `employee` - Can view own data
- `secretary` - Can manage employees and contracts
- `manager` - Can approve renewals
- `director` - Full HR access
- `admin` - System administration

## 🔑 Default Credentials

```
Email: admin@congelem.fr
Password: admin123
```

**⚠️ Change this in production!**

## 📝 Database Schema

- `users` - Authentication and user roles
- `salarie` - Employee information
- `contrat` - Employment contracts
- `renouvellement` - Contract renewal requests
- `chef_service` - Service managers
- `directeur_srh` - HR directors
- `administrateur` - System administrators
- `session` - User sessions

## 🛠️ Development

**Enable Error Reporting** (development only):
```php
// Add to config.php
error_reporting(E_ALL);
ini_set('display_errors', 1);
```

## 📦 Production Deployment

1. Disable error display
2. Change JWT_SECRET
3. Use HTTPS
4. Configure proper CORS origins
5. Set up database backups
6. Configure file upload limits
7. Enable PHP OPcache

## 🐛 Troubleshooting

**CORS Issues:**
- Check `ALLOWED_ORIGINS` in config.php
- Verify web server CORS headers

**Database Connection:**
- Verify MySQL credentials
- Check if MySQL service is running
- Ensure database exists

**JWT Token Issues:**
- Verify JWT_SECRET is set
- Check token expiration time
- Ensure Authorization header format: `Bearer <token>`

## 📄 License

MIT License - See LICENSE file for details
