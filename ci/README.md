# CI/CD (as-is)

`build-and-deploy.yml` is KopiPay's current GitHub Actions pipeline, copied from `.github/workflows/` in the production monorepo.

It lives in `ci/` in this sim repo **on purpose** so it doesn't actually execute on your GitHub account. When you build the hardened pipeline (Week 3), you may put a *secured* version under `.github/workflows/` and let it run for real.
