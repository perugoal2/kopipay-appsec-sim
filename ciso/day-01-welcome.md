**From:** Rachel Goh, CISO
**To:** Lead AppSec Architect
**Subject:** Welcome, and what I need from you in the next 4 weeks

Welcome aboard. Glad you're here. I'll be blunt about where we are, because you'll find out anyway.

**The situation**
- We're a MAS-licensed payments company with 1.2M users, and no one has owned application security since Ravi left in March.
- The 2025 pentest found 3 criticals. Engineering says they're fixed. Farah can't prove it, and I'm not convinced.
- Kaya, our AI support agent, can look up customers and issue refunds. It goes GA to every customer in about 6 weeks. Nobody has threat-modelled it.
- After a competitor's wallet-takeover incident, the board asked me "could that be us?". I couldn't answer with evidence. I want to be able to next time.

**What I need**
1. **Week 1:** an evidence-based baseline (SAMM, DSOMM) and the top risks, in a form I can take to the risk committee.
2. **Week 2:** threat models and verification of our two most dangerous systems: payments-api and Kaya.
3. **Week 3:** guardrails in the pipeline that engineering will *keep*. Marcus has been burned before.
4. **Week 4:** a programme: SDLC, champions, metrics, a roadmap, and something I can show MAS.

**How I work**
- Daily 15-min standup. Show me what you did, tell me what's blocking you.
- I care about **"so what"**. A CWE number means nothing to the board. "Any customer can see any other customer's NRIC and balance" does.
- Evidence over opinion. If someone tells you "we do X", find the artifact.
- Don't build a ticket factory. If you drop 80 findings on the squads, they'll ignore all of them.
- You'll get pushback, especially from Priya and Marcus. That's healthy. Win them over with data and low-friction proposals.
- I'll back you on anything that's evidence-based and risk-prioritised.

Start with Day 1 in the plan. See you at standup tomorrow.

Rachel
