# Connecting GitHub to Cloudflare

The repository is the version-controlled source for the NEXORA Core API. Cloudflare Workers runs the deployed API and binds the existing D1 and KV resources.

## One-time GitHub configuration

In GitHub repository Settings:
1. Open Secrets and variables → Actions.
2. Add repository secret `CLOUDFLARE_API_TOKEN` with a Cloudflare API token scoped to this account and the existing Worker.
3. The Cloudflare account ID is already set in the deployment workflow; it does not need to be added as a GitHub variable.

Never paste the API token into chat, source files, commits, or workflow logs.

## Deploy

Open Actions → Deploy NEXORA Core API → Run workflow. The workflow is manual by design until the deployment is tested and approved.

## Existing resources

- Worker: `nexora-core-api`
- D1: `nexora-core`
- KV binding: `NEXORA_CONFIG`
- D1 binding: `NEXORA_DB`
- Secret binding: `NEXORA_SYNC_TOKEN`

The existing D1 schema is already provisioned. Do not run an initial schema migration against the live database.

## Post-deployment checks

Check:
- `/health`
- `/api/status`
- Authorized POST requests to each `/api/sync/*` endpoint using real, stable record IDs.

The `NEXORA_SYNC_TOKEN` secret is managed in Cloudflare and is not stored in GitHub. Confirm it remains present after deployment.

## Rollback

Use Cloudflare Workers → Deployments to roll back to the previous known-good version if the new deployment fails validation.
