const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');

// Get all farmers in FPO (FPO Admin)
router.get('/fpo-farmers', authenticate, authorize('fpo_admin'), async (req, res) => {
  try {
    const fpoResult = await pool.query(
      'SELECT id FROM fpos WHERE admin_id = $1',
      [req.user.id]
    );

    if (fpoResult.rows.length === 0) {
      return res.status(404).json({ error: 'FPO not found' });
    }

    const farmers = await pool.query(
      `SELECT f.*, u.name, u.email, u.phone, t.balance as token_balance
       FROM farmers f
       JOIN users u ON f.user_id = u.id
       LEFT JOIN tokens t ON f.id = t.farmer_id
       WHERE f.fpo_id = $1
       ORDER BY f.created_at DESC`,
      [fpoResult.rows[0].id]
    );

    res.json(farmers.rows);
  } catch (error) {
    console.error('Get farmers error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

