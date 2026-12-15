# VidRidge first-party analytics

The private, password-protected dashboard is available at
`https://vidridge.com/analytics/`. This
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

Then set the dashboard password as a Worker secret (use the Cloudflare
dashboard: Workers & Pages -> api -> Settings -> Variables and Secrets -> add
`ANALYTICS_PASSWORD` as a Secret, then Save and Deploy):

```sh
npx wrangler secret put ANALYTICS_PASSWORD
```

The dashboard, its assets and the aggregate stats API use HTTP Basic auth with
that password and the username `admin` (override it with the optional
`ANALYTICS_USER` variable). Without `ANALYTICS_PASSWORD` the panel stays locked
(HTTP 503). Failed logins are throttled per IP (20 per minute). The tracker
script and the collection endpoint stay public by design.
Deploy the Worker and static assets after configuring D1.
New visits will start appearing after the tracker begins collecting them; no
historical data from Umami or Histats is imported.

## Data collected

The first-party tracker stores a random visitor ID, a session ID, page path
(without query strings), external referrer hostname, approximate country,
device type, browser family, operating-system family, and timestamp. It does
not persist IP addresses, full user-agent strings, submitted video URLs, or
query parameters. Visitor IDs
are kept in a first-party cookie for one year; session cookies expire after
30 minutes of inactivity. Analytics events are stored in D1 until removed by
the site owner. The tracker skips the analytics panel and API routes.

The dashboard data API returns aggregate statistics and requires the same
Basic auth as the dashboard. The collection endpoint is public by design so
site visitors can send page views; it only
accepts same-origin, bounded page-path events and has a best-effort per-isolate
rate limit.

The dashboard's live visitor count includes visitors with a page view in the
last five minutes and refreshes every 10 seconds. Clicking the green online
pill (or the "Online tani" card) opens the list of active visitors: the page
they are on now, the page they entered on, referral host, approximate country
with flag, device, browser, operating system and page views in the window. The
list API is protected by the same Basic auth and never returns visitor IDs.
Country flags are loaded from `flagcdn.com` (dashboard only, not for site
visitors). Daily reports and the single-date selector use UTC dates.
