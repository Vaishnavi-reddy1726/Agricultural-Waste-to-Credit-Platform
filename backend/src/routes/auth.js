const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/database');
const { authenticate } = require('../middleware/auth');

// Register
router.post('/register', async (req, res) => {
  try {
    const { email, password, role, name, phone, fpoId, aadhaarNumber, landSize, address } = req.body;

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const userResult = await pool.query(
      'INSERT INTO users (email, password, role, name, phone) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [email, hashedPassword, role, name, phone]
    );

    const user = userResult.rows[0];

    // If farmer, create farmer record
    if (role === 'farmer' && fpoId) {
      await pool.query(
        'INSERT INTO farmers (user_id, fpo_id, aadhaar_number, land_size, address) VALUES ($1, $2, $3, $4, $5)',
        [user.id, fpoId, aadhaarNumber, landSize, address]
      );

      // Initialize token balance
      const farmerResult = await pool.query(
        'SELECT id FROM farmers WHERE user_id = $1',
        [user.id]
      );
      
      if (farmerResult.rows.length > 0) {
        await pool.query(
          'INSERT INTO tokens (farmer_id) VALUES ($1)',
          [farmerResult.rows[0].id]
        );
      }
    }

    // If FPO admin, create/update FPO
    if (role === 'fpo_admin' && fpoId) {
      await pool.query(
        'UPDATE fpos SET admin_id = $1 WHERE id = $2',
        [user.id, fpoId]
      );
    }

    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key-change-in-production',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        name: user.name
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result.rows[0];
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key-change-in-production',
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        name: user.name
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get current user
router.get('/me', authenticate, async (req, res) => {
  try {
    let userData = { ...req.user };
    delete userData.password;

    // Get additional role-specific data
    if (req.user.role === 'farmer') {
      const farmerResult = await pool.query(
        `SELECT f.*, fp.name as fpo_name 
         FROM farmers f 
         JOIN fpos fp ON f.fpo_id = fp.id 
         WHERE f.user_id = $1`,
        [req.user.id]
      );
      if (farmerResult.rows.length > 0) {
        userData.farmer = farmerResult.rows[0];
      }
    }

    res.json(userData);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

