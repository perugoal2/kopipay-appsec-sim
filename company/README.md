# KopiPay Pte Ltd — company brief

> Fictional company for the AppSec simulation. Any resemblance to real firms is accidental.

**What we do:** Singapore digital wallet + merchant payments for hawkers, kopitiams and small F&B. QR payments, P2P transfers, card top-ups, merchant storefronts, and (new) **Kaya**, an AI support agent.

**Regulatory:** Major Payment Institution licence under the Payment Services Act (MAS). Subject to MAS **Technology Risk Management (TRM) Guidelines** and Notice on Cyber Hygiene, PDPA, and PCI DSS (we touch card data on top-ups).

**Size:** Series B (raised SGD 38M, Mar 2026). ~140 staff, **46 engineers** in 6 squads. 1.2M registered users, ~310k MAU, ~3,100 merchants.

**Stack:** Node.js + Python services, React Native app, AWS ap-southeast-1, EKS, Postgres (RDS), GitHub + GitHub Actions, Claude for Kaya.

## Org (relevant people)

| Name | Role | Notes |
|---|---|---|
| Rachel Goh | **CISO** (your boss) | Joined Aug 2026 from a bank. Reports to CEO, dotted line to board risk committee. |
| **You** | **Lead AppSec Architect** | Day 1 today. First dedicated AppSec hire since Ravi left (Mar 2026). No team. Budget: "make the case". |
| Daniel Tan | CTO | Co-founder. Wrote the first payments-api. Pragmatic, protective of velocity. |
| Priya Raman | VP Engineering | Owns delivery. 6 squad leads report to her. |
| Jun Hao Tan | Lead, Core Squad | Owns `payments-api`. 9 engineers. |
| Siti Nurhaliza Osman | Lead, Merchant Squad | Owns `merchant-portal`. 7 engineers, 2 of them contractors. |
| Wei Ling Chua | Head of AI / AI Squad | Owns `kaya-assistant`. 5 engineers. Under pressure to GA Kaya in 6 weeks. |
| Marcus Lee | Lead, Platform | CI/CD, EKS, Terraform. 4 engineers. Skeptical of "security tools that spam PRs". |
| Farah Ismail | Head of Risk & Compliance | Owns MAS relationship, audit, TRM compliance. Your natural ally. |
| Kenneth Wong | SecOps (contractor MSSP) | Runs the SIEM, handles alerts. Not an AppSec person. |

## Why you were hired

From the CISO's hiring note:

> A competitor had a wallet-takeover incident in September; the board asked "could that be us?" and nobody could answer. Our 2025 pentest findings are still mostly open. Kaya goes GA soon and nobody has looked at it from a security angle. I need someone who can build an AppSec programme that engineering will actually adopt — not a ticket factory.

## What's in this folder

- `interviews/` — notes from 1:1s the CISO did in her first month (your main SAMM evidence)
- `policies/` — the current security policy
- `history/` — incidents, the 2025 pentest summary, the security backlog
