# Exact Steps to Run KisanKredit

Follow these steps in order to get the application running.

## Prerequisites

1. **Install Node.js** (v16 or higher)
   - Download from: https://nodejs.org/
   - Verify: `node --version` (should show v16+)

2. **Install PostgreSQL** (v12 or higher)
   - Download from: https://www.postgresql.org/download/
   - Verify: `psql --version` (should show v12+)
   - Make sure PostgreSQL service is running

3. **Install Git** (optional, if cloning from repo)
   - Download from: https://git-scm.com/

---

## Step 1: Database Setup

### 1.1 Create PostgreSQL Database

**Option A: Using Command Line (Windows PowerShell/CMD)**
```bash
psql -U postgres
```

Then in psql prompt:
```sql
CREATE DATABASE kisankredit;
\q
```

**Option B: Using pgAdmin (GUI)**
1. Open pgAdmin
2. Right-click on "Databases"
3. Select "Create" → "Database"
4. Name: `kisankredit`
5. Click "Save"

**Option C: Direct Command**
```bash
createdb -U postgres kisankredit
```

### 1.2 Verify Database Created
```bash
psql -U postgres -l
```
You should see `kisankredit` in the list.

---

## Step 2: Backend Setup

### 2.1 Navigate to Backend Directory
```bash
cd backend
```

### 2.2 Install Dependencies
```bash
npm install
```
Wait for all packages to install (this may take 1-2 minutes).

### 2.3 Create Environment File

Create a file named `.env` in the `backend` folder with this content:

**Windows (PowerShell):**
```powershell
New-Item -Path .env -ItemType File
```

Then open `.env` in a text editor and paste:
```env
PORT=5000
JWT_SECRET=kisankredit-secret-key-2024
DB_HOST=localhost
DB_PORT=5432
DB_NAME=kisankredit
DB_USER=postgres
DB_PASSWORD=postgres
```

**Important:** 
- Replace `postgres` in `DB_USER` if your PostgreSQL username is different
- Replace `postgres` in `DB_PASSWORD` with your actual PostgreSQL password
- If you don't have a password, leave it empty: `DB_PASSWORD=`

### 2.4 Initialize Database Schema and Seed Data
```bash
npm run seed
```

This will:
- Create all database tables
- Insert demo data (users, FPOs, farmers, waste submissions, etc.)

**Expected output:**
```
Initializing database schema...
Database schema initialized successfully!
Seeding database with demo data...
Database seeded successfully!

Demo Credentials:
Platform Admin: admin@kisankredit.com / admin123
...
```

### 2.5 Start Backend Server
```bash
npm start
```

**Expected output:**
```
Server running on port 5000
```

**Keep this terminal window open!** The backend must stay running.

---

## Step 3: Frontend Setup

### 3.1 Open New Terminal Window

**Important:** Keep the backend terminal running, open a **NEW** terminal/command prompt window.

### 3.2 Navigate to Frontend Directory
```bash
cd frontend
```
(If you're in the root directory, use: `cd frontend`)

### 3.3 Install Dependencies
```bash
npm install
```
Wait for all packages to install (this may take 1-2 minutes).

### 3.4 Start Frontend Development Server
```bash
npm run dev
```

**Expected output:**
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

**Keep this terminal window open too!**

---

## Step 4: Access the Application

### 4.1 Open Browser
Open your web browser and go to:
```
http://localhost:3000
```

### 4.2 Login with Demo Credentials

You can use any of these accounts:

**Platform Admin:**
- Email: `admin@kisankredit.com`
- Password: `admin123`

**FPO Admin:**
- Email: `fpo1@kisankredit.com`
- Password: `fpo123`

**Bank Officer:**
- Email: `bank@kisankredit.com`
- Password: `bank123`

**Farmer:**
- Email: `farmer1@kisankredit.com`
- Password: `farmer123`

---

## Step 5: Verify Everything Works

### Test as Farmer:
1. Login with `farmer1@kisankredit.com` / `farmer123`
2. You should see:
   - Token balance
   - Waste submission form
   - Recent submissions table
   - Loan application form
3. Try submitting waste (select type, enter quantity, click "Submit Waste")
4. Check token balance updates

### Test as FPO Admin:
1. Login with `fpo1@kisankredit.com` / `fpo123`
2. You should see:
   - Registered farmers list
   - Waste aggregation charts
   - Recent waste submissions

### Test as Bank Officer:
1. Login with `bank@kisankredit.com` / `bank123`
2. You should see:
   - List of FPOs
   - Pending loan applications
   - Click on an FPO to view credit profile

### Test as Platform Admin:
1. Login with `admin@kisankredit.com` / `admin123`
2. You should see:
   - Platform metrics
   - All users list
   - Charts showing statistics

---

## Troubleshooting

### Problem: "Cannot connect to database"
**Solution:**
1. Check PostgreSQL is running: `pg_isready`
2. Verify database exists: `psql -U postgres -l`
3. Check `.env` file has correct credentials
4. Try connecting manually: `psql -U postgres -d kisankredit`

### Problem: "Port 5000 already in use"
**Solution:**
1. Find what's using port 5000:
   - Windows: `netstat -ano | findstr :5000`
2. Kill the process or change PORT in `backend/.env` to another number (e.g., 5001)
3. Restart backend

### Problem: "Port 3000 already in use"
**Solution:**
1. Change port in `frontend/vite.config.js`:
   ```js
   server: {
     port: 3001,  // Change from 3000 to 3001
   }
   ```
2. Access at `http://localhost:3001`

### Problem: "Module not found" errors
**Solution:**
1. Delete `node_modules` folder
2. Delete `package-lock.json`
3. Run `npm install` again

### Problem: "npm run seed" fails
**Solution:**
1. Make sure database `kisankredit` exists
2. Check `.env` file is in `backend` folder
3. Verify PostgreSQL credentials in `.env`
4. Try running seed script again

### Problem: Frontend can't connect to backend
**Solution:**
1. Verify backend is running on port 5000
2. Check `http://localhost:5000/api/health` in browser (should show JSON)
3. Check `frontend/vite.config.js` has proxy configuration
4. Make sure both servers are running

---

## Stopping the Application

1. **Stop Frontend:** Press `Ctrl+C` in the frontend terminal
2. **Stop Backend:** Press `Ctrl+C` in the backend terminal

---

## Restarting the Application

If you need to restart:

1. **Backend:**
   ```bash
   cd backend
   npm start
   ```

2. **Frontend (new terminal):**
   ```bash
   cd frontend
   npm run dev
   ```

**Note:** You don't need to run `npm run seed` again unless you want to reset the database.

---

## Quick Reference

**Terminal 1 (Backend):**
```bash
cd backend
npm start
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```

**Browser:**
```
http://localhost:3000
```

---

## Next Steps After Setup

1. Explore different user roles
2. Submit waste as a farmer
3. View aggregations as FPO admin
4. Process loans as bank officer
5. Check metrics as platform admin

Enjoy exploring KisanKredit! 🌾

