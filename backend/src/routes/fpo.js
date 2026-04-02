const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');

// Get FPO dashboard data
router.get('/dashboard', authenticate, authorize('fpo_admin'), async (req, res) => {
  try {
    const fpoResult = await pool.query(
      'SELECT * FROM fpos WHERE admin_id = $1',
      [req.user.id]
    );

    if (fpoResult.rows.length === 0) {
      return res.status(404).json({ error: 'FPO not found' });
    }

    const fpo = fpoResult.rows[0];

    // Get farmer count
    const farmerCount = await pool.query(
      'SELECT COUNT(*) FROM farmers WHERE fpo_id = $1',
      [fpo.id]
    );

    // Get total waste aggregated
    const wasteStats = await pool.query(
      `SELECT 
         SUM(quantity_tonnes) as total_tonnes,
         SUM(token_value) as total_token_value,
         COUNT(*) as total_submissions
       FROM waste_submissions 
       WHERE fpo_id = $1`,
      [fpo.id]
    );

    // Get waste by type
    const wasteByType = await pool.query(
      `SELECT waste_type, SUM(quantity_tonnes) as total_tonnes
       FROM waste_submissions
       WHERE fpo_id = $1
       GROUP BY waste_type`,
      [fpo.id]
    );

    res.json({
      fpo,
      stats: {
        farmerCount: parseInt(farmerCount.rows[0].count),
        totalWasteTonnes: parseFloat(wasteStats.rows[0].total_tonnes || 0),
        totalTokenValue: parseFloat(wasteStats.rows[0].total_token_value || 0),
        totalSubmissions: parseInt(wasteStats.rows[0].total_submissions || 0)
      },
      wasteByType: wasteByType.rows
    });
  } catch (error) {
    console.error('Get FPO dashboard error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get FPO credit profile (for Bank)
router.get('/credit-profile/:fpoId', authenticate, authorize('bank_officer', 'platform_admin'), async (req, res) => {
  try {
    const { fpoId } = req.params;

    const fpoResult = await pool.query('SELECT * FROM fpos WHERE id = $1', [fpoId]);

    if (fpoResult.rows.length === 0) {
      return res.status(404).json({ error: 'FPO not found' });
    }

    const fpo = fpoResult.rows[0];

    // Get aggregated income proof from waste submissions
    const incomeProof = await pool.query(
      `SELECT 
         SUM(token_value) as total_income,
         COUNT(DISTINCT farmer_id) as active_farmers,
         COUNT(*) as total_submissions,
         MIN(submission_date) as first_submission,
         MAX(submission_date) as last_submission
       FROM waste_submissions
       WHERE fpo_id = $1 AND status = 'approved'`,
      [fpoId]
    );

    // Get farmer count
    const farmerCount = await pool.query(
      'SELECT COUNT(*) FROM farmers WHERE fpo_id = $1',
      [fpoId]
    );

    // Get loan history
    const loanHistory = await pool.query(
      `SELECT * FROM loans WHERE fpo_id = $1 ORDER BY created_at DESC`,
      [fpoId]
    );

    res.json({
      fpo,
      creditProfile: {
        totalIncome: parseFloat(incomeProof.rows[0].total_income || 0),
        activeFarmers: parseInt(incomeProof.rows[0].active_farmers || 0),
        totalSubmissions: parseInt(incomeProof.rows[0].total_submissions || 0),
        farmerCount: parseInt(farmerCount.rows[0].count),
        firstSubmission: incomeProof.rows[0].first_submission,
        lastSubmission: incomeProof.rows[0].last_submission
      },
      loanHistory: loanHistory.rows
    });
  } catch (error) {
    console.error('Get credit profile error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get all FPOs (Bank/Admin)
router.get('/all', authenticate, authorize('bank_officer', 'platform_admin'), async (req, res) => {
  try {
    const fpos = await pool.query(
      `SELECT f.*, u.name as admin_name, u.email as admin_email
       FROM fpos f
       LEFT JOIN users u ON f.admin_id = u.id
       ORDER BY f.created_at DESC`
    );

    res.json(fpos.rows);
  } catch (error) {
    console.error('Get FPOs error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

