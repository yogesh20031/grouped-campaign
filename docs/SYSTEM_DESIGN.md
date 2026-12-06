# Grouped Campaigns: system design

Status: being built. Written 4 December 2026.

Repo: `github.com/yogesh20031/grouped-campaign` (branch `main`). Each milestone in section 17 is committed and pushed when it works.

## 1. What we are building

A standalone full-stack app with the merope **UGC campaign** flow, same wording and UI, plus one new option inside it: **"Make this a grouped campaign"**.

- **Switch off (default):** a normal UGC campaign, exactly as in merope. One brand, five steps.
- **Switch on:** the brand **invites other brands to share the campaign**. Every brand pays a share of the creator fee, every brand approves the videos, and every brand gets the videos.

There is no campaign type picker. Every campaign is UGC. The same option can be added to Influencer campaigns later.

| Who | What they do |
|---|---|
| **Organizer brand** | Signs up, creates the campaign, picks creators, invites brands, sets who pays what, reviews videos, shares to socials. |
| **Invited brand** | Gets an email link, signs up, approves the campaign and its share, reviews and approves videos, pays its share, downloads the videos. Needs a subscription to share. |
| **Creator** | Signs up, accepts the job, uploads one video, uploads new versions when changes are asked for, gets paid. |

## 2. Sources, and what wins when they disagree

| Source | File | Used for |
|---|---|---|
| Your requirements | the message in the `idea` channel | **Wins over everything else.** |
| Prototype | `docs/reference/shared-creator-video-prototype.html` | The agreed flow, numbers and rules. |
| Research report | `docs/reference/grouped-campaigns-research-report.pdf` | Guest access rules, creator fee display, release gates. |
| Backend prompt | `docs/reference/backend-prompt.txt` | Backend ideas: data model, state machines, concurrency, storage. |
| Merope | `the-pleiades/apps/merope` | Wording, UI, components, field names, enums. |

Where they disagree:

| Topic | Sources say | We do |
|---|---|---|
| Payments | Backend prompt: Stripe test mode now. You: later, document it. | **Mock payment now**, behind an interface. Real flow documented in section 14. |
| Invite delivery | Backend prompt: no email, show the link. You: link by email. | **Send the email**, and also show a "Copy link" button. |
| When money moves | PDF: both brands pay before filming. Prototype (your decision): pay on approval. | **Pay on approval** ("Approve & Pay"), as in merope. |
| Size | PDF pilot: 2 brands, 1 creator. Prototype: up to 4 brands, many creators. | **Prototype**: organizer + 1 to 3 invited brands, 1 or more creators. |
| Finding brands | Prototype: "Nearby on Veel" list. PDF: start with a direct invite. | **Invite by email** in v1. Nearby list later. |
| Campaign type | PDF and backend prompt: UGC and Influencer. You: UGC only for now, no type picker. | **UGC only.** Grouping is a switch inside the UGC wizard. |
| Backend framework | Backend prompt: Fastify + Prisma. You: Next.js monorepo. | Monorepo with a Next.js frontend and a **Fastify + Prisma** backend package. |

## 3. Scope

**In v1**

- Sign up and login for brands and creators.
- Campaign wizard, same as merope UGC: Campaign Basics, Video Preferences, Creator Preferences, Rewards, Campaign Preview.
- A **"Make this a grouped campaign"** switch at the top of Campaign Basics. Turning it on adds the **Invite Brands** step and a **Who pays what?** section in Rewards. Turning it off removes them and clears any invited brands.
- A campaign with the switch off works end to end as a normal UGC campaign: the one brand reviews, pays, downloads and shares.
- Brand invitation by email link. Sign up through the link lands in the campaign.
- Invited brand approves the campaign: sees creators, rewards, its share and usage rights, adds its own brief, accepts or declines.
- If a brand declines or the link expires: ask again, invite someone else, or the organizer covers that share.
- Creator flow: jobs list, accept, upload video, upload a new version after a change request.
- Video review, same as merope: Pending Review, Approved, Revision Requested. Each brand approves each video. A new version resets approvals.
- Approve & Pay with a **mock payment**. Creator is paid to an in-app wallet once every brand has approved and paid.
- Download for every brand in the campaign.
- Share to socials for the organizer (posting is mocked). Invited brands see a locked card until they buy a plan (mock purchase).
- Deploy: Neon, Render, Vercel.

**Later (designed, not built in v1)**

- Real payments (section 14).
- Changing the creator fee after publishing.
- "Nearby on Veel" brand discovery and one-brand-per-category rule.
- The grouped option for Influencer campaigns.
- Real posting to Instagram, Facebook, TikTok, YouTube.
- Real subscription billing.
- Scheduled jobs (invite expiry and overdue content are checked when data is read in v1).

**Not building**

Product and coupon rewards, multiple videos per creator, open-campaign applications, Auto-manage and Veel-CSM matching, AI analysis, team members, notifications other than the invite email, creator withdrawals.

## 4. End-to-end flow

```
Organizer            Invited brand          Creator
---------            -------------          -------
1 Sign up
2 Create campaign
  (6 steps)
3 Publish  --------> 4 Email with link
                     5 Sign up via link
                     6 Approve campaign
                       + accept share
7 All brands in ---------------------------> 8 Job appears
                                             9 Accept job
                                            10 Upload video
11 Review video      11 Review video
   Approve & Pay        Approve & Pay
   or Request           or Request
   Changes              Changes  ----------> 12 Upload new version
                                                (approvals reset)
13 Everyone approved and paid --------------> 14 Paid to wallet
15 Download          15 Download
16 Share to socials  16 Locked: Upgrade Plan
```

| # | Stage | Organizer | Invited brand | Creator |
|---|---|---|---|---|
| 1 | Create | Fills the UGC wizard, turns on "Make this a grouped campaign", invites 1 to 3 brands by email, publishes. Nobody is charged. | | |
| 2 | Brands join | Sees each brand as Invited, Joined, Declined or Expired. Can ask again, invite someone else, or cover the share. | Opens the link, signs up or logs in, sees the campaign, adds a brief, accepts. Accepting is binding. | |
| 3 | Creators confirm | Waits. | Waits. | Sees the job with every brand's brief and the reward. Accepts. |
| 4 | Film | Waits. | Waits. | Uploads one full video. |
| 5 | Approve | Approve & Pay, or Request Changes, per video. | Same, from its guest view. | Uploads a new version if asked. |
| 6 | Share | Publishes to socials (mock). | Downloads. Upgrade Plan to share. | |
| 7 | Done | Campaign completed. | | Wallet shows gross, fee, net. |

**With the switch off** the flow is the same without the invited-brand column: publish goes straight to "Creators confirm" (stage 3), and only the one brand approves and pays.

## 5. Rules

**Shape**

- Every campaign is a UGC campaign. `isGrouped` is off by default.
- A normal campaign = one brand and 1 or more creators. It pays the whole creator fee.
- A grouped campaign = organizer + 1 to 3 invited brands, and 1 or more creators picked by the organizer. Publishing a grouped campaign needs at least one invited brand.
- The switch can be changed only while the campaign is a draft.
- Each creator makes one full video that features every brand. Every brand gets every video.

**Fee and split** (all money is whole cents, never decimals)

- Reward per creator: **Fixed** (same for all) or **Custom** (per creator). Total creator fee = sum of rewards.
- Who pays what: **Split equally** (fee ÷ number of brands) or **Set my share** (organizer sets its amount, the rest is split equally between invited brands).
- Rounding leftovers go to the organizer, so shares always add up to the fee exactly.
- An invited brand sees its exact share before it accepts.

**Brands**

- An invite link is single-use and expires after 7 days.
- After a brand accepts, it cannot leave or refuse its share.
- Creators get the job only when every invited brand has joined or its share is covered by the organizer.
- An invited brand can see only this campaign. It cannot edit the campaign, pick creators or change the fee.

**Review and money**

- Each brand reviews each video like merope: **Approve**, then **Pay** as a separate step. A brand's charge for a video = its share × that creator's reward ÷ total fee (shares of the organizer and joined brands only). Leftover cents go to the organizer.
- A brand can ask for changes at most 3 times per video (merope's limit). A change request needs a message.
- **Reject** needs at least one reason ("Others" needs a note). Any brand can reject, but only while no brand has approved or paid that version. It rejects that version for every brand, and the creator's job shows "Video rejected" with the reasons. The creator can then upload a new version, which every brand reviews from scratch; the rejection stays in the revision history.
- A new version resets every approval on that video. A brand that already paid is not charged again.
- A creator is paid once per video, only when every brand approved the **same version** and every payment succeeded.
- Creator wallet shows gross, platform fee and net. Fee rate by creator plan: Free 7.5%, Pro 2.5% (from the PDF).

**After approval**

- Every brand in the campaign can download.
- After paying for a video, the organizer can share it to socials. An invited brand sees the Share button too, but on the Free plan it opens "Feature Locked" with Upgrade Plan; after buying a plan it can share.

## 6. Roles and access

| Action | Organizer | Invited brand | Creator |
|---|---|---|---|
| Create and edit campaign | ✅ | ❌ | ❌ |
| Pick creators, set rewards and split | ✅ | ❌ | ❌ |
| Invite brands, ask again, replace, cover | ✅ | ❌ | ❌ |
| View the campaign | ✅ | ✅ only campaigns it was invited to | ✅ only its jobs |
| Add own brief | ✅ | ✅ | ❌ |
| Accept or decline invite | | ✅ | |
| Accept job, upload video | ❌ | ❌ | ✅ own video only |
| Approve & Pay, Request Changes | ✅ | ✅ | ❌ |
| Download videos | ✅ | ✅ | ✅ own video |
| Share to socials | ✅ | ✅ only with a paid plan | ❌ |

Every API endpoint checks the user's role **and** that they belong to that campaign.

## 7. Architecture

```
Browser
  │
  ▼
Next.js app (Vercel)  ──── server-side calls with bearer token ────▶  API (Render)
  │   apps/web                                                         apps/api
  │   session in httpOnly cookie                                       Fastify + Zod
  │                                                                        │
  │                                                              Prisma    ▼
  └── video upload/download with signed URLs ──▶ Cloudflare R2        Postgres (Neon)
                                                                           │
                                                 Resend (email) ◀──────────┘
```

**Monorepo** (pnpm + Turborepo), folder `~/Documents/Project/grouped-campaign`:

```
apps/
  web/                 Next.js 16.2, React 19.2, Tailwind 4  → Vercel
  api/                 Fastify, TypeScript, Zod              → Render
packages/
  db/                  Prisma schema, migrations, seed       → Neon
  shared/              enums, Zod schemas, money math (used by web and api)
  ui/                  @gc/ui: the UI components this app uses, copied in as plain source
docs/
  SYSTEM_DESIGN.md     this file
  PAYMENT_FLOW.md      written during the build, from section 14
  reference/           PDF, prototype, backend prompt (kept on your machine, not pushed)
```

**Why these choices**

| Choice | Reason |
|---|---|
| Separate API on Render | You asked for Render for the backend. It also matches how merope talks to a separate backend. |
| REST + Zod + OpenAPI | Simple to read and test. Zod schemas live in `packages/shared` so web and api validate the same shapes. |
| Prisma | Readable schema file, migrations, works with Neon (pooled URL for the app, direct URL for migrations). |
| Money math in `packages/shared` | The wizard preview and the server use the same split function, so numbers always match. |
| Session cookie on the web app | The browser never holds the API token. Next.js route handlers and Server Actions forward it. |
| TanStack Query on the client | Loading, caching and refetching for lists and review screens. Merope's Apollo/GraphQL is not copied. |

## 8. Frontend: screens and what is copied from merope

Route names follow merope so copied components need few edits.

| Route | Who | Screen | From merope |
|---|---|---|---|
| `/sign-up`, `/login` | all | Sign up (choose Brand or Creator), login | Layout and wording from atlas `auth/` |
| `/invitation/[token]` | invited brand | Invite landing: who invited you, your share, accept with a script or decline. Signed out, the link goes straight to log in when the invited email already has an account, otherwise to sign up (email filled in); both come back here after. | Wording from atlas `invitation/` |
| `/campaigns` | brand | Campaign list with status badges | merope campaign list |
| `/onboarding/basics` | organizer | Campaign Basics, with the **new** "Make this a grouped campaign" switch at the top | `steps/basics/BasicsStepView` + `fields/*` |
| `/onboarding/videoPreferences` | organizer | Video Preferences | `steps/videoPreferences/VideoPreferencesStepView` |
| `/onboarding/creatorPreferences` | organizer | Creator Preferences: Creator Directory, select creators | `CreatorPreferences/components/*` |
| `/onboarding/inviteBrands` | organizer | **New, grouped only.** Invite 1 to 3 brands by name and email | built with `@gc/ui`, same look |
| `/onboarding/rewards` | organizer | Rewards: Cash, Fixed or Custom. **New, grouped only:** "Who pays what?" section | `rewards/RewardDetails`, `sections/CashRewardSection`, `CreatorTable` |
| `/onboarding/preview` | organizer | Campaign Preview. **Grouped only:** an "Invited brands" card. "Save as Draft", "Publish Campaign" | `preview/components/*` |
| launch dialog | organizer | "Payment & Campaign Launch": campaign name, start date, content due by | `CampaignLaunchDialog`, `CampaignLaunchSection` |
| `/overview/[campaignId]` | brands | Tabs: Overview, **Brands (new, grouped only)**, Creators, Content | `pages/campaign/components/overview`, `CreatorTabV2`, `ContentTabV2` |
| `/campaigns/review/[videoId]` | brands | Video review: player, status, Approve, Pay, Ask for Revision, Reject, then Download and Share after paying. Invited brands on Free see Share locked with Upgrade Plan. | `packages/components/CampaignVideoReview`, `RevisionDialog`, `VideoShareModal` |
| share modal | organizer, invited brands with a plan | "Share to socials": Instagram, TikTok, YouTube, Facebook, with one demo account per platform named after the brand (posting is mocked) | merope `VideoShareModal` on `@gc/ui` `VideoShare` |
| `/plans` | brands | Starter and Pro with a mock Buy that switches the plan on, then returns to `?next=` | merope plans |
| locked card | invited brand | "Upgrade your plan to access this feature." / "Upgrade Plan" | `LockedSectionOverlay` |
| `/plans` | invited brand | Starter and Pro plans, mock purchase | wording from atlas `plans/` |
| `/creator/jobs` | creator | Jobs list | new (merope has no creator web UI) |
| `/creator/jobs/[campaignId]` | creator | Brief from every brand, accept, upload, change requests | new |
| `/creator/wallet` | creator | Balance and payouts: gross, fee, net | new |

**The stepper** is merope's flow registry with one change. Merope's UGC flow is `[basics, videoPreferences, creatorPreferences, rewards, preview]`. Ours inserts `inviteBrands` before `rewards` when `isGrouped` is on, so the step numbers and Previous / Continue buttons adjust on their own.

**How the copy works**

1. Copy only the monoceros components the screens use, plus the files they depend on, into `packages/ui` as plain source under this project's own name `@gc/ui`. Nothing links back to the-pleiades or to Veel's package registry: no path imports, no symlinks, no `@veel-inc` package names. Next.js compiles it from source (`transpilePackages`) and the app imports its theme with `@import "@gc/ui/styles.css"`.
2. Copy only the merope files each screen needs, starting with the step "View" components. They are mostly presentational and take props, so they keep working.
3. Copy the enums they use into `packages/shared` with the same names and values (`CampaignType`, `CampaignGoalType`, `CampaignVideoType`, `VideoOrientationType`, `VideoDurationType`, `VideoQualityType`, `ContentOwnershipType`, `BusinessUsageRightType`, `UsageDurationType`, `SharingPersonaType`, `ContentDueByType`, `CampaignStatusType`, `CampaignUserStatusType`, `BusinessVideoActionType`). A small `@/gql/enums` alias re-exports them so imports in copied files stay the same.
4. Replace merope's data layer (Apollo hooks, GraphQL mutations, zustand slices tied to GraphQL) with hooks that call our REST API.

**Stubbed or removed from the merope screens**

| Merope part | In v1 |
|---|---|
| "Generate with AI" (description, script, caption) | Returns template text |
| Promotion modals (product URL analysis, store location map, event dates) | Simple fields only |
| Product and Coupon rewards | Hidden. Cash only |
| Auto-manage and Veel-CSM in "Creator Invitation Management" | Hidden. Manual only |
| Campaign fee, discount code, payment method picker in the launch dialog | Hidden until real payments |
| AI Analysis column and tabs in review | Hidden |
| Multiple video requirements per campaign | One video per creator |

## 9. Data model

Names follow merope where a matching concept exists. Money columns are integer cents.

**Accounts**

| Table | Main columns |
|---|---|
| `User` | id, email (unique), passwordHash, fullName, role (`BUSINESS` / `CREATOR`) |
| `Business` | id, ownerUserId, name, category, logoUrl, planType (`FREE` / `STARTER` / `PRO`), planActivatedAt |
| `CreatorProfile` | id, userId, displayName, bio, niches[], platforms[], location, followerRange, rating, videoCount, planType (`FREE` / `PRO`) |
| `Wallet` | creatorUserId, balanceCents |
| `WalletTransaction` | id, walletId, payoutId, grossCents, feeCents, netCents, createdAt |

**Campaign** (the wizard fields)

| Table | Main columns |
|---|---|
| `Campaign` | id, organizerBusinessId, campaignType (always `UGC` in v1), **isGrouped**, status, name, campaignGoalType, campaignPromotionType, promotionDetails (json), niches[], endedAt, description, contentOwnershipType, businessUsageRightTypes[], usageDurationType, sharingPersonaType, sharingPlatforms[], participationType, matchingMode, launchType, startDate, timezone, contentDueBy, paymentType (`Fixed` / `Custom`), splitMode (`EQUAL` / `CUSTOM`), organizerShareCents, totalFeeCents, lastSavedStep, lockVersion, publishedAt, cancelledAt |
| `CampaignVideoRequirement` | id, campaignId, campaignVideoType, videoOrientationType, videoDurationType, videoQualityType, script |
| `CampaignCreator` (merope: campaign user) | id, campaignId, creatorUserId, rewardCents, status, acceptedAt, dueAt |

**Grouping** (new)

| Table | Main columns |
|---|---|
| `CampaignBrand` (a normal campaign has one row: the organizer, with the whole fee as its share) | id, campaignId, businessId (empty until the brand signs up), role (`ORGANIZER` / `PARTNER`), status, shareCents, brief, invitedName, invitedEmail, coveredByOrganizer, acceptedAt |
| `BrandInvitation` | id, campaignBrandId, email, tokenHash (unique), expiresAt, status, attempt, sentAt |

**Videos and review**

| Table | Main columns |
|---|---|
| `CampaignVideo` | id, campaignId, campaignCreatorId, currentVersion, creatorPaidAt |
| `VideoVersion` | id, videoId, version, storageKey, fileName, sizeBytes, mimeType, uploadStatus, description, uploadedAt |
| `VideoReview` | id, videoId, videoVersionId, campaignBrandId, action (`PENDING` / `ACCEPTED` / `REVISION` / `PAYMENT_COMPLETED`), message, createdAt |

**Money**

| Table | Main columns |
|---|---|
| `Payment` | id, campaignId, videoId, campaignBrandId, amountCents, status (`PENDING` / `SUCCEEDED` / `FAILED` / `REFUNDED`), provider, providerRef, idempotencyKey (unique), paidAt |
| `Payout` | id, videoId (unique), creatorUserId, grossCents, feeCents, netCents, status, paidAt |

**Sharing and history**

| Table | Main columns |
|---|---|
| `SharePost` | id, videoId, businessId, platform, shareType, title, caption, scheduledAt, status (`SCHEDULED` / `POSTED`) |
| `ActivityLog` | id, campaignId, actorUserId, type, message, createdAt |

**Unique rules that keep data correct**

- one review per (brand, video version)
- one payment per (brand, video)
- one payout per video
- one version number per video
- one `CampaignBrand` per (campaign, business) and per (campaign, invited email)

## 10. Statuses

Merope's enum values are reused so the same badges and labels work.

| Thing | Values | Label shown |
|---|---|---|
| Campaign (`CampaignStatusType`, plus `DRAFT`) | `DRAFT` → `SCHEDULED` / `ACTIVE` → `COMPLETED`; `INACTIVE` = cancelled; `EXPIRED` | Draft, Scheduled, Active, Completed, Cancelled, Expired |
| Invited brand | `INVITED` → `ACCEPTED` / `DECLINED` / `EXPIRED`; then `INVITED` again (asked again), `REPLACED`, or `COVERED` | Invited, Joined, Declined, Expired, Covered by you |
| Creator in campaign (`CampaignUserStatusType`) | `NEW` → `ACTIVE` → `IN_PROGRESS` → `COMPLETED`; `DECLINED`; `EXPIRED` | Invited, Accepted, In review, Completed, Declined, Expired |
| Video, per brand (`BusinessVideoActionType`) | `PENDING` → `ACCEPTED` → `PAYMENT_COMPLETED`; or `REVISION` → (new version) → `PENDING` | Pending Review, Approved, Revision Requested |
| Payment | `PENDING` → `SUCCEEDED` / `FAILED` → `REFUNDED` | |

**Campaign stage** (worked out from the data, shown as the progress line):
Brands joining (grouped only) → Creators confirming → Filming → In review → Ready to share → Completed.

The API returns a **next action** for the logged-in user (for example "Approve & pay 2 videos"), like the prototype's "Next" panel.

## 11. API

Base path `/v1`. JSON. Bearer token. Every route validates input with Zod.

| Area | Endpoints |
|---|---|
| Auth | `POST /auth/sign-up`, `POST /auth/login`, `GET /me` |
| Invitations | `GET /invitations/:token` (public preview, with `hasAccount` for the invited email), `POST /invitations/:token/accept` (with brief), `POST /invitations/:token/decline` |
| Wizard | `POST /campaigns` (draft), `PATCH /campaigns/:id/basics` (includes `isGrouped`), `/video-preferences`, `/creator-preferences`, `/brands`, `/rewards`, `POST /campaigns/:id/split-preview`, `POST /campaigns/:id/publish` |
| Campaign reads | `GET /campaigns`, `GET /campaigns/:id` (shape depends on role), `GET /campaigns/:id/activity`, `GET /campaigns/:id/money`, `GET /campaigns/:id/next-action` |
| Brands | `POST /campaigns/:id/brands/:brandId/ask-again`, `/replace`, `/cover`, `POST /campaigns/:id/cancel`, `PATCH /campaigns/:id/brands/me/brief` |
| Creators | `GET /creators` (directory, with filters), `GET /creator/jobs` (each job carries its latest video, review state and whether it can upload), `POST /creator/jobs/:jobId/accept`, `/decline` |
| Videos (creator) | `POST /creator/jobs/:jobId/videos` (signed upload link), `POST /creator/jobs/:jobId/videos/:versionId/complete` |
| Videos (brand) | `GET /campaigns/:id/videos` (latest uploaded version, this brand's review, signed playback link) |
| Local storage | `PUT /storage/upload`, `GET /storage/file`: HMAC-signed stand-in for R2, only registered when R2 isn't set up and not in production |
| Review | `GET /videos/:id/review` (the brand's view: status, its amount, what it can do, every brand's status, revision history, rejection), `POST /videos/:id/approve`, `/pay`, `/revision` (message), `/reject` (reasons, other reason) |
| Payments | `GET /payments/:id`, `POST /payments/:id/retry` |
| Sharing | `POST /videos/:id/share` (posts per platform, stored as posted), the brand's posts come back in `GET /videos/:id/review` |
| Plans | `POST /business/plan` (mock purchase of STARTER or PRO) |
| Plans | `GET /plans`, `POST /plans/purchase` (mock) |
| Wallet | `GET /creator/wallet` |
| Helpers | `POST /ai/description`, `/ai/script`, `/ai/caption` (template text), `GET /health` |

Safety: approving, paying and accepting an invite run in a database transaction with a row lock on the video or campaign, so double clicks and two people acting at once cannot create two payments, two payouts or shares that do not add up.

## 12. Sign up, login and brand invitation

- **Sign up**: full name, email, password, and a choice of Brand or Creator. A brand also gives its business name and category. A creator gives a display name, niches and platforms.
- **Passwords** are hashed with argon2. Login returns a signed token. The web app keeps it in an httpOnly cookie.
- **A brand that signs up on its own** is an organizer and gets the Starter plan switched on (demo only, no billing), because the PDF's organizer is a subscribed business.
- **Invitation**:
  1. On publish, the API creates one invitation per invited brand: a random token (only its hash is stored), expiry in 7 days.
  2. The email goes out with the link `https://<web>/invitation/<token>`.
  3. The landing page shows who invited them, the campaign, and their share. No login needed to see this.
  4. "Sign up" or "Log in" keeps the token. After auth the brand lands straight on the accept screen. No plan picker, no workspace setup.
  5. Accept links the invitation to that brand's business, and the link stops working. A second business cannot use it.
- A brand that signs up through an invite is on the Free plan.

## 13. Video storage and email

**Video**

- Files go to **Cloudflare R2** (S3-compatible). The bucket is private. Links are signed with `aws4fetch` (`apps/api/src/lib/storage.ts`) and last one hour.
- Key layout: `campaigns/{campaignId}/videos/{videoId}/v{version}-{uuid}.{mp4|mov|webm}`.
- Upload: the creator asks the API for a signed upload URL for their own video, the browser uploads straight to R2 (XHR, so it shows progress), then calls "complete". Type (mp4, mov, webm) and size (500 MB, `MAX_VIDEO_BYTES` in `@gc/shared`) are checked before the link is handed out; on complete the API reads the real size from storage. Only then is the version visible to brands.
- A creator can upload when the job is accepted (`ACTIVE` or `IN_PROGRESS`), the campaign is `SCHEDULED` or `ACTIVE`, and there is no video yet or the latest version has a change request. A started but unfinished upload is replaced by the next one.
- Complete creates one `VideoReview` (`PENDING`) per reviewing brand: the organizer and every partner that accepted.
- Before uploading, the browser compresses the video (mediabunny, WebCodecs): at most 720p, 30 fps, low-quality H.264/AAC MP4. Quality is not a goal; small files are. If the browser can't encode, or the result isn't smaller, the original is sent.
- Brands watch in a player dialog on the Overview and Content tabs.
- Download and playback use short-lived signed URLs, given only to the campaign's brands and that creator.
- Local development and tests use a disk folder (`UPLOAD_DIR`) instead of R2, so no extra setup is needed. Production without the four `R2_*` settings switches uploads off and says so on the jobs page (Render's disk is wiped on deploy).

**Local database**

- Local development and tests run a real Postgres started from an npm package (`embedded-postgres`), so nothing has to be installed. Deployed environments use Neon.

**Email**

- **Brevo** sends the invitation email when `BREVO_API_KEY` is set (delivers to anyone once `EMAIL_FROM` is a verified sender, no domain needed). Otherwise **Resend** when `RESEND_API_KEY` is set.
- Without an API key (local development), the email is printed in the API log and the organizer can use "Copy link". `OUTBOX_DIR` also writes each email as JSON (the browser tests read invite links from it).

## 14. Payment flow (documented now, built later)

**v1: mock**

`Approve & Pay` calls a `PaymentProvider` interface with three methods: `charge`, `refund`, `handleWebhook`. v1 ships a `MockPaymentProvider` that succeeds at once. Everything around it is real: the `Payment` row, the amounts, the once-only payout, the creator wallet. Swapping in a real provider does not change the rest of the app.

**Later: real provider**

| Step | What happens |
|---|---|
| 1. Card on file | Organizer saves a card once. An invited brand enters a card on its first Approve & Pay, and it is saved for the next videos. |
| 2. Approve & Pay | API creates a `Payment` (status `PENDING`) with an idempotency key made from (brand, video), then asks the provider to charge that brand's amount for that video. |
| 3. Confirmation | The approval counts as paid only when the provider's **webhook** says the charge succeeded. Never on the browser's word. |
| 4. Failure | Payment becomes `FAILED`. The approval stays unpaid. The brand sees "Payment failed" and can retry. |
| 5. Payout | When every brand approved the same version and every payment is `SUCCEEDED`, one `Payout` is created for the creator: gross, platform fee, net. The unique rule on `Payout.videoId` makes it happen once, even if webhooks repeat. |
| 6. Cancel or no-show | Every `SUCCEEDED` payment for that video or campaign is refunded and marked `REFUNDED`. |

Rules for the real build:

- Verify the webhook signature against the raw request body. Store every event id and ignore repeats.
- Keep a double-entry ledger (brand → campaign holding → creator wallet / platform fee / refund) so the money summary can always be checked.
- Test keys only until launch. The API refuses to start with a live key in a test environment.

Provider options:

| Provider | Fit |
|---|---|
| **Stripe** | Best fit. Supports a saved card charged at approval (off-session PaymentIntent), webhooks, refunds. Test cards make the demo easy. |
| **eSewa / ConnectIPS** | Work for Nepal. No saved card, so each Approve & Pay redirects the brand to pay, then returns. The same `Payment` and webhook/verify steps apply. |

Open point from the PDF: confirm with the provider that two payers funding one creator payout, with refunds, is allowed before using real money.

## 15. Subscription gate

- `Business.planType` decides it. `FREE` cannot share; `STARTER` and `PRO` can.
- Invited brand on Free sees the share area locked: "Upgrade your plan to access this feature." with an **Upgrade Plan** button (merope's `LockedSectionOverlay` wording).
- `/plans` shows Starter ($299/month) and Pro ($499/month), the list prices in the PDF. In v1 "Buy" switches the plan on without billing.
- The API checks the plan again on `POST /videos/:id/share`, so the lock is not only in the UI.

## 16. Deployment

| Part | Where | Setup |
|---|---|---|
| Database | **Neon** | One project. Pooled connection string for the API, direct string for migrations. |
| Backend | **Render** | Web service from `apps/api`, defined in `render.yaml`. Runs `prisma migrate deploy` before each start. Free tier sleeps when idle, so the first request after a pause is slow. |
| Frontend | **Vercel** | Project with root `apps/web`. |
| Files | **Cloudflare R2** | One private bucket, CORS allows PUT/GET/HEAD from the Vercel domain. Not set up yet: see README step 6. |
| Email | **Brevo** (or Resend) | One API key plus `EMAIL_FROM`. |

Environment variables:

| App | Variables |
|---|---|
| api (in use) | `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `WEB_ORIGIN`, `WEB_URL`, `BREVO_API_KEY`, `RESEND_API_KEY`, `EMAIL_FROM`, `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`; local only: `UPLOAD_DIR`, `API_PUBLIC_URL`, `OUTBOX_DIR` |
| api (planned) | `PAYMENT_PROVIDER=mock`, `MAX_CHANGE_REQUESTS=2`, `INVITE_TTL_DAYS=7` |
| web | `API_URL` |

What I need from you to deploy: a GitHub repo for this folder, and accounts on Neon, Render, Vercel, Cloudflare and Resend. You create the accounts and paste the keys into each dashboard; I prepare the config files and the step-by-step list.

## 17. Build order

| # | Milestone | Result you can see | Status |
|---|---|---|---|
| 1 | Monorepo, UI components copied into `@gc/ui`, database schema, seed | App starts with Veel's look. Seed has demo brands and creators (Brew Lab, Bella's Bakery, Page & Co; Maya, Leo, Aisha). | Done |
| 2 | Auth | Sign up and log in as brand or creator. | Done |
| 3 | Campaign wizard | Merope's five UGC steps, save as draft, publish. Then the "Make this a grouped campaign" switch with Invite Brands and Who pays what. A normal campaign can be published and run by itself. | Done |
| 4 | Brand invitation | Email with link, sign up through the link, accept or decline, ask again, replace, cover. | Email, sign-up, accept, decline done. Ask again, replace, cover not yet. |
| 5 | Creator flow | Jobs, accept, upload, new versions. Videos show on the brand side. | Done. Live uploads wait for the R2 keys. |
| 6 | Review and mock payment | Approve & Pay, Request Changes, approvals reset, once-only payout, wallet. | Done: review page, Approve then Pay, Ask for Revision, Reject, once-only payout into the wallet. Wallet page not yet. |
| 7 | Download, share, plan gate | Download for all brands, share for organizer, Upgrade Plan for invited brands. | Done: Download and Share after paying, locked Share and mock plan purchase for invited brands on Free. |
| 8 | Overview extras | Brands tab, activity, money summary, next action. | Brands tab done |
| 9 | Deploy | Live on Neon, Render and Vercel, with a README and `PAYMENT_FLOW.md`. | Live; `PAYMENT_FLOW.md` not yet |

## 18. Tests that must pass

**Access**

- An invited brand cannot read or change anything outside its campaign.
- An invite link works once. An expired link is refused. A second business cannot accept a used link.
- A creator cannot get an upload URL for another creator's video. An unfinished upload is never shown for review.

**Grouped switch**

- With the switch off, the wizard has five steps, nothing about brands or split is shown, and the campaign runs end to end with one brand.
- Turning the switch off removes invited brands. A grouped campaign cannot be published with no invited brand.

**Shares**

- Shares always add up to the fee, for equal and custom split, with any number of brands, and after "cover".
- A joined brand cannot leave.

**Money**

- A new version resets approvals and never charges a brand twice.
- The creator payout happens exactly once per video, even with double clicks.
- A failed payment can be retried, and the payout waits for it.

**End to end**

- The full path in section 4, automated, for one organizer, two invited brands and two creators.
- The same path for a normal campaign: one brand, one creator.

## 19. Decisions I made that you should check

| # | Decision | Why | Say so if you want it changed |
|---|---|---|---|
| 1 | Folder and repo name `grouped-campaign` | Your GitHub repo | |
| 2 | Backend is Fastify in `apps/api`, not Next.js API routes | You named Render for the backend; matches the backend prompt | |
| 3 | Mock payment marks paid at once and credits the creator wallet | You said payment comes later; the demo still shows money reaching the creator | |
| 4 | Reject is in, as in merope: any brand can reject, only before any brand approved or paid, and it rejects for every brand | Decided with you: one rule that never needs a refund | |
| 5 | A brand that signs up directly gets the Starter plan for free | The organizer must be "subscribed" and there is no billing yet | |
| 6 | Fee change after publishing is left for later | It is the most complex rule and not in your requirements list | It is in the prototype, so tell me if you need it in v1 |
| 7 | "Nearby on Veel" list and one-brand-per-category left for later | Your requirement is invitation by email link | |
| 8 | Monoceros and merope are copied in, but **only the parts the app uses** | Your decision. `packages/ui` (`@gc/ui`) holds 55 of the 121 component folders as plain copied source, with no link to the-pleiades. Not pushed yet: the repo is public | Make the repo private, or push this part yourself |
| 11 | `docs/reference/` (research PDF, backend prompt, prototype) is not pushed | The repo is public and these are internal Veel documents | Tell me if they should be pushed |
| 9 | Cloudflare R2 for videos, Brevo (or Resend) for email | Free tiers and simple setup; Brevo sends to anyone without owning a domain | |
| 10 | The grouped switch sits at the top of Campaign Basics, off by default | It is the first step, so the stepper is right from the start | Tell me if it should be on the campaign type screen or in Rewards instead |
