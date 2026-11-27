# payments-api

KopiPay core wallet + transfer API. Owned by **Core Squad** (lead: Jun Hao Tan).

```bash
npm install
npm start            # :3000, creates kopipay.db with seed data on first run
```

Node 22+ required (uses built-in `node:sqlite`).

## Endpoints (from the Postman collection, not complete)

| Method | Path | Notes |
|---|---|---|
| POST | /api/auth/register | |
| POST | /api/auth/login | returns JWT |
| GET | /api/users/me | |
| PATCH | /api/users/me | edit profile |
| GET | /api/accounts | my accounts |
| GET | /api/accounts/:id | account detail |
| POST | /api/accounts/:id/transfer | `{to_account, amount, memo}` amount in cents |
| GET | /api/transactions?account_id=&search= | history |
| POST | /api/transactions/topup | card top-up |
| GET | /api/merchants/:id | |
| POST | /api/merchants/webhook/test | `{url}` |
| * | /api/admin/* | ops + Kaya |

Seed logins: `alice@example.com / alice123`, `bob@example.com / password1`.
