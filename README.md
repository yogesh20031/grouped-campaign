# grouped-campaign

A UGC campaign app where a brand can make a campaign a **grouped campaign**: it invites other brands, they split the creator fee, and every brand gets the videos.

The full plan is in [docs/SYSTEM_DESIGN.md](docs/SYSTEM_DESIGN.md).

## Where it stands

Live: web on Vercel (`https://grouped-campaign.vercel.app`), API on Render
(`https://grouped-campaign-api.onrender.com`), database on Neon.

| Built | Notes |
|---|---|
| Sign up and log in (brand or creator) | A failed submit keeps what was typed. Sign-up through an invite locks the email to the invited address. |
| Campaign wizard, drafts, launch | Normal UGC campaign or grouped campaign (Invite Brands + Who pays what). |
| Brand invitations | Email through Brevo (or Resend), invite page shows every host's video script, accept with your own video script, or decline. |
| Brand campaign overview | Overview, Creators, Brands, Content tabs. |
| Creator jobs | `/creator/jobs` lists launched campaigns the creator was picked for; accept or decline. |
| Creator video upload | Upload after accepting, progress bar, "Waiting for review"; a new version is allowed after a brand asks for changes. Videos are shrunk to 720p in the browser first. Brands open them in a player window from Overview and Content. |

| Brand video review | `/campaigns/review/:videoId`, built like merope's review screen: Ask for Revision, Reject, Approve, then Pay (mock), then Download. Revision history, brand approvals, video specs. |
| Creator payout | When every brand has paid for the same version, the creator is paid into their wallet (reward minus the plan fee). |
| Share and plans | After paying, the organizer shares to Instagram, TikTok, YouTube or Facebook (mocked). Invited brands on Free see Share locked with Upgrade Plan; `/plans` buys Starter or Pro (mocked) and returns to the video. |

Next, in order (section 17 of the design doc): the creator wallet page, then the brand "ask again /
replace / cover" actions.

## What is in the repo

| Folder | What |
|---|---|
| `apps/api` | Backend: Fastify, TypeScript, Zod. Deploys to Render. |
| `apps/web` | Frontend: Next.js. Deploys to Vercel. |
| `packages/ui` | `@gc/ui`, the app's UI components (a standalone copy, not linked to any other repo). |
| `packages/db` | Prisma schema, migrations and seed. Postgres on Neon. |
| `packages/shared` | Enums, validation schemas and money math used by both apps. |

## Run it locally

You need Node 22+ and pnpm. No database install is needed: a local Postgres runs from an npm package.

### One command

```bash
pnpm install
pnpm demo            # database, tables, demo data, API and web app; open http://localhost:3000
pnpm demo --reset    # same, but wipes the local database first for a clean run-through
```

No `.env` files needed. Every demo account uses the password `demo1234` (set `SEED_PASSWORD` to change it).
The API and web app run in dev mode, so code changes reload as you save. Invite emails are printed in the
terminal. Bella's invite is ready at `/invitation/demo-bella-invite`. Put email or R2 keys in
`apps/api/.env` only if you want real emails or cloud video storage.

### Step by step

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

Browser tests (Playwright, uses your installed Chrome):

```bash
pnpm --filter web build
pnpm e2e
```

They start their own Postgres (5435), API (4100) and web app (3100). Emails land in `e2e/.outbox` and
uploaded videos in `e2e/.uploads`, so no keys are needed.

## How video review works

Each brand that is part of the campaign (the organizer and every partner that joined) reviews each video
on its own, on the review page.

- **Approve**, then **Pay** its share (share × reward ÷ total fee; payments are mocked and succeed at
  once). After paying, the brand can **Download**.
- **Ask for Revision** with a message, up to 3 times per brand. The creator sees the note and uploads a
  new version, which resets every approval. A brand that already paid for an earlier version isn't charged
  again: approving the new version counts as paid.
- **Reject** with one or more reasons ("Others" needs a note). Only while no brand has approved or paid
  the version. It rejects that version for every brand; the creator's job shows "Video rejected" with the
  reasons, and the creator can upload a new version, which every brand reviews from scratch. Earlier
  rejections stay in the revision history but don't count toward the three revision requests.
- When every brand has paid for the same version, the creator gets one payout into their wallet.

Rules and state live in `apps/api/src/services/video-review.ts`; the routes are in
`apps/api/src/routes/reviews.ts`; the page is `apps/web/src/app/(brand)/campaigns/review/[videoId]/`.

## How video upload works

1. The creator picks a file (MP4, MOV, WebM). The browser shrinks it first with `mediabunny`
   (`apps/web/src/app/(creator)/creator/jobs/_lib/compress-video.ts`): at most 720p, 30 fps, low-quality
   H.264 and AAC, using the device's own video encoder. A browser that can't encode, or a result that isn't
   smaller, sends the original. The file that goes up must be under 500 MB.
2. `POST /v1/creator/jobs/:jobId/videos` checks the job is accepted and open, makes a `VideoVersion`
   in `PENDING`, and returns a signed upload link valid for one hour.
3. The browser sends the file straight to that link (R2 in production), so the video never passes
   through the API or Vercel.
4. `POST /v1/creator/jobs/:jobId/videos/:versionId/complete` checks the file really landed in storage,
   marks the version `UPLOADED`, creates a pending review for the organizer and each joined brand, and
   moves the creator to `IN_PROGRESS`.
5. Brands and the creator get signed playback links, made fresh on each page load.

Storage lives in `apps/api/src/lib/storage.ts`. With the four `R2_*` settings it signs R2 links; without
them, outside production, it keeps files on disk in `UPLOAD_DIR` and the API serves them through
`/v1/storage/upload` and `/v1/storage/file` (`apps/api/src/routes/storage.ts`) with HMAC-signed links.
In production without R2, the jobs page says uploads aren't switched on yet.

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
   - `BREVO_API_KEY` / `RESEND_API_KEY`, `EMAIL_FROM`: see step 5. Without a key, invite emails are written to the Render log.
   - `R2_*`: see step 6. Without them, video uploads stay switched off.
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

If Brevo answers 401 "unrecognised IP address" (Render's IPs change), turn off IP blocking for API keys in
Brevo under Security → Authorized IPs.

### 6. Video uploads (Cloudflare R2)

1. In Cloudflare, open **R2 Object Storage** and create a bucket, e.g. `grouped-campaign-videos`. Keep it
   private (no public access).
2. In the bucket's **Settings → CORS policy**, add (use your Vercel URL):

   ```json
   [
     {
       "AllowedOrigins": ["https://grouped-campaign.vercel.app"],
       "AllowedMethods": ["PUT", "GET", "HEAD"],
       "AllowedHeaders": ["content-type"],
       "MaxAgeSeconds": 3600
     }
   ]
   ```

3. **R2 → Manage API tokens → Create API token**, permission **Object Read & Write**, limited to that
   bucket. Copy the **Access Key ID** and **Secret Access Key** (shown once).
4. On Render set `R2_ACCOUNT_ID` (the Account ID on the R2 overview page), `R2_ACCESS_KEY_ID`,
   `R2_SECRET_ACCESS_KEY` and `R2_BUCKET`. Render redeploys, and the Upload video button appears.