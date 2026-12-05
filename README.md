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

## Deploy

Database on Neon, API on Render, web app on Vercel, all in Singapore. You create the accounts and paste
the secrets into each dashboard; nothing secret is stored in git.

### 1. Neon (database)

1. Create a project in region **AWS Asia Pacific (Singapore)**.
2. From **Connect**, copy two connection strings:
   - **Pooled** (host has `-pooler`) → used as `DATABASE_URL`.
   - **Direct** (pooling switched off) → used as `DIRECT_URL`, for migrations.

### 2. Render (API)

1. **New → Blueprint**, pick this GitHub repo. Render reads `render.yaml`.
2. Fill in what it asks for:
   - `DATABASE_URL`, `DIRECT_URL`: from Neon.
   - `WEB_ORIGIN`, `WEB_URL`: the Vercel URL from step 3 (for now `https://example.com`, update after step 3).
   - `RESEND_API_KEY`: leave empty until you have one. Without it, invite emails are written to the Render log.
3. Deploy. Migrations run on start. Check `https://<your-api>.onrender.com/health` returns `{"status":"ok"}`.

The free plan sleeps after 15 idle minutes, so the first request after a pause takes about a minute.

### 3. Vercel (web)

1. **Add New → Project**, import this repo, set **Root Directory** to `apps/web`.
   `apps/web/vercel.json` sets the install and build commands and the Singapore region.
2. Environment variable `API_URL` = the Render URL, e.g. `https://grouped-campaign-api.onrender.com`.
3. Deploy, then put the Vercel URL into Render's `WEB_ORIGIN` and `WEB_URL` (invite links use `WEB_URL`).

### 4. Demo data (optional)

Adds the demo brands and creators so a new brand has creators to pick. Run from your machine with the
**direct** Neon string; it only adds or updates the demo accounts:

```sh
DATABASE_URL="<neon direct>" DIRECT_URL="<neon direct>" SEED_PASSWORD="<pick one>" pnpm db:seed
```

### 5. Real emails (optional)

Without a domain, use Brevo: add your email as a sender in Brevo (Senders, Domains & Dedicated IPs → Senders)
and confirm it, create an API key (SMTP & API → API Keys), then set `BREVO_API_KEY` on Render and `EMAIL_FROM`
to that address, e.g. `Veel <you@gmail.com>`. Brevo is used before Resend when both keys are set.

With a domain, Resend works too: create a key at resend.com and set `RESEND_API_KEY` on Render. Until you
verify a domain in Resend, its test sender `onboarding@resend.dev` only delivers to the email your Resend
account uses; after verifying, set `EMAIL_FROM` to an address on that domain.
