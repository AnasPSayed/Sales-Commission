// routes/auth.js
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getPool } = require('../db');
const { body, validationResult } = require('express-validator');

const router = express.Router();

router.post(
  '/login',
  [body('email').isEmail(), body('password').isString().isLength({ min: 6 })],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { email, password } = req.body;
    try {
      const pool = await getPool();
      const result = await pool
        .request()
        .input('email', email)
        .query('SELECT TOP 1 id, email, password_hash, full_name, role, is_active FROM dbo.Users WHERE email=@email');

      const user = result.recordset[0];
      if (!user || !user.is_active) return res.status(401).json({ message: 'Invalid credentials' });

      const ok = await bcrypt.compare(password, user.password_hash);
      if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role, name: user.full_name },
        process.env.JWT_SECRET,
        { expiresIn: '8h' }
      );

      res.json({ token, user: { id: user.id, email: user.email, name: user.full_name, role: user.role } });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

module.exports = router;
