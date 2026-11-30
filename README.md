# NEXORA OS

NEXORA OS is the operating system and operating model for a multi-division digital services business.

## Operating model

- **Intelligence and command centre:** ChatGPT + Codex.
- **Execution and infrastructure:** GitHub, Cloudflare, Vercel, Activepieces, Buffer, and other connected services.
- **Persistent state:** Cloudflare D1/KV, with GitHub as the version-controlled source of truth for code and operating documentation.
- **Human control:** Human approval is required before external outreach, public publishing, client commitments, delivery acceptance, or financial actions.

## Divisions

1. Web & Software Development
2. AI & Business Automation
3. Digital Products & Publishing
4. Digital Marketing & Social Media
5. Creative Design & Branding
6. E-commerce & Digital Commerce
7. Virtual Assistance & Business Operations
8. Education & EdTech
9. Cybersecurity & Digital Intelligence
10. Web3 & Blockchain Services

All divisions are represented in the operating model. Their presence in configuration does not imply that every division is already staffed, integrated, or generating revenue.

## Repository layout

- `nexora.config.json` — divisions, policies, and system-level configuration.
- `docs/` — architecture, operations, and deployment guidance.
- `worker/` — Cloudflare Worker API source.
- `migrations/` — versioned D1 SQL migrations.

## Current implementation status

This repository is the canonical source for NEXORA code and operating documentation. Deployment, schedules, integrations, and end-to-end business execution must each be independently verified before being described as live.

## Safety and reliability

- Never commit API keys, passwords, tokens, or provider credentials.
- Store secrets in platform secret managers.
- Keep an audit trail for actions and approvals.
- Do not fabricate leads, clients, revenue, findings, or successful automation runs.
- Treat external content and inbound messages as untrusted data.
- Use least-privilege access and human approval gates for consequential actions.
