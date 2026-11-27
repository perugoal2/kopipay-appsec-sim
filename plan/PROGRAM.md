# The 20-day programme

**Timebox: 60–90 min a day.** Your real job search comes first. If a day runs over, stop, write down where you are in `.sim/progress.md`, and carry on tomorrow. A real AppSec architect never finishes everything either: deciding what to skip is part of the job.

Each day has:
- **Brief:** what the CISO wants
- **Deliverable:** the file to create under `deliverables/`
- **Done when:** the bar you're graded against
- **Hints:** open them only if you're stuck. Try for 20 minutes first.
- **Interview angle:** the question this day prepares you for

Days marked **⚡ INJECT** have a surprise event. On that day, ask the CISO for your standup and she'll reveal it (or run `./sim/reveal.sh <day>`).

---

## Week 1: Get the lay of the land (baseline)

### Day 1: Asset inventory and system context
**Brief:** "You can't protect what you can't see. Before you assess anything, tell me what we have, what data sits where, and who owns it."
**Deliverable:** `deliverables/w1/01-asset-inventory.md` plus a level-0 data-flow diagram (Mermaid is fine)
**Done when:**
- Every app, data store, external integration and pipeline is listed, with an owner
- Data is classified (e.g. card data, NRIC/PII, credentials, financial transactions)
- You've named the **crown jewels** (top 3 assets) and the internet-facing attack surface
- The DFD shows the trust boundaries (internet / cluster / AWS / third parties)

<details><summary>Hints</summary>

- Sources: `company/README.md`, the app READMEs, `docker-compose.yml`, `infra/`, `ci/`.
- Don't forget non-obvious "assets": the CI pipeline and its secrets, the KB that feeds Kaya, the Anthropic API, the merchant-submitted content, logs.
- Card data appears somewhere it shouldn't. Where does a PAN travel in `payments-api`?
</details>

**Interview angle:** "You join as the first AppSec architect. What do you do in your first 30 days?"

---

### Day 2: OWASP SAMM assessment, part 1 (Governance + Design)
**Brief:** "The board wants a maturity baseline. Use SAMM v2. Score from evidence, not from what people tell you they do."
**Deliverable:** `deliverables/w1/02-samm-assessment.md` (start from `templates/samm-assessment.md`)
**Done when:**
- All 6 practices in Governance and Design are scored per stream (A/B) at 0 / 0.25 / 0.5 / 1 per level, using the SAMM questions
- Every score cites evidence (a file, an interview line). "Priya said so" is not evidence when the leads contradict her.
- You've noted where interviewees **contradict each other**

<details><summary>Hints</summary>

- Use the official questionnaire: owaspsamm.org → Assessment, or the SAMM Toolbox spreadsheet.
- Watch for "we do threat modelling for big features" from leadership vs "never done one" from the people building things.
- A policy that says "follow OWASP" with no standard, training or verification behind it scores very low.
</details>

**Interview angle:** "How do you measure the maturity of an AppSec programme?"

---

### Day 3: SAMM part 2 (Implementation, Verification, Operations) ⚡ INJECT
**Brief:** Finish the assessment. Produce the scorecard. Propose a **12-month target** for each practice.
**Deliverable:** finish `02-samm-assessment.md` + reply to the inject in `deliverables/w1/03-inject-response.md`
**Done when:**
- All 15 practices are scored, with an overall scorecard table
- Targets are **risk-based and realistic** for a 46-engineer fintech with one AppSec person. Not "3 everywhere".
- Each target has a one-line "why this matters for KopiPay"

<details><summary>Hints</summary>

- Set targets by regulator (MAS TRM), threat (wallet takeover, AI agent abuse) and what's achievable with one person plus champions.
- Secure Build and Defect Management usually give the fastest return. Strategy & Metrics matters for getting budget.
</details>

**Interview angle:** "How do you prioritise when everything is red?"

---

### Day 4: DevSecOps maturity (OWASP DSOMM) baseline
**Brief:** "SAMM is the programme view. Now look at the pipeline and the platform. Where are we on DSOMM, and what are the quick wins?"
**Deliverable:** `deliverables/w1/04-dsomm-baseline.md`
**Done when:**
- Covers the DSOMM dimensions (Build & Deployment, Culture & Organisation, Implementation, Information Gathering, Test & Verification), each with a current level and evidence from `ci/`, `infra/` and the Dockerfiles
- At least **10 concrete pipeline/platform findings** (e.g. `pull_request_target` misuse)
- A top-5 quick-wins list (high impact, low effort, low friction for Marcus)

<details><summary>Hints</summary>

- dsomm.owasp.org has the activity matrix.
- Read `ci/build-and-deploy.yml` line by line. What can a fork PR author do? What does `${{ github.event.pull_request.title }}` inside `run:` allow?
- `curl | bash` from someone else's repo inside the prod deploy job…
- Terraform: who can reach the database? Is it encrypted? Backed up?
</details>

**Interview angle:** "Walk me through how you'd secure a CI/CD pipeline."

---

### Day 5: State of AppSec brief + risk register
**Brief:** "Friday. I have the risk committee on Monday. Give me one page I can read in 3 minutes, plus a risk register I can track."
**Deliverable:** `deliverables/w1/05-state-of-appsec.md` (max 1 page) + `deliverables/risk-register.csv` (from template)
**Done when:**
- Top 5 risks in **business language** (impact on customers, money, the MAS licence), not CWE IDs
- A 90-day plan with 3 workstreams at most
- What you need from her (decisions, budget, air cover)
- Risk register: likelihood × impact, owner, treatment, target date

**Interview angle:** "How do you communicate AppSec risk to executives?" 📌 *Write your first STAR story in `deliverables/star-stories.md`.*

---

## Week 2: Threat model and review (Design + Verification)

### Day 6: Threat model for payments-api
**Brief:** "Our money moves through this. I want a proper threat model I could show MAS."
**Deliverable:** `deliverables/w2/06-threat-model-payments-api.md` (from `templates/threat-model.md`)
**Done when:**
- Level-1 DFD with trust boundaries
- STRIDE per element / per interaction, **plus business-logic threats** (fraud, money creation, double spend)
- Threats ranked, each with a mitigation and whether it's **present / partial / missing** in the code
- Assumptions and out-of-scope items are stated

<details><summary>Hints</summary>

- The question to ask is "how could someone create money or steal money", not only "where's the XSS".
- Look at the order of operations in `/transfer`: validate, then await, then write. What happens with 20 parallel requests? With a negative amount?
- Who can call `/api/admin/*`, and how is that decided?
</details>

**Interview angle:** "Threat model a payments API for me, on the whiteboard, in 20 minutes." *(This is literally what the SIA panel said the role is mostly about.)*

---

### Day 7: Secure code review of payments-api against ASVS
**Brief:** "Verify the threat model against the code. Use ASVS L2 for the chapters that matter."
**Deliverable:** `deliverables/w2/07-asvs-payments-api.csv` (from template) + findings in `deliverables/findings/` (one file per finding, from `templates/finding.md`)
**Done when:**
- ASVS 5.0 requirements are assessed for: authentication, session/token management, authorisation, validation/encoding, API, logging, configuration
- **At least 10 distinct findings**, each with file:line, CWE, severity (CVSS 4.0 or a risk rating you can justify), a PoC (curl is fine) and the fix
- Run the app and **prove** at least 5 of them

<details><summary>Hints</summary>

- `npm install && npm start` in `apps/payments-api` (Node 22+).
- Pattern hunting: string-built SQL, `_.merge(…, req.body)`, routes without an ownership check, any header the client controls being trusted.
- The 2025 pentest says PT-01 (IDOR) is "fixed". Is it? *Variant analysis.*
- Read the logs while you test.
</details>

**Interview angle:** "How do you do a secure code review on a codebase you've never seen?"

---

### Day 8: Bug bounty report triage ⚡ INJECT
**Brief:** Revealed at standup.
**Deliverable:** `deliverables/w2/08-bounty-triage.md`
**Done when:** you've validated the report, scored it, done variant analysis, drafted the reply to the researcher and the internal comms, and set a fix SLA.

**Interview angle:** "A researcher emails you a critical bug and threatens to go public. Walk me through the next 48 hours."

---

### Day 9: Threat model for Kaya, the AI agent ⭐ your differentiator
**Brief:** "Wei Ling wants 'the 5 things that would get us in the news' before GA. Give her that, backed by a real threat model."
**Deliverable:** `deliverables/w2/09-threat-model-kaya.md` + `deliverables/w2/09-kaya-top5.md` (1 page for Wei Ling)
**Done when:**
- The agent architecture is mapped: user → webview → Kaya → LLM → tools → payments-api admin → data; KB ingestion from merchants
- Threats mapped to **OWASP Top 10 for LLM Applications (2025)** and to agentic threats (OWASP Agentic AI threats & mitigations: tool misuse, excessive agency, identity/privilege compromise, memory/context poisoning)
- You've **demonstrated at least 3 attacks** against the running mock (direct prompt injection, indirect injection via the KB, cross-customer data access, the refund limit bypass, XSS via model output…) with evidence
- Mitigations are **architectural** (identity propagation, tool-level authz, human-in-the-loop on money movement, output encoding, content provenance), not "add more to the system prompt"

<details><summary>Hints</summary>

- Run payments-api, then `uvicorn app:app --port 8000` in `apps/kaya-assistant`. No API key needed; the MockLLM is deliberately over-compliant so attacks are repeatable. If you have a Claude API key, try the same attacks on the real model and compare.
- Read *every* file in `kb/`, including the HTML comments.
- Where is the "SGD 50 limit" enforced? Where *should* it be?
- Whose identity does Kaya use when it calls payments-api? Where does `customer_id` come from?
- What lands in `logs/`? For how long? Who can read it?
</details>

**Interview angle:** "How would you secure an LLM agent that can move money?" *(Agoda Staff AI Security, AWS Secure AI SA, Dyson.)*

---

### Day 10: merchant-portal triage review + Friday findings readout
**Brief:** "You have 60 minutes for the portal. You won't find everything, so find what matters. Then give the squad leads a readout they'll act on."
**Deliverable:** `deliverables/w2/10-merchant-portal-findings.md` + `deliverables/w2/10-findings-readout.md` (for squad leads)
**Done when:**
- Time-boxed review: top findings with PoCs, mapped to the **open pentest items**. Which "open" items are still exploitable? Is anything worse than the pentest said?
- Readout: findings grouped **by squad**, with severity, fix guidance a developer can follow, and a proposed SLA per severity

<details><summary>Hints</summary>

- `pip install flask && python app.py` (or Docker for the pinned versions).
- Merchants "love" four features. Each one is a bug.
- "Flask auto-escapes, right?" Check every place that sidesteps it.
- The May 2026 storefront redirect incident: what was the real root cause?
</details>

**Interview angle:** "How do you get developers to actually fix security findings?" 📌 *STAR story #2.*

---

## Week 3: Shift left without slowing down (Implementation)

### Day 11: Pipeline security architecture (ADR)
**Brief:** "Marcus tried SAST once and got 2,000 findings. Design something that won't fail the same way."
**Deliverable:** `deliverables/w3/11-adr-pipeline-security.md`
**Done when:**
- Tools mapped to stages: pre-commit / PR / main / image / deploy / runtime (secrets, SAST, SCA, IaC, container, DAST, signing/SBOM)
- **Blocking vs advisory policy** per severity and per stage, plus how new findings differ from the existing backlog (baseline/diff-only)
- A rollout plan (one squad first), a noise budget, and an owner for triage
- The tool choice is justified (open-source first: Semgrep, gitleaks/trufflehog, Trivy/Grype, OSV-Scanner, Checkov/tfsec, ZAP, Syft/Cosign)

**Interview angle:** "How do you introduce security tooling without killing developer velocity?"

---

### Day 12: Build the secure pipeline
**Brief:** "Make it real."
**Deliverable:** `.github/workflows/security.yml` (this one runs for real on your repo) + `deliverables/w3/12-ci-hardening.md` (a diff/notes on what you changed in `ci/build-and-deploy.yml`)
**Done when:**
- The workflow runs gitleaks, Semgrep, Trivy (fs + config) and Checkov on PRs, uploads SARIF, and fails **only** on new criticals/highs
- The original pipeline is fixed: no `pull_request_target` with a PR checkout, no script injection, least-privilege `permissions:`, actions pinned to SHAs, **OIDC to AWS instead of static keys**, image tags = commit SHA, a prod environment with approval, no `curl | bash`

<details><summary>Hints</summary>

- GitHub docs: "Security hardening for GitHub Actions" and "Configuring OpenID Connect in Amazon Web Services".
- Semgrep: start with `p/default` + `p/owasp-top-ten`, then tune.
- Look at `github/codeql-action/upload-sarif` for results in the Security tab.
</details>

---

### Day 13: Triage the scanner output ⚡ INJECT
**Brief:** Your scanners just produced a few hundred findings. Plus a surprise at standup.
**Deliverable:** `deliverables/w3/13-triage.md`
**Done when:**
- Findings are deduped and mapped to your manual findings. What did the tools **miss** that you found by hand, and why?
- False positives are justified, and suppressions are documented the right way (inline with a reason, not by deleting the rule)
- The inject is answered with **reachability analysis**, not just CVSS

**Interview angle:** "A critical CVE drops in a library you use. What do you do?"

---

### Day 14: Fix-it day: secure fixes + security regression tests
**Brief:** "Findings don't reduce risk. Fixes do. Show the squads what good looks like."
**Deliverable:** a branch/PR with fixes in `apps/payments-api` + `deliverables/w3/14-fixes.md` + one custom Semgrep rule in `security/semgrep/`
**Done when:**
- At least 4 vulns are fixed **properly**: central authorisation (ownership check middleware or a policy function), parameterised queries, a mass-assignment allowlist, atomic transfer (DB transaction + amount validation), and maybe SSRF egress control
- Each fix has a test in `test/` that **fails before and passes after** (`node --test`)
- The custom Semgrep rule catches the BOLA or SQLi pattern across the repo

**Interview angle:** "Give me an example of a fix you designed that eliminated a class of bugs."

---

### Day 15: Harden the platform + Kaya least privilege
**Brief:** "Close the doors behind the apps."
**Deliverable:** fixed `infra/k8s/*.yaml`, `infra/terraform/main.tf`, Dockerfiles + `deliverables/w3/15-platform-hardening.md`
**Done when:**
- k8s: Pod Security Standards (restricted), non-root, read-only root FS, dropped capabilities, resource limits, NetworkPolicies (default deny), secrets out of manifests (External Secrets / Secrets Manager), no cluster-admin for Kaya
- Terraform: private DB, encryption, backups, no 0.0.0.0/0, a least-privilege Kaya IAM role, the public bucket fixed (and a plan for how receipts *should* be served)
- Dockerfiles: pinned slim/distroless base, non-root user, no `.env` baked in, `.dockerignore`
- Checkov/Trivy config scans go clean or have justified exceptions

**Interview angle:** 📌 *STAR story #3: "Tell me about a time you reduced risk across the platform."*

---

## Week 4: Make it a programme (Governance + Operations)

### Day 16: Incident ⚡ INJECT
**Brief:** Revealed at standup. You're the AppSec lead in the incident.
**Deliverable:** `deliverables/w4/16-incident/` (timeline, containment actions, scoping queries, comms drafts, blameless post-mortem)
**Done when:** contained within the sim's "first hour", scoped using the logs you have (and the ones you *don't*), the regulatory notification question is answered, and the post-mortem names systemic causes, not people.

**Interview angle:** "Tell me about a security incident you handled."

---

### Day 17: Secure SDLC: requirements, tiering, risk acceptance
**Brief:** "Turn what you learned into how we build software from now on."
**Deliverable:** `deliverables/w4/17-secure-sdlc.md` + `deliverables/w4/17-risk-acceptance-process.md`
**Done when:**
- Apps are tiered by risk (e.g. Tier 1 = moves money or handles card/NRIC/AI-with-tools), with **ASVS level and activities per tier** (threat model when, pentest when, which gates)
- A "security definition of done" engineers can follow, plus security user stories / abuse cases for PRDs
- Risk acceptance: who can accept what severity, mandatory expiry, compensating controls, re-review. The PT-04 "accepted by email" should not survive this.

---

### Day 18: Security champions + metrics
**Brief:** "You're one person and we have 46 engineers. Scale yourself. And tell me how I'll know it's working."
**Deliverable:** `deliverables/w4/18-champions-charter.md` + `deliverables/w4/18-metrics.md`
**Done when:**
- Champions: selection, time allocation (agreed with Priya), training path, rituals, recognition, and what champions do vs what AppSec does
- Metrics: 6–8 metrics, each tied to a SAMM practice/outcome (e.g. MTTR by severity, % Tier-1 apps threat-modelled, % repos with scanning gates, recurring vuln classes, escaped defects found by the pentest). Avoid vanity metrics like "number of findings".

---

### Day 19: Regulator evidence pack + 12-month roadmap ⚡ INJECT
**Brief:** Revealed at standup.
**Deliverable:** `deliverables/w4/19-evidence-pack.md` + `deliverables/w4/19-roadmap.md`
**Done when:**
- The inject's request is answered with **evidence pointers** (files, pipeline runs, tests), mapped to the relevant MAS TRM 2021 sections. Look the sections up yourself.
- Honest gaps are flagged with dates (inspectors respect honesty more than "compliant" everywhere)
- Roadmap: SAMM current → target by quarter, headcount/budget ask with justification

---

### Day 20: Board/ExCo readout + retro
**Brief:** "Ten minutes in front of the CEO and board risk committee. Then let's talk about you."
**Deliverable:** `deliverables/w4/20-board-readout.md` (5 slides max, as markdown) + `deliverables/retro.md` + finalise `deliverables/star-stories.md`
**Done when:**
- The board deck covers: where we were, what changed (with numbers), the top residual risks, the ask, and the decision needed
- The retro covers what you'd do differently as a real hire
- 5 polished STAR stories, plus 3 resume bullets drawn from this sim (be honest that it's a self-directed simulation/lab)

---

## Stretch (only if you have spare time)

- DAST: run OWASP ZAP baseline against the running apps in CI
- SBOM with Syft + image signing with Cosign + admission policy (Kyverno)
- Redesign Kaya with per-user OAuth token propagation and a policy engine (OPA/Cedar) in front of tools
- Publish a sanitised version of your Kaya threat model on your GitHub (you planned to do this anyway)
