# Webgooh

Corporate website and blog for a software, mobile, UX/UI, SEO, cybersecurity and DevOps agency, with its content managed in an embedded CMS.

## Architecture

```mermaid
flowchart LR
    visitor[Visitor] --> cf[Cloudflare, Turnstile, Access]
    cf --> caddy[Shared Caddy]
    caddy --> app[Next.js 16 + Payload 3 container]
    app --> db[(SQLite on a host bind mount)]
    app --> spaces[(Spaces media)]
    app --> gt[GlitchTip]
    editor[Editor] -->|Cloudflare Access| admin["Payload admin panel"]
    admin --> app
```

One Next.js standalone app with Payload CMS 3 in the same process and SQLite on the host; media lives in a Spaces bucket. Payload `afterChange` and `afterDelete` hooks invalidate only the affected `unstable_cache` tags, so an edit refreshes just its pages, with no external revalidation endpoint.

- The image is built against an empty, freshly migrated database, because the live one holds leads and never leaves the droplet. So content routes are `force-dynamic` over the data cache, and `[slug]` routes are generated on first request (ISR). The data cache starts empty on every release.
- Production never pushes schema: `src/migrations` is the only path, applied at server start before the container turns healthy. Migrations stay backward compatible for one release (add, never rename or drop what the running release reads), so a rollback can run on the migrated schema.
- The contact form fails closed without Turnstile, and has a honeypot and schema-validated input; rate limiting belongs at the Cloudflare edge. Admin sign-in trusts only the signed `Cf-Access-Jwt-Assertion`, verified against the team's JWKS and audience.
- Errors go to GlitchTip through `@sentry/nextjs` with the privacy options of [`@jubstaa/glitchtip`](https://www.npmjs.com/package/@jubstaa/glitchtip); Payload API errors of 500 and above are reported from its `afterError` hook, because Payload answers them itself.
- `package.json` overrides `happy-dom` (Payload pins `@lexical/headless` 0.50, which asks for a vulnerable 20.x, and the site never runs Lexical's server-side HTML conversion) and `dompurify` (`monaco-editor` pins a vulnerable 3.4.17). Drop them once Payload ships `@lexical/headless` 0.53 and `monaco-editor` depends on DOMPurify 3.5.

## Getting started

```bash
bun install
cp .env.example .env
bun run dev
```

Open `http://localhost:3000/admin` and create the first admin user on the sign-up screen. Local development uses Payload's push mode; never run `bun run migrate` against a database that development pushed to.

## Development

```bash
bun run format:check && bun run lint && bun run typecheck && bun run test
bun run knip && bun run jscpd && bun run depcruise
bun run migrate:check
```

To upgrade Payload or change a collection, bump every `payload` and `@payloadcms/*` package to the same version (or edit the collection), run `bun run migrate:create <name>` under Node 26, review and commit the SQL in `src/migrations/`. `migrate:check` in CI fails when the config and the committed migrations disagree. After the deploy, `bun run migrate:status` shows it applied.

## Deployment

Pull requests and pushes to `main` run the quality gate, a `payload` job (migrations and generated files) and an `image` job that builds the image, scans it with Trivy, boots it with the production compose file from [webgooh-stacks](https://github.com/Jubstaaa/webgooh-stacks/tree/main/apps/webgooh) on an empty database and smoke-tests it. On `main` that exact image is pushed as `ghcr.io/jubstaaa/webgooh:<sha>` and released through the `compose` action of [deploy-actions](https://github.com/Jubstaaa/deploy-actions): the host snapshots `webgooh.db` (newest five kept), starts the tag and, if `/api/health` never passes, restores the snapshot and the previous tag.

To roll back, run `gh workflow run deploy.yml --ref main -f image_tag=<sha>`, adding `-f restore_snapshot=true` when the release being rolled back applied a migration; that discards every write since the snapshot. Rollback targets must serve `/api/health`.

`lighthouse.yml` audits the deployed site every Monday, because pull requests start with an empty database and have no pages to audit.

To run the production image locally, build it with `--build-arg NEXT_PUBLIC_TURNSTILE_SITE_KEY=...`, fetch the compose file from webgooh-stacks and start it with `IMAGE_TAG`, `DATA_DIR` and `IMAGE_CACHE_DIR` set, since Docker Desktop does not share `/opt`.

## License

[MIT](LICENSE)
