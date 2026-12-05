# AGENTS.md

This repo is `city-benchmark`: A city benchmark website.
Scaffolded with `@adbayb/stack`; workflow scripts delegate to the `stack` binary.

> Extend any section below as rules emerge.

## Project overview

- `city-benchmark`: A city benchmark website.
- Repository: `git@github.com:adbayb/city-benchmark.git` (`adbayb/city-benchmark`).
- `city-benchmark/`: private Astro static site (React views, `@adbayb/design-system`, zero client JS besides inline progressive-enhancement scripts), deployed to GitHub Pages at `https://adbayb.github.io/city-benchmark/` by the `deploy` job of `.github/workflows/continuous-delivery.yml`. Content is in French.
- `city-benchmark/src/`: hexagonal architecture, no slice folder. `hexagon/` (domain, driver/driven ports, use cases; no I/O) is imported by adapters/startup only through `hexagon/index.ts`; `adapters/` holds API clients (one folder per provider; shared HTTP client, batching and parsing in `http/`, imported via its `index.ts`), `fake/` samples, `react/` views, `astro/` layout and pages; `startup/astro.ts` is the composition root. Pages in `adapters/astro/pages/` stay thin driver adapters and are routed by the `adapterRoutes` integration in `city-benchmark/astro.config.ts` (no `src/pages/`): register new pages in its `ROUTES`.
- Build data source: `CITY_DATA_SOURCE=fake` uses offline samples (CI, `.github/workflows/workflow.yml`); `real` (default) calls the public APIs at build time. `CITY_MIN_POPULATION` (default 20000) and `CITY_INCLUDED_REGIONS` (default `11`, every Île-de-France commune) bound covered communes. All are declared in `turbo.json` `env`.
- Root configs: `oxlint.config.ts` extends the `@adbayb/stack` preset (Astro override), `oxfmt.config.ts` re-exports its preset; `tsconfig.json` extends the shared preset; `turbo.json` is local. Extend, don't replace.
- Workspace: `city-benchmark`, `examples/*`, `tools/*` (`pnpm-workspace.yaml`, `saveExact`). Add nested `AGENTS.md` for package-specific rules; nearest wins.

## Instruction precedence

`AGENTS.md` applies to its subtree; nearest wins on conflicts. Repo rules override skill defaults; each skill owns its internal precedence.

## Bootstrap

- Match `devEngines` in root `package.json` (Node, pnpm) before running anything.
- `stack create` already runs `pnpm install` and `stack install`; when cloning instead, run `pnpm install --frozen-lockfile` (its lifecycle runs `stack install`).
- `stack install` writes `.git/hooks/pre-commit` (`stack fix` on staged files, then `git add -A`) and `commit-msg` (`stack check --filter commit`). Re-run if missing.

## Commands

Root scripts are thin wrappers; use them, not raw tools.

- `pnpm build` -> `stack build`: cached turbo build of the static site to `city-benchmark/dist/**` via Astro (`CITY_DATA_SOURCE=fake pnpm build` works offline).
- `pnpm check` -> `stack check`: build + dependency/template/format/code checks; commit checks are separate (`--filter commit` or hook).
- `pnpm fix` -> `stack fix`: cached build, then oxlint + oxfmt autofix.
- `pnpm test` -> `stack test`: turbo tests, build first.
- `pnpm start` / `pnpm watch`: turbo start/watch runs (package-defined).
- `pnpm migrate` -> `stack migrate`: bumps `@adbayb/stack` to latest, then 3-way merges its template changes; resolve conflict markers, keep intentional local edits.
- `pnpm clean` -> `stack clean`: removes git-ignored files and `node_modules/.cache`; keeps installed dependencies/`.env*`; never hand-delete `dist/`.
- `pnpm release:changelog` adds a changeset; `release:{version,snapshot,publish}` run only in `.github/workflows/continuous-delivery.yml`.

Focused: `pnpm check --filter <code|formatting> [files...]` (files only apply to these filters), `pnpm check --filter <dependency|template|commit>`, `pnpm fix [files...]`, `pnpm --filter <package> test`. CI: install -> build -> check -> test.

### Testing

- Use Vitest with its `expect` assertions and `vi` mocking APIs.
- Run `pnpm check` and `pnpm test` before finishing; fix regressions, report pre-existing failures.
- Test design and baseline handling: `software-design` reference `testing-refactoring.md`.

## Code style guidelines

Use `pnpm fix` for formatting and lint autofixes; never hand-format.

Name files/folders in kebab-case unless tooling-mandated (`README.md`).

Design/style defaults: the `software-design` skill (SKILL.md + references). Load the repo copy when present; otherwise ask before installing it (`pnpm dlx skills add adbayb/stack --skill software-design -g`). Add repo-specific rules here; if it cannot load, follow local conventions and ask before structural changes.

## Security considerations

- Never commit secrets; use env vars, keep `.env*` ignored, and never log/print them.
- Code-level security rules: `software-design` reference `security.md`.
- Pin devDependencies exactly (`saveExact`, `workspace:*` locally); use caret for `dependencies` and `peerDependencies` (`workspace:^` for local deps); peer ranges stay explicit. `stack check` enforces; review Renovate.

## PR instructions

- Conventional Commits for PR titles and commits (commitlint + hooks).
- Before review: required checks green; changeset for non-internal changes (`pnpm release:changelog`).
- Do not commit, push, force-push, or publish unless asked; preserve unrelated worktree edits.
