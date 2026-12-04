<div align="center">

# ReliefMesh

### Disaster response coordination for Sri Lanka, from a citizen's SOS to a closed incident

*Safety for Every Life.*

![Next.js](https://img.shields.io/badge/Next.js-14-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Prisma-4169E1?logo=postgresql&logoColor=white)
![Expo](https://img.shields.io/badge/Mobile-Expo%20SDK%2058-000020?logo=expo&logoColor=white)
![Vitest](https://img.shields.io/badge/unit-Vitest-6E9F18?logo=vitest&logoColor=white)
![Playwright](https://img.shields.io/badge/e2e-Playwright-2EAD33?logo=playwright&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-blue)

[Overview](#overview) · [Architecture](#architecture) · [Getting started](#getting-started) · [Challenges](#engineering-challenges-and-how-we-solved-them) · [Roadmap](#roadmap) · [Security](#security)

</div>

---

## Overview

ReliefMesh is one platform that links **citizens, operators, responders and organisations**, so every emergency moves through a clear, audited lifecycle:

```
report → verify → assign → respond → resolve → close
```

It covers all kinds of disasters, natural and human-made, not only floods.

| Problem | What ReliefMesh does |
|---|---|
| Emergency reports arrive scattered and unverified | One intake (web, mobile and WhatsApp SOS), operator verification, a live incident map |
| Responders and resources are assigned ad hoc | Role-based assignment, a volunteer registry, transactional resource allocation |
| No record of who did what | An audit row for every sensitive action, plus rate limiting and custom bcrypt + signed-JWT auth |
| Households without smartphones are left out | The Guardian SOS concept, with keypad-phone and BLE button access paths (simulated in this build) |

**Concept project** by [Poojana Kaveesh Sellahewa](https://poojana-portfolio.vercel.app/), presented at **Problem Hunt 2026**.

## Key features

- **Incident lifecycle with guarded transitions.** A server-side `ALLOWED_TRANSITIONS` table rejects invalid jumps (for example `REPORTED → RESOLVED`) with HTTP 409.
- **Live incident map.** Leaflet + OpenStreetMap, with map and list rendered from the same data. WhatsApp SOS pins carry their disaster category.
- **Citizen SOS remote.** One-tap SOS with live tracking of your own report.
- **Five roles.** `ADMIN`, `OPERATOR`, `RESPONDER`, `CITIZEN`, `ORGANISATION`, with permissions defined in one file.
- **Volunteers and resources.** Self-service volunteer registration. Allocation is transactional, so over-allocation is rejected rather than silently clamped.
- **Notifications.** Status changes, assignments, and a fan-out to every operator when a CRITICAL incident is verified.
- **Analytics.** Incidents by category and severity, a 14-day trend, and the average VERIFIED→RESOLVED time computed from the audit trail.
- **Guardian monitoring and Resilience Lab.** Simulated device SOS events, power-budget and pricing models, all clearly labelled `SIMULATED`.
- **Mobile app.** An Expo / React Native citizen client (`mobile/`) with auth, SOS and report tracking.

## Architecture

A **modular monolith**: one Next.js app with layers separated by folder rather than by network boundary. Details are in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

```mermaid
flowchart LR
    subgraph Clients
        W[Web app<br/>Next.js App Router]
        M[Mobile app<br/>Expo / React Native]
        WA[WhatsApp SOS bot]
        G[Guardian device<br/>simulated]
    end

    subgraph ReliefMesh["ReliefMesh (Next.js 14)"]
        MW[middleware.ts<br/>session + headers]
        API[API routes<br/>Zod validation]
        SVC[Services<br/>business rules + permissions]
        REPO[Repositories<br/>Prisma only]
        SEC[lib/security<br/>rate limit · audit · timing-safe]
    end

    DB[(PostgreSQL)]

    W -->|httpOnly JWT cookie| MW
    M -->|Bearer token| MW
    WA -->|HMAC-signed webhook| API
    G -->|shared-secret header| API
    MW --> API --> SVC --> REPO --> DB
    API -.-> SEC
    SVC -.-> SEC
```

| Layer | Responsibility | Location |
|---|---|---|
| API routes | Parse the request, validate with Zod, map errors to HTTP codes | `src/app/api/**/route.ts` |
| Services | Business rules, permission checks, side effects (notifications) | `src/services/` |
| Repositories | Database reads and writes only, with no role logic | `src/repositories/` |
| Permissions | One role-to-permission map | `src/lib/permissions/index.ts` |
| Security | Rate limiting, audit log, constant-time comparison | `src/lib/security/` |

**Incident lifecycle:** `REPORTED → UNDER_REVIEW → VERIFIED → ASSIGNED → RESPONDING → RESOLVED → CLOSED`. Each transition writes the status change and its `IncidentUpdate` audit row in a single Prisma transaction.

## Tech stack

| Area | Technology |
|---|---|
| Web | Next.js 14 (App Router), React 18, TypeScript (strict), Tailwind CSS |
| Data | PostgreSQL 14+, Prisma 5 |
| Auth | bcrypt (12 rounds) + `jose` signed JWT. No third-party auth service. |
| Maps and charts | Leaflet / react-leaflet, Recharts |
| Mobile | Expo SDK 58, React Native 0.88, React Navigation 7, EAS Build |
| Testing | Vitest (unit), Playwright (end-to-end) |
| CI | GitHub Actions (`competition-verification.yml`) |
| Hosting | Vercel |
| Integrations | WhatsApp SOS ingest (HMAC-signed webhook) |

## Getting started

### Prerequisites

- Node.js 20 LTS or later
- PostgreSQL 14+ (local, or hosted on Supabase, Neon, Railway and similar)

### 1. Install and configure

```bash
npm install
cp .env.example .env
```

Edit `.env`:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Your Postgres connection string |
| `AUTH_SECRET` | Session signing key. Generate with `openssl rand -base64 32`. |
| `GUARDIAN_DEVICE_API_SECRET` | Shared secret for the simulated Guardian device endpoints |
| `WHATSAPP_SOS_INGEST_SECRET` | Optional. HMAC key shared with the WhatsApp SOS bot. |
| `NEXT_PUBLIC_APP_URL` | Public base URL, `http://localhost:3000` locally |

`.env` is git-ignored. Never commit it.

### 2. Database

```bash
npm run prisma:migrate   # create tables from prisma/schema.prisma
npm run prisma:seed      # demo users (ADMIN, OPERATOR, RESPONDER, CITIZEN) + a demo incident
```

The seeded accounts use the password `Password123!`. They are for local development only.

### 3. Run

```bash
npm run dev              # http://localhost:3000
```

### 4. Verify

```bash
npm run typecheck        # strict TypeScript
npm run lint
npm run test             # Vitest: permissions, validation, security, pricing
npm run build            # production build

# End-to-end (app running in another terminal)
npx playwright install chromium
npm run test:e2e

# Exercise the simulated Guardian SOS endpoint
GUARDIAN_DEVICE_API_SECRET=<value from .env> npx tsx scripts/simulate-sos.ts
```

### Mobile app

```bash
cd mobile && npm install && npx expo start
```

See [`mobile/README.md`](mobile/README.md) for EAS cloud builds.

## Project structure

```
src/
  app/            Routes: dashboard, incidents, map, sos, guardian, resources, volunteers, resilience-demo, api/
  components/     UI (ui/, layout/, dashboard/, map/)
  services/       incident, notification, resource, volunteer, guardian
  repositories/   Prisma access per entity
  lib/            auth, db, geo, permissions, security, validation, guardian pricing and resilience models
  middleware.ts   Session handling and security headers
prisma/           schema.prisma, migrations, seed.ts
mobile/           Expo / React Native citizen app
tests/            Vitest unit suites + Playwright e2e (tests/e2e/)
scripts/          simulate-sos.ts
docs/             Architecture, database, Guardian, pricing, keypad access, resilience lab, roadmap
```

## Engineering challenges and how we solved them

| # | Challenge | How we solved it |
|---|---|---|
| 1 | **IDOR in the incident workflow.** A responder could change the status of *any* incident, not only those assigned to them. | Ownership is now checked in the service layer before any transition, and automated regression tests cover the IDOR fix. Cross-tenant e2e tests confirm that citizen A cannot open citizen B's incident. |
| 2 | **Status and audit trail drifting apart.** A crash between "update status" and "write audit row" would leave history wrong. | Both writes go through `incidentRepository.updateStatus` inside **one Prisma transaction**, so they commit or fail together. |
| 3 | **Stale privileges in long-lived JWTs.** A demoted or disabled user kept their old role until the token expired. | Role and account status are **revalidated from the database on every session check**. The token is never trusted alone. |
| 4 | **User enumeration by timing.** Unknown emails returned faster than wrong passwords. | Login runs a **dummy bcrypt compare** for unknown emails, so both paths take the same time. The Guardian secret uses a constant-time comparison. |
| 5 | **A Content-Security-Policy broke hydration site-wide.** A hash-based `script-src` blocked the per-request inline `<script>` tags that the App Router uses to stream RSC payloads. | We **reverted** rather than ship a broken app, and kept the other hardening headers. The design for the replacement, a request-scoped nonce threaded through `middleware.ts`, is documented in `next.config.js`. |
| 6 | **Flaky end-to-end tests.** `login()` and `logout()` helpers waited for the URL change, not for the page to settle. | The helpers now wait for page state, which removed dev-mode races. Responsive layout fixes landed in the same pass. |
| 7 | **One API for web cookies and a native mobile app.** | Bearer-token auth was added **alongside** the cookie session, behind the same permission layer. `mobile/` is excluded from the root TypeScript build. |
| 8 | **Live map updates without WebSocket infrastructure.** | The SOS map and incident list poll every **2 seconds**, and role notifications refresh every 5 seconds in visible tabs. This is cheap at our scale and needs no extra infrastructure. |
| 11 | **Accepting SOS reports from a WhatsApp bot without opening a spoofable endpoint.** | The ingest route requires an **HMAC-SHA256 signature over a 13-digit timestamp** (`x-reliefmesh-signature`), checked in constant time, so stale or forged requests are rejected. |
| 9 | **Prisma Client missing on Vercel builds.** | A `postinstall: prisma generate` hook makes every deploy generate the client. |
| 10 | **Over-allocating scarce resources.** | Quantity-in-use and the allocation row commit together. Requests over the limit fail with a 409 instead of being silently clamped. |

## Branches and development workflow

`main` is the production baseline. Work happens on short-lived, prefixed branches that merge through pull requests:

| Prefix | Used for | Examples |
|---|---|---|
| `feature/` | New capabilities | WhatsApp SOS live map, keypad-phone access, Guardian pricing |
| `competition/` | Problem Hunt 2026 readiness | `resilience-lab`, `commercial-readiness`, `resilience-design` |
| `design/` | UI and motion work | landing motion polish, operations workspace, cookie consent |
| `fix/` | Bug fixes | e2e flakiness, login/logout race, SOS session activity |
| `codex/`, `release/` | Integration and release candidates | citizen SOS production, Figma homepage release |

Every PR is checked by the `competition-verification` workflow: typecheck, lint, unit tests and build.

## Roadmap

**Done**
- [x] Auth, roles, permission layer and seed data
- [x] Incident lifecycle, verification, assignment and the live map
- [x] Volunteers, resources, notifications and dashboard analytics
- [x] Security hardening: IDOR fix, rate limiting, security headers and audit logging
- [x] Playwright e2e suite and a mobile-responsive layout
- [x] Expo mobile citizen app with Bearer auth
- [x] WhatsApp SOS intake with category and location on the live map
- [x] Guardian Resilience Lab, plus pricing and unit-economics models

**Next**
- [ ] Nonce-based Content-Security-Policy via middleware
- [ ] Move the rate limiter to a shared store (Redis) for multi-instance deploys
- [ ] Replace notification polling with push (Web Push or Expo notifications)
- [ ] Offline-first SOS queueing on mobile for low-connectivity areas
- [ ] SMS and USSD fallback for keypad-phone households
- [ ] Sinhala and Tamil localisation

**Later**
- [ ] Guardian hardware pilot (cellular and BLE SOS button) with real device telemetry
- [ ] Integration with district Disaster Management Centre workflows
- [ ] Organisation dashboards for NGOs and relief partners

The detailed plan is in [`docs/ROADMAP.md`](docs/ROADMAP.md).

## Security

- Passwords are hashed with bcrypt (12 rounds). Sessions are signed JWTs in `httpOnly`, `sameSite=lax` cookies.
- Every input is validated with Zod before it reaches the database.
- Login, registration, incident creation and device endpoints are rate-limited.
- Responses carry `X-Frame-Options: DENY`, `nosniff`, a `Referrer-Policy` and a `Permissions-Policy`. A nonce-based CSP is on the roadmap.
- The WhatsApp SOS ingest endpoint verifies a timestamped HMAC signature.
- Sensitive actions write an `AuditLog` row. Audit failures never block the action itself.
- Guardian events are always tagged `isSimulated: true`. No code path claims a real device is connected.

Found a vulnerability? Please open a private security advisory rather than a public issue.

## Documentation

| Doc | Contents |
|---|---|
| [ARCHITECTURE](docs/ARCHITECTURE.md) | Layering, auth and lifecycle design |
| [DATABASE](docs/DATABASE.md) | Schema and entity relationships |
| [GUARDIAN](docs/GUARDIAN.md) · [PRICING](docs/GUARDIAN_PRICING.md) | SOS device concept and cost model |
| [KEYPAD_PHONE_ACCESS](docs/KEYPAD_PHONE_ACCESS.md) | Access for households without smartphones |
| [RESILIENCE_LAB](docs/RESILIENCE_LAB.md) | Power budget and disaster communications |
| [ROADMAP](docs/ROADMAP.md) | Day-by-day build log and plan |

## License

[MIT](LICENSE) © 2026 Poojana Kaveesh Sellahewa

---

<div align="center">

Built by **Poojana Kaveesh Sellahewa** · [Portfolio](https://poojana-portfolio.vercel.app) · [LinkedIn](https://www.linkedin.com/in/poojana-kaveesh-sellahewa-3048b8387/)

</div>
