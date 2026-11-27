# 1:1 notes — Jun Hao Tan (Lead, Core Squad, payments-api) — 5 Sep 2026

- payments-api started 2021 (Daniel wrote v1). Express, now ~40k LOC in prod repo. The repo in the sim is a trimmed copy.
- Auth: JWT, "secret is in the k8s yaml". Tokens last 30 days because "the mobile app team complained about logouts".
- AuthZ: "Each route checks it." No central authorization layer. Admin checks in a middleware.
- Code review: 1 approver, focus on functionality. No security checklist. "If something looks weird someone usually says something."
- Testing: unit tests ~35% coverage. No security tests. QA does manual testing on staging.
- Dependencies: Dependabot was enabled in 2024 but "it opened 200 PRs and we turned it off". Last bulk upgrade: "maybe last year".
- Threat model: never done one for payments-api. Heard of STRIDE.
- Pentest findings: "We fixed the criticals from 2025, I think. The rest are in Jira." (see `history/security-backlog.md`)
- Known worries (his words): "the transfer endpoint is old and gnarly", "we log a lot of stuff for debugging".
- Incident: Feb 2026 a customer reported seeing someone else's transaction history in the app; "couldn't reproduce, closed".
