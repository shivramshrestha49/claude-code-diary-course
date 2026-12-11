# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## IMPORTANT: Read the docs first

**ALWAYS refer to the relevant docs file(s) in the `/docs` directory BEFORE generating any code.** This applies to all code Claude Code writes or changes in this project, with no exceptions. Check which files exist in `docs/`, read every one relevant to the task, and follow its standards.

- `docs/ui.md` — UI coding standards (components, date formatting)
- `docs/auth.md` — authentication standards (Clerk only, route and data protection)
- `docs/data-mutations.md` — data mutation rules (`src/data/` helpers, colocated `actions.ts` server actions, zod validation)
- `docs/data-fetching.md` — data fetching and database access rules (server components only, `src/data/` helpers, per-user access)
- `docs/server-components.md` — server component standards (`params` / `searchParams` are Promises and MUST be awaited)

## Commands

- `npm run dev` — start the dev server (http://localhost:3000)
- `npm run build` — production build
- `npm run start` — serve the production build
- `npm run lint` — ESLint (flat config in `eslint.config.mjs`)

No test runner is configured yet.

## Stack

Next.js 16.5 (App Router), React 19, TypeScript, Tailwind CSS 4 (via `@tailwindcss/turbopack`). Source lives in `src/`; the path alias `@/*` maps to `./src/*`.

## Important: Next.js version

`AGENTS.md` warns that this Next.js version has breaking changes from older conventions. Before writing Next.js code, read the relevant guide in `node_modules/next/dist/docs/` (e.g. `app/`, `architecture/`) and heed deprecation notices. `next dev` auto-maintains the blocks in `AGENTS.md`; commit it with your work rather than deleting the blocks.

## Structure

Currently a fresh Create Next App scaffold: `src/app/` holds `layout.tsx`, `page.tsx`, and `globals.css`. The project is intended as a lifting diary app; no domain code, auth, or database exists yet.
