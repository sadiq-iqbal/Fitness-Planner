# FitBid

A competitive fitness and nutrition bidding platform — clients post health goals, certified trainers and nutritionists compete by submitting bids, and once selected, everyone collaborates in a shared engagement dashboard for workouts, meals, progress tracking, messaging, and check-ins.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at `/api`)
- `pnpm --filter @workspace/fitbid run dev` — run the frontend (Vite dev server)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Clerk env: `CLERK_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY`, `VITE_CLERK_PUBLISHABLE_KEY` — auto-provisioned

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19 + Vite 7, Tailwind CSS v4, wouter, TanStack Query
- Auth: Clerk (`@clerk/react` on frontend, `@clerk/express` on backend)
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — Source of truth for the API contract
- `lib/api-client-react/src/generated/` — Generated React Query hooks
- `lib/api-zod/src/generated/` — Generated Zod validation schemas
- `lib/db/src/schema/` — Drizzle ORM table definitions
- `artifacts/fitbid/src/pages/` — Frontend pages (landing, dashboard, posts, engagements, etc.)
- `artifacts/fitbid/src/components/` — UI components (layout, engagement tabs, onboarding)
- `artifacts/api-server/src/routes/` — API route handlers (users, posts, engagements, workouts, meals, progress, social)
- `artifacts/api-server/src/middlewares/` — Auth and Clerk proxy middleware

## Architecture decisions

- **Contract-first API**: OpenAPI spec drives codegen for both React Query hooks and Zod schemas. No raw fetch calls in the frontend.
- **No query params in OpenAPI**: Orval generates `{OperationId}Params` in both Zod and types barrels causing TS2308 name collision — query params are omitted from the spec; routes read them via `req.query`.
- **Clerk auth via proxy**: `clerkProxyMiddleware` in the API server proxies Clerk's frontend API through `/api/__clerk` so custom domains work without DNS CNAME config.
- **Role-aware UI**: All protected pages check `useGetMe().data.role` to conditionally render client/trainer/nutritionist views.
- **User sync on first request**: `GET /api/users/me` auto-creates the user record from Clerk identity on first call — no separate registration step.

## Product

- **Clients** post fitness/nutrition goals (title, budget, timeline, role needed)
- **Professionals** (trainers and nutritionists) browse posts and submit competitive bids with proposals and pricing
- **Clients** compare bids side-by-side and accept — this auto-creates an Engagement
- **Engagement dashboard** has 6 tabs: Overview (stats + activity), Workouts, Meals, Progress (charts), Messages (group chat), Check-ins
- **Directory** lets anyone browse approved professionals with ratings and availability
- **Notifications** system tracks engagement activity

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- OpenAPI query params cause Orval type collisions — always use path/body params only
- DB lib must be rebuilt with `pnpm run typecheck:libs` when new tables are added before the API server can see them
- Clerk packages need to be in `minimumReleaseAgeExclude` in `pnpm-workspace.yaml` to install fresh releases
- `useListWorkoutPlans(engagementId, options)` — all engagement-scoped hooks take `engagementId` as first positional arg

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- See the `clerk-auth` skill for auth setup and customization details
