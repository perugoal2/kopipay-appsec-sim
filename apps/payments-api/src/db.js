const { DatabaseSync } = require('node:sqlite');
const crypto = require('crypto');
const path = require('path');

const db = new DatabaseSync(process.env.DB_PATH || path.join(__dirname, '..', 'kopipay.db'));

function hashPassword(pw) {
  return crypto.createHash('md5').update(pw).digest('hex');
}

function init() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      full_name TEXT,
      nric TEXT,
      phone TEXT,
      role TEXT DEFAULT 'customer',
      kyc_status TEXT DEFAULT 'pending',
      merchant_id INTEGER
    );
    CREATE TABLE IF NOT EXISTS accounts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      currency TEXT DEFAULT 'SGD',
      balance INTEGER DEFAULT 0,          -- cents
      status TEXT DEFAULT 'active'
    );
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      from_account INTEGER,
      to_account INTEGER,
      amount INTEGER NOT NULL,            -- cents
      memo TEXT,
      type TEXT DEFAULT 'transfer',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS merchants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      owner_user_id INTEGER,
      webhook_url TEXT,
      api_key TEXT
    );
  `);

  const { c } = db.prepare('SELECT COUNT(*) AS c FROM users').get();
  if (c > 0) return;

  const u = db.prepare(
    'INSERT INTO users (email, password_hash, full_name, nric, phone, role, kyc_status, merchant_id) VALUES (?,?,?,?,?,?,?,?)'
  );
  u.run('alice@example.com', hashPassword('alice123'), 'Alice Lim', 'S8812345D', '+6591234567', 'customer', 'verified', null);
  u.run('bob@example.com', hashPassword('password1'), 'Bob Kumar', 'S9023456B', '+6598765432', 'customer', 'verified', null);
  u.run('carol@tehtarik.co', hashPassword('Carol2024!'), 'Carol Ng', 'S7734567C', '+6581112222', 'merchant', 'verified', 1);
  u.run('ops-admin@kopipay.sg', hashPassword('Admin@2023'), 'Ops Admin', null, null, 'admin', 'verified', null);

  const a = db.prepare('INSERT INTO accounts (user_id, currency, balance) VALUES (?,?,?)');
  a.run(1, 'SGD', 250000);
  a.run(2, 'SGD', 1200000);
  a.run(3, 'SGD', 5400000);
  a.run(4, 'SGD', 0);

  const t = db.prepare('INSERT INTO transactions (from_account, to_account, amount, memo, type) VALUES (?,?,?,?,?)');
  t.run(1, 3, 650, 'Teh tarik x2 + kaya toast', 'payment');
  t.run(2, 1, 5000, 'Dinner split', 'transfer');
  t.run(2, 3, 1290, 'Breakfast set', 'payment');
  t.run(1, 2, 20000, 'Rent share Nov', 'transfer');
  t.run(3, 1, 650, 'Refund - cold toast', 'refund');

  db.prepare('INSERT INTO merchants (name, owner_user_id, webhook_url, api_key) VALUES (?,?,?,?)')
    .run('Teh Tarik Co', 3, 'https://hooks.tehtarik.co/kopipay', 'kp_live_mrc_9d2f71c0a4be4e1f');
  db.prepare('INSERT INTO merchants (name, owner_user_id, webhook_url, api_key) VALUES (?,?,?,?)')
    .run('Hawker Bros', 3, 'https://hawkerbros.sg/webhooks/pay', 'kp_live_mrc_51aa0be77c93d210');
}

module.exports = { db, init, hashPassword };
