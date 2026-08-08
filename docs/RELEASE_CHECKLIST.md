# Release checklist

## Repository setup (one-time)

- [ ] Add repository topics on GitHub for discoverability: `react`, `typescript`, `vite`, `pwa`, `tailwindcss`, `nutrition-tracker`, `expense-tracker`, `google-sheets`, `offline-first`, `open-source`.
- [ ] Set the repo description and website URL (the deployed app, once live) in GitHub's repo settings.
- [ ] Enable GitHub Pages (or confirm your deployment target) — see [docs/DEPLOYMENT.md](DEPLOYMENT.md).
- [ ] Add a social preview image (Settings → General → Social preview) once you have one.
- [ ] Replace the screenshot placeholders in the root `README.md` with real screenshots/GIFs.

## Before each release

- [ ] `npm run build` passes with no type errors.
- [ ] `npm run lint` passes.
- [ ] Manually smoke-test the core flow in a real browser: load sample foods → log a meal via Quick Add → confirm it appears on Dashboard, Analytics, Expenses, and Calendar.
- [ ] Test offline: `npm run build && npm run preview`, then disable network and confirm the app still loads and previously-loaded data still renders.
- [ ] If the Google Apps Script backend changed, redeploy it (Apps Script → Deploy → Manage deployments → new version) and re-test the `GoogleSheetsProvider` path against a real Sheet — this isn't covered by CI.
- [ ] Bump `version` in `package.json` if you're tagging a release.
- [ ] Update `docs/ROADMAP.md` if anything listed there shipped in this release.

## Publishing

- [ ] Tag the release (`git tag vX.Y.Z && git push --tags`) if using version tags.
- [ ] Write release notes: what shipped, any breaking changes to the `StorageProvider` interface or domain types (these affect anyone who forked and customized the storage layer).
