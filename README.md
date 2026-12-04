# grouped-campaign

A UGC campaign app where a brand can make a campaign a **grouped campaign**: it invites other brands, they split the creator fee, and every brand gets the videos.

The full plan is in [docs/SYSTEM_DESIGN.md](docs/SYSTEM_DESIGN.md).

## What is in the repo

| Folder | What |
|---|---|
| `apps/api` | Backend: Fastify, TypeScript, Zod. Deploys to Render. |
| `apps/web` | Frontend: Next.js. Deploys to Vercel. (in progress) |
| `packages/ui` | `@gc/ui`, the app's UI components (a standalone copy, not linked to any other repo). |
| `packages/db` | Prisma schema, migrations and seed. Postgres on Neon. |
| `packages/shared` | Enums, validation schemas and money math used by both apps. |

## Run it locally

You need Node 22+ and pnpm. No database install is needed: a local Postgres runs from an npm package.

```bash
pnpm install
cp .env.example packages/db/.env
cp .env.example apps/api/.env      # then set JWT_SECRET and SEED_PASSWORD in both

pnpm db:start                      # terminal 1: local Postgres on port 5433
pnpm db:migrate                    # terminal 2: create the tables
pnpm db:seed                       # demo brands and creators
pnpm --filter api dev              # API on http://localhost:4000
pnpm --filter web dev              # web app on http://localhost:3000
```

Demo accounts from the seed (password is your `SEED_PASSWORD`):

| Role | Email |
|---|---|
| Brand (organizer, Starter plan) | `brewlab@demo.test` |
| Brands (Free plan) | `bella@demo.test`, `page@demo.test`, `bloom@demo.test` |
| Creators | `maya@demo.test`, `leo@demo.test`, `aisha@demo.test` |

## Tests

```bash
pnpm test
```

The API tests start their own Postgres on port 5434 and apply the migrations.
