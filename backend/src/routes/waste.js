const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');
const MockBlockchain = require('../utils/blockchain');

// Submit waste (Farmer)
router.post('/submit', authenticate, authorize('farmer'), async (req, res) => {
  try {
    const { wasteType, quantityTonnes, submissionDate } = req.body;

    // Get farmer info
    const farmerResult = await pool.query(
      'SELECT * FROM farmers WHERE user_id = $1',
      [req.user.id]
    );

    if (farmerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Farmer not found' });
    }

    const farmer = farmerResult.rows[0];
    const tokenValuePerTonne = 500; // ₹500 per tonne
    const tokenValue = quantityTonnes * tokenValuePerTonne;

    // Create waste submission
    const submissionResult = await pool.query(
      `INSERT INTO waste_submissions 
       (farmer_id, fpo_id, waste_type, quantity_tonnes, submission_date, token_value, status) 
       VALUES ($1, $2, $3, $4, $5, $6, 'approved') 
       RETURNING *`,
      [farmer.id, farmer.fpo_id, wasteType, quantityTonnes, submissionDate, tokenValue]
    );

    const submission = submissionResult.rows[0];

    // Add to blockchain ledger
    const ledgerData = {
      type: 'waste_submission',
      submissionId: submission.id,
      farmerId: farmer.id,
      fpoId: farmer.fpo_id,
      wasteType,
      quantityTonnes,
      tokenValue,
      timestamp: new Date().toISOString()
    };

    const block = await MockBlockchain.addBlock(ledgerData);

    // Update ledger hash in submission
    await pool.query(
      'UPDATE waste_submissions SET ledger_hash = $1 WHERE id = $2',
      [block.hash, submission.id]
    );

    // Update token balance
    await pool.query(
      `UPDATE tokens 
       SET balance = balance + $1, 
           total_earned = total_earned + $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE farmer_id = $2`,
      [tokenValue, farmer.id]
    );

    // Add transaction record
    await pool.query(
      `INSERT INTO transactions (farmer_id, type, amount, description, reference_id)
       VALUES ($1, 'earned', $2, $3, $4)`,
      [farmer.id, tokenValue, `Waste submission: ${wasteType}`, submission.id]
    );

    res.status(201).json({
      message: 'Waste submitted successfully',
      submission: {
        ...submission,
        ledgerHash: block.hash
      }
    });
  } catch (error) {
    console.error('Waste submission error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get waste submissions (Farmer)
router.get('/my-submissions', authenticate, authorize('farmer'), async (req, res) => {
  try {
    const farmerResult = await pool.query(
      'SELECT id FROM farmers WHERE user_id = $1',
      [req.user.id]
    );

    if (farmerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Farmer not found' });
    }

    const submissions = await pool.query(
      `SELECT * FROM waste_submissions 
       WHERE farmer_id = $1 
       ORDER BY created_at DESC`,
      [farmerResult.rows[0].id]
    );

    res.json(submissions.rows);
  } catch (error) {
    console.error('Get submissions error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get FPO waste submissions (FPO Admin)
router.get('/fpo-submissions', authenticate, authorize('fpo_admin'), async (req, res) => {
  try {
    // Get FPO ID from admin
    const fpoResult = await pool.query(
      'SELECT id FROM fpos WHERE admin_id = $1',
      [req.user.id]
    );

    if (fpoResult.rows.length === 0) {
      return res.status(404).json({ error: 'FPO not found' });
    }

    const submissions = await pool.query(
      `SELECT ws.*, u.name as farmer_name, f.aadhaar_number
       FROM waste_submissions ws
       JOIN farmers f ON ws.farmer_id = f.id
       JOIN users u ON f.user_id = u.id
       WHERE ws.fpo_id = $1
       ORDER BY ws.created_at DESC`,
      [fpoResult.rows[0].id]
    );

    res.json(submissions.rows);
  } catch (error) {
    console.error('Get FPO submissions error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

