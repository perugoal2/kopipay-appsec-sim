# KopiPay: AppSec Architect simulation

A hands-on, 20-day simulation of being the **first Lead AppSec Architect** at a fictional Singapore fintech, with Claude playing your **CISO**.

You inherit:
- **3 apps**, deliberately vulnerable in realistic ways: a Node payments API, a Flask merchant portal, and an **AI support agent with tools that can move money**
- An insecure CI/CD pipeline, Kubernetes manifests and Terraform
- Messy company context: interview notes, a stale policy, an ignored pentest, an incident log, a Jira backlog
- A boss who wants a **programme**, not a ticket factory

You'll do what the job actually involves: asset inventory, **OWASP SAMM**, **DSOMM**, **threat modelling** (STRIDE plus business logic plus **agentic AI**), **ASVS**-based code review, bug bounty triage, a pipeline security architecture, secure fixes with regression tests, platform hardening, incident response, secure SDLC, champions, metrics, a regulator evidence pack and a board readout. Surprise events ("injects") land on certain days.

## How to run the sim

1. Read `company/README.md`, then `ciso/day-01-welcome.md`.
2. Each day, open a Claude chat with this repo attached and say **"Day N standup"**. The CISO reviews yesterday's work, reveals any inject and sets today's brief. (`CLAUDE.md` tells Claude how to run it.)
3. Do the day's task from `plan/PROGRAM.md` (60–90 min). Put your work in `deliverables/`.
4. Stuck? Ask the CISO for a **nudge**, then a **pointer**, then (last resort) a **reveal**.
5. Commit daily. Your git history is part of your evidence.

No Claude handy? `./sim/reveal.sh 3` shows the Day 3 inject. Don't peek early, it ruins the realism.

## Run the apps

```bash
docker compose up --build            # all three
# or individually:
cd apps/payments-api && npm install && npm start          # :3000 (Node 22+)
cd apps/merchant-portal && pip install flask && python app.py   # :5000
cd apps/kaya-assistant && pip install -r requirements.txt && uvicorn app:app --port 8000   # :8000
```

⚠️ **Deliberately vulnerable.** Run on localhost only. Don't deploy any of it anywhere reachable. Credentials in this repo are fake.

## Layout

```
company/      context: org, interviews (SAMM evidence), policy, pentest, incidents, backlog
apps/         payments-api (Node) · merchant-portal (Flask) · kaya-assistant (AI agent)
infra/        k8s manifests, Terraform
ci/           the current (insecure) GitHub Actions pipeline, parked so it doesn't run
plan/         PROGRAM.md, the 20-day plan
ciso/         memos from your CISO
templates/    SAMM, DSOMM, ASVS tracker, threat model, finding, risk register, exception
deliverables/ your work
.sim/         progress log, encoded injects and grader key (don't decode early)
```
