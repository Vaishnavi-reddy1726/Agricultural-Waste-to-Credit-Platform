const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');

// Get token balance (Farmer)
router.get('/balance', authenticate, authorize('farmer'), async (req, res) => {
  try {
    const farmerResult = await pool.query(
      'SELECT id FROM farmers WHERE user_id = $1',
      [req.user.id]
    );

    if (farmerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Farmer not found' });
    }

    const tokenResult = await pool.query(
      'SELECT * FROM tokens WHERE farmer_id = $1',
      [farmerResult.rows[0].id]
    );

    if (tokenResult.rows.length === 0) {
      return res.json({ balance: 0, totalEarned: 0, totalSpent: 0 });
    }

    res.json(tokenResult.rows[0]);
  } catch (error) {
    console.error('Get balance error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Cash out tokens
router.post('/cashout', authenticate, authorize('farmer'), async (req, res) => {
  try {
    const { amount } = req.body;

    const farmerResult = await pool.query(
      'SELECT id FROM farmers WHERE user_id = $1',
      [req.user.id]
    );

    if (farmerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Farmer not found' });
    }

    const farmerId = farmerResult.rows[0].id;

    // Check balance
    const tokenResult = await pool.query(
      'SELECT balance FROM tokens WHERE farmer_id = $1',
      [farmerId]
    );

    if (tokenResult.rows.length === 0 || tokenResult.rows[0].balance < amount) {
      return res.status(400).json({ error: 'Insufficient balance' });
    }

    // Update balance
    await pool.query(
      `UPDATE tokens 
       SET balance = balance - $1,
           total_spent = total_spent + $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE farmer_id = $2`,
      [amount, farmerId]
    );

    // Add transaction
    await pool.query(
      `INSERT INTO transactions (farmer_id, type, amount, description)
       VALUES ($1, 'cashout', $2, 'Cash out')`,
      [farmerId, amount]
    );

    res.json({ message: 'Cash out successful', amount });
  } catch (error) {
    console.error('Cash out error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get transaction history
router.get('/transactions', authenticate, authorize('farmer'), async (req, res) => {
  try {
    const farmerResult = await pool.query(
      'SELECT id FROM farmers WHERE user_id = $1',
      [req.user.id]
    );

    if (farmerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Farmer not found' });
    }

    const transactions = await pool.query(
      `SELECT * FROM transactions 
       WHERE farmer_id = $1 
       ORDER BY created_at DESC 
       LIMIT 50`,
      [farmerResult.rows[0].id]
    );

    res.json(transactions.rows);
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

