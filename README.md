# Webgooh

Corporate website and blog for a software, mobile, UX/UI, SEO, cybersecurity and
DevOps agency. Built as a single **Next.js 16 (App Router, full SSG)** application
with an embedded **Payload CMS 3** and **SQLite**.

## Getting started

```bash
bun install
cp .env.example .env        # fill in the values
bun run dev                 # http://localhost:3000
```

Admin panel: `http://localhost:3000/admin`. On first run, create the initial admin
user through the panel’s sign-up screen.

## Development

Built with:

| Layer            | Technology                                            |
| ---------------- | ----------------------------------------------------- |
| Framework        | Next.js 16 (App Router, standalone output, full SSG)  |
| CMS              | Payload CMS 3 (same app, `/admin`)                    |
| Database         | SQLite (`@payloadcms/db-sqlite`)                      |
| Styling          | Tailwind CSS v4                                       |
| Animation        | Motion (Framer Motion)                                |
| Icons            | lucide-react                                          |
| Package manager  | Bun                                                   |
| Deployment       | Docker + docker compose                               |

### Scripts

| Command                  | Description                              |
| ------------------------ | ---------------------------------------- |
| `bun run dev`            | Development server                       |
| `bun run build`          | Production build (needs a migrated DB)   |
| `bun run start`          | Production server                        |
| `bun run lint`           | ESLint (type-checked, no warnings)       |
| `bun run type-check`     | `tsc --noEmit`                           |
| `bun run test`           | Unit tests (`bun test`)                  |
| `bun run knip`           | Dead files, exports and dependencies     |
| `bun run jscpd`          | Copy-paste check (jscpd, fails over 3 %) |
| `bun run depcruise`     | Import cycles, orphans, dev-only imports |
| `bun run format`         | Prettier                                 |
| `bun run generate:types` | Generate Payload TypeScript types        |
| `bun run migrate:create` | Generate a migration (Node 26)           |
| `bun run migrate:check`  | Fail if the config differs from `src/migrations` |

### Project structure

Grouped by route, colocated: code lives next to the only route that uses it and
moves to a shared folder once a second user appears.

```
src/
  app/(frontend)/            # public site
    _components/             # site-wide layout parts (header, footer, nav, cursor)
      home/                  # home page sections (page.tsx is the group root)
    blog/_components/        # parts used only by /blog (likewise hakkimizda/,
                             # hizmetlerimiz/, iletisim/, referanslar/)
  app/(payload)/             # Payload admin + REST (generated)
  components/                # UI used by more than one route
  collections/ globals/ fields/          # Payload config, per Payload's layout
    collections/hooks/       # revalidation hooks (Payload collection hooks)
  payload/components/        # admin panel components (icon, logo, logout)
  hooks/                     # React hooks
  lib/                       # queries, cache tags, media, seo, site constants
  access.ts                  # Payload access helpers
```

## Rendering & revalidation

The image is built against an empty, freshly migrated database: the live one
(which holds leads) never leaves the droplet. So nothing that shows CMS content
is prerendered at build time:

- Content routes without parameters (`/`, `/blog`, `/hizmetlerimiz`,
  `/referanslar`, `/hakkimizda`, `/iletisim`, `sitemap.xml`, `rss.xml`) are
  `force-dynamic`: rendered per request from the data cache below.
- `[slug]` routes are generated on their first request and then served from
  Next's cache (ISR): `generateStaticParams` finds no documents at build, and
  `dynamicParams` is on.

Data access is tagged via `unstable_cache` (`src/lib/queries.ts`), and Payload
`afterChange` / `afterDelete` hooks invalidate only the affected tags
(`src/collections/hooks/revalidate.ts`, `src/lib/cache-tags.ts`), so editing content in the panel
refreshes just the impacted pages. The data cache and ISR pages live in the
container and start empty on every release; only the image optimizer's cache is
persisted on the host.

There is no external revalidation endpoint: invalidation happens in-process from
the Payload hooks.

## Error reporting

Errors go to the self-hosted GlitchTip at `errors.webgooh.tech` (project
`webgooh`) through the official `@sentry/nextjs` SDK, with the shared privacy
options of [`@jubstaa/glitchtip`](https://www.npmjs.com/package/@jubstaa/glitchtip).
Both DSNs are optional: unset, nothing initialises and nothing is sent.

- **Server:** `src/instrumentation.ts` initialises the SDK from `GLITCHTIP_DSN`
  (Infisical, rendered into `/opt/webgooh/.env`) and exports `onRequestError`
  for Server Components, route handlers and the proxy. Payload API errors with
  status 500 or above are reported by the `afterError` hook in
  `src/payload.config.ts`, because Payload answers them itself.
- **Browser:** `src/instrumentation-client.ts` initialises it from
  `NEXT_PUBLIC_GLITCHTIP_DSN`, the repository variable `ci.yml` passes to the
  image build. The error boundaries report render errors that the server did
  not already report.
- **What is sent:** errors only, without request details, user, IP, local
  variables or breadcrumbs. `release` is the commit SHA. The CSP `connect-src`
  admits the GlitchTip ingest path.

## Security

- Contact form protected with Cloudflare Turnstile (fails closed: no secret, no
  submit; a production build fails without the site key), a honeypot field and
  length-capped, schema-validated input. Per-IP rate limiting belongs at the
  Cloudflare edge (WAF rate-limiting rule), not in the app.
- Admin sign-in through Cloudflare Access trusts only the signed
  `Cf-Access-Jwt-Assertion`, verified against the team's JWKS with the
  application's audience (`CF_ACCESS_TEAM_DOMAIN`, `CF_ACCESS_AUD`).
- Security headers (HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy)
  configured in `next.config.mjs`.

## Database migrations

Production runs with `NODE_ENV=production`, where Payload never pushes schema, so `src/migrations` is the only way a schema change reaches the live SQLite database. Pending migrations run automatically at server start (`prodMigrations` in `src/payload.config.ts`, triggered by `src/instrumentation.ts`), before the container turns healthy. CI's `image` job proves every migration applies to an empty database on each pull request; the deploy snapshots the live database first. A failing migration fails the health check, and the deploy rolls back and restores the snapshot instead of going live.

Migrations must stay backward compatible for one release: add columns and tables, do not rename or drop what the running release still reads. A manual rollback without `restore_snapshot` runs the previous image on the migrated schema, so it must still work there; drop the old column in a later release.

Local development keeps using push mode; never run `bun run migrate` against a database that development pushed to.

### Upgrading Payload or changing a collection

1. Bump every `payload` / `@payloadcms/*` package to the same version (or edit the collection), then run `bun run migrate:create <name>` under Node 26 (`fnm exec --using=26 bun run migrate:create <name>`).
2. Review the generated SQL in `src/migrations/` and commit it with the change. CI's `bun run migrate:check` fails when the Payload config and the committed migrations disagree, which is what catches an upgrade that quietly adds a column.
3. Merge: the deploy snapshots the live database, then applies the migration at start. The nightly Cronicle "droplet backup" stays the off-host copy.
4. After the deploy, `bun run migrate:status` (or `select * from payload_migrations` on the droplet) shows it applied.

The first migration is a baseline of the 3.94 schema. On a database that already has it (production) it only records itself in `payload_migrations`. On an empty one it builds the schema.

## Dependency audit

CI runs `bun run audit` (`bun audit --audit-level=high`) and fails on any high or critical advisory, with no exceptions.

`package.json` overrides `happy-dom` to `^21.0.4`: Payload 3.x pins `@lexical/headless` 0.50, which asks for `happy-dom` 20 (GHSA-834v-8h66-3h79, GHSA-c8p4-j97h-3vg8). Lexical 0.53 already uses `happy-dom` 21, and the site never runs Lexical's server-side HTML conversion, so the newer version is a drop-in. Drop the override once Payload ships `@lexical/headless` ≥ 0.53.

It also overrides `dompurify` to `^3.5.1`: the admin's code editor (`monaco-editor` 0.58, through `@payloadcms/ui`) pins DOMPurify 3.4.17 exactly, which has GHSA-hrxw (`SAFE_FOR_TEMPLATES` bypass). 3.5 is a minor release with the same API. Drop it once `monaco-editor` depends on DOMPurify ≥ 3.5.

## Deployment

### Docker

The production compose file lives in [webgooh-stacks](https://github.com/Jubstaaa/webgooh-stacks/tree/main/apps/webgooh), which installs it on the droplet. To run the image locally with it:

```bash
docker build --build-arg NEXT_PUBLIC_TURNSTILE_SITE_KEY=... -t ghcr.io/jubstaaa/webgooh:local .
curl -fsSLO https://raw.githubusercontent.com/Jubstaaa/webgooh-stacks/main/apps/webgooh/docker-compose.yml
IMAGE_TAG=local docker compose up -d
```

The build migrates an empty database inside the builder stage and runs
`next build` against it; `.dockerignore` keeps every `*.db` out of the build
context. At start the server applies pending migrations to the real database.

- The SQLite file lives in a host bind mount (`/opt/webgooh/data` →
  `/app/data/webgooh.db`); media is in the Spaces bucket.
- `GET /api/health` runs a Payload query: the container healthcheck and the
  deploy's health gate both use it, so a release that cannot read its database
  is rolled back. With `HEALTH_REQUIRE_DATA=true` (the compose default) a
  database without users also fails, which catches a wrong or empty mount.
- The compose file's host paths default to the droplet's; locally (Docker
  Desktop does not share `/opt`) set `DATA_DIR` and `IMAGE_CACHE_DIR`.
- Pass `NEXT_PUBLIC_TURNSTILE_SITE_KEY` as a build arg and the remaining secrets as
  runtime environment variables (see the compose file).

### CI and deploy

- Pull requests and pushes to `main` run the same jobs: the quality gate (format,
  lint, type-check, tests, audit, actionlint, gitleaks), `payload` (migrations,
  generated Payload files) and, after both, `image` (builds the image, scans it
  with Trivy, boots it with the production compose file on an empty database and
  runs `scripts/smoke.ts` against it). The required `check` passes only when every
  one of them succeeded (`re-actors/alls-green`), so a slow `image` can no longer
  be skipped by auto-merge, and main is gated again on the merged tree, which no
  pull request ran.
- Push to `main`: the exact image that passed the smoke test is pushed as
  `:<commit sha>` and deployed with `Jubstaaa/deploy-actions`. The
  droplet's deploy key can only run `deploy-app webgooh`, which releases the tag
  with the compose file and settings webgooh-stacks installed. It snapshots `webgooh.db` (SQLite online backup, integrity-checked, kept
  in `/opt/webgooh/snapshots`, newest 5) before the new tag starts. If the new
  tag never turns healthy, it is rolled back to the previous tag **and** the
  snapshot is restored first, so the old code never runs on a schema it does not
  know.
- Manual rollback to a known-good release:
  `gh workflow run deploy.yml --ref main -f image_tag=<sha>`. When the release
  being rolled back applied a migration, add `-f restore_snapshot=true`: that
  starts `<sha>` on the newest snapshot taken while `<sha>` was running and
  discards every write made since (the replaced database is kept as
  `webgooh.db.failed-<UTC>`).
- Rollback targets must contain `/api/health`: the installed compose file's
  healthcheck probes it, so an image built before it existed never turns healthy.
- Lighthouse (`.github/workflows/lighthouse.yml`): every Monday 06:00 UTC and on
  manual dispatch, Lighthouse CI audits the deployed site at `webgooh.tech` (home,
  services, references, blog, contact) with `lighthouserc.production.json`
  (`bun run lighthouse:production`). The pages come from the Payload database,
  which a pull request starts empty, so the deployed site is audited instead.
  Below 0.9 for performance, 0.95 for accessibility and best practices, or 1 for
  SEO fails the run. The site sends `noindex` until launch, so `is-crawlable` is
  skipped and every other SEO audit still counts.

## License

MIT
