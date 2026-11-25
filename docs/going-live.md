# Going live on Planeward

The [emulator](../README.md#quickstart) covers most of development. When you want real members and data, register the app on hosted Planeward (`https://app.planeward.com`). You do that twice:

| Planeward app             | URLs                                          | Installed in                        |
| ------------------------- | --------------------------------------------- | ----------------------------------- |
| Dev, e.g. "My App (dev)"  | `http://localhost:3005/...` on your machine   | Only your own workspace             |
| Production, e.g. "My App" | Your deployed domain (`https://<domain>/...`) | Any workspace with the install link |

Use a separate Planeward app for each environment. Viewer tokens are checked against `PLANEWARD_APP_ID` (`aud`), so a token issued for one app fails on the other with `PlanewardTokenAudienceError`.

Planeward's own guide to this is [Testing your app](https://docs.planeward.com/docs/apps/testing).

## Test in your own workspace

Hosted Planeward accepts `http://localhost` (also `127.0.0.1` and `[::1]`) Experience and Dashboard URLs for an app installed only in its publisher's own workspace. The member's browser loads the iframe from your dev server, and viewer token verification and API calls are outbound requests from your machine, so all of that works without a tunnel. Only webhooks need a public URL ([below](#webhooks)).

1. On the workspace **Apps** page (sidebar **Apps** › **All apps** › **Create app**), create an app:
   - Experience URL: `http://localhost:3005/experience`
   - Dashboard URL: `http://localhost:3005/dashboard`
   - Webhook URL: leave it empty for now, or see [Webhooks](#webhooks).
   - Scopes (the same as `apps/web/planeward.json`):
     - **Community — read members** (`COMMUNITY_MEMBERS_READ`): the dashboard member list and `community.membership.*` webhooks.
     - **Community — post messages as the app** (`COMMUNITY_MESSAGES_WRITE`): "Announce as the app".
     - **Community — read public channels and messages** (`COMMUNITY_MESSAGES_READ`): `community.message.created` webhooks for the First post badge.
     - **Community — manage and award badges** (`COMMUNITY_BADGES_WRITE`): creating and awarding the First post badge.
     - **Community — send notifications** (`COMMUNITY_NOTIFICATIONS_WRITE`): the notification that follows the First post badge.
2. Copy the app ID, app secret and webhook secret into `apps/web/.env` (`PLANEWARD_APP_ID`, `PLANEWARD_APP_SECRET`, `PLANEWARD_WEBHOOK_SECRET`). They are shown once; rotate them from the app's menu if lost.
3. Install it with **Install into this workspace**. Any workspace can install an app; it doesn't need **Community**. Staff open the dashboard from the workspace **Apps** page.
4. If the workspace has Community, add the app as a channel in **Community › Apps** so members see the experience in the community sidebar.
5. Grant its permissions ([below](#permissions)): `announce.send` on a workspace role, and `posts.create` / `posts.delete_any` on the app's channel.
6. Run `pnpm dev` (not `pnpm dev:emulator`, whose local credentials override `.env`) and open the channel.

The setup page at `http://localhost:3005/` shows which variables are set and the URLs to register.

While its URLs are on localhost, the app shows a **Local dev** badge and stays in your workspace: its install link is refused in other workspaces, and official apps can't use localhost URLs.

### Browsers

- **Chrome** may ask to allow the community site to access devices on your local network. Allow it, or the frame stays blank.
- **Safari** blocks `http://localhost` inside an `https` page. For a Next.js app, serve it over HTTPS with `pnpm --filter @repo/web exec next dev --port 3005 --experimental-https`, and register `https://localhost:3005/experience` and `https://localhost:3005/dashboard`.

## Webhooks

Planeward can't reach `localhost`, so the Webhook URL must be public `https`, even for a local dev app. Without one, Planeward sends no webhooks (`app.installed`, `community.message.created`, …) and the badge example doesn't run. Either:

- **Keep using the emulator for webhook work.** It sends the same signed events, and `pnpm --filter @repo/web exec planeward trigger <event>` sends one on demand.
- **Run a tunnel for the webhook URL only.** The Experience and Dashboard URLs stay on localhost.

  ```bash
  cloudflared tunnel --url http://localhost:3005   # prints https://<random>.trycloudflare.com
  # or
  ngrok http 3005                                  # prints https://<random>.ngrok-free.app
  ```

  Set the Webhook URL to `https://<tunnel-host>/api/webhooks/planeward` (from the app's menu, **Edit**). For the Next.js apps no `ALLOWED_DEV_ORIGINS` is needed: webhooks are server-to-server POSTs to an API route, and Next.js only restricts its own dev resources (`/_next/*`). The TanStack Start apps do need it: Vite rejects every request for a host that isn't listed, so put the tunnel hostname in `ALLOWED_DEV_ORIGINS` (below) for a webhook-only tunnel too.

Tunnel tips:

- Quick tunnels get a new URL every run, so you would edit the Webhook URL each time. For a stable URL, use a named Cloudflare tunnel on your own domain or a reserved ngrok domain.
- Deliveries are retried after 1 min, 10 min, 1 h and 6 h, so events sent while the tunnel was down arrive later.
- **Send test event**, **Deliveries** and **Requests** in the app's menu show what Planeward sent and what your app called.
- Only run the tunnel while you need it, and never commit `.env`.

### Loading the app UI through a tunnel

If you register the tunnel's `https` URLs for the Experience and Dashboard too, put the tunnel **hostname** (no `https://`, no path) in `apps/web/.env` and restart `pnpm dev`:

```bash
ALLOWED_DEV_ORIGINS="abc-123.trycloudflare.com"
```

Next.js serves its dev resources only to `localhost` and the hosts listed there. Without it, the app loads inside Planeward but never connects. In the TanStack Start apps it sets Vite's `server.allowedHosts`; without it, every request through the tunnel is rejected.

## Permissions

The app declares its own permissions at `GET <Experience URL origin>/.well-known/planeward-permissions` (`src/lib/permissions.ts`, served by a public route): `{ "dashboard": [...], "community": [...] }`, each entry `{ key, name, description?, default: "on" | "off" }`, at most 25 per list. The Board declares `posts.create` (community, on), `posts.delete_any` (community, off) and `announce.send` (dashboard, off). Before registering, check the declaration with `pnpm --filter @repo/web exec planeward permissions` while the app runs.

- **Planeward caches the list.** It fetches the endpoint when the app is installed, and again when staff press **Refresh permissions** on the workspace Apps page (`/workspaces/{id}/apps`). After you add, rename or remove a key, deploy, then refresh. Keys you drop are ignored.
- **Localhost apps aren't read.** Hosted Planeward can't reach `localhost`, so a dev app on localhost URLs declares nothing there: its tokens carry `permissions: []`, the Board hides its composer and `/api/posts` refuses writes. Work on permissions in the emulator, or register the tunnel's `https` Experience URL ([above](#loading-the-app-ui-through-a-tunnel)) and press **Refresh permissions**.
- **Dashboard keys** are turned on or off per workspace role, on the workspace's role pages, starting from the declared default. The workspace owner has all of them. They arrive in dashboard tokens.
- **Community keys** are set **On**, **Unset** or **Off** on a community channel or category, for `@everyone`, each membership plan and each staff role. A key starts at its default, then `@everyone` applies, then the member's plans (any On beats Off), then their staff roles. They arrive in experience tokens.
- **Admins get nothing automatically.** Give staff roles the keys they need, such as `posts.delete_any` for moderators.

Every write route checks its key with `requireViewer(request, { permission })`, which answers 403 without it; the UI only hides what the viewer can't use. See [How it works](how-it-works.md#permissions).

## Production

Deploy the app, then create a second Planeward app pointing at the deployed domain:

- Experience URL: `https://<domain>/experience`
- Dashboard URL: `https://<domain>/dashboard`
- Webhook URL: `https://<domain>/api/webhooks/planeward`
- The scopes the app uses

`https://<domain>/.well-known/planeward-permissions` must answer before you install, since Planeward reads the permissions then. If you deploy a change to them later, press **Refresh permissions** on the Apps page.

The deploy guides walk through both: [any Node host](deploying-with-node.md) (`apps/web`, `apps/tanstack`), [Vercel](deploying-to-vercel.md) (`apps/vercel`, `apps/tanstack-vercel`) or [Cloudflare Workers](deploying-to-cloudflare.md) (`apps/cloudflare`, `apps/tanstack-cloudflare`). Once it's installed, share [`for-communities.md`](for-communities.md), filled in, with the communities that install it.

### Production checklist

- **One app ID per deployment.** A token for another app fails with `PlanewardTokenAudienceError`: `Token is for app "<aud>", but this backend expects "<appId>". Check PLANEWARD_APP_ID.`
- **Every URL is public `https`.** Localhost URLs keep an app in your own workspace, and webhook URLs must be public `https`.
- **The permissions endpoint is public.** `/.well-known/planeward-permissions` needs no viewer token and answers JSON; an error or an invalid declaration keeps Planeward's previous copy.
- **Leave `ALLOWED_DEV_ORIGINS` unset.** It only affects `next dev`.
- **Secrets live in the host's environment**, not in the repo. After rotating one in Planeward, update it there and redeploy.
