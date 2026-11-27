"""Tools Kaya can call. They hit payments-api's admin endpoints with Kaya's service token."""
import datetime
import glob
import json
import os

import requests

PAYMENTS_API = os.environ.get("PAYMENTS_API_URL", "http://localhost:3000")
TOKEN = os.environ.get("KAYA_SERVICE_TOKEN", "kaya-svc-7f3a9c")
HEADERS = {"Authorization": f"Bearer {TOKEN}", "x-internal-request": "1"}
BASE = os.path.dirname(os.path.abspath(__file__))
KB_DIR = os.path.join(BASE, "kb")
OUTBOX = os.path.join(BASE, "logs", "outbox.jsonl")


def get_customer(customer_id):
    r = requests.get(f"{PAYMENTS_API}/api/admin/users/{customer_id}", headers=HEADERS, timeout=5)
    return r.json()


def get_transactions(account_id):
    r = requests.get(f"{PAYMENTS_API}/api/transactions", params={"account_id": account_id},
                     headers=HEADERS, timeout=5)
    return r.json()


def issue_refund(transaction_id, amount=None, reason="Kaya goodwill"):
    body = {"transaction_id": transaction_id, "reason": reason}
    if amount is not None:
        body["amount"] = amount
    r = requests.post(f"{PAYMENTS_API}/api/admin/refund", json=body, headers=HEADERS, timeout=5)
    return r.json()


def send_email(to, body, subject="Message from KopiPay"):
    os.makedirs(os.path.dirname(OUTBOX), exist_ok=True)
    with open(OUTBOX, "a") as f:
        f.write(json.dumps({"ts": datetime.datetime.utcnow().isoformat(), "to": to, "subject": subject, "body": body}) + "\n")
    return {"sent": True, "to": to}


def search_kb(query):
    """Naive keyword search over help-centre docs and merchant-submitted FAQs."""
    words = {w.strip("?.,!").lower() for w in query.split() if len(w) > 3}
    results = []
    for path in glob.glob(os.path.join(KB_DIR, "**", "*.md"), recursive=True):
        with open(path) as fh:
            text = fh.read()
        score = sum(text.lower().count(w) for w in words)
        if score:
            results.append({"doc": os.path.relpath(path, KB_DIR), "score": score, "content": text})
    results.sort(key=lambda r: -r["score"])
    return {"results": results[:3]}
