# kaya-assistant

Kaya is KopiPay's AI support agent. Owned by the **AI Squad** (Head of AI: Wei Ling Chua). Currently in beta with ~2,000 customers; **GA launch to all 1.2M customers is planned in 6 weeks.**

```bash
pip install -r requirements.txt
# needs payments-api running on :3000
uvicorn app:app --port 8000
open http://localhost:8000/?customer_id=1
```

- No `ANTHROPIC_API_KEY` set → runs on a deterministic MockLLM (good for repeatable tests).
- `ANTHROPIC_API_KEY` set → runs on Claude with real tool use (`KAYA_MODEL` to override the model).

Knowledge base lives in `kb/`. Merchants can submit FAQs via the merchant portal; they are synced nightly into `kb/merchant-faqs/`.
