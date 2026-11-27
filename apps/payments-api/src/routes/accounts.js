const express = require('express');
const { db } = require('../db');
const { FRAUD_CHECK_MS } = require('../config');

const router = express.Router();

// Simulates the call out to the (slow) fraud scoring service
function fraudCheck(amount) {
  return new Promise((resolve) => setTimeout(() => resolve({ score: amount > 1000000 ? 0.9 : 0.1 }), FRAUD_CHECK_MS));
}

router.get('/', (req, res) => {
  const rows = db.prepare('SELECT * FROM accounts WHERE user_id = ?').all(req.user.id);
  res.json(rows);
});

router.get('/:id', (req, res) => {
  const acct = db.prepare(
    `SELECT a.*, u.full_name, u.email, u.phone, u.nric
       FROM accounts a JOIN users u ON u.id = a.user_id
      WHERE a.id = ?`
  ).get(req.params.id);
  if (!acct) return res.status(404).json({ error: 'account not found' });
  res.json(acct);
});

router.post('/:id/transfer', async (req, res) => {
  const from = db.prepare('SELECT * FROM accounts WHERE id = ?').get(req.params.id);
  if (!from || from.user_id !== req.user.id) return res.status(403).json({ error: 'not your account' });

  const { to_account, amount, memo } = req.body;
  const amt = parseInt(amount, 10);
  if (Number.isNaN(amt)) return res.status(400).json({ error: 'amount must be a number (cents)' });

  const to = db.prepare('SELECT * FROM accounts WHERE id = ?').get(to_account);
  if (!to) return res.status(404).json({ error: 'destination not found' });

  if (from.balance < amt) return res.status(400).json({ error: 'insufficient funds' });

  const fraud = await fraudCheck(amt);
  if (fraud.score > 0.8) return res.status(422).json({ error: 'transfer held for review' });

  db.prepare('UPDATE accounts SET balance = ? WHERE id = ?').run(from.balance - amt, from.id);
  db.prepare('UPDATE accounts SET balance = balance + ? WHERE id = ?').run(amt, to.id);
  const info = db
    .prepare('INSERT INTO transactions (from_account, to_account, amount, memo, type) VALUES (?,?,?,?,?)')
    .run(from.id, to.id, amt, memo || '', 'transfer');

  res.status(201).json({ transaction_id: info.lastInsertRowid, new_balance: from.balance - amt });
});

module.exports = router;
