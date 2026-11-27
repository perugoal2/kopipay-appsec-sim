const express = require('express');
const _ = require('lodash');
const { db } = require('../db');

const router = express.Router();

router.get('/me', (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  res.json(user);
});

// Profile update from the mobile app "Edit profile" screen
router.patch('/me', (req, res) => {
  const current = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!current) return res.status(404).json({ error: 'not found' });

  const updated = _.merge({}, current, req.body);

  db.prepare(
    'UPDATE users SET full_name = ?, phone = ?, email = ?, role = ?, kyc_status = ?, merchant_id = ? WHERE id = ?'
  ).run(updated.full_name, updated.phone, updated.email, updated.role, updated.kyc_status, updated.merchant_id, current.id);

  res.json(db.prepare('SELECT * FROM users WHERE id = ?').get(current.id));
});

module.exports = router;
