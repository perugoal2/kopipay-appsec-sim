# Threat model: <system>

Version · Author · Date · Reviewers

## 1. Scope and context
- What it does, who uses it, business criticality
- In scope / out of scope
- Assumptions (state them, they're where threat models go wrong)

## 2. Assets
| Asset | Classification | Why it matters |
|---|---|---|

## 3. Architecture / DFD (level 1)
```mermaid
flowchart LR
  user((Customer)) -->|HTTPS| api[payments-api]
  %% mark trust boundaries with subgraphs
```

## 4. Entry points and trust boundaries
| Entry point | Trust boundary crossed | Authn | Authz |
|---|---|---|---|

## 5. Threats
Method: STRIDE per element + abuse cases (business logic). For AI systems add OWASP LLM Top 10 (2025) + agentic threats.

| ID | Element / flow | Category | Threat (attacker, action, impact) | Likelihood | Impact | Risk | Existing control | Status (present/partial/missing) | Mitigation | Owner |
|---|---|---|---|---|---|---|---|---|---|---|

## 6. Abuse cases
- As a malicious customer, I want to … so that …

## 7. Top risks and recommendations
1.

## 8. Open questions / follow-ups
