# KisanKredit - Agricultural Waste to Credit Platform

A full-stack web application prototype demonstrating how agricultural waste is converted into income proof and credit access for farmers through FPOs (Farmer Producer Organizations).

## Tech Stack

- **Frontend**: React + Tailwind CSS + Vite
- **Backend**: Node.js + Express
- **Database**: PostgreSQL
- **Authentication**: JWT-based
- **Blockchain**: Mock hash-based ledger (no real blockchain)

## Features

### User Roles

1. **Farmer**
   - Register/login via FPO
   - Submit waste entries (quantity, type, date)
   - View token balance and transaction history
   - Cash out tokens
   - Purchase inputs from marketplace
   - Apply for loans

2. **FPO Admin**
   - View registered farmers
   - View waste submission entries
   - See aggregated waste summary with charts
   - Monitor token distribution

3. **Bank Officer**
   - View FPO credit profiles with ledger-verified income
   - Review loan applications
   - Approve/reject loans
   - View loan history

4. **Platform Admin**
   - User management
   - Platform metrics (total waste, loans, farmers)
   - System overview

### Core Features

- **Waste Aggregation Flow**: Farmers submit waste → System generates digital tokens (₹500/tonne) → Immutable ledger entry
- **Token System**: Balance tracking, cash out, marketplace purchases, loan collateral
- **Credit Module**: FPO credit profiles, loan applications, repayment tracking
- **Input Marketplace**: Seeds, fertilizers, tools purchasable with tokens
- **Mock Blockchain**: Hash-based ledger for immutable waste submission records

## Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```env
PORT=5000
JWT_SECRET=your-secret-key-change-in-production
DB_HOST=localhost
DB_PORT=5432
DB_NAME=kisankredit
DB_USER=postgres
DB_PASSWORD=postgres
```

4. Create PostgreSQL database:
```bash
createdb kisankredit
```

5. Initialize database and seed demo data:
```bash
npm run seed
```

6. Start the backend server:
```bash
npm start
# or for development with auto-reload:
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## Demo Credentials

After running the seed script, you can use these credentials:

- **Platform Admin**: `admin@kisankredit.com` / `admin123`
- **FPO Admin 1**: `fpo1@kisankredit.com` / `fpo123`
- **FPO Admin 2**: `fpo2@kisankredit.com` / `fpo123`
- **Bank Officer**: `bank@kisankredit.com` / `bank123`
- **Farmer 1**: `farmer1@kisankredit.com` / `farmer123`
- **Farmer 2**: `farmer2@kisankredit.com` / `farmer123`
- **Farmer 3**: `farmer3@kisankredit.com` / `farmer123`
- **Farmer 4**: `farmer4@kisankredit.com` / `farmer123`
- **Farmer 5**: `farmer5@kisankredit.com` / `farmer123`

## Project Structure

```
KisanKredit/
├── backend/
│   ├── src/
│   │   ├── config/          # Database and config files
│   │   ├── controllers/     # Business logic (if needed)
│   │   ├── middleware/       # Auth middleware
│   │   ├── models/          # Database models (if needed)
│   │   ├── routes/          # API routes
│   │   ├── services/        # Service layer (if needed)
│   │   ├── utils/           # Utility functions (blockchain)
│   │   └── scripts/         # Seed scripts
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── services/        # API services
│   │   ├── utils/           # Utility functions
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Waste Management
- `POST /api/waste/submit` - Submit waste (Farmer)
- `GET /api/waste/my-submissions` - Get farmer's submissions
- `GET /api/waste/fpo-submissions` - Get FPO submissions (FPO Admin)

### Tokens
- `GET /api/tokens/balance` - Get token balance
- `POST /api/tokens/cashout` - Cash out tokens
- `GET /api/tokens/transactions` - Get transaction history

### Loans
- `POST /api/loans/apply` - Apply for loan (Farmer)
- `GET /api/loans/my-loans` - Get farmer's loans
- `GET /api/loans/applications` - Get pending applications (Bank)
- `PATCH /api/loans/:loanId/status` - Approve/reject loan (Bank)

### FPO
- `GET /api/fpo/dashboard` - Get FPO dashboard data
- `GET /api/fpo/credit-profile/:fpoId` - Get credit profile (Bank)
- `GET /api/fpo/all` - Get all FPOs

### Marketplace
- `GET /api/marketplace/items` - Get marketplace items
- `POST /api/marketplace/purchase` - Purchase item (Farmer)

### Admin
- `GET /api/admin/metrics` - Get platform metrics
- `GET /api/admin/users` - Get all users

## Key Features Demonstrated

1. **Waste-to-Token Conversion**: Farmers submit agricultural waste, system automatically generates tokens based on quantity
2. **Immutable Ledger**: All waste submissions are recorded in a mock blockchain ledger with hash chaining
3. **Credit Access**: FPOs can demonstrate creditworthiness through aggregated waste income
4. **Token Economy**: Tokens can be used for cash out, marketplace purchases, or as loan collateral
5. **Multi-role Dashboard**: Different dashboards for each user role with relevant metrics and actions

## Notes

- This is a prototype/demo application, not production-ready
- Uses mock blockchain (hash-based ledger) for demonstration purposes
- Database seeding creates sample data for testing
- All passwords in demo credentials are simple for testing purposes

## License

This project is a prototype demonstration.

