# ANOK esports: deployment and rollout

The public directory queries only explicitly published, verified, upcoming records. Game and region selectors are a catalog, not evidence of tournaments, venues, local operations or availability in those places.

## Database setup

Use a dedicated PostgreSQL database, backups, a least-privilege read-only application user, and a separate privileged migration/editor role. Run these commands through your usual deployment mechanism after backing up the database:

```sh
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f artifacts/api-server/migrations/001_esports.sql
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f artifacts/api-server/migrations/002_catalog.sql
```

The read-only application user needs SELECT on esports_games, esports_locations and esports_tournaments. Store DATABASE_URL only on the API server. API startup works without it, but /api/tournaments returns 503. Check /api/healthz separately; a healthy process does not mean the database is configured.

For local development, run the API with PORT set. Configure VITE_API_BASE_URL at frontend build time to the API's HTTPS origin, or reverse-proxy /api/* to the API on the same domain. Do not set it to an untrusted origin. Browser CORS and production network access must be configured and tested in the actual hosting environment. The current static frontend host does not itself run the Express API.

## Publishing events

There is deliberately no unauthenticated write endpoint or organizer dashboard. Until authenticated publishing and moderation are implemented, an authorized operator may insert an independently checked event through a secured database administration workflow. Set status=published and verified_at only after verifying source, schedule, organizer, permissions and external HTTPS registration URL. The public endpoint exposes upcoming published rows, limited to 100; it does not yet implement pagination. Do not insert test or invented data into production.

## Next work before wider launch

1. Connect the real database and API deployment. Verify migrations, backup/restore, monitoring, HTTPS and actual browser requests.
2. Add authenticated organizers, role-based admin review, audit history, form validation and abuse protection before self-service registration or publishing.
3. Add tournament detail pages, stable IDs, registration workflows, standings ingestion and source timestamps. Require permission for results feeds and external content.
4. Populate verified district/city/locality and venue records from licensed, versioned sources. The current catalog covers 28 states, 8 union territories and 12 games, not all districts or localities.
5. Build server-rendered, indexable entity pages, page-specific canonical metadata, contextual linking and chunked sitemaps. The existing Vite site and four static guides are not the proposed Next.js SSR platform.
6. Add accurate translations and reciprocal hreflang only when translations are published. Build schema.org markup only from visible verified data.
7. Add Search Console, real user metrics, alerts, backups, accessibility and mobile browser testing. Google Indexing API is not a general tournament indexing endpoint; use sitemaps for ordinary event pages.
8. Add Google Business Profile integration only for eligible real venues with the owner's explicit consent.

The existing sitemap uses https://anokesports.com from the original repository; confirm the production domain before deployment. No ranking is guaranteed.

## Global SEO foundation

Migration `003_global_graph.sql` adds global metadata and relationships; run after migrations 001 and 002. It does not seed global games or city records. Set `SITE_ORIGIN` to the verified HTTPS production origin. The Express application can serve `/en-IN/esports/:game/:country/:city/:intent` when the deployment routes these requests to it; static `_redirects` alone currently sends all such requests to the Vite SPA. Configure the hosting reverse proxy to forward these paths and `/api/*` to Express, while preserving existing static guide routes. Do not claim this is active until tested against the real host.

A route requires a real city row with an ISO country code. It renders an indexable tournament page only when the city is editorially approved and at least one verified published active tournament exists. Other intents remain noindex because they have no supporting detail pages. Other locales return 404; the 16-locale taxonomy is research data, not translated pages or hreflang. No automatic bot or IP redirects exist. `canonicalUrl` preserves meaningful page pagination; filters and tracking parameters are excluded.

No automated IndexNow, Indexing API dispatcher, dynamic sitemap shards, translated pages, full entity pages, event-driven cache invalidation or real-time publishing pipeline is implemented. The static sitemap remains limited to the previously existing guides. Google Indexing API cannot be used for ordinary SportsEvent pages. Do not automate IndexNow until site ownership verification, a queue, abuse controls and retry/deduplication are designed. No LCP/CLS outcome is guaranteed.

## Publication and IndexNow foundations

After migrations 001–004 and database connection, trusted operators can use `PUBLICATION_ACTOR=operator node artifacts/api-server/dist/publishing/cli.mjs publish <numeric-id>`. The operator is responsible for verifying the event. Publishing, the audit record and enqueue happen in one transaction. The process must run with a restricted operational database role; never expose it directly as a public endpoint.

To process one queue item, configure `SITE_ORIGIN`, `INDEXNOW_KEY`, and a publicly accessible key file at `https://<site>/<key>.txt`, then invoke `node artifacts/api-server/dist/publishing/cli.mjs indexnow` from a scheduled worker. Failed requests are retried with backoff. Delivery is at least once, not exactly once. Only published English tournament URLs are currently submitted. No Google Indexing API submissions are made.

Tournament translations can be stored as published records in `esports_translations` after human review. Tournament pages emit reciprocal alternates for published translations and a self-canonical per locale. Translation entry and moderation currently require a trusted database operator; there is no web editor. Team, venue and player pages exist as minimal English noindex pages. Tournament pages link verified participating teams and venues. These features require a configured database and server routing; they do not make the static deployment dynamic by themselves.
