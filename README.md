# hydrogo.dev

Official marketing website, documentation, and interactive admin demo for [HydroGo](https://github.com/hydrohq/hydrogo) — the single-binary Go headless CMS & commerce engine.

Live at [https://hydrogo.dev](https://hydrogo.dev).

## Stack

- **Framework:** [Astro](https://astro.build) (static output) + React islands
- **Styling:** Tailwind CSS + `@fontsource-variable/geist` & `@fontsource-variable/jetbrains-mono`
- **Hosting:** Cloudflare Pages (`functions/demo/[[path]].ts` handles SPA routing for `/demo/*`)

## Local Development

```bash
pnpm install
pnpm dev
```

Build and preview the production output:

```bash
pnpm build
pnpm preview
```

## Project Layout

- `src/pages/` — Landing, CMS, commerce, compare, deploy, blog, changelog, and docs routes
- `src/data/hydro-docs/` — Structured documentation sections and guides
- `src/components/` — Interactive explorers, diagrams, navigation, and UI sections
- `public/demo/` — Embedded static admin demo bundle
- `functions/` — Cloudflare Pages Functions

## Contributing

Contributions to documentation, typos, guides, and site fixes are welcome via pull request.

## License

[MIT](./LICENSE)
