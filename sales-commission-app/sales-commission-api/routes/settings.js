// routes/settings.js
const express = require('express');
const { getPool } = require('../db');
const { authRequired } = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');
const { body, validationResult } = require('express-validator');

const router = express.Router();

router.get('/commission', authRequired, async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT TOP 1 commission_percentage, updated_at
      FROM dbo.CommissionSettings
      ORDER BY updated_at DESC
    `);
    const current = result.recordset[0];
    res.json(current || { commission_percentage: 0, updated_at: null });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put(
  '/commission',
  authRequired,
  requireRole('EMPLOYER'),
  [body('commission_percentage').isFloat({ min: 0, max: 100 })],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { commission_percentage } = req.body;

    try {
      const pool = await getPool();
      await pool
        .request()
        .input('pct', commission_percentage)
        .input('uid', req.user.id)
        .query(`
          INSERT INTO dbo.CommissionSettings (commission_percentage, updated_by_user_id)
          VALUES (@pct, @uid)
        `);

      res.json({ message: 'Commission updated', commission_percentage });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

module.exports = router;
