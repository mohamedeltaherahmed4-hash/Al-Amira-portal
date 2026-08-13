# عيادات الأميرة — بوابة المريض

تطبيق Expo عربي باتجاه RTL يربط المريض مباشرة بواجهة عيادات الأميرة الحالية لحجز المواعيد ومتابعتها.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- `pnpm --filter @workspace/mobile run dev` — run the Expo mobile app
- The patient app calls the existing PHP API at `https://alamiraphysiotherapy.freedev.app/api.php`; the API server artifact is not used for patient data.

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/mobile/app/` — the four URL routes (`/`, `/login`, `/register`, `/admin-login`) and the authenticated portal state screens.
- `artifacts/mobile/context/AuthContext.tsx` — secure patient session persistence using Expo Secure Store.
- `artifacts/mobile/lib/api.ts` — the existing PHP API request wrapper and response normalization.
- `artifacts/mobile/constants/colors.ts` — clinic brand tokens.

## Architecture decisions

- The app keeps patient-only views inside the authenticated `/` route; dashboard, booking, appointments, details, history, profile, and reviews are in-app states rather than additional URL routes.
- Patient authentication uses the existing `login` and `register` actions, and sessions are stored with Expo Secure Store.
- Services, appointments, medical history, and reviews are loaded from the supplied PHP API only. No local mock records or new backend routes are used.
- Review submission is only enabled for API appointments with the `completed` status and an appointment id not already present in the real reviews response.

## Product

The portal provides Arabic RTL patient onboarding, login, real clinic services, appointment booking and status tracking, appointment details, medical history, completed-appointment ratings, profile access, and an explicit admin handoff.

## User preferences

- Keep the patient portal Arabic and RTL.
- Do not modify or replace the existing PHP API or admin system.

## Gotchas

- The clinic phone and WhatsApp number were not provided by the existing API contract, so the contact actions remain visibly unavailable rather than using invented contact data.
- The API is public/external and may be unreachable from the development container; the app exposes connection and empty states instead of silently substituting data.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
