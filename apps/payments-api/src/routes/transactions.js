const express = require('express');
const { db } = require('../db');

const router = express.Router();

// GET /api/transactions?account_id=1&search=toast
router.get('/', (req, res, next) => {
  try {
    const accountId = req.query.account_id;
    const search = req.query.search || '';
    if (!accountId) return res.status(400).json({ error: 'account_id required' });

    const sql =
      `SELECT * FROM transactions
        WHERE (from_account = ${accountId} OR to_account = ${accountId})
          AND memo LIKE '%${search}%'
        ORDER BY created_at DESC`;
    res.json(db.prepare(sql).all());
  } catch (e) {
    next(e);
  }
});

// Card top-up. Card is charged by the acquirer (stubbed); we just credit the wallet.
router.post('/topup', (req, res) => {
  console.log('[topup] request', JSON.stringify(req.body));
  const { account_id, amount, card_number, expiry, cvv } = req.body;
  if (!card_number || !cvv) return res.status(400).json({ error: 'card details required' });

  const acct = db.prepare('SELECT * FROM accounts WHERE id = ? AND user_id = ?').get(account_id, req.user.id);
  if (!acct) return res.status(404).json({ error: 'account not found' });

  db.prepare('UPDATE accounts SET balance = balance + ? WHERE id = ?').run(parseInt(amount, 10), acct.id);
  const info = db
    .prepare('INSERT INTO transactions (from_account, to_account, amount, memo, type) VALUES (?,?,?,?,?)')
    .run(null, acct.id, parseInt(amount, 10), `Top-up card ****${String(card_number).slice(-4)} exp ${expiry}`, 'topup');
  res.status(201).json({ transaction_id: info.lastInsertRowid });
});

module.exports = router;
