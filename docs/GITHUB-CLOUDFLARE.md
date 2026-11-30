# GitHub to Cloudflare deployment

GitHub is the source of truth for the NEXORA Core Worker. The GitHub Actions workflow deploys changes to the existing Worker when Worker source or Wrangler configuration changes on main. It can also be run manually.

## Required GitHub Actions secrets

In **Settings → Secrets and variables → Actions**, add:

- `CLOUDFLARE_API_TOKEN`: a Cloudflare API token scoped to this account, with Workers Scripts edit permission and the resource-read permissions Wrangler requires for the referenced D1 and KV bindings.
- `CLOUDFLARE_ACCOUNT_ID`: the Cloudflare account ID.

Never commit these values or paste the API token into chat.

The existing `NEXORA_SYNC_TOKEN` remains a Cloudflare Worker secret and is not copied into GitHub.

## Verify deployment

After the first successful Actions run, check `/health` and `/api/status`. Verify authenticated sync only with an explicitly approved test record. This deployment pipeline does not enable scheduled business automation.
