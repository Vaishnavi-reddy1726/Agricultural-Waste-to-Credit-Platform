@echo off
echo Creating .env file for KisanKredit Backend...
echo.

(
echo PORT=5000
echo JWT_SECRET=kisankredit-secret-key-2024
echo DB_HOST=localhost
echo DB_PORT=5432
echo DB_NAME=kisankredit
echo DB_USER=postgres
echo DB_PASSWORD=postgres
) > .env

echo .env file created successfully!
echo.
echo Please edit .env file if you need to change any values.
echo.
pause

