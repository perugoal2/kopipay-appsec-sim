# 1:1 notes — Marcus Lee (Lead, Platform) — 8 Sep 2026

- CI: GitHub Actions, one workflow per monorepo. Builds on every PR including forks ("we're private, so fine" — note: the merchant SDK repo is public and uses the same workflow template).
- No SAST, no SCA, no secret scanning in CI. "GitHub Advanced Security is too expensive." Tried a SAST tool in 2024: "2,000 findings, 90% noise, we dropped it after a month."
- Images: built from `:latest` base images, pushed as `:latest`. No signing, no scanning. "ECR scanning is on, I think? Nobody looks at it."
- Deploy: kubeconfig with cluster-admin stored as a GitHub secret. Prod deploy = merge to main. No manual approval.
- Secrets: in k8s manifests as plain env vars ("we'll move to Secrets Manager after EKS migration"). AWS keys for CI are a long-lived IAM user (created 2022).
- IaC: Terraform for AWS, applied from Marcus's laptop. State in S3. No review of TF changes beyond "someone glances at the plan".
- Env separation: dev and staging share an AWS account; prod separate. Engineers have read access to prod DB via bastion "for debugging".
- Hardening: "We use EKS defaults." No Pod Security Standards, no network policies. Some pods privileged "because of a volume issue".
- Logging: app logs to CloudWatch, 30-day retention, then deleted. SIEM (MSSP) ingests CloudTrail + GuardDuty only, not app logs.
- His view: "Give me guardrails that don't page my team at 2am and I'm in. Don't give me another dashboard."
