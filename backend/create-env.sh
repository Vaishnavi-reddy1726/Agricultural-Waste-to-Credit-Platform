#!/bin/bash

echo "Creating .env file for KisanKredit Backend..."
echo ""

cat > .env << EOF
PORT=5000
JWT_SECRET=kisankredit-secret-key-2024
DB_HOST=localhost
DB_PORT=5432
DB_NAME=kisankredit
DB_USER=postgres
DB_PASSWORD=postgres
EOF

echo ".env file created successfully!"
echo ""
echo "Please edit .env file if you need to change any values."

