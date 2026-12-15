import { type DocSection, page, p, h2, h3, code, note, tip, warn, table, ul, ol } from './types';

export const upgrading: DocSection = {
  id: 'upgrading',
  title: 'Upgrading',
  pages: [
    page(
      'versioning',
      'Versioning policy',
      "How HydroGo numbers releases, what a version bump may break, and how database migrations are handled.",
      p("HydroGo follows [Semantic Versioning](https://semver.org). The version is injected at build time and shown by `hydro version`."),
      table(
        ['Release', 'May contain'],
        ['Patch (`0.2.1`)', 'Bug fixes only.'],
        ['Minor (`0.3.0`) while the major is 0', 'New features **and** changes to the API or config. Each such change is listed under "Changed" or "Removed" in the changelog with what to do.'],
        ['Major (`1.0.0` and later)', 'Breaking API changes only come with a new major version.'],
        ['Pre-release (`0.3.0-rc.1`)', 'Published as a GitHub pre-release; does not move the `latest` image tag.'],
      ),
      h2('Migrations'),
      ul(
        "Database migrations are **forward-only** and never edited after release, so any 0.x database can be upgraded to the next release by running the new binary's `hydro migrate`.",
        "Every migration ships SQL for SQLite, PostgreSQL and MySQL.",
        "A migration directory is never deleted: a database that applied it refuses to start without it.",
      ),
      h2('API stability'),
      p("The public API contract is kept in the repository under `docs/api/`. CI compares every change against the committed baseline, so accidental breaking changes are caught before release. Your frontends can pin the contract by generating a client from it with `hydro sdk generate`."),
      h2('Security fixes'),
      p("Fixes land in the latest release and the one before it. Stay within one release of the latest. See [Reporting vulnerabilities](doc:security/reporting)."),
      tip("Read `CHANGELOG.md` before every minor upgrade. The Unreleased section shows what is coming."),
    ),

    page(
      'upgrade-steps',
      'Upgrade steps and rollback',
      "A safe, repeatable procedure: back up, replace the binary, check, migrate, verify. And how to roll back.",
      h2('Procedure'),
      ol(
        "**Back up.** Database and media (see [Backups](doc:deployment/backups)).",
        "**Replace the binary.** Re-run `install.sh` or the Windows installer, or pull the new image tag.",
        "**Preview the change** with `hydro upgrade check`.",
        "**Apply migrations** with `hydro migrate`.",
        "**Verify** with `hydro doctor`, then start the server.",
      ),
      code('bash', `hydro backup sqlite --destination backups/ --media-dir data/media   # 1. back up (or pg_dump / mysqldump)
# 2. replace the hydro binary
hydro upgrade check --config config.yaml                            # 3. what will change
hydro migrate --config config.yaml                                  # 4. apply migrations
hydro doctor --config config.yaml                                   # 5. verify the install
hydro serve --config config.yaml`),
      p("Pin a version in automation instead of taking whatever is newest:"),
      code('bash', "HYDRO_VERSION=v0.12.0 sh install.sh\n# or the matching image tag\ndocker pull ghcr.io/hydrohq/hydrogo:v0.12.0"),
      h2('Rolling back'),
      p("`hydro rollback` restores a pre-migration **SQLite database snapshot** (whereas `hydro upgrade rollback` restores the previous `.prev` **Go binary**). `hydro migrate` takes a snapshot of a **SQLite** database before it applies anything. If the upgrade misbehaves, restore it:"),
      code('bash', "hydro rollback --snapshot PATH --confirm --config config.yaml"),
      ul(
        "Reinstall the previous binary version first, then run the rollback.",
        "For PostgreSQL and MySQL, restore the backup you took in step 1; the snapshot mechanism is for SQLite.",
        "Never reverse a migration by deleting tables or editing the migration ledger.",
      ),
      warn("Rolling back the database discards content written after the snapshot. Put the site in maintenance mode (Site settings, Maintenance) while you upgrade a busy site."),
      h2('Zero-downtime notes'),
      ul(
        "Run `hydro migrate` as a separate step before starting new instances, then roll instances one at a time behind your load balancer using `/readyz`.",
        "Keep the previous image tag so you can switch back quickly if the new release's schema migrations remain backwards-compatible (migrations are forward-only; see [Docker deployment](doc:deployment/docker) for snapshot restores).",
        "Because HydroGo is stateless apart from the database and media, a blue/green switch is a proxy change.",
      ),
      h2('Signed self-update (`hydro upgrade`)'),
      p("For standalone VPS and CGI deployments, HydroGo supports **Ed25519-signed**, **SHA256-verified** binary updates inside the Admin panel (**System → System Updates**, first tab) as well as a Dashboard update banner when a newer release is available. Every check enforces:"),
      ul(
        "**Signature & checksum verification:** Manifest payloads are verified against the compiled-in Ed25519 public key (`HYDRO_UPDATE_PUBLIC_KEY`) before any download URL is trusted, and downloaded binaries must match `sha256` byte-for-byte.",
        "**Edition lock (`edition`):** Custom builds (different `HYDRO_EDITION` than the manifest) block self-update cleanly so custom admin overlays cannot be overwritten accidentally.",
        "**Stepping-stone & SDK bounds:** `min_upgrade_from` blocks skipping required intermediate releases (`ErrUpgradePathBlocked`), while `min_sdk_version` / `max_sdk_version` guard API compatibility. Releases can also set `auto_update: false` to require manual confirmation.",
        "**Container safety:** Inside Docker (`/.dockerenv` or `HYDRO_CONTAINER=1`), in-place replacement is disabled and the panel displays the new version notice instead.",
      ),
      code('bash', `hydro upgrade status --json
hydro upgrade apply --yes
hydro upgrade rollback --yes   # restores .prev binary if needed`),
      h2('Safe opt-in auto-updates & health watchdog'),
      p("Unattended updates are **off by default** (`channel: off`) and can be enabled per-instance from **System → System Updates → Automatic Updates** (or locked via `HYDRO_AUTO_UPDATE=off|patch|minor`):"),
      ul(
        "**Channels & Release Tracks:** `off` (manual only), `patch` (`0.x.y → 0.x.z`), or `minor`, paired with signed release tracks (`stable`, `beta`, `alpha`) selected in **System → System Updates** or with `HYDRO_UPDATE_TRACK` (there is no `update.track` YAML key; `update:` holds only `manifest_url`, `public_key` and `allow_private_host`) (`v0.15.0+`). Releases marked `auto_update: false` or violating `min_upgrade_from` / `min_go_version` are blocked cleanly.",
        "**Maintenance window & jitter:** Applies only inside the configured local hour window (default `03:00–05:00`) with a random 0–15 minute startup jitter.",
        "**Pre-update backup & 60s health watchdog:** Before restarting, HydroGo takes a pre-migration database snapshot, keeps a `.prev` binary copy, verifies `schema_version` compatibility, and starts a 60s readiness watchdog that automatically rolls back on failure.",
      ),
      h2('Air-gapped & internal update mirrors (`v0.15.0+`)'),
      p("Disconnected networks and air-gapped enterprise environments can distribute signed updates from an internal HTTPS mirror or a local `file://` path using `update.manifest_url`, optional `update.public_key`, and `update.allow_private_host: true` (`--allow-internal-mirror` in CLI). Ed25519 signature, SHA-256 verification, and `.prev` rollback remain enforced end-to-end."),
      code('bash', `# Admin API endpoints
GET  /api/v1/admin/system/updates         # check status & changelog (?refresh=1 bypasses 10m cache)
POST /api/v1/admin/system/updates/apply   # verify, migrate, & trigger graceful re-exec
GET  /api/v1/admin/system/updates/policy  # read auto-update channel & maintenance window
POST /api/v1/admin/system/updates/policy  # save channel (off | patch | minor) & hours (0-23)`),
      h2('Release tracks (`stable`, `beta`, `alpha`)'),
      p("The update channel says how far a version may jump; the **release track** says which release train this instance follows. They are separate settings, both defaulting to the safest option."),
      table(
        ['Track', 'Receives', 'Use for'],
        ['`stable` (default)', 'Stable releases only', 'Production sites.'],
        ['`beta`', 'Stable and beta pre-releases', 'Staging or a pilot deployment that wants early access.'],
        ['`alpha`', 'Stable, beta and alpha pre-releases', 'Development and acceptance testing.'],
      ),
      ul(
        "Set the track in **System → System Updates** or with `POST /api/v1/admin/system/updates/policy` (`release_track: stable | beta | alpha`).",
        "An invalid track is rejected with a validation error; changing the track while `HYDRO_UPDATE_TRACK` is set returns `409 Conflict` because the environment variable locks it.",
        "Pre-release tags such as `v0.15.0-rc.1` are published as GitHub pre-releases and never move the `latest` container tag.",
        "A candidate release is filtered by the track before it is offered, so a `stable` instance never sees a beta manifest even when one is newer.",
      ),
      code('bash', `# Pin the track and update channel from the environment (locks both in the admin)
HYDRO_UPDATE_TRACK=beta HYDRO_AUTO_UPDATE=patch hydro serve --config config.yaml`),
      h2('Upgrading custom `hydro build` binaries (`edition=custom`)'),
      p("When you compile Go plugins into your binary with `hydro build`, HydroGo stamps `edition=custom` and your plugin list into the executable. In-place stock auto-updates (`hydro upgrade apply`) are **blocked on purpose** so a stock release binary cannot overwrite your compiled Go plugins."),
      code('bash', `# 1. Bump the core version in hydro.build.yaml (e.g. core: v0.12.0) and update go.mod if needed
# 2. Rebuild locally or in CI with your plugins intact
hydro build --goos linux --goarch amd64 --output dist/hydro-linux-amd64
# 3. Back up, swap the binary, migrate, verify
hydro backup sqlite --destination backups/ --config config.yaml
hydro migrate --config config.yaml && hydro doctor --config config.yaml`, 'custom upgrade workflow'),
      h2('Private update gateways & domain locking'),
      p("Commercial `hydro-modules` builds (`-tags hydromodules`) distribute updates through a private gateway (`HYDRO_UPDATE_MANIFEST_URL`) authenticated with a Bearer token (`HYDRO_UPDATE_TOKEN`) and optional `X-Hydro-Site` (`HYDRO_SITE_HOST`) + edge IP pinning (`token=domain@ip`). Contact `info@ardalabs.dev` for private distribution access."),
      h2('Related commands'),
      table(
        ['Command', 'Purpose'],
        ['`hydro upgrade check`', 'Show pending migrations and database compatibility.'],
        ['`hydro upgrade status`', 'Check a signed release manifest for newer compatible versions.'],
        ['`hydro upgrade apply --yes`', 'Verify Ed25519 signature + SHA256, back up `.prev`, and atomically swap the binary.'],
        ['`hydro upgrade rollback --yes`', 'Restore the `.prev` binary created by `apply`.'],
        ['`go run ./tools/release-manifest`', 'Sign `hydro-update.json` with `--min-upgrade-from`, `--no-auto-update`, and `--requires-migration`.'],
        ['`hydro db diff`', 'Compare the database with the expected schema.'],
        ['`hydro db reindex`', 'Rebuild database indexes (maintenance).'],
        ['`hydro schema diff --baseline A --current B --public-key KEY`', 'Compare signed release migration ledgers.'],
        ['`hydro migration create --id YYYYMMDDHHMM_name --module MODULE --out migrations`', 'Scaffold a migration (contributors).'],
      ),
    ),

    page(
      'releasing',
      'Release process',
      "For maintainers: how a tagged release produces binaries, the Windows installer, checksums and container images.",
      ol(
        "Move the **Unreleased** notes in `CHANGELOG.md` under a new `## [x.y.z] - date` heading.",
        "Tag and push: `git tag vX.Y.Z && git push origin vX.Y.Z`.",
        "The release workflow (`.github/workflows/release.yml`) builds binaries for Linux, macOS and Windows (amd64 and arm64), the Windows `Setup.exe`, `SHA256SUMS` and the container image, and creates the GitHub release with that changelog section.",
        "Tags containing a hyphen (`v0.12.0-rc.1`) publish as pre-releases and do not move the `latest` image tag.",
        "If the public API changed, update `packages/client` and any copies of it in your frontends. Nothing is published to npm.",
      ),
      code('bash', "git tag -a v0.12.0 -m \"HydroGo v0.12.0\"\ngit push origin v0.12.0"),
      h2('Verifying a download'),
      p("Every release includes `SHA256SUMS`. The install scripts verify it automatically; to check by hand:"),
      code('bash', "sha256sum -c SHA256SUMS --ignore-missing"),
      p("Release manifests can also be verified with the built-in command:"),
      code('bash', "hydro release verify --manifest PATH --public-key PATH [--root PATH]"),
      note("Contributors: do not edit a released migration. Add a new one."),
    ),
  ],
};
