# 1:1 notes — Wei Ling Chua (Head of AI) — 10 Sep 2026

- Kaya: Claude-based support agent with tools (customer lookup, refunds, email, KB search). Beta with ~2,000 users since July. **GA to all users targeted for mid-January 2027.**
- Wins: deflects ~40% of support tickets in beta. CEO talks about it in investor updates.
- Guardrails: "We tell it in the system prompt to stay within policy, and we tested it with ~50 prompts." No red-teaming beyond that.
- Kaya calls payments-api admin endpoints with a service token "because the customer endpoints need a user JWT and the webview doesn't pass it".
- The webview passes `customer_id` in the URL. "It's inside our app so it's fine."
- KB: help-centre articles + merchant-submitted FAQs (merchants write them in the portal, synced nightly). No review of merchant FAQs.
- Logging: full conversation logs with tool calls, kept indefinitely "for fine-tuning later".
- Evaluation: weekly sample of 100 conversations reviewed for quality, not security.
- Asked if she's heard of OWASP Top 10 for LLM Applications: "Yes, saw a LinkedIn post." Not applied.
- Her view: "I want help, but I can't afford a 3-month security review. Tell me the 5 things that would actually get us in the news."
