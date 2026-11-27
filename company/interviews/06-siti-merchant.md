# 1:1 notes — Siti Nurhaliza Osman (Lead, Merchant Squad) — 15 Sep 2026

- merchant-portal: started as a 2022 hackathon project, "never properly rewritten". Flask. 2 contractors do most feature work.
- Features merchants love: rich-text product descriptions, custom receipt footers ("they put promo codes and their shop name"), logo upload, settings backup/restore between outlets.
- Security: "We use Flask so templates are auto-escaped, right?"
- No CSRF protection she knows of. Sessions are Flask cookie sessions.
- Runs with debug on in staging; "not sure about prod — the Dockerfile just runs app.py".
- Python version: 3.8 base image. Upgrading "is on the list".
- Merchant FAQ feature (feeds Kaya) shipped in August, built by a contractor in 2 days.
- Her view: very open to help, wants "a checklist my contractors can follow".
