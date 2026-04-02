const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');

// Apply for loan (Farmer via FPO)
router.post('/apply', authenticate, authorize('farmer'), async (req, res) => {
  try {
    const { amount, interestRate, tenureMonths } = req.body;

    const farmerResult = await pool.query(
      'SELECT * FROM farmers WHERE user_id = $1',
      [req.user.id]
    );

    if (farmerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Farmer not found' });
    }

    const farmer = farmerResult.rows[0];

    const loanResult = await pool.query(
      `INSERT INTO loans (fpo_id, farmer_id, amount, interest_rate, tenure_months, application_date, status)
       VALUES ($1, $2, $3, $4, $5, CURRENT_DATE, 'pending')
       RETURNING *`,
      [farmer.fpo_id, farmer.id, amount, interestRate, tenureMonths]
    );

    res.status(201).json({
      message: 'Loan application submitted',
      loan: loanResult.rows[0]
    });
  } catch (error) {
    console.error('Loan application error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get my loans (Farmer)
router.get('/my-loans', authenticate, authorize('farmer'), async (req, res) => {
  try {
    const farmerResult = await pool.query(
      'SELECT id FROM farmers WHERE user_id = $1',
      [req.user.id]
    );

    if (farmerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Farmer not found' });
    }

    const loans = await pool.query(
      `SELECT * FROM loans WHERE farmer_id = $1 ORDER BY created_at DESC`,
      [farmerResult.rows[0].id]
    );

    res.json(loans.rows);
  } catch (error) {
    console.error('Get loans error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get all loan applications (Bank Officer)
router.get('/applications', authenticate, authorize('bank_officer'), async (req, res) => {
  try {
    const loans = await pool.query(
      `SELECT l.*, 
         u.name as farmer_name, 
         u.email as farmer_email,
         f.name as fpo_name
       FROM loans l
       JOIN farmers f ON l.farmer_id = f.id
       JOIN users u ON f.user_id = u.id
       JOIN fpos fp ON l.fpo_id = fp.id
       WHERE l.status = 'pending'
       ORDER BY l.created_at DESC`
    );

    res.json(loans.rows);
  } catch (error) {
    console.error('Get loan applications error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Approve/Reject loan (Bank Officer)
router.patch('/:loanId/status', authenticate, authorize('bank_officer'), async (req, res) => {
  try {
    const { loanId } = req.params;
    const { status } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const updateData = {
      status,
      bank_officer_id: req.user.id
    };

    if (status === 'approved') {
      updateData.approval_date = new Date();
    }

    const loanResult = await pool.query(
      `UPDATE loans 
       SET status = $1, bank_officer_id = $2, approval_date = $3
       WHERE id = $4
       RETURNING *`,
      [status, req.user.id, updateData.approval_date, loanId]
    );

    if (loanResult.rows.length === 0) {
      return res.status(404).json({ error: 'Loan not found' });
    }

    res.json({
      message: `Loan ${status} successfully`,
      loan: loanResult.rows[0]
    });
  } catch (error) {
    console.error('Update loan status error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get FPO loans (Bank Officer)
router.get('/fpo/:fpoId', authenticate, authorize('bank_officer'), async (req, res) => {
  try {
    const { fpoId } = req.params;

    const loans = await pool.query(
      `SELECT l.*, 
         u.name as farmer_name,
         u.email as farmer_email
       FROM loans l
       JOIN farmers f ON l.farmer_id = f.id
       JOIN users u ON f.user_id = u.id
       WHERE l.fpo_id = $1
       ORDER BY l.created_at DESC`,
      [fpoId]
    );

    res.json(loans.rows);
  } catch (error) {
    console.error('Get FPO loans error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

