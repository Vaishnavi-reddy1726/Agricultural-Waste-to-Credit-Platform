# Exact Steps to Run KisanKredit - Follow in Order

## ✅ Prerequisites Check

Before starting, verify you have:
- ✅ PostgreSQL installed and running
- ✅ Node.js installed (v16+)
- ✅ Database `kisankredit` created

---

## Step 1: Create Database (If Not Done)

Open PowerShell/CMD and run:
```bash
psql -U postgres
```

Then type:
```sql
CREATE DATABASE kisankredit;
\q
```

---

## Step 2: Backend Setup (Terminal 1)

### 2.1 Navigate to Backend
```bash
cd backend
```

### 2.2 Install Dependencies
```bash
npm install
```
⏳ Wait for installation to complete (1-2 minutes)

### 2.3 Verify .env File
The `.env` file should already exist. If you need to edit it:
- Open `backend\.env` in a text editor
- Update `DB_USER` and `DB_PASSWORD` if your PostgreSQL credentials are different

### 2.4 Initialize Database and Seed Data
```bash
npm run seed
```
⏳ This will:
- Create all database tables
- Insert demo data (users, FPOs, farmers, waste submissions, loans, marketplace items)

**Expected output:**
```
Initializing database schema...
Database schema initialized successfully!
Seeding database with demo data...
Database seeded successfully!

Demo Credentials:
Platform Admin: admin@kisankredit.com / admin123
FPO Admin 1: fpo1@kisankredit.com / fpo123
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

✅ **KEEP THIS TERMINAL OPEN!** The backend must stay running.

---

## Step 3: Frontend Setup (Terminal 2)

### 3.1 Open NEW Terminal Window
⚠️ **Important:** Open a NEW terminal/command prompt window. Keep Terminal 1 (backend) running.

### 3.2 Navigate to Frontend
```bash
cd frontend
```
(If you're in the root directory, use: `cd C:\Users\admin\OneDrive\Desktop\Agri\frontend`)

### 3.3 Install Dependencies
```bash
npm install
```
⏳ Wait for installation to complete (1-2 minutes)

### 3.4 Start Frontend Server
```bash
npm run dev
```

**Expected output:**
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

✅ **KEEP THIS TERMINAL OPEN TOO!**

---

## Step 4: Access Application

### 4.1 Open Browser
Open your web browser (Chrome, Firefox, Edge, etc.)

### 4.2 Go to Application
Navigate to:
```
http://localhost:3000
```

### 4.3 Login
Use any of these demo credentials:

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

## Step 5: Verify It's Working

### Test 1: Login as Farmer
1. Login with `farmer1@kisankredit.com` / `farmer123`
2. You should see:
   - Token balance (should show some balance from seeded data)
   - Waste submission form
   - Recent waste submissions table
   - Loan application form

### Test 2: Submit Waste
1. Select waste type: "Rice Straw"
2. Enter quantity: `2.5` tonnes
3. Select today's date
4. Click "Submit Waste"
5. Token balance should increase by ₹1,250 (2.5 × ₹500)

### Test 3: Check FPO Dashboard
1. Logout
2. Login as `fpo1@kisankredit.com` / `fpo123`
3. You should see:
   - Registered farmers list
   - Waste aggregation charts
   - Total waste statistics

### Test 4: Check Bank Dashboard
1. Logout
2. Login as `bank@kisankredit.com` / `bank123`
3. You should see:
   - List of FPOs
   - Pending loan applications
   - Click on an FPO to view credit profile

---

## Quick Command Reference

**Terminal 1 (Backend):**
```bash
cd backend
npm install
npm run seed
npm start
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm install
npm run dev
```

**Browser:**
```
http://localhost:3000
```

---

## Troubleshooting

### ❌ "Cannot connect to database"
**Fix:**
1. Check PostgreSQL is running: `pg_isready`
2. Verify database exists: `psql -U postgres -l` (look for `kisankredit`)
3. Check `.env` file has correct credentials
4. Try: `psql -U postgres -d kisankredit` (should connect)

### ❌ "Port 5000 already in use"
**Fix:**
1. Find what's using port 5000: `netstat -ano | findstr :5000`
2. Kill the process or change `PORT=5001` in `backend\.env`
3. Restart backend

### ❌ "Port 3000 already in use"
**Fix:**
1. Change port in `frontend/vite.config.js`:
   ```js
   server: {
     port: 3001,
   }
   ```
2. Access at `http://localhost:3001`

### ❌ "Module not found"
**Fix:**
```bash
# In backend folder
rm -rf node_modules
npm install

# In frontend folder
rm -rf node_modules
npm install
```

### ❌ Frontend can't connect to backend
**Fix:**
1. Verify backend is running: Check Terminal 1 shows "Server running on port 5000"
2. Test backend directly: Open `http://localhost:5000/api/health` in browser
3. Should see: `{"status":"ok","message":"KisanKredit API is running"}`

---

## Stopping the Application

1. **Stop Frontend:** In Terminal 2, press `Ctrl+C`
2. **Stop Backend:** In Terminal 1, press `Ctrl+C`

---

## Restarting (After Stopping)

**Terminal 1:**
```bash
cd backend
npm start
```

**Terminal 2:**
```bash
cd frontend
npm run dev
```

**Note:** You don't need to run `npm run seed` again unless you want to reset the database.

---

## Summary Checklist

- [ ] PostgreSQL database `kisankredit` created
- [ ] Backend dependencies installed (`npm install` in backend folder)
- [ ] `.env` file exists in backend folder
- [ ] Database seeded (`npm run seed`)
- [ ] Backend server running (`npm start` in backend folder)
- [ ] Frontend dependencies installed (`npm install` in frontend folder)
- [ ] Frontend server running (`npm run dev` in frontend folder)
- [ ] Browser opened to `http://localhost:3000`
- [ ] Successfully logged in with demo credentials

---

**You're all set! 🎉**

