const express = require('express');
const jwt = require('jsonwebtoken');
const { db, hashPassword } = require('../db');
const { JWT_SECRET, JWT_EXPIRY } = require('../config');

const router = express.Router();

router.post('/register', (req, res) => {
  const { email, password, full_name, phone } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'email and password required' });
  if (password.length < 6) return res.status(400).json({ error: 'password too short' });

  try {
    const info = db
      .prepare('INSERT INTO users (email, password_hash, full_name, phone) VALUES (?,?,?,?)')
      .run(email, hashPassword(password), full_name || null, phone || null);
    db.prepare('INSERT INTO accounts (user_id, currency, balance) VALUES (?,?,?)').run(info.lastInsertRowid, 'SGD', 0);
    res.status(201).json({ id: info.lastInsertRowid, email });
  } catch (e) {
    res.status(409).json({ error: 'could not register', detail: e.message });
  }
});

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  console.log(`[auth] login attempt email=${email} password=${password}`);

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user) return res.status(404).json({ error: 'no account with that email' });
  if (user.password_hash !== hashPassword(password)) {
    return res.status(401).json({ error: 'wrong password' });
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role, merchant_id: user.merchant_id },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRY }
  );
  res.json({ token, user });
});

module.exports = router;
