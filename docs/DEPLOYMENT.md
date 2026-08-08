# Deployment guide

The app builds to a static `dist/` folder — it deploys anywhere that serves static files. No server runtime is required (the only "backend" is the optional Google Apps Script Web App, deployed separately — see `google-apps-script/README.md`).

## GitHub Pages (this repo is already configured for it)

This repo is pre-wired to deploy to `https://Anandpiyush21.github.io/nutrition-expense-tracker/`:

- `vite.config.ts` sets `base: '/nutrition-expense-tracker/'` so every built asset URL and the PWA manifest's `start_url`/`scope` resolve correctly under that subpath.
- `src/routes/router.tsx` sets React Router's `basename` from `import.meta.env.BASE_URL`, so it always matches the configured `base` automatically — dev stays at `/`, the production build serves under the subpath.
- `.github/workflows/deploy.yml` builds and publishes `dist/` to GitHub Pages on every push to `main`, via `actions/upload-pages-artifact` + `actions/deploy-pages`.
- `public/404.html` + a small restore script in `index.html` solve a GitHub Pages-specific gap: Pages has no server-side rewrite rules, so a direct link or refresh on a client-side route (e.g. `/nutrition-expense-tracker/foods`) would otherwise 404. GitHub serves the repo's `404.html` for any unmatched path; that file encodes the intended path into `?redirect=` and redirects to the app root, where `index.html`'s script restores it via `history.replaceState` before React Router mounts. This is the standard [rafgraph/spa-github-pages](https://github.com/rafgraph/spa-github-pages) pattern. Verified end-to-end against a simulated GitHub Pages response (real 404s, subpath mapping, no rewrites) — a direct link to a deep route correctly recovers and renders the right page.

**To actually turn it on, once the repo is pushed to GitHub:**

1. Push to `main` on `github.com/Anandpiyush21/nutrition-expense-tracker`.
2. Repo Settings → Pages → Source: **GitHub Actions**.
3. Push (or re-run the workflow) — the site publishes to `https://Anandpiyush21.github.io/nutrition-expense-tracker/`.

**If you fork this repo or rename it**, update `BASE_PATH` in `vite.config.ts` and `basePath` in `public/404.html` to match your new repo name (or set both to `'/'` if you deploy to a custom domain or a `<username>.github.io` user/org page instead).

## Netlify / Vercel / Cloudflare Pages

All three auto-detect Vite and handle SPA routing rewrites automatically (no `404.html` trick needed there — only GitHub Pages lacks server-side rewrites). The settings that matter:

- **Build command:** `npm run build`
- **Publish directory:** `dist`
- **Base path:** set `BASE_PATH` back to `'/'` in `vite.config.ts` first — the `/nutrition-expense-tracker/` subpath is a GitHub Pages-specific concession, not needed on platforms that give you a root domain.
- Netlify specifically: add a `public/_redirects` file with `/* /index.html 200` as a fallback (belt-and-suspenders; usually auto-detected for Vite anyway).

## Self-hosting

`dist/` is a plain static site — any web server (nginx, Caddy, a simple `serve` process) works, as long as `BASE_PATH` matches how you're actually serving it (root vs. a subpath) and unknown paths fall back to `index.html` so React Router can take over.
