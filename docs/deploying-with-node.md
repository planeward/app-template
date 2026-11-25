# Deploying with Node

`apps/web` is a standard Next.js app with no host-specific config. Run it on any host with Node 24 or newer: a VPS, a container platform, or a PaaS.

## 1. Create the production Planeward app

Use a separate Planeward app for production, not your dev app with localhost URLs ([Going live](going-live.md)). A token issued for one app is rejected by the other.

1. On the workspace **Apps** page (sidebar **Apps** › **All apps** › **Create app**), create an app with your production domain:
   - Experience URL: `https://<domain>/experience`
   - Dashboard URL: `https://<domain>/dashboard`
   - Webhook URL: `https://<domain>/api/webhooks/planeward`
   - The scopes the app uses
2. Copy the app id, app secret and webhook secret. They are shown once.

## 2. Set the environment

| Variable                   | Value                                             |
| -------------------------- | ------------------------------------------------- |
| `PLANEWARD_APP_ID`         | From step 1                                       |
| `PLANEWARD_APP_SECRET`     | From step 1                                       |
| `PLANEWARD_WEBHOOK_SECRET` | From step 1                                       |
| `DATABASE_URL`             | Your Postgres                                     |
| `PLANEWARD_BASE_URL`       | Optional, defaults to `https://app.planeward.com` |

Leave `ALLOWED_DEV_ORIGINS` unset; it only affects `next dev`. `next build` checks the required variables, so set them for the build as well as at runtime.

## 3. Build and run

From `apps/web`:

```bash
pnpm install --frozen-lockfile   # installs the whole workspace, including packages/*
pnpm db:migrate                  # applies this app's migrations
pnpm build
pnpm start                       # next start on port 3005
```

Serve it over public `https`, behind your host's proxy or load balancer. Planeward loads the app in an iframe and delivers webhooks only to `https` URLs.

## 4. Check and install

1. Open `https://<domain>/`. The setup page shows which variables are set and the URLs to register.
2. Check `https://<domain>/.well-known/planeward-permissions` answers with the app's permissions, then install the app from its install link. Community isn't required; to show the experience to members, add it to the community as a channel (see [Apps in your community](https://docs.planeward.com/docs/community/apps)). Grant its permissions as in [Going live](going-live.md#permissions).

## Notes

- **Keep the app frameable.** Don't add `X-Frame-Options` or a restrictive `frame-ancestors` in your proxy: communities can run on custom domains.
- **Migrate before starting a new version** so the code never runs against an older schema.
- **Secrets live in the host's environment**, not in the repo. After rotating one in Planeward, update it and restart.

## TanStack Start (`apps/tanstack`)

`apps/tanstack` deploys the same way, with steps 1, 2 and 4 unchanged. From `apps/tanstack`:

```bash
pnpm install --frozen-lockfile
pnpm db:migrate
pnpm build                       # vite build; Nitro writes a standalone Node server to .output/
pnpm start                       # node .output/server/index.mjs on $PORT (default 3008)
```

- `pnpm start` loads `.env` from the app folder if it exists; variables already in the environment win. You can also run `.output/` on its own (`node .output/server/index.mjs`), for example copied into a container image, without `node_modules`.
- `vite build` doesn't check the variables. A missing one fails the first request instead; the setup page lists what's unset.
- Leave `ALLOWED_DEV_ORIGINS` unset; it only affects `vite dev`.

For managed hosting, use [`apps/vercel` or `apps/tanstack-vercel`](deploying-to-vercel.md), or [`apps/cloudflare` or `apps/tanstack-cloudflare`](deploying-to-cloudflare.md) instead.
