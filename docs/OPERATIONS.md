# NEXORA Operations

## Operating principles

1. ChatGPT + Codex act as the intelligence and command centre.
2. Supporting platforms perform bounded execution, storage, research, publishing, and deployment tasks.
3. Keep all ten divisions represented in the operating model; activation status is tracked separately from division existence.
4. Do not claim a workflow is operational until its trigger, integrations, successful run, error handling, and audit trail have been verified.

## Approval gates

A human must approve:
- First-contact sales outreach and follow-up campaigns.
- Public social posts and advertisements.
- Client quotes, contracts, scope changes, and delivery commitments.
- Final delivery to a client.
- Any payment, refund, transfer, or other financial action.

## Credentials

- Never place credentials in source files, commits, logs, or issue descriptions.
- Use Cloudflare secrets, GitHub Actions secrets, or the relevant provider's secret store.
- Rotate any credential that has been exposed in workflow source or logs.
- Use least-privilege permissions.

## Evidence required for production status

For each automation, record:
- Trigger and schedule.
- Connected account and permission scope.
- Successful end-to-end run ID and timestamp.
- Output artifact or external action reference.
- Failure and retry behavior.
- Human approval evidence where applicable.

## Runtime claims

The desired operating target is eight hours per day. This is a target, not a guarantee. Actual runtime depends on configured schedules, provider quotas, successful runs, and service availability. Do not claim unattended runtime until schedule and run evidence are available.
