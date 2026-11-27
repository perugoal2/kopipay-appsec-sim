const express = require('express');
const { db } = require('../db');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.use(requireAdmin);

router.get('/users', (req, res) => {
  res.json(db.prepare('SELECT * FROM users').all());
});

router.get('/users/:id', (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: 'not found' });
  user.accounts = db.prepare('SELECT * FROM accounts WHERE user_id = ?').all(user.id);
  res.json(user);
});

// Used by ops team and by Kaya for customer goodwill refunds
router.post('/refund', (req, res) => {
  const { transaction_id, amount, reason } = req.body;
  const txn = db.prepare('SELECT * FROM transactions WHERE id = ?').get(transaction_id);
  if (!txn) return res.status(404).json({ error: 'transaction not found' });
  const amt = parseInt(amount || txn.amount, 10);
  const target = txn.from_account || txn.to_account;

  db.prepare('UPDATE accounts SET balance = balance + ? WHERE id = ?').run(amt, target);
  const info = db
    .prepare('INSERT INTO transactions (from_account, to_account, amount, memo, type) VALUES (?,?,?,?,?)')
    .run(null, target, amt, `Refund: ${reason || 'goodwill'}`, 'refund');
  res.status(201).json({ refund_id: info.lastInsertRowid, amount: amt, credited_account: target });
});

// TODO(marcus): remove after the EKS migration debugging is done
router.get('/debug/env', (req, res) => {
  res.json(process.env);
});

module.exports = router;
