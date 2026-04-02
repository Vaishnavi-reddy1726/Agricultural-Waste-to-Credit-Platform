# Quick Start Guide

## Prerequisites Check

Before starting, ensure you have:
- ✅ Node.js (v16+) installed
- ✅ PostgreSQL (v12+) installed and running
- ✅ npm or yarn installed

## Step-by-Step Setup

### 1. Database Setup

Create a PostgreSQL database:
```bash
createdb kisankredit
```

Or using psql:
```sql
CREATE DATABASE kisankredit;
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create `.env` file in the `backend` directory:
```env
PORT=5000
JWT_SECRET=your-secret-key-change-in-production
DB_HOST=localhost
DB_PORT=5432
DB_NAME=kisankredit
DB_USER=postgres
DB_PASSWORD=postgres
```

**Important**: Update `DB_USER` and `DB_PASSWORD` to match your PostgreSQL credentials.

Initialize and seed database:
```bash
npm run seed
```

Start backend server:
```bash
npm start
```

Backend should be running on `http://localhost:5000`

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend should be running on `http://localhost:3000`

### 4. Access the Application

1. Open browser and go to `http://localhost:3000`
2. Use demo credentials from README.md to login
3. Explore different dashboards based on user role

## Troubleshooting

### Database Connection Error

If you get a database connection error:
1. Verify PostgreSQL is running: `pg_isready`
2. Check your `.env` file has correct database credentials
3. Ensure database `kisankredit` exists

### Port Already in Use

If port 5000 or 3000 is already in use:
- Backend: Change `PORT` in `backend/.env`
- Frontend: Change port in `frontend/vite.config.js`

### Module Not Found Errors

Run `npm install` again in the respective directory (backend or frontend).

## Testing the Application

1. **Login as Farmer**: Submit waste, view tokens, apply for loans
2. **Login as FPO Admin**: View farmers, waste aggregations, charts
3. **Login as Bank Officer**: View FPO credit profiles, approve/reject loans
4. **Login as Platform Admin**: View platform metrics and users

## demo login - email - abcd@gmail.com, pass - Prince@123

## Next Steps

- Explore the different user roles
- Submit waste entries as a farmer
- View aggregated data as FPO admin
- Process loan applications as bank officer
- Check platform metrics as platform admin

