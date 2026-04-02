const pool = require('./database');

const initDatabase = async () => {
  try {
    // Create users table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL CHECK (role IN ('farmer', 'fpo_admin', 'bank_officer', 'platform_admin')),
        name VARCHAR(255) NOT NULL,
        phone VARCHAR(20),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create FPOs table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS fpos (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        registration_number VARCHAR(100) UNIQUE,
        admin_id INTEGER REFERENCES users(id),
        location VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create farmers table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS farmers (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) UNIQUE,
        fpo_id INTEGER REFERENCES fpos(id),
        aadhaar_number VARCHAR(20),
        land_size DECIMAL(10, 2),
        address TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create waste_submissions table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS waste_submissions (
        id SERIAL PRIMARY KEY,
        farmer_id INTEGER REFERENCES farmers(id),
        fpo_id INTEGER REFERENCES fpos(id),
        waste_type VARCHAR(100) NOT NULL,
        quantity_tonnes DECIMAL(10, 2) NOT NULL,
        submission_date DATE NOT NULL,
        token_value DECIMAL(10, 2),
        ledger_hash VARCHAR(255),
        status VARCHAR(50) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create tokens table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS tokens (
        id SERIAL PRIMARY KEY,
        farmer_id INTEGER REFERENCES farmers(id),
        balance DECIMAL(10, 2) DEFAULT 0,
        total_earned DECIMAL(10, 2) DEFAULT 0,
        total_spent DECIMAL(10, 2) DEFAULT 0,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create loans table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS loans (
        id SERIAL PRIMARY KEY,
        fpo_id INTEGER REFERENCES fpos(id),
        farmer_id INTEGER REFERENCES farmers(id),
        amount DECIMAL(10, 2) NOT NULL,
        interest_rate DECIMAL(5, 2) NOT NULL,
        tenure_months INTEGER NOT NULL,
        status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'disbursed', 'repaid')),
        application_date DATE NOT NULL,
        approval_date DATE,
        bank_officer_id INTEGER REFERENCES users(id),
        repayment_history JSONB DEFAULT '[]',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create marketplace_items table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS marketplace_items (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        category VARCHAR(100) NOT NULL,
        price_tokens DECIMAL(10, 2) NOT NULL,
        description TEXT,
        stock INTEGER DEFAULT 0,
        image_url VARCHAR(500),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create transactions table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS transactions (
        id SERIAL PRIMARY KEY,
        farmer_id INTEGER REFERENCES farmers(id),
        type VARCHAR(50) NOT NULL CHECK (type IN ('earned', 'spent', 'cashout', 'loan_collateral')),
        amount DECIMAL(10, 2) NOT NULL,
        description TEXT,
        reference_id INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create ledger table (mock blockchain)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS ledger (
        id SERIAL PRIMARY KEY,
        previous_hash VARCHAR(255),
        current_hash VARCHAR(255) UNIQUE NOT NULL,
        data JSONB NOT NULL,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log('Database tables created successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
};

module.exports = initDatabase;

