const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');

// Get platform metrics
router.get('/metrics', authenticate, authorize('platform_admin'), async (req, res) => {
  try {
    // Total farmers
    const farmerCount = await pool.query('SELECT COUNT(*) FROM farmers');
    
    // Total FPOs
    const fpoCount = await pool.query('SELECT COUNT(*) FROM fpos');
    
    // Total waste
    const wasteStats = await pool.query(
      `SELECT 
         SUM(quantity_tonnes) as total_tonnes,
         SUM(token_value) as total_token_value,
         COUNT(*) as total_submissions
       FROM waste_submissions`
    );

    // Total loans
    const loanStats = await pool.query(
      `SELECT 
         COUNT(*) as total_loans,
         SUM(amount) as total_loan_amount,
         COUNT(CASE WHEN status = 'approved' THEN 1 END) as approved_loans
       FROM loans`
    );

    // Total tokens in circulation
    const tokenStats = await pool.query(
      `SELECT 
         SUM(balance) as total_balance,
         SUM(total_earned) as total_earned,
         SUM(total_spent) as total_spent
       FROM tokens`
    );

    res.json({
      farmers: parseInt(farmerCount.rows[0].count),
      fpos: parseInt(fpoCount.rows[0].count),
      waste: {
        totalTonnes: parseFloat(wasteStats.rows[0].total_tonnes || 0),
        totalTokenValue: parseFloat(wasteStats.rows[0].total_token_value || 0),
        totalSubmissions: parseInt(wasteStats.rows[0].total_submissions || 0)
      },
      loans: {
        total: parseInt(loanStats.rows[0].total_loans || 0),
        totalAmount: parseFloat(loanStats.rows[0].total_loan_amount || 0),
        approved: parseInt(loanStats.rows[0].approved_loans || 0)
      },
      tokens: {
        totalBalance: parseFloat(tokenStats.rows[0].total_balance || 0),
        totalEarned: parseFloat(tokenStats.rows[0].total_earned || 0),
        totalSpent: parseFloat(tokenStats.rows[0].total_spent || 0)
      }
    });
  } catch (error) {
    console.error('Get metrics error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get all users
router.get('/users', authenticate, authorize('platform_admin'), async (req, res) => {
  try {
    const users = await pool.query(
      `SELECT id, email, role, name, phone, created_at 
       FROM users 
       ORDER BY created_at DESC`
    );

    res.json(users.rows);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

