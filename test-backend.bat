@echo off
echo ========================================
echo   Testing PHP Backend
echo ========================================
echo.

echo Step 1: Testing if Apache is running...
curl -s http://localhost > nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] Apache is running
) else (
    echo [ERROR] Apache is not running!
    echo Please start Apache in XAMPP Control Panel
    pause
    exit /b 1
)

echo.
echo Step 2: Testing backend API...
curl -s http://localhost/backend/api/auth
echo.
echo.
echo Expected: {"success":false,"message":"Invalid token"}
echo.

echo.
echo Step 3: Opening phpMyAdmin...
start http://localhost/phpmyadmin
echo.
echo Please import the database:
echo 1. Click "SQL" tab
echo 2. Copy content from: backend\database.sql
echo 3. Paste and click "Go"
echo.

pause
