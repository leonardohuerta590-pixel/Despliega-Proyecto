# Kit Maker — Würth México

Sistema de armado de kits para almacén. Permite a los operadores de bodega crear kits de productos, ensamblarlos paso a paso con validación de SKU por escáner, y registrar la ubicación final de cada kit.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/kit-maker run dev` — run the React frontend (port 19949)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Required env: `SESSION_SECRET` — secret for express-session cookie signing

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 + express-session + bcryptjs (session-based auth)
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Frontend: React + Vite + Wouter router + TanStack React Query
- UI: Tailwind CSS + shadcn/ui components
- Charts: Recharts
- Animations: Framer Motion
- Build: esbuild (CJS bundle) for API

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for API contract)
- `lib/api-client-react/src/generated/` — generated React Query hooks
- `lib/api-zod/src/generated/api.ts` — generated Zod schemas (used by API server for validation)
- `lib/db/src/schema/` — Drizzle ORM schema (`users.ts`, `kits.ts`)
- `artifacts/api-server/src/routes/` — Express route handlers (auth, kits, stats)
- `artifacts/kit-maker/src/pages/` — React pages
- `artifacts/kit-maker/src/context/` — AuthContext, KitContext
- `artifacts/kit-maker/src/components/` — LocationBadge, StepProgress
- `attached_assets/` — Würth México logo images (referenced via `@assets` alias in Vite)

## Architecture decisions

- Contract-first API: OpenAPI spec → Orval codegen → shared Zod schemas + React Query hooks
- Session auth via express-session + bcryptjs (no JWT); session stored server-side
- Flat DB columns for nested JSON (boxType, finalLocation, location) — simplifies Drizzle schema
- `@assets` Vite alias resolves to `workspace/attached_assets/` for Würth logo
- Three-tab home layout: Historial de Operaciones / Órdenes de Trabajo / Catálogo de Kits
- Kit assembly is a 3-step flow: Recolección (SKU scan) → Empaque (packing diagram) → Completado

## Product

- **Login/Register**: Session-based auth with Würth red branding
- **Home**: Three tabs — operation history, work orders to assemble, full kit catalog
- **Kit Form**: Create/edit kits with box type, final location, and product list
- **Assemble**: Scan product SKUs one by one to validate collection; updates status to in-progress
- **Packing**: Visual box diagram showing where to place each item
- **Done**: Celebration screen showing final warehouse location; marks kit completed
- **Dashboard**: Statistics with bar/pie charts and recent activity feed

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- `@assets` Vite alias needs `server.fs.allow` to include `attached_assets/` — Vite's `fs.strict` mode blocks paths outside root
- API server uses `req.session.userId` for auth; session is destroyed on logout
- `pnpm --filter @workspace/db run push` must be run after any schema change
- Run `pnpm --filter @workspace/api-spec run codegen` after any OpenAPI spec change

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
