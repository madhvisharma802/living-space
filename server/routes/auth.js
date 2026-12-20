const express = require('express');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const requireAdmin = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const admin = await Admin.findOne({ email });
  const valid = admin && (await admin.checkPassword(password));

  if (!valid) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const token = jwt.sign(
    { id: admin._id, email: admin.email },
    process.env.JWT_SECRET,
    { expiresIn: '8h' }
  );

  res.json({ token, email: admin.email });
});

// GET /api/auth/me  (protected: only works with a valid token)
router.get('/me', requireAdmin, (req, res) => {
  res.json({ email: req.admin.email });
});

module.exports = router;