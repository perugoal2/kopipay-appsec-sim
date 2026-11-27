const express = require('express');
const cors = require('cors');
const { init } = require('./db');
const { auth } = require('./middleware/auth');
const { PORT } = require('./config');

init();

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '10mb' }));

app.get('/health', (req, res) => res.json({ status: 'ok', version: '2.3.1', node: process.version }));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', auth, require('./routes/users'));
app.use('/api/accounts', auth, require('./routes/accounts'));
app.use('/api/transactions', auth, require('./routes/transactions'));
app.use('/api/merchants', auth, require('./routes/merchants'));
app.use('/api/admin', require('./routes/admin'));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message, stack: err.stack });
});

app.listen(PORT, () => console.log(`payments-api listening on :${PORT}`));
