# VidRidge first-party analytics

The private dashboard is available at `https://vidridge.com/analytics/`. This
is a VidRidge-owned, Histats-style analytics system: a first-party tracker sends
page views to the Cloudflare Worker, which stores anonymous events in Cloudflare
D1. The dashboard reports page views, unique browsers, visits, bounce rate,
active visitors, popular pages, referral hosts, approximate countries, devices, browsers, and operating systems.
It does not use Umami, Histats, or a third-party analytics API.

## One-time Cloudflare setup

Create a D1 database and apply its schema:

```sh
npx wrangler d1 create vidridge-analytics
```

Copy the returned database ID into `database_id` in `wrangler.toml`, replacing
the all-zero placeholder. Then apply the migration:

```sh
npx wrangler d1 migrations apply vidridge-analytics --remote
```

Set these Worker secrets for the `api` Worker:

- `ANALYTICS_ADMIN_USER`: a private username used only for the dashboard.
- `ANALYTICS_ADMIN_PASSWORD`: a strong, unique password of at least 16 characters.
- `ANALYTICS_SESSION_SECRET`: a randomly generated secret of at least 32 bytes,
  for example `openssl rand -base64 48`.

For example, set each secret through Cloudflare **Workers & Pages → api →
Settings → Variables and Secrets**, or with `npx wrangler secret put NAME`.
Never commit the values or send them in chat. The login cookie is signed,
HTTPS-only, HTTP-only, SameSite=Strict, and expires after eight hours. Failed
login attempts are limited per Worker isolate; add a Cloudflare rate-limiting
rule for `POST /analytics/api/login` for an account-wide limit.

After setting the database ID and secrets, deploy the Worker and static assets.
New visits will start appearing after the tracker begins collecting them; no
historical data from Umami or Histats is imported.

## Data collected

The first-party tracker stores a random visitor ID, a session ID, page path
(without query strings), external referrer hostname, approximate country,
device type, browser family, and timestamp. It does not persist IP addresses,
operating-system family, full user-agent strings, submitted video URLs, or query parameters. Visitor IDs
are kept in a first-party cookie for one year; session cookies expire after
30 minutes of inactivity. Analytics events are stored in D1 until removed by
the site owner. The tracker skips the analytics panel and API routes.

The dashboard data API requires the private admin session. The collection
endpoint is public by design so site visitors can send page views; it only
accepts same-origin, bounded page-path events and has a best-effort per-isolate
rate limit.
