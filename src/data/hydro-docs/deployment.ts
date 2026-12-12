import { type DocSection, page, p, h2, h3, code, tabs, note, tip, warn, table, ul, ol } from './types';

export const deployment: DocSection = {
  id: 'deployment',
  title: 'Deployment',
  pages: [
    page(
      'vps',
      'VPS with systemd and a proxy',
      "Run HydroGo on any Linux server as a systemd service behind Caddy or nginx for TLS.",
      p("HydroGo is one static binary plus a config file and a data directory. On a VPS the usual shape is: `hydro serve` bound to localhost, managed by systemd, with Caddy or nginx terminating TLS in front."),
      h2('1. Install and create the project'),
      code('bash', `curl -fsSL https://github.com/hydrohq/hydrogo/releases/latest/download/install.sh | sh
sudo useradd --system --home /srv/mysite --shell /usr/sbin/nologin hydro
hydro new mysite --preset corporate --admin-email you@example.com
sudo mv mysite /srv/mysite && sudo chown -R hydro:hydro /srv/mysite`),
      note("`hydro new` refuses to write into a folder that already exists, so scaffold first and move the result into place (or build your project on your laptop and copy it)."),
      h2('2. Production configuration'),
      p("Set these in `config.yaml` or as `HYDRO_*` variables (see [Environment variables](doc:configuration/environment-variables)):"),
      code('yaml', `profile: standard
http:
  address: "127.0.0.1:8080"
  public_origin: "https://cms.example.com"
  behind_proxy: true
security:
  secure_cookies: true
  enable_hsts: true`, 'config.yaml'),
      note("Enrol administrators in MFA before you enable `security.mfa_required_roles`."),
      h2('3. systemd unit'),
      code('ini', `# /etc/systemd/system/hydrogo.service
[Unit]
Description=HydroGo CMS
After=network-online.target
Wants=network-online.target

[Service]
User=hydro
WorkingDirectory=/srv/mysite
EnvironmentFile=-/etc/hydrogo/env
ExecStartPre=/usr/local/bin/hydro migrate --config config.yaml
ExecStart=/usr/local/bin/hydro serve --config config.yaml
Restart=on-failure
RestartSec=3
NoNewPrivileges=true
ProtectSystem=full
ReadWritePaths=/srv/mysite

[Install]
WantedBy=multi-user.target`, 'hydrogo.service'),
      code('bash', `sudo systemctl daemon-reload
sudo systemctl enable --now hydrogo
sudo journalctl -u hydrogo -f`),
      tip("Put secrets (DSN, keys) in `/etc/hydrogo/env` with mode `0600`, owned by root, instead of in the unit file or `config.yaml`."),
      h2('4. TLS proxy'),
      tabs(
        {
          label: 'Caddy',
          lang: 'caddyfile',
          code: `cms.example.com {
    encode zstd gzip
    header {
        Strict-Transport-Security "max-age=63072000; includeSubDomains"
        X-Content-Type-Options "nosniff"
        -Server
    }
    reverse_proxy 127.0.0.1:8080 {
        header_up X-Real-IP {remote_host}
        header_up X-Forwarded-Proto https
    }
}`,
          title: 'Caddyfile',
        },
        {
          label: 'nginx',
          lang: 'nginx',
          code: `server {
    listen 443 ssl http2;
    server_name cms.example.com;

    ssl_certificate     /etc/letsencrypt/live/cms.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/cms.example.com/privkey.pem;

    client_max_body_size 64m;   # media uploads

    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
    }
}

server {
    listen 80;
    server_name cms.example.com;
    return 301 https://$host$request_uri;
}`,
          title: 'nginx.conf',
        },
      ),
      p("The repository contains complete, hardened examples in `deploy/caddy/Caddyfile` and `deploy/nginx/nginx.conf`."),
      h2('Built-in TLS'),
      p("Without a proxy, HydroGo can obtain certificates itself: set `http.auto_tls: true` and `http.domain: cms.example.com` (ports 80 and 443 must be reachable). It cannot be combined with `http.behind_proxy`."),
      h2('Deploying a custom binary (`hydro.build.yaml`)'),
      p("If your project includes compiled Go plugins, cross-compile a static Linux binary from your laptop or CI with `hydro build --goos linux --goarch amd64`, copy it to `/usr/local/bin/hydro`, then run `hydro migrate` and `hydro doctor` before restarting systemd."),
      code('bash', `hydro build --goos linux --goarch amd64 --output dist/hydro-linux-amd64
scp dist/hydro-linux-amd64 your-vps:/tmp/hydro
# On the VPS:
sudo systemctl stop hydrogo
sudo install -m 0755 /tmp/hydro /usr/local/bin/hydro
sudo -u hydro /usr/local/bin/hydro migrate --config /srv/mysite/config.yaml
sudo systemctl start hydrogo`),
      h2('Verify'),
      code('bash', `curl -fsS https://cms.example.com/readyz
curl -fsS https://cms.example.com/api/v1/news?locale=en\\&limit=1
hydro doctor --config /srv/mysite/config.yaml`),
    ),

    page(
      'docker',
      'Docker',
      "Run the published image, or the production Compose stack with Caddy, PostgreSQL and Redis.",
      h2('Run the image'),
      code('bash', 'docker run -p 8080:8080 -e HYDRO_HTTP_ADDRESS=0.0.0.0:8080 -v "$PWD/config.yaml:/app/config.yaml:ro" -v hydro-data:/app/data ghcr.io/hydrohq/hydrogo:latest'),
      p("Images are published to `ghcr.io/hydrohq/hydrogo` for linux/amd64 and arm64. Tags follow releases (`v0.12.0`) and `latest`; pre-release tags (with a hyphen, like `v0.12.0-rc.1`) never move `latest`. Pin a version in production."),
      p("Mount a project folder at `/app` (it holds `config.yaml`, `content-types/` and `data/`), or just a config file at `/app/config.yaml`, and set `HYDRO_HTTP_ADDRESS=0.0.0.0:8080` so Docker port forwarding can reach the container (the binary defaults to `127.0.0.1:8080`):"),
      code('bash', `docker run -d --name hydrogo -p 8080:8080 \\
  -v "$(pwd)":/app \\
  -e HYDRO_HTTP_ADDRESS=0.0.0.0:8080 \\
  -e HYDRO_PUBLIC_ORIGIN=https://cms.example.com \\
  ghcr.io/hydrohq/hydrogo:v0.12.0`),
      h3('Custom binary multi-stage Dockerfile'),
      p("When deploying custom Go plugins in a container, build with `hydro build` in a Go builder stage and copy the resulting single binary into a minimal Alpine/distroless runtime image:"),
      code('dockerfile', `FROM ghcr.io/hydrohq/hydrogo:v0.12.0 AS base
FROM golang:1.27-alpine AS builder
WORKDIR /src
COPY --from=base /usr/local/bin/hydro /usr/local/bin/hydro
COPY hydro.build.yaml ./
COPY plugins/ ./plugins/
RUN CGO_ENABLED=0 hydro build --manifest hydro.build.yaml --output /out/hydro

FROM alpine:3.21
RUN adduser -D -H hydro
WORKDIR /app
COPY --from=builder /out/hydro /usr/local/bin/hydro
COPY config.yaml content-types/ workflows/ ./
USER hydro
HEALTHCHECK --interval=15s --timeout=4s CMD ["hydro", "healthcheck"]
CMD ["hydro", "serve", "--config", "config.yaml"]`, 'Dockerfile.custom'),
      note("The `Dockerfile` uses `WORKDIR /app` and runs as non-root user `hydro`. Always mount a persistent volume where your `database.dsn` and `media.dir` point."),
      h2('Production Compose stack'),
      p("`deploy/docker-compose.prod.yml` is a complete example: Caddy for TLS, HydroGo, PostgreSQL and Redis on a private network, with credentials supplied as Docker secrets. The entrypoint reads secret files and exports the matching `HYDRO_*` variables (database DSN, Redis URL, MFA key, S3 and SMTP credentials)."),
      code('bash', `cd deploy
export HYDRO_PUBLIC_ORIGIN=https://cms.example.com
docker compose -f docker-compose.prod.yml up -d --build
docker compose -f docker-compose.prod.yml ps`),
      ul(
        "The app container runs as a non-root user.",
        "Its health check calls `GET /readyz`; Caddy waits for it before accepting traffic.",
        "Run `hydro migrate` as an explicit operator step before starting a new version; runtime start-up does not apply schema changes on its own in this stack.",
        "Because migrations are forward-only, rolling back an image tag only works if the database schema is backwards-compatible; otherwise restore a database snapshot/backup first.",
      ),
      h2('Docker health check'),
      p("The binary has a built-in probe usable in `HEALTHCHECK` lines without curl: `hydro healthcheck` requests `http://127.0.0.1:8080/healthz` (override with `HYDRO_HEALTHCHECK_URL`)."),
      code('text', "HEALTHCHECK --interval=15s --timeout=4s CMD [\"hydro\", \"healthcheck\"]", 'Dockerfile'),
    ),

    page(
      'managed-platforms',
      'Managed platforms (no server)',
      "Run HydroGo on Fly.io, Cloudflare Containers, Render or Railway from one Docker image, with no server to patch.",
      p("One image, `deploy/paas/Dockerfile`, runs on all four platforms. Everything is configured with environment variables. On start the entrypoint fixes volume permissions, generates the production secrets, restores the database from a replica when the disk is empty, runs `hydro migrate` and creates the first admin on a fresh database."),
      table(
        ['Platform', 'Disk', 'Notes'],
        ['Fly.io', 'Volume (persistent)', 'Cheapest always-on option. The machine stops when idle.'],
        ['Cloudflare Containers', 'Ephemeral', 'Workers Paid plan, beta. Needs Litestream and R2.'],
        ['Render', 'Disk (paid instances)', 'Blueprint file, secrets asked for in the dashboard.'],
        ['Railway', 'Volume', 'Add a volume mounted at `/app/data`.'],
      ),
      h2('What fits where'),
      ul(
        "**Content sites** (corporate, blog, news, docs, restaurant): SQLite on a persistent volume, or SQLite replicated to S3/R2 with Litestream when the disk is ephemeral. One app per site.",
        "**Commerce and anything that moves money:** use PostgreSQL. Set `HYDRO_DATABASE_DIALECT=postgres` and `HYDRO_DATABASE_DSN`; the entrypoint then skips SQLite and Litestream. Keep media in S3/R2. A volume sits on one host with periodic snapshots, which is not enough for orders and payments.",
        "**Many tenants on one deployment:** use `tenancy` with PostgreSQL, not one app per customer.",
        "**Frontend:** HydroGo is headless. Host the site on Cloudflare Pages or any static/Node host and point it at the API origin.",
      ),
      h2('Environment'),
      table(
        ['Variable', 'Purpose'],
        ['`HYDRO_HTTP_PUBLIC_ORIGIN`', "The site's canonical https origin. Falls back to the platform URL on Fly, Render and Railway."],
        ['`HYDRO_ADMIN_EMAIL`, `HYDRO_ADMIN_PASSWORD`', "First admin, created only on a fresh SQLite database. Keep the password in the platform's secret store."],
        ['`HYDRO_JWT_SECRET`, `RECOVER_SECRET`', 'Generated into the data directory when unset. Set them as secrets on an ephemeral disk, or every restart signs everyone out.'],
        ['`LITESTREAM_REPLICA_URL`', '`s3://bucket/path`. Replicates SQLite every second and restores it on boot. Also `LITESTREAM_ACCESS_KEY_ID`, `LITESTREAM_SECRET_ACCESS_KEY`, `LITESTREAM_ENDPOINT` (R2) and `LITESTREAM_REGION`.'],
        ['`HYDRO_MEDIA_STORAGE_DRIVER=s3`', 'Litestream replicates the database only. On an ephemeral disk keep uploads in S3/R2.'],
        ['`HYDRO_AUTO_MIGRATE`', '`true` by default. Set `false` to run `hydro migrate` yourself before each rollout.'],
      ),
      note("HydroGo answers `421` to any `Host` other than its public origin. After you attach a custom domain, set `HYDRO_HTTP_PUBLIC_ORIGIN` to it; the platform's own hostname then stops working. Use a TCP health check rather than an HTTP one."),
      h2('Fly.io'),
      code('bash', `cp deploy/fly/fly.toml fly.toml
fly launch --no-deploy --copy-config --name my-site --region fra
fly secrets set HYDRO_ADMIN_PASSWORD='...' HYDRO_HTTP_PUBLIC_ORIGIN=https://www.example.com
fly deploy --ha=false
fly certs add www.example.com`),
      p("Deploy exactly one machine: SQLite has a single writer. Fly snapshots the volume daily. Set a spending alert in the Fly dashboard, because usage above the included credit is billed."),
      h2('Cloudflare Containers'),
      p("Needs the Workers Paid plan, and Containers are in beta. The Worker in `deploy/cloudflare` proxies every request to one container and passes every `HYDRO_*` and `LITESTREAM_*` variable and secret into it."),
      code('bash', `cd deploy/cloudflare && npm install
npx wrangler r2 bucket create my-site
npx wrangler secret put HYDRO_ADMIN_PASSWORD
npx wrangler secret put LITESTREAM_ACCESS_KEY_ID
npx wrangler secret put LITESTREAM_SECRET_ACCESS_KEY
npx wrangler secret put HYDRO_JWT_SECRET
npx wrangler deploy`),
      p("The container sleeps after ten idle minutes, so the next request waits for a cold start plus the Litestream restore. The default `lite` instance has 256 MiB; set `CONTAINER_INSTANCE` to `basic` if the process is killed for memory."),
      h2('Render and Railway'),
      p("Render: New, then Blueprint, with blueprint path `deploy/render/render.yaml`, and fill in the admin password. Railway: create a service from the repository, set the config file to `deploy/railway/railway.json`, add a volume at `/app/data`, then set `HYDRO_ADMIN_EMAIL` and `HYDRO_ADMIN_PASSWORD`."),
      note("Point a custom domain at Fly with a CNAME to `<app>.fly.dev` rather than A/AAAA records: the IP addresses belong to the app and change if it is destroyed and recreated."),
      warn("Tested live on Fly.io: deploy, HTTPS, restart with the data intact, waking from idle, and a custom domain. The image, the entrypoint and the Cloudflare Worker (type check and `wrangler deploy --dry-run`) are tested locally. Cloudflare Containers, Render and Railway have not been deployed live yet, so report what you hit."),
    ),

    page(
      'shared-hosting',
      'Shared hosting (CGI and FastCGI)',
      "Deploy on Apache-style shared hosting where you cannot run a long-lived process.",
      p("Many shared plans cannot keep a daemon running. HydroGo has two compatibility modes for them, at the cost of some performance. Use a VPS if you can; use these when you cannot."),
      h2('Build for the host'),
      p("Cross-compile a static, CGO-free `linux/amd64` binary (shared hosts have no C toolchain):"),
      code('bash', "make build-hosting        # Linux and macOS\n# Windows: scripts/build-hosting.ps1"),
      h2('CGI mode'),
      p("CGI starts a fresh process for each request, so there are no resident workers. The wrapper script is what Apache executes; keep the binary and `config.yaml` **outside the document root** (for example a sibling `private/` folder)."),
      code('bash', `#!/bin/sh
exec /path/to/private/hydro serve --cgi --config /path/to/private/config.yaml`, 'hydro.cgi'),
      ul(
        "Upload `hydro.cgi` through SFTP or the panel's upload function, not by pasting into an in-panel text editor. Files created in a panel can get different ownership and fail `suexec` checks with `Permission denied`.",
        "Add `DirectoryIndex hydro.cgi` to `.htaccess`. Without it, a request for `/` may return 403 once any placeholder `index.html` is gone.",
        "Apache serves existing files directly and sends everything else to HydroGo.",
        "Scheduled news jobs run in bounded batches during public requests.",
      ),
      warn("Under CGI every request opens its own database connection. SQLite's single-writer lock is risky under concurrency, so prefer MySQL or PostgreSQL when your plan offers it, and keep SQLite for low-traffic, single-editor sites."),
      h3('Running migrate without SSH'),
      p("If you have no shell, a one-shot CGI script can run `hydro migrate`. Protect it with a long random token, return 404 on mismatch, and delete it right after use."),
      warn("Because the token is passed in the URL query string, it will appear in web server access logs and browser history. Generate a single-use random token and remove `migrate.cgi` immediately after migration finishes."),
      code('bash', `#!/bin/sh
TOKEN="<random-hex>"
case "$QUERY_STRING" in
  token=$TOKEN)
    echo "Content-Type: text/plain"; echo ""
    /path/to/private/hydro migrate --config /path/to/private/config.yaml 2>&1
    ;;
  *)
    echo "Status: 404 Not Found"; echo "Content-Type: text/plain"; echo ""; echo "not found"
    ;;
esac`, 'migrate.cgi (delete after use)'),
      h2('FastCGI mode'),
      p("FastCGI is a long-running responder: start it under the provider's process manager and point Apache's FastCGI integration at the loopback address. The port is not bound to public interfaces."),
      code('bash', "hydro serve --fastcgi --fastcgi-address 127.0.0.1:9001"),
      p("HydroGo keeps its bounded background workers in this mode and drains requests on shutdown. The full guide, including `.htaccess` examples and the static page cache that lets Apache answer eligible public pages without starting CGI, is in `deploy/hosting/README.md`."),
    ),

    page(
      'databases-and-storage',
      'Databases, Redis and media storage',
      "Choose SQLite, PostgreSQL or MySQL, add Redis for several instances, and move media to S3.",
      h2('Databases'),
      table(
        ['Dialect', 'Use when', 'DSN example'],
        ['`sqlite` (default)', 'One instance, small to medium traffic, simple backups.', '`data/hydro.db`'],
        ['`postgres`', 'More traffic or several instances.', '`postgres://hydro_app:secret@db.internal:5432/hydro?sslmode=verify-full`'],
        ['`mysql` (and MariaDB)', 'You already run MySQL, or your host provides it.', '`hydro:secret@tcp(db.internal:3306)/hydro`'],
      ),
      code('bash', `HYDRO_DATABASE_DIALECT=postgres
HYDRO_DATABASE_DSN=postgres://hydro_app:REPLACE_ME@db.internal:5432/hydro?sslmode=verify-full
hydro migrate --config config.yaml`),
      p("Every migration ships SQL for all three dialects, so you can move between SQLite, PostgreSQL and MySQL by running `hydro migrate` on the target database and streaming your data with `hydro portable export --format ndjson --scope all` and `hydro portable import --format ndjson --confirm`."),
      h3('SQLite notes'),
      ul(
        "Keep the database on local disk, not a network share.",
        "Only HydroGo should write to the file; set `database.sqlite_external_write_watch: true` if other tools might.",
        "Back it up with `hydro backup sqlite`, not by copying a live file.",
      ),
      h2('Redis or Valkey'),
      p("Optional for one instance, recommended for several. With `redis.url` set, rate limits and caches are shared, so counters are correct no matter which instance answers."),
      code('bash', "HYDRO_REDIS_URL=rediss://:REPLACE_ME@redis.internal:6379/0\nHYDRO_REDIS_KEY_PREFIX=hydro:"),
      h2('Media on S3'),
      p("By default media lives in `media.dir` on local disk. For multiple instances, containers without volumes, or large libraries, use an S3-compatible bucket (AWS S3, MinIO, Cloudflare R2, and similar) and, optionally, a CDN."),
      code('bash', `HYDRO_MEDIA_STORAGE_DRIVER=s3
HYDRO_MEDIA_S3_ENDPOINT=s3.eu-central-1.amazonaws.com
HYDRO_MEDIA_S3_BUCKET=example-media
HYDRO_MEDIA_S3_REGION=eu-central-1
HYDRO_MEDIA_S3_ACCESS_KEY=REPLACE_ME
HYDRO_MEDIA_S3_SECRET_KEY=REPLACE_ME
HYDRO_MEDIA_CDN_BASE_URL=https://cdn.example.com
# self-hosted stores often need path-style addressing
HYDRO_MEDIA_S3_FORCE_PATH_STYLE=true`),
      note("Moving existing local media to S3 means uploading the files to the bucket under the same keys. Test on a copy first."),
      h2('Sizing guidance'),
      table(
        ['Setup', 'Profile', 'Database', 'Extras'],
        ['Personal site, one editor', '`compact`', 'SQLite', 'none'],
        ['Company site or blog', '`standard`', 'SQLite or PostgreSQL', 'CDN for media'],
        ['High traffic or redundancy', '`distributed`', 'PostgreSQL or MySQL', 'Redis, S3, several instances'],
      ),
    ),

    page(
      'backups',
      'Backups and restore',
      "Back up the database and media, verify them, and practise a restore before you need one.",
      p("A backup you have never restored is a hope, not a backup. Schedule backups, copy them off the machine and rehearse the restore on a scratch copy."),
      h2('Back up'),
      code('bash', `# SQLite database plus media directory
hydro backup sqlite --destination backups/ --media-dir data/media --config config.yaml

# PostgreSQL
hydro backup postgres --destination backups/ --config config.yaml`),
      p("Run it from cron or a systemd timer:"),
      code('ini', `# /etc/systemd/system/hydrogo-backup.timer
[Timer]
OnCalendar=*-*-* 03:15:00
Persistent=true
[Install]
WantedBy=timers.target`, 'hydrogo-backup.timer'),
      code('bash', "# keep the 14 newest, preview first\nhydro backup prune --root backups/ --keep 14 --dry-run\nhydro backup prune --root backups/ --keep 14 --confirm"),
      p("For MySQL or MariaDB use your own `mysqldump`. For PostgreSQL you can also use `pg_dump` directly."),
      h2('Scheduled cloud backups'),
      p("With S3 configured you can enable scheduled backups inside HydroGo (`backup.enabled`, `prefix`, `retention_days`, `hour_utc`). The admin's **Telemetry > Backups** tab lists and verifies signed backups; sign them with `HYDRO_BACKUP_SIGNING_SEED`."),
      h2('Verify and restore'),
      code('bash', `hydro restore verify --snapshot backups/hydro-2026-04-01.snapshot

# unpack an archive into a NEW directory
hydro restore unpack --archive backups/site.tar.gz --destination restore/ --public-key HEX`),
      warn("Restores are deliberately guarded. `hydro restore stage` and `hydro restore postgres` require explicit flags confirming that sessions were revoked, egress is quarantined and old writes are blocked, so a restore cannot silently replay old sessions or double-write."),
      h2('Portable export'),
      p("`hydro portable export` writes the content of your site to a portable document, and `hydro portable import --dry-run` validates it before `--confirm` replaces content. Use it to move between databases or environments."),
      code('bash', "hydro portable export --path export.json --config config.yaml\nhydro portable import --path export.json --dry-run --config config.yaml"),
    ),

    page(
      'monitoring',
      'Health, metrics and diagnostics',
      "Probes for load balancers, Prometheus metrics, the doctor command and error reporting.",
      h2('Health endpoints'),
      table(
        ['Endpoint', 'Meaning', 'Use for'],
        ['`GET /healthz`', 'The process is alive.', 'Container restart policies and uptime checks.'],
        ['`GET /readyz`', 'The process is ready to serve (dependencies reachable).', 'Load balancer and rolling-deploy gates.'],
        ['`hydro healthcheck`', 'CLI probe of `/healthz` (override with `HYDRO_HEALTHCHECK_URL`).', 'Docker `HEALTHCHECK`.'],
      ),
      h2('Metrics'),
      p("`GET /metrics` exposes Prometheus metrics. Restrict it at your proxy to your monitoring network. The admin's Telemetry area shows uptime, requests, memory, database and queue statistics, and the busiest paths."),
      code('yaml', `# prometheus.yml
scrape_configs:
  - job_name: hydrogo
    metrics_path: /metrics
    static_configs:
      - targets: ['cms.internal:8080']`),
      h2('hydro doctor and validate'),
      code('bash', `hydro validate --config config.yaml     # config and database sanity
hydro doctor --config config.yaml       # deeper install checks
hydro doctor --json --config config.yaml
hydro doctor --fix --config config.yaml # apply safe automatic fixes`),
      h2('Error reporting and tracing'),
      ul(
        "Set `observability.sentry_dsn` (or `HYDRO_SENTRY_DSN`) to send errors to Sentry or GlitchTip.",
        "On the `distributed` profile, OpenTelemetry export can be enabled with `HYDRO_OTEL_ENABLED`.",
        "Every response carries `X-Request-ID`. Error bodies include it as `request_id`, and the audit trail stores it, so one id links a user report to logs.",
      ),
      h2('Background jobs'),
      p("Failed background jobs end up in a dead-letter queue. Inspect and manage it from the CLI:"),
      code('bash', `hydro jobs dead-letter list --limit 20 --json
hydro jobs dead-letter requeue --id JOB_ID --confirm`),
    ),

    page(
      'single-binary-to-production',
      'Single binary to production',
      "Go from zero-config local hydro serve to standalone Let's Encrypt HTTPS, typed SDK generation, and 60-second rollback.",
      p("You do not have to run nginx or Caddy if you want a single-process deployment. HydroGo can start locally with zero configuration and run directly in production with automatic TLS, live OpenAPI specs, and signed self-updates."),
      h2('1. Start locally in 5 seconds'),
      code('bash', `# No config.yaml needed — creates ./hydro_data/hydro.db and prints /admin/setup?token=...
hydro serve`),
      p("Choose a starter preset (`minimal`, `blog`, `commerce`, `crm`) right in the browser setup screen, create your admin account, and start modeling collections in Studio or `content-types/*.yaml`."),
      h2('2. Generate typed SDKs from live OpenAPI'),
      p("Every running server exposes its current OpenAPI 3.1 contract at `/api/v1/openapi.json` (including your custom `content-types/*.yaml` schemas). Generate zero-dependency TypeScript or Dart clients directly:"),
      code('bash', `hydro sdk generate --content-types-dir content-types --out ./sdk --lang typescript
# Outputs ./sdk/typescript/client.ts with HydroCollections and collection() helpers`),
      h2('3. Standalone HTTPS with --ssl=auto'),
      p("On a VPS with ports 80 and 443 open to the public internet, pass `--ssl=auto --domain` so HydroGo provisions and renews Let's Encrypt certificates automatically (storing certs under `data/certs` or `hydro_data/certs`):"),
      code('bash', `HYDRO_ENV=production \\
HYDRO_JWT_SECRET="$(openssl rand -hex 32)" \\
RECOVER_SECRET="$(openssl rand -hex 32)" \\
hydro serve --config config.yaml --ssl=auto --domain cms.example.com`),
      note("`--ssl=auto` sets `security.enable_hsts: true` and `security.secure_cookies: true` automatically and refuses to run when `http.behind_proxy: true`."),
      h2('4. Signed updates & 60s auto-rollback'),
      p("Enable opt-in patch maintenance windows in Admin **System → System Updates** or verify updates from the CLI:"),
      code('bash', `hydro upgrade check --config config.yaml
hydro upgrade status --json`),
      p("Before replacing the executable, HydroGo verifies the Ed25519 signature, snapshots SQLite WAL, keeps the previous binary at `.prev`, and restores `.prev` automatically if the new binary fails to bind and pass startup checks within 60 seconds."),
    ),
  ],
};
