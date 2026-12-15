export interface DeployStep {
  title: string;
  description: string;
  code: string;
  lang?: string;
}

export interface DeployGuide {
  slug: string;
  provider: string;
  badge: string;
  specs: string;
  headline: string;
  summary: string;
  steps: DeployStep[];
  hardening: string[];
}

export const deployGuides: DeployGuide[] = [
  {
    slug: 'hetzner',
    provider: 'Hetzner Cloud',
    badge: 'Recommended VPS',
    specs: 'CPX21 / CAX11 ARM64 · ~€4–€8/mo',
    headline: 'Deploy HydroGo on Hetzner Cloud',
    summary:
      'Run HydroGo directly as a single systemd binary on Ubuntu/Debian with automatic HTTPS (--ssl=auto) or behind Caddy, backed by SQLite WAL or PostgreSQL 16+.',
    steps: [
      {
        title: '1. Download the signed release binary',
        description: 'Install the single static Go executable directly onto your Hetzner server.',
        code: `curl -fsSL https://github.com/hydrohq/hydrogo/releases/latest/download/install.sh | sh
hydro version`,
      },
      {
        title: '2. Initialize config and run database migrations',
        description:
          'Create a minimal production config.yaml (or use SQLite WAL under /opt/hydro/data/hydro.db) and create your admin.',
        code: `sudo install -d -m 0750 /opt/hydro /opt/hydro/data
hydro migrate --config /opt/hydro/config.yaml
hydro create-admin --config /opt/hydro/config.yaml`,
      },
      {
        title: '3. Start with built-in Automatic HTTPS or systemd',
        description:
          'HydroGo includes embedded ACME/Let’s Encrypt TLS via --ssl=auto. Or run behind Caddy if hosting a SvelteKit/Next storefront on the same box.',
        code: `sudo tee /etc/systemd/system/hydro.service >/dev/null <<'EOF'
[Unit]
Description=HydroGo Backend
After=network-online.target
Wants=network-online.target

[Service]
WorkingDirectory=/opt/hydro
ExecStart=/usr/local/bin/hydro serve --config /opt/hydro/config.yaml --ssl=auto --domain cms.example.com
Restart=always
RestartSec=3
NoNewPrivileges=true
ProtectSystem=full
ReadWritePaths=/opt/hydro/data

[Install]
WantedBy=multi-user.target
EOF
sudo systemctl enable --now hydro`,
      },
    ],
    hardening: [
      'Enable Hetzner Cloud Firewall allowing only ports 22, 80, and 443.',
      'Turn on Ed25519-signed automatic updates during 03:00–05:00 in System → Updates.',
      'Schedule nightly snapshots with hydro backup and test restore quarterly.',
    ],
  },
  {
    slug: 'oracle-vps',
    provider: 'Oracle Cloud ARM64',
    badge: 'Production Tested',
    specs: 'Ampere A1 ARM64 · 2+ OCPU · Postgres 16 RLS',
    headline: 'Deploy HydroGo on Oracle Cloud (ARM64)',
    summary:
      'Production blueprint used by real commerce workloads: ARM64 binary compiled natively, non-superuser PostgreSQL 16 role with forced RLS, Caddy + Cloudflare proxy.',
    steps: [
      {
        title: '1. Create a non-superuser Postgres role (for Row-Level Security)',
        description:
          'HydroGo enforces PostgreSQL Row-Level Security. Never connect with a superuser or BYPASSRLS role in production.',
        code: `sudo -u postgres psql <<'EOF'
CREATE ROLE hydro_app LOGIN PASSWORD 'strong-secret-here' NOSUPERUSER CREATEDB NOCREATEROLE NOBYPASSRLS;
CREATE DATABASE hydro OWNER hydro_app;
EOF`,
      },
      {
        title: '2. Install ARM64 binary & isolate secrets in /etc/hydro/hydro.env',
        description:
          'Keep HYDRO_DATABASE_DSN and payment/HMAC secrets out of YAML files and git repositories (chmod 600).',
        code: `OS=linux ARCH=arm64
curl -fL "https://github.com/hydrohq/hydrogo/releases/latest/download/hydrogo_\${OS}_\${ARCH}.tar.gz" | sudo tar -xz -C /usr/local/bin hydro
sudo install -d -m 0750 /opt/hydro/data
hydro migrate --config /opt/hydro/config.yaml`,
      },
      {
        title: '3. Verify deployment guards with hydro doctor',
        description:
          'Run the built-in production readiness diagnostic before opening traffic.',
        code: `hydro doctor --config /opt/hydro/config.yaml`,
      },
    ],
    hardening: [
      'Open OCI Security List / iptables for ports 80/443; restrict Caddy origin to Cloudflare IP ranges if proxied.',
      'Keep HYDRO_DATABASE_DSN strictly in EnvironmentFile (do not duplicate in YAML).',
      'Enable automatic updates on the minor or patch channel with 60s readiness rollback.',
    ],
  },
  {
    slug: 'digitalocean',
    provider: 'DigitalOcean Droplets',
    badge: '5-Minute Setup',
    specs: 'Basic Droplet ($6/mo) · SQLite WAL or Managed PG',
    headline: 'Deploy HydroGo on DigitalOcean',
    summary:
      'Launch a complete CMS + commerce backend on a single $6/mo Droplet with embedded Admin Studio, media uploads (local or Spaces S3), and automated backups.',
    steps: [
      {
        title: '1. Provision a Droplet and install HydroGo',
        description: 'SSH into your Ubuntu 24.04 Droplet and fetch the static binary.',
        code: `curl -fsSL https://github.com/hydrohq/hydrogo/releases/latest/download/install.sh | sh`,
      },
      {
        title: '2. Boot immediately with SQLite WAL or attach Managed Postgres',
        description:
          'For zero external database cost, run with SQLite WAL. Or paste your DigitalOcean Managed PostgreSQL DSN into HYDRO_DATABASE_DSN.',
        code: `HYDRO_ENV=production \\
HYDRO_HTTP_PUBLIC_ORIGIN="https://api.yourdomain.com" \\
hydro serve --ssl=auto --domain api.yourdomain.com`,
      },
      {
        title: '3. Optional: Offload media to DigitalOcean Spaces',
        description:
          'Configure S3-compatible media storage so Droplet disk stays small and images convert cleanly to WebP.',
        code: `media:
  storage_driver: s3
  s3_endpoint: nyc3.digitaloceanspaces.com
  s3_bucket: my-hydro-media
  s3_region: nyc3
  # secrets can also come from HYDRO_MEDIA_S3_ACCESS_KEY / HYDRO_MEDIA_S3_SECRET_KEY
  s3_access_key: ""
  s3_secret_key: ""
  s3_use_ssl: true`,
      },
    ],
    hardening: [
      'Configure UFW (ufw allow 22,80,443/tcp && ufw enable).',
      'Verify setup completion cleanly via GET /healthz returning HTTP 200 ok.',
      'Enable automated backups or S3 backup sync via hydro backup.',
    ],
  },
  {
    slug: 'shared-hosting-cgi',
    provider: 'Shared Hosting (CGI / FastCGI)',
    badge: 'Unique to HydroGo',
    specs: 'cPanel / Apache / nginx FastCGI · SQLite WAL',
    headline: 'Run HydroGo on Shared Hosting (CGI & FastCGI)',
    summary:
      'Unlike Node.js or multi-container CMS platforms, HydroGo compiles to one CGO-free Linux binary that even runs under classic CGI and FastCGI hosts with SQLite.',
    steps: [
      {
        title: '1. Upload the linux/amd64 binary via SFTP',
        description:
          'Place the static hydro binary in cgi-bin/ (or outside public_html with a FastCGI socket). Make sure permissions are executable (0755).',
        code: `chmod 0755 ~/public_html/cgi-bin/hydro`,
      },
      {
        title: '2. Configure CGI wrapper or FastCGI listener',
        description:
          'Pass --cgi for per-request execution or --fastcgi for persistent FastCGI workers over stdin or loopback.',
        code: `#!/bin/sh
export HYDRO_DATABASE_DIALECT=sqlite
export HYDRO_DATABASE_DSN="/home/user/hydro_data/hydro.db"
exec /home/user/bin/hydro serve --cgi --config /home/user/hydro/config.yaml`,
      },
      {
        title: '3. Route clean URLs in .htaccess',
        description: 'Rewrite requests to your CGI handler cleanly while keeping SQLite outside webroot.',
        code: `RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^(.*)$ /cgi-bin/hydro.cgi/$1 [QSA,L]`,
      },
    ],
    hardening: [
      'Always store hydro_data/hydro.db and config.yaml outside public_html (never accessible via HTTP).',
      'Upgrade to standalone systemd / Docker on a VPS when traffic scales for in-memory caching and auto-updates.',
    ],
  },
];

export function getDeployGuide(slug: string): DeployGuide | undefined {
  return deployGuides.find((g) => g.slug === slug);
}
