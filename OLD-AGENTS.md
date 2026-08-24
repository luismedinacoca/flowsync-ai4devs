# Repository Guidelines

FlowSync is a two-app monorepo: `backend/` (AdonisJS 7 API) and `frontend/` (React 19 + Vite). Run commands from within each app directory; there is no root package manifest.

## Project Structure & Module Organization

`backend/` uses AdonisJS subpath imports (`#controllers/*`, `#models/*`, `#validators/*`, etc.) declared under `imports` in `backend/package.json` — always import via the `#` alias, never relative paths. Controllers are wired into routes through `#generated/controllers` (`start/routes.ts`), a codegen registry produced by the `indexEntities`/`generateRegistry` hooks in `adonisrc.ts`; transformers (`app/transformers/`) are similarly indexed. HTTP routes are grouped under `/api/v1` with an `auth` prefix (public signup/login) and an `account` prefix guarded by `middleware.auth()`. Persistence uses Lucid + `better-sqlite3`; schema lives in `database/migrations/`, config in `config/`. `frontend/src/` is a minimal Vite SPA (`main.tsx`, `App.tsx`).

## Build, Test, and Development Commands

Backend (`cd backend`):
- `npm run dev` — serve with HMR (`node ace serve --hmr`)
- `npm run build` — production build (`node ace build`)
- `npm test` — run Japa suites (`node ace test`)
- `node ace test --suites=unit` — run one suite (`unit` or `functional`)
- `npm run lint` / `npm run format` / `npm run typecheck`

Frontend (`cd frontend`):
- `npm run dev` — Vite dev server
- `npm run build` — `tsc -b && vite build`
- `npm run lint` — oxlint
- `npm run preview`

## Coding Style & Naming Conventions

Backend: ESLint (`@adonisjs/eslint-config`) + Prettier (`@adonisjs/prettier-config`); TypeScript strict via `@adonisjs/tsconfig`. Files are snake_case (`access_tokens_controller.ts`, `user_transformer.ts`); classes are PascalCase. Frontend: oxlint; React components PascalCase in `.tsx`.

## Testing Guidelines

Japa runner with two suites defined in `adonisrc.ts`: `unit` (`tests/unit/**/*.spec.ts`, 2s timeout) and `functional` (`tests/functional/**/*.spec.ts`, 30s timeout). Name test files `*.spec.ts`. Functional tests use `@japa/api-client` against the running app.

## Commit & Pull Request Guidelines

Follow Conventional Commits with a scope, as in history: `fix(backend): ...`, `docs(slides): ...`, `chore: ...`. Descriptions are written in Spanish. Keep the subject imperative and scoped to one concern.
