const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');

// Get all marketplace items
router.get('/items', authenticate, async (req, res) => {
  try {
    const items = await pool.query(
      'SELECT * FROM marketplace_items ORDER BY category, name'
    );

    res.json(items.rows);
  } catch (error) {
    console.error('Get marketplace items error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Purchase item (Farmer)
router.post('/purchase', authenticate, authorize('farmer'), async (req, res) => {
  try {
    const { itemId, quantity = 1 } = req.body;

    const farmerResult = await pool.query(
      'SELECT id FROM farmers WHERE user_id = $1',
      [req.user.id]
    );

    if (farmerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Farmer not found' });
    }

    const farmerId = farmerResult.rows[0].id;

    // Get item
    const itemResult = await pool.query(
      'SELECT * FROM marketplace_items WHERE id = $1',
      [itemId]
    );

    if (itemResult.rows.length === 0) {
      return res.status(404).json({ error: 'Item not found' });
    }

    const item = itemResult.rows[0];
    const totalCost = item.price_tokens * quantity;

    // Check balance
    const tokenResult = await pool.query(
      'SELECT balance FROM tokens WHERE farmer_id = $1',
      [farmerId]
    );

    if (tokenResult.rows.length === 0 || tokenResult.rows[0].balance < totalCost) {
      return res.status(400).json({ error: 'Insufficient balance' });
    }

    // Update balance
    await pool.query(
      `UPDATE tokens 
       SET balance = balance - $1,
           total_spent = total_spent + $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE farmer_id = $2`,
      [totalCost, farmerId]
    );

    // Add transaction
    await pool.query(
      `INSERT INTO transactions (farmer_id, type, amount, description, reference_id)
       VALUES ($1, 'spent', $2, $3, $4)`,
      [farmerId, totalCost, `Purchased ${quantity}x ${item.name}`, itemId]
    );

    res.json({
      message: 'Purchase successful',
      item: item.name,
      quantity,
      totalCost
    });
  } catch (error) {
    console.error('Purchase error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

