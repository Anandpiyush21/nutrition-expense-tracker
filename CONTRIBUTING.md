# Contributing

Thanks for considering a contribution — this project is meant to be genuinely useful to build on, not just a portfolio piece to admire from a distance.

## Getting set up

See [docs/DEVELOPER_GUIDE.md](docs/DEVELOPER_GUIDE.md) for local setup, scripts, folder structure, and coding conventions. The short version:

```bash
npm install
npm run dev
```

No account, API key, or backend is required to develop against — everything runs on IndexedDB.

## Before you start on something big

For anything more than a small fix, please open an issue first describing what you want to change and why. This avoids duplicated effort and lets us align on approach before you invest time — especially for anything touching `StorageProvider` or the domain types in `src/types/domain.ts`, since those ripple across every feature.

Good first contributions: the [roadmap](docs/ROADMAP.md) lists several features designed for but not yet built (recipe builder UI, onboarding flow, CSV import, a test suite) with notes on where each one plugs into the existing architecture.

## Code style

- Strict TypeScript — avoid `any` outside genuinely dynamic boundaries.
- Business logic goes in a feature's `services/*.ts` as pure functions (no React, no I/O) wherever possible — see `docs/DEVELOPER_GUIDE.md`.
- Reuse `src/components/ui/*` primitives instead of one-off styled elements.
- No comments explaining *what* code does; only *why*, when it's non-obvious.
- Run `npm run build` (typecheck) and `npm run lint` before opening a PR.

## Commit messages

Describe the *why*, not just the *what*. Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, ...) are welcomed but not required.

## Pull requests

- Keep PRs focused — one feature or fix per PR is easier to review than a bundle of unrelated changes.
- Fill out the PR template; link the issue it addresses if there is one.
- If your change touches the storage layer, update `docs/STORAGE_PROVIDERS.md` or `docs/DATA_FLOW.md` if the behavior they describe changed.
- If your change touches the Google Apps Script backend, note that it can't be verified by CI (no live Google account in this repo's automation) — describe how you tested it (e.g. against a real deployed Sheet).

## Reporting bugs / requesting features

Use the issue templates — they ask for the context that's actually needed to act on a report (repro steps for bugs, problem statement for features).

## Code of Conduct

Participation in this project is governed by our [Code of Conduct](CODE_OF_CONDUCT.md).
