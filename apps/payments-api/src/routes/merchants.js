const express = require('express');
const axios = require('axios');
const { db } = require('../db');

const router = express.Router();

router.get('/:id', (req, res) => {
  const m = db.prepare('SELECT * FROM merchants WHERE id = ?').get(req.params.id);
  if (!m) return res.status(404).json({ error: 'merchant not found' });
  res.json(m);
});

// Merchant onboarding: "Test my webhook" button in the merchant portal
router.post('/webhook/test', async (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: 'url required' });
  try {
    const r = await axios.get(url, { timeout: 5000 });
    res.json({ ok: true, status: r.status, headers: r.headers, body: r.data });
  } catch (e) {
    res.status(502).json({ ok: false, error: e.message, body: e.response && e.response.data });
  }
});

module.exports = router;
