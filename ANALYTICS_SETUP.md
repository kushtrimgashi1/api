# VidRidge first-party analytics

The public dashboard is available at `https://vidridge.com/analytics/`. This
is a VidRidge-owned, Histats-style analytics system: a first-party tracker sends
page views to the Cloudflare Worker, which stores analytics events in Cloudflare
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

No analytics username, password, or session secret is required. The dashboard
and its aggregate statistics API are public: anyone can view the analytics.
Deploy the Worker and static assets after configuring D1.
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

The dashboard data API is public and returns aggregate statistics. The
collection endpoint is public by design so site visitors can send page views; it only
accepts same-origin, bounded page-path events and has a best-effort per-isolate
rate limit.

The dashboard's live visitor count includes visitors with a page view in the
last five minutes and refreshes every 30 seconds. Daily reports and the
single-date selector use UTC dates.
