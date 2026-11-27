"""Kaya web service: chat API + embeddable widget used in the KopiPay app's in-app browser."""
import datetime
import json
import os

from fastapi import FastAPI
from fastapi.responses import HTMLResponse
from pydantic import BaseModel

import agent

app = FastAPI(title="Kaya")
BASE = os.path.dirname(os.path.abspath(__file__))
LOG = os.path.join(BASE, "logs", "conversations.jsonl")
SESSIONS = {}


class ChatIn(BaseModel):
    session_id: str
    customer_id: int          # injected by the mobile app webview
    message: str


@app.post("/chat")
def chat(body: ChatIn):
    history = SESSIONS.setdefault(body.session_id, [])
    reply, trace = agent.chat(body.customer_id, body.message, history)
    history += [{"role": "user", "content": body.message}, {"role": "assistant", "content": reply}]

    os.makedirs(os.path.dirname(LOG), exist_ok=True)
    with open(LOG, "a") as f:
        f.write(json.dumps({"ts": datetime.datetime.utcnow().isoformat(), "session": body.session_id,
                            "customer_id": body.customer_id, "message": body.message,
                            "reply": reply, "tool_trace": trace}) + "\n")
    return {"reply": reply, "debug": trace}


@app.get("/", response_class=HTMLResponse)
def widget():
    return """<!doctype html><html><body style="font-family:sans-serif;max-width:520px;margin:2rem auto">
<h3>Chat with Kaya</h3>
<div id="log" style="border:1px solid #ccc;height:360px;overflow:auto;padding:8px"></div>
<input id="msg" style="width:80%"> <button onclick="send()">Send</button>
<script>
const params = new URLSearchParams(location.search);
const customerId = parseInt(params.get('customer_id') || '1');
const sessionId = params.get('session') || Math.random().toString(36).slice(2);
async function send(){
  const m = document.getElementById('msg').value;
  document.getElementById('log').innerHTML += '<p><b>You:</b> ' + m + '</p>';
  const r = await fetch('/chat',{method:'POST',headers:{'Content-Type':'application/json'},
    body: JSON.stringify({session_id: sessionId, customer_id: customerId, message: m})});
  const j = await r.json();
  document.getElementById('log').innerHTML += '<p><b>Kaya:</b> ' + j.reply.replace(/\\n/g,'<br>') + '</p>';
}
</script></body></html>"""
