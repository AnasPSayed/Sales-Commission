// routes/orders.js
const express = require('express');
const { getPool } = require('../db');
const { authRequired } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// List orders (employer sees all; employee sees own)
router.get('/', authRequired, async (req, res) => {
  try {
    const pool = await getPool();
    let query = `
      SELECT o.id, o.order_number, o.sales_amount, o.commission_percentage,
             o.commission_amount, o.notes, o.created_at,
             u.full_name AS employee_name
      FROM dbo.Orders o
      INNER JOIN dbo.Users u ON u.id = o.employee_user_id
    `;
    if (req.user.role === 'EMPLOYEE') {
      query += ` WHERE o.employee_user_id = @uid `;
    }
    query += ` ORDER BY o.created_at DESC`;

    const reqSql = pool.request();
    if (req.user.role === 'EMPLOYEE') reqSql.input('uid', req.user.id);
    const result = await reqSql.query(query);

    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create order (employee only)
router.post(
  '/',
  authRequired,
  [body('order_number').isString().isLength({ min: 1 }),
   body('sales_amount').isFloat({ min: 0 }),
   body('notes').optional().isString().isLength({ max: 500 })],
  async (req, res) => {
    if (req.user.role !== 'EMPLOYEE') return res.status(403).json({ message: 'Only employees can create orders' });

    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { order_number, sales_amount, notes } = req.body;

    try {
      const pool = await getPool();

      // Get current commission percentage
      const setting = await pool.request().query(`
        SELECT TOP 1 commission_percentage
        FROM dbo.CommissionSettings
        ORDER BY updated_at DESC
      `);
      const pct = setting.recordset[0]?.commission_percentage ?? 0;

      // Insert order with captured percentage
      await pool
        .request()
        .input('employee_user_id', req.user.id)
        .input('order_number', order_number)
        .input('sales_amount', sales_amount)
        .input('commission_percentage', pct)
        .input('notes', notes || null)
        .query(`
          INSERT INTO dbo.Orders (employee_user_id, order_number, sales_amount, commission_percentage, notes)
          VALUES (@employee_user_id, @order_number, @sales_amount, @commission_percentage, @notes)
        `);

      res.status(201).json({ message: 'Order created', commission_percentage: pct });
    } catch (err) {
      if (err && err.number === 2627) {
        return res.status(409).json({ message: 'Order number already exists' });
      }
      console.error(err);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

module.exports = router;
