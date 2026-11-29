# Fashion Platform: Architecture v0.1

**Status:** proposed, awaiting approval  
**Date:** 2026-11-13  
**Initial repository state:** the workspace was empty; no application, package manifest, Git repository, or database schema existed before Phase 0.

## Implementation Status

**Phase 0 is implemented and connected (2026-11-13):** Next.js/TypeScript/Tailwind base, editorial design tokens and common header, Supabase browser/server/proxy clients, sign-up/sign-in/callback flows, Zod validation, migrations 001-003, initial RLS policies, Storage policies, generated database types, and validation tests. The migrations are applied to the linked `fashion-killa` Supabase project and the anonymous RLS smoke-test rejects unauthorized writes.

**Phase 1 profile slice is implemented (2026-11-13):** authenticated profile editing, public `/u/[username]` profile pages, protected avatar upload to `private-media`, profile update validation, dynamic Next 16 auth boundaries, and smoke-tested routes. Post publishing, public media derivatives, and feed data are the next slices.

**Phase 2 publishing slice is implemented (2026-11-13):** migrations 004-008 are applied to the linked project; posts, post media, follows, likes and post comments have RLS policies; `public-media` assets can be read only when attached to a published public post; `/create` uploads and publishes real images; `/feed` renders a signed-URL masonry feed with an empty state. Migration 006 backfills profiles/settings for users created before the profile trigger existed, restoring visibility for their existing posts. Migrations 007-008 add a restricted server-side engagement-count RPC and refresh the PostgREST schema cache. Preview media uses a bounded `object-fit: contain` container; feed images use their natural proportions without letterboxing. Orphaned uploads are intentionally retained for later cleanup jobs.

**Pinterest-style UI pass is implemented locally (2026-11-13):** `/feed` now has a responsive Pinterest-inspired shell with a fixed desktop rail, mobile bottom navigation, working search by caption, rounded masonry cards, and compact create/profile actions. Colors remain tokenized for a later brand decision.

**Social actions are implemented locally (2026-11-13):** feed cards support authenticated like/unlike, inline comments, owner-only deletion with media cleanup, and compact icon-only controls with live like/comment totals. The left rail includes `/liked`, which reads the current user's liked posts through RLS.

**Appearance customization is implemented (2026-11-17):** migration 009 extends the existing `user_settings` row with `theme_palette` and `theme_mode`; the app provides five palettes and light/dark/system modes through centralized CSS variables. An inline root-layout script restores local storage/cookie preferences before first paint, while authenticated preferences synchronize through server actions and Supabase RLS. Settings are available in `/settings/profile` with palette cards, mode controls, and a live preview. The root layout intentionally keeps only the pre-paint defaults; remote preference loading runs after hydration so request-bound auth data does not block every route.

## 1. Product Boundary

The platform combines an editorial visual feed, social fashion profiles, peer-to-peer and brand listings, personal wardrobe tools, and a future virtual try-on experience.

The initial product must be deliberately smaller than the long-term platform. It should establish a secure account model, media pipeline, profile identity, publication model, listings, social interactions, and discovery. Wardrobe, outfits, avatars, try-on, messaging, and notifications use the same foundation but are introduced only when their preceding dependencies are proven.

### MVP scope

- Sign up, sign in, recovery, session handling, and onboarding through Supabase Auth.
- Public user and brand profiles; private account settings.
- Upload of optimized images to Supabase Storage and creation of posts.
- Public or draft sale listings, with availability and price.
- Follow, like, and comment on content.
- Cursor-paginated visual discovery feed, profile feed, and basic search.
- Collections (moodboards) containing posts or listings.

### Explicitly deferred from MVP

- Payments, delivery, dispute resolution, seller KYC, and escrow.
- Real-time chat, push/email delivery, and notification center UI.
- Automatic recommendation models. The first feed is deterministic and explainable.
- 3D asset creation, body scanning, garment simulation, and generative try-on inference.
- Full-text ranking at marketplace scale and external search infrastructure.

This is not a removal of those capabilities. The database boundaries below reserve their ownership and access model without building unvalidated product features upfront.

## 2. Architecture Principles

1. **Next.js owns rendering and server orchestration.** Browser code never receives a Supabase service-role key.
2. **PostgreSQL is the source of truth.** Avoid dual writes and cache derived values only when they are measurable bottlenecks.
3. **RLS is mandatory, not optional.** Server-side authorization checks complement, but never replace, database policies.
4. **Storage paths are data, access is policy.** Application tables reference object paths; signed URLs are generated only for private assets.
5. **Domain logic is server-only and independent of React.** Server actions/route handlers validate input then call a use-case service.
6. **Use one general-purpose media asset table.** Posts, listings, brands, wardrobes and try-on results relate to it through typed join tables or an owning foreign key; avoid fragile polymorphic text references.
7. **Build for simple operations.** Supabase managed PostgreSQL, Auth, Storage, and scheduled Edge Functions are sufficient until a proven constraint requires another service.

## 3. Proposed Stack

| Layer | Choice | Responsibility |
| --- | --- | --- |
| Web app | Next.js App Router, React, TypeScript | UI, SSR, server actions, route handlers |
| Styling | Tailwind CSS, shadcn/ui, CSS variables | Design tokens and accessible primitives |
| Validation | Zod | Forms, route payloads, environment parsing |
| Authentication | Supabase Auth | Identity, sessions, recovery, OAuth later |
| Data | Supabase PostgreSQL | Relational data, RLS, functions, migrations |
| Files | Supabase Storage | Original media, transformed derivatives, 3D assets |
| Client state | React state + URL search params | Local UI state; no global store initially |
| Server cache | Next.js cache/revalidation | Read performance and invalidation |
| 3D (later) | Three.js, React Three Fiber | Avatar and garment viewer only |
| AI try-on (later) | Provider adapter behind server API | Async jobs; provider never called from browser |
| Tests | Vitest + Testing Library; Playwright | Domain/unit and critical browser flows |

No Redux, GraphQL, ORM, message broker, microservice platform, or vector database is proposed at the start. Supabase's generated database types and SQL migrations minimize moving parts. An ORM can be reassessed only if direct typed Supabase queries become a demonstrated maintenance burden.

## 4. Application Structure

```text
.
├── app/
│   ├── (auth)/                 # sign-in, sign-up, recovery
│   ├── (marketing)/            # future public editorial pages
│   ├── (platform)/
│   │   ├── feed/
│   │   ├── explore/
│   │   ├── listings/
│   │   ├── wardrobe/
│   │   ├── collections/
│   │   ├── messages/
│   │   ├── notifications/
│   │   └── settings/
│   ├── u/[username]/           # public person profile
│   ├── brands/[slug]/          # public brand profile
│   ├── p/[postId]/
│   ├── l/[listingId]/
│   ├── api/                    # webhooks and APIs unsuitable for actions
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/                     # generated/adapted shadcn primitives only
│   ├── design-system/          # Logo, typography, media, icon buttons
│   ├── feed/
│   ├── listings/
│   ├── profiles/
│   ├── wardrobe/
│   └── shared/
├── features/
│   └── <domain>/
│       ├── actions.ts           # thin server action adapters
│       ├── components/
│       ├── queries.ts           # read-side data access
│       ├── service.ts           # use cases and authorization rules
│       ├── schemas.ts           # Zod input schemas
│       └── types.ts             # domain-facing types
├── lib/
│   ├── supabase/                # browser, server, middleware clients
│   ├── auth/                    # session and role helpers
│   ├── storage/                 # paths, upload checks, signed URL helpers
│   ├── ai/                      # future provider-neutral try-on adapter
│   ├── three/                   # future R3F configuration/loaders
│   ├── env.ts
│   ├── errors.ts
│   └── utils.ts
├── types/
│   ├── database.ts              # generated from Supabase, never hand-edited
│   └── common.ts
├── supabase/
│   ├── migrations/
│   ├── seed.sql                 # development-only, explicitly labelled
│   └── config.toml
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── public/
└── docs/
    └── architecture.md
```

Rules:

- Pages compose features; they do not issue arbitrary database writes.
- A component may consume a feature's public API but may not import another feature's internal service or schema.
- `features/*/service.ts` checks ownership before mutation even though RLS enforces it independently.
- Route handlers are reserved for webhooks, stable public APIs, uploads that require server processing, and async job callbacks. Form mutations use server actions.
- SQL is confined to migrations and narrowly named database RPCs. Generated `types/database.ts` is refreshed after every migration.

## 5. Design System

### Visual direction

Editorial, image-led and restrained. Pages use generous whitespace, high-quality media crops, black typography on an off-white canvas, and one restrained cool-green action color. Surfaces should read as a fashion publication and marketplace, never an admin dashboard.

### Foundations

| Token group | Proposed value/use |
| --- | --- |
| Canvas | `#F7F6F2` warm near-white |
| Ink | `#171716` for primary text |
| Muted ink | `#6B6A65` for metadata |
| Border | `#DFDED8` hairline dividers |
| Surface | `#FFFFFF` for inputs, dialogs and media controls |
| Accent | `#205B4F` for primary actions and selected state |
| Danger | `#B42318` for destructive feedback |
| Display type | `Cormorant Garamond` or a licensed editorial serif, used sparingly |
| UI type | `Inter` or `Manrope`, minimum 14px for controls |
| Radius | 0px default for editorial surfaces, 4px for inputs/dialogs |
| Spacing | 4px base scale: 4, 8, 12, 16, 24, 32, 48, 64 |

Before custom pages, build these reusable primitives: `AppShell`, `DesktopNav`, `MobileNav`, `PageHeader`, `ResponsiveMasonry`, `MediaFrame`, `ProfileIdentity`, `IconButton` (with tooltip), `EmptyState`, `ErrorState`, `LoadingGrid`, `Price`, `Tag`, `ConfirmDialog`, and `ImageUploader`.

The mobile navigation has five stable destinations: Feed, Explore, Create, Saved, Profile. Actions with no implementation are not displayed. Skeletons retain final media aspect ratios to prevent layout shift. Motion is limited to 150-200ms opacity/transform transitions and respects `prefers-reduced-motion`.

## 6. Database Convention

- Extensions: `pgcrypto` for `gen_random_uuid()`, `citext` for case-insensitive handles, `pg_trgm` for later search acceleration.
- All domain primary keys use `uuid default gen_random_uuid()` unless they equal `auth.users.id`.
- Timestamps are `timestamptz`; use `created_at` universally and `updated_at` on mutable records through one trigger.
- Enumerations are PostgreSQL enums created in the first migration: `account_kind`, `post_visibility`, `post_status`, `listing_status`, `listing_condition`, `media_kind`, `collection_visibility`, `conversation_kind`, `message_kind`, `notification_kind`, `tryon_status`, `avatar_status`.
- Currency is ISO 4217 `char(3)` and price is `integer` minor units. Never store money as floating point.
- Text payload limits are enforced by `check` constraints and Zod. No unbounded JSON is used for core relational state.
- `deleted_at` is used on user-generated public content where restoration/audit matters. Storage cleanup is asynchronous after a retention period.

## 7. PostgreSQL Schema

All tables live in `public`; Supabase owns `auth.users` and `storage.objects`. `auth.uid()` always means the authenticated user id. IDs named `owner_id`, `author_id`, `seller_id`, or `user_id` reference `auth.users(id)` unless otherwise stated.

### Identity and profiles

| Table | Fields, keys and relationships | Indexes | RLS |
| --- | --- | --- | --- |
| `profiles` | `id uuid PK FK auth.users`, `username citext UNIQUE NOT NULL`, `display_name varchar(80)`, `bio varchar(500)`, `avatar_path text`, `website_url text`, `location varchar(120)`, `account_kind account_kind NOT NULL default 'person'`, `is_discoverable boolean default true`, timestamps. One-to-one user profile. | unique `username`; `(is_discoverable, created_at desc)` | Anyone can select discoverable profiles. Owner can select/update own row. Insert only via an `auth.users` trigger. |
| `user_settings` | `user_id uuid PK FK auth.users`, `is_private boolean default false`, `allow_messages_from text check (...)`, `locale varchar(10)`, `currency char(3)`, `onboarding_completed_at timestamptz`, timestamps. One-to-one private settings. | none beyond PK | Owner only. Created with profile trigger. |
| `brands` | `id uuid PK`, `slug citext UNIQUE`, `name varchar(120)`, `description varchar(2_000)`, `logo_path text`, `cover_path text`, `website_url text`, `is_verified boolean default false`, `is_active boolean default true`, timestamps. | unique `slug`; `(is_active, created_at desc)` | Public read when active. No direct client mutation. Brand members manage through trusted server/RPC after role check. |
| `brand_members` | `brand_id uuid FK brands on delete cascade`, `user_id uuid FK auth.users on delete cascade`, `role text check ('owner','editor','catalog_manager')`, timestamps, `PRIMARY KEY (brand_id,user_id)`. | `(user_id, brand_id)` | Member can view own memberships. Owner-only changes through security-definer RPC or server service plus SQL policy. |

### Media and social publishing

| Table | Fields, keys and relationships | Indexes | RLS |
| --- | --- | --- | --- |
| `media_assets` | `id uuid PK`, `owner_id uuid FK auth.users`, `bucket_id text`, `object_path text UNIQUE`, `kind media_kind`, `width int`, `height int`, `duration_ms int`, `blurhash text`, `alt_text varchar(300)`, `is_private boolean default false`, `processing_status text check ('pending','ready','failed')`, timestamps. Metadata for a Storage object. | unique `object_path`; `(owner_id, created_at desc)` | Owner CRUD. Public can read only ready, non-private assets referenced by public content; expose via view/RPC rather than a broad table policy. Storage policies mirror owner and public access. |
| `posts` | `id uuid PK`, `author_id uuid FK auth.users`, `brand_id uuid NULL FK brands`, `caption varchar(2_200)`, `visibility post_visibility default 'public'`, `status post_status default 'draft'`, `published_at timestamptz`, `deleted_at timestamptz`, timestamps. `brand_id` requires author membership by service rule. | `(author_id, published_at desc)`; `(status, visibility, published_at desc)` | Public select only published/public/non-deleted posts by discoverable users or active brands. Author CRUD own posts; brand members manage brand posts by role. |
| `post_media` | `post_id uuid FK posts on delete cascade`, `media_id uuid FK media_assets`, `position smallint check (position >= 0)`, `PRIMARY KEY(post_id,media_id)`, unique `(post_id,position)`. | `(media_id)` | Read follows post. Post owner or eligible brand member writes. |
| `post_tags` | `post_id uuid FK posts on delete cascade`, `tag citext`, `PRIMARY KEY(post_id,tag)`. | `gin (tag gin_trgm_ops)` when discovery proves needed | Read follows post; author/brand member writes. |
| `follows` | `follower_id uuid FK auth.users`, `following_id uuid FK auth.users`, `created_at`, `PRIMARY KEY(follower_id,following_id)`, check IDs differ. | `(following_id, created_at desc)` | Authenticated user creates/deletes own follow. Read own and public counts only; a security view serves counts. Private-account approval is deferred. |
| `post_likes` | `post_id uuid FK posts on delete cascade`, `user_id uuid FK auth.users`, `created_at`, `PRIMARY KEY(post_id,user_id)`. | `(user_id, created_at desc)` | Authenticated user creates/deletes own like; select allowed when post visible. |
| `listing_likes` | `listing_id uuid FK listings on delete cascade`, `user_id uuid FK auth.users`, `created_at`, `PRIMARY KEY(listing_id,user_id)`. | `(user_id, created_at desc)` | Same pattern as post likes. |
| `comments` | `id uuid PK`, `author_id uuid FK auth.users`, `post_id uuid NULL FK posts on delete cascade`, `listing_id uuid NULL FK listings on delete cascade`, `parent_id uuid NULL FK comments on delete cascade`, `body varchar(1_000)`, `deleted_at`, timestamps; check exactly one of post/listing is non-null. One nesting level is enforced in service. | `(post_id, created_at)` partial where post_id is not null; `(listing_id, created_at)` partial where listing_id is not null; `(parent_id,created_at)` | Visible to users who can see the target. Author can create/update own body in a short edit window/delete own; target owner can moderate hide via server RPC. |

### Catalog and marketplace

| Table | Fields, keys and relationships | Indexes | RLS |
| --- | --- | --- | --- |
| `categories` | `id uuid PK`, `parent_id uuid NULL FK categories`, `slug citext UNIQUE`, `name varchar(80)`, `sort_order smallint`, `is_active boolean`, timestamps. Hierarchical controlled taxonomy. | unique `slug`; `(parent_id, sort_order)` | Public read active categories. Admin-only mutation through migrations/server operations. |
| `catalog_items` | `id uuid PK`, `brand_id uuid NULL FK brands`, `category_id uuid FK categories`, `title varchar(160)`, `description text`, `gender text`, `attributes jsonb default '{}'::jsonb`, `status text check ('draft','active','archived')`, timestamps. Canonical branded garment/product, not an offer. | `(brand_id, status)`; `(category_id,status)`; GIN `attributes` only when filters need it | Public read active. Brand catalog manager writes only for own brand. |
| `listings` | `id uuid PK`, `seller_id uuid FK auth.users`, `brand_id uuid NULL FK brands`, `catalog_item_id uuid NULL FK catalog_items`, `category_id uuid FK categories`, `title varchar(160)`, `description text`, `condition listing_condition`, `size_label varchar(40)`, `color varchar(60)`, `price_amount integer check (price_amount >= 0)`, `currency char(3)`, `status listing_status default 'draft'`, `published_at`, `expires_at`, `location varchar(120)`, `is_shipping_available boolean default false`, `deleted_at`, timestamps. A brand listing must be managed by a brand member; an individual listing has `brand_id null`. | `(seller_id, created_at desc)`; `(status,published_at desc)`; `(category_id,status,price_amount)`; `(brand_id,status)`; GIN generated `search_document` later | Public read active/published/non-deleted listings. Seller CRUD own listing. Brand members have role-limited management. |
| `listing_media` | `listing_id uuid FK listings on delete cascade`, `media_id uuid FK media_assets`, `position smallint`, `PRIMARY KEY(listing_id,media_id)`, unique `(listing_id,position)`. | `(media_id)` | Read follows listing; seller/brand manager writes. |
| `listing_saves` | `listing_id uuid FK listings on delete cascade`, `user_id uuid FK auth.users`, `created_at`, `PRIMARY KEY(listing_id,user_id)`. | `(user_id,created_at desc)` | Owner can read/create/delete own saves; listing must be visible to create. |

### Discovery and collections

| Table | Fields, keys and relationships | Indexes | RLS |
| --- | --- | --- | --- |
| `feed_events` | `id bigint generated always as identity PK`, `user_id uuid NULL FK auth.users`, `subject_post_id uuid NULL FK posts`, `subject_listing_id uuid NULL FK listings`, `event_type text check ('impression','open','save','like','dismiss')`, `source text`, `created_at`; check exactly one subject is set. Append-only behavioral signal, not a user-visible event log. | `(user_id,created_at desc)`; partial `(subject_post_id,created_at)`; partial `(subject_listing_id,created_at)` | Client inserts only events for its own user via constrained RPC; no direct selects. Anonymous events are deferred. |
| `collections` | `id uuid PK`, `owner_id uuid FK auth.users`, `title varchar(100)`, `description varchar(500)`, `cover_media_id uuid NULL FK media_assets`, `visibility collection_visibility default 'private'`, `slug citext NULL`, timestamps, unique `(owner_id,slug)` where slug is not null. | `(owner_id,created_at desc)`; `(visibility,created_at desc)` | Owner CRUD. Public read public collections; followers-only deferred until private profiles exist. |
| `collection_items` | `id uuid PK`, `collection_id uuid FK collections on delete cascade`, `post_id uuid NULL FK posts`, `listing_id uuid NULL FK listings`, `note varchar(300)`, `position numeric(12,6)`, `created_at`; check exactly one subject foreign key. | unique `(collection_id,post_id)` partial; unique `(collection_id,listing_id)` partial; `(collection_id,position)` | Owner writes; collection visibility controls reads. |

The v1 recommendation query is an SQL/RPC function that mixes recent public posts/listings with selected follows, excludes dismissed items, and applies cursor pagination. It returns content records rather than persisting a feed copy. Ranking is intentionally deterministic until event volume justifies a separate service.

### Personal wardrobe and outfits

| Table | Fields, keys and relationships | Indexes | RLS |
| --- | --- | --- | --- |
| `wardrobe_items` | `id uuid PK`, `owner_id uuid FK auth.users`, `catalog_item_id uuid NULL FK catalog_items`, `source_listing_id uuid NULL FK listings`, `title varchar(160)`, `category_id uuid NULL FK categories`, `brand_name varchar(120)`, `size_label varchar(40)`, `color varchar(60)`, `notes varchar(1_000)`, `is_archived boolean default false`, timestamps. | `(owner_id,is_archived,created_at desc)` | Owner only. |
| `wardrobe_item_media` | `wardrobe_item_id uuid FK wardrobe_items on delete cascade`, `media_id uuid FK media_assets`, `position smallint`, `PRIMARY KEY(wardrobe_item_id,media_id)`, unique `(wardrobe_item_id,position)`. | `(media_id)` | Owner only, follows wardrobe ownership. |
| `outfits` | `id uuid PK`, `owner_id uuid FK auth.users`, `name varchar(100)`, `occasion varchar(80)`, `notes varchar(1_000)`, `cover_media_id uuid NULL FK media_assets`, `is_public boolean default false`, timestamps. | `(owner_id,created_at desc)`; `(is_public,created_at desc)` | Owner CRUD; public read only if public and referenced items are visible. |
| `outfit_items` | `outfit_id uuid FK outfits on delete cascade`, `wardrobe_item_id uuid FK wardrobe_items`, `position smallint`, `PRIMARY KEY(outfit_id,wardrobe_item_id)`, unique `(outfit_id,position)`. | `(wardrobe_item_id)` | Owner only; a trigger/service verifies both records have same owner. |

### Avatars and AI try-on (future)

| Table | Fields, keys and relationships | Indexes | RLS |
| --- | --- | --- | --- |
| `avatars` | `id uuid PK`, `owner_id uuid FK auth.users`, `name varchar(80)`, `status avatar_status`, `model_asset_id uuid NULL FK media_assets`, `thumbnail_asset_id uuid NULL FK media_assets`, `measurements jsonb`, `settings jsonb`, timestamps. Measurements must have a documented schema and are sensitive personal data. | `(owner_id,created_at desc)` | Owner only. No public model/measurement policy. |
| `tryon_jobs` | `id uuid PK`, `owner_id uuid FK auth.users`, `avatar_id uuid NULL FK avatars`, `source_media_id uuid FK media_assets`, `garment_catalog_item_id uuid NULL FK catalog_items`, `garment_listing_id uuid NULL FK listings`, `status tryon_status`, `provider text`, `provider_job_id text`, `error_code text`, `error_message text`, `submitted_at`, `completed_at`, timestamps; check exactly one garment reference is supplied. | `(owner_id,created_at desc)`; unique `(provider,provider_job_id)` where provider_job_id is not null | Owner can create/read own job. Only server/webhook role updates provider fields and result links. |
| `tryon_results` | `id uuid PK`, `job_id uuid UNIQUE FK tryon_jobs on delete cascade`, `output_media_id uuid FK media_assets`, `metadata jsonb`, `created_at`. | `(job_id)` | Owner only. |

The job's private assets stay in a private Storage bucket. A route handler creates jobs after consent validation; a provider adapter performs the request; a signed webhook validates completion and updates the job. Provider-specific payloads are never exposed in the client contract.

### Messaging and notifications (future)

| Table | Fields, keys and relationships | Indexes | RLS |
| --- | --- | --- | --- |
| `conversations` | `id uuid PK`, `kind conversation_kind`, `listing_id uuid NULL FK listings`, `created_by uuid FK auth.users`, `last_message_at timestamptz`, timestamps. | `(last_message_at desc)` | Read only to a member. Creation through RPC validates message permissions. |
| `conversation_members` | `conversation_id uuid FK conversations on delete cascade`, `user_id uuid FK auth.users`, `last_read_at timestamptz`, `joined_at`, `PRIMARY KEY(conversation_id,user_id)`. | `(user_id,last_read_at desc)` | Member reads/updates own read time. Members cannot add arbitrary users directly. |
| `messages` | `id uuid PK`, `conversation_id uuid FK conversations on delete cascade`, `sender_id uuid FK auth.users`, `kind message_kind`, `body varchar(4_000)`, `media_id uuid NULL FK media_assets`, `deleted_at`, `created_at`. | `(conversation_id,created_at)` | Conversation member can read; sender can insert if a current member. Edits are not supported in v1; deletion is soft and sender-only. |
| `notifications` | `id uuid PK`, `recipient_id uuid FK auth.users`, `actor_id uuid NULL FK auth.users`, `kind notification_kind`, `post_id uuid NULL FK posts`, `listing_id uuid NULL FK listings`, `comment_id uuid NULL FK comments`, `conversation_id uuid NULL FK conversations`, `read_at timestamptz`, `created_at`. | `(recipient_id,read_at,created_at desc)` | Recipient only. Inserts through DB triggers or trusted server jobs; clients cannot forge notifications. |

## 8. RLS and Database Safety

1. Enable RLS on every `public` table in the migration that creates it. No table is temporarily exposed.
2. Write policies use both `WITH CHECK` and ownership/member checks. Read policies must constrain visibility, soft deletion, and publication state.
3. Policies involving related objects use small `security definer` SQL predicates with `set search_path = ''`, when necessary, to prevent recursive policy loops. Functions accept IDs, check access internally, and never interpolate SQL.
4. Private media is not made public through `media_assets`. It is served only through an authenticated endpoint that first verifies parent-record access and then generates a short-lived signed URL.
5. Database triggers create `profiles` and `user_settings` after `auth.users` insertion. Keep trigger functions in `supabase/migrations`, schema-qualified, with explicit `security definer` owner.
6. Counts (followers, likes, comments) are query-time aggregates initially. If needed, add a carefully tested counter cache owned by triggers, not application code.
7. Every mutation is validated with Zod on the server and constrained again in SQL. Client-side validation is a UX enhancement only.

## 9. Storage Buckets

| Bucket | Access | Path convention |
| --- | --- | --- |
| `public-media` | Public read only for completed, public content; authenticated owner write | `users/{userId}/posts/{postId}/{assetId}.{ext}`, `brands/{brandId}/...` |
| `private-media` | Owner/read-by-authorized-server only | `users/{userId}/wardrobe/{itemId}/{assetId}.{ext}` |
| `avatar-assets` | Strictly private | `users/{userId}/avatars/{avatarId}/{assetId}.{ext}` |
| `tryon-results` | Strictly private | `users/{userId}/tryon/{jobId}/{assetId}.{ext}` |

The upload endpoint validates MIME type, byte size, dimensions, and ownership before registering a `media_assets` row. Browser direct uploads may use a short-lived signed upload URL. An asynchronous process can generate thumbnails and set `processing_status = 'ready'`; content cannot be published until all attached public media is ready.

## 10. Migration Plan

Migrations are append-only, timestamp-prefixed SQL files. One logical change per migration; no production schema edits through the Supabase UI.

1. `001_extensions_enums_and_helpers.sql`: extensions, enums, `updated_at` trigger, safe helper functions.
2. `002_profiles_and_brands.sql`: profiles/settings trigger, brands and membership, RLS.
3. `003_media_storage.sql`: buckets, Storage policies, media metadata and RLS.
4. `004_posts_and_social.sql`: posts, media links, follows, likes, comments, policies.
5. `005_catalog_and_listings.sql`: taxonomy, catalog, listings, listing media/saves/likes.
6. `006_discovery_and_collections.sql`: feed event RPC, discovery query, collections.
7. `007_wardrobe_and_outfits.sql`: private wardrobe/outfit records and policies.
8. `008_avatar_and_tryon.sql`: only once the provider contract and data retention policy are approved.
9. `009_messaging_and_notifications.sql`: only with a confirmed anti-abuse and delivery design.

After each migration: run `supabase db reset` locally, apply it to a disposable test project, regenerate `types/database.ts`, and run RLS integration tests using at least anonymous, owner, another authenticated user, and permitted brand member sessions.

## 11. Delivery Sequence

### Phase 0: foundation

- Initialize Next.js with TypeScript, Tailwind, shadcn/ui, linting, test harness, Supabase CLI and environment validation.
- Add the design foundations and navigation shell with only implemented destinations.
- Implement migrations 001-003, Supabase clients, auth callback middleware, and profile bootstrap.
- Verify sign-up/sign-in/sign-out, protected routes, profile update, public/private Storage access, and RLS tests.

### Phase 1: profiles, media, and posts

- Public profile page; settings; robust image upload; draft and published posts.
- Verify direct URL access rules, content ownership, invalid upload handling, loading/error states, and mobile layout.

### Phase 2: social and discovery

- Follow, post likes, comments, visual feed and profile feed; deterministic cursor pagination.
- Verify duplicate interactions, unauthorized mutation, deletion behavior, rate limiting policy, and feed empty states.

### Phase 3: catalog and marketplace

- Category taxonomy, create/edit/publish listing, filters, listing page, saves/likes.
- Verify price/currency validation, listing visibility, seller ownership and image ordering.

### Phase 4: collections and wardrobe

- Moodboards, private wardrobe, outfit assembly.
- Verify cross-user isolation and that an outfit cannot include another user's wardrobe item.

### Phase 5: brands

- Brand profiles, memberships, catalog management, brand listing/post permissions.
- Verify each membership role's boundary in database tests and server actions.

### Phase 6: messaging and notifications

- Listing conversations, notification center, real-time only where it proves useful.
- Add rate limits, blocking/reporting design, anti-spam requirements and content moderation workflow before opening messaging broadly.

### Phase 7: avatar and AI try-on

- Private 3D-avatar viewer, consent and retention UI, provider adapter, asynchronous job lifecycle.
- Introduce paid provider only after an explicit cost/privacy review and evaluation dataset demonstrate acceptable output quality.

Each phase closes only after `tsc --noEmit`, ESLint, relevant unit/integration tests, critical Playwright scenario(s), migration/RLS tests, responsive visual inspection, and documentation updates succeed.

## 12. Critical Test Matrix

| Scenario | Required tests |
| --- | --- |
| Authentication | session refresh, protected route redirect, sign-out cleanup |
| Ownership | a second user cannot update/delete another user's post, listing, media, wardrobe, avatar, collection, or job |
| Visibility | anonymous users cannot fetch private/draft/soft-deleted records or assets |
| Brand roles | editor cannot manage membership; catalog manager cannot alter posts unless granted; non-member has no write path |
| Upload | invalid MIME, oversized file, unowned object path, failed processing, private signed URL expiry |
| Marketplace | invalid price/currency/status rejected; unpublished listing not discoverable |
| Data integrity | subject XOR checks, unique interaction rows, no self-follow, outfit owner consistency |
| Try-on | job only uses caller-owned avatar/source media; webhook signature failure has no state change |

## 13. Risks and Mitigations

| Risk | Impact | Mitigation / decision gate |
| --- | --- | --- |
| Scope dilution | A solo build stalls before a usable core | Strict phases; do not start AI/3D/chat before Phase 3 delivers real user value |
| RLS mistakes | Data exposure or unauthorized writes | SQL RLS test matrix in CI, server checks, no blanket authenticated policies |
| Fashion media cost | Storage/egress and image processing grow quickly | Size limits, derivatives, lazy loading, lifecycle cleanup, usage metrics before CDN changes |
| Marketplace abuse | Fraud, prohibited goods, spam | No payments initially; listing/report/block/moderation requirements before public scale |
| AI privacy and cost | Sensitive body images/measurements, unpredictable spend | Opt-in consent, private bucket, retention/deletion policy, server-only provider key, quotas and budget cap |
| 3D complexity | Long build time and device performance issues | Treat 3D as isolated viewer; use prebuilt GLB assets first, delay simulation/body scanning |
| Search growth | PostgreSQL search may degrade at scale | Begin with indexed SQL filters/trigram; move only proven high-volume search to a dedicated engine |
| Recommendation quality | Empty/irrelevant feed in early network | Deterministic recency + category + follows; add personalization only after events have quality and volume |
| Content rights | Copyright and resale disputes | Terms, report workflow, takedown process, media provenance fields before commercial launch |

## 14. Decisions Needed Before Implementation

1. Confirm the MVP boundary: authentication, profiles, post/media publishing, social interactions, visual discovery, and listings are recommended as the first release.
2. Choose the initial market/currency and supported languages; this affects tax, delivery, price formatting and legal texts. The technical default is one currency and Russian UI with i18n-ready message boundaries.
3. Confirm whether anyone can create a brand or whether brand accounts require manual approval.
4. Confirm the content policy and minimum age requirement before public uploads.
5. Confirm that avatar/try-on source images and measurements may be processed by a third-party AI provider when that phase begins.

## 15. First Implementation Module After Approval

**Phase 0: Foundation and identity** is the recommended next module. Its completion definition is a production-quality Next.js base with the approved design primitives, Supabase project configuration, environment validation, Auth, profile bootstrap, RLS-protected profile/media schema, and automated checks. No mock backend will be presented as functional behavior.

## 16. Settings and Profile UI (implemented)

Settings are split into route-level sections: `/settings/profile`, `/settings/appearance`, `/settings/privacy`, `/settings/notifications`, and `/settings/account`. The shared settings navigation is responsive: a sticky rail on desktop and a horizontally scrollable tab row on mobile. Appearance continues to use the centralized theme provider and semantic CSS variables.

Privacy uses the existing `user_settings.is_private` and `allow_messages_from` fields. Notification preferences are defined in `010_user_notification_preferences.sql` and use the same `user_settings` row with RLS. The public profile now loads real post/follower/following counts and filters the existing feed query by author instead of rendering a placeholder gallery. All settings mutations remain server actions validated with Zod.

The appearance section supports five Cyrillic-ready UI fonts (`Manrope`, `Plus Jakarta Sans`, `Montserrat`, `Rubik`, and `IBM Plex Sans`). Fonts are self-hosted through `next/font/google`, applied through the `data-font` attribute and semantic CSS variables, and persisted in `user_settings.font_family` by migration `012_locales_and_cyrillic_fonts.sql` (migration `011` is retained for history). Guests use local appearance storage. The appearance preview block was removed; the page now contains only palette, mode, font, and language controls. Russian/English strings use the lightweight dictionaries in `src/features/i18n`, with locale stored in `user_settings.locale` plus a cookie/localStorage fallback. The persistent app rail exposes a dedicated `Настройки` link, with the same destination available in mobile navigation.

## 17. UI UX Pro Max design guidance

The project-level design system is persisted in `design-system/fashion-killa/MASTER.md`, with page-specific overrides under `design-system/fashion-killa/pages/`. The feed override documents the Pinterest-like masonry layout, intrinsic image sizing, responsive touch targets, localized empty/error states, reduced-motion behavior, and the requirement to reuse the existing five-palette semantic token system. These files guide visual work; they do not replace application styles or business logic.

## 18. Performance audit and first optimization

The first performance pass confirmed a request waterfall around Supabase auth and feed media. `getCurrentUser()` is request-deduplicated with `React.cache()` and uses verified JWT claims for read-only Server Components, while mutation actions continue to authenticate with `getUser()`. Feed signed URL generation now starts in parallel with engagement and profile queries, and an unavailable media object no longer makes the entire feed fail. Comment bodies are fetched on demand through `getPostComments()` instead of being loaded for every card. Local production measurements after the refactor were 3.2 seconds for the first `/feed` request, 0.9-1.7 seconds for warm requests, and about 40 ms for `/settings/appearance`; the exact values depend on Supabase session/network state and are baseline indicators rather than a production SLO.

## 19. Pinterest-style feed layout (implemented)

The feed now uses an explicit CSS-column masonry layout (`2` columns on mobile, `3` from `640px`, `4` from `1024px`, and `5` from `1280px`). Cards use `break-inside: avoid`, inline-block width, and intrinsic media height. Post images render with `width: 100%`, `height: auto`, and no cropping or shared aspect ratio. New uploads detect and persist image dimensions in `media_assets`; legacy assets without dimensions still render naturally after the signed URL resolves. The editorial hero also no longer uses `object-fit: cover`. The feed UI was audited with `ui-ux-pro-max`; semantic theme tokens, i18n, lazy comments, icon labels, mobile navigation, and reduced-motion transitions remain unchanged.

## 20. Weekly featured post (implemented)

The feed no longer renders the large editorial hero/banner. A new security-definer RPC in migration `013_weekly_post_engagement.sql` returns total and seven-day like counts for already-visible post IDs. The server feed query ranks its current result set by seven-day likes, uses total likes and publish time as stable tie-breakers, moves the winner to the first masonry position, and marks it with a localized label and accent frame. The frame uses semantic theme variables and does not overlay or recolor user photography.

## 21. Create post UI refresh (implemented)

`/create` now uses the same editorial fashion language as the feed: a responsive intro column, tokenized surface panel, rounded textarea, dashed upload tile, explicit image count, accessible remove controls, and a full-width mobile publish action. Upload previews use the detected intrinsic dimensions instead of a fixed-height gray frame, so portrait and landscape media remain proportional. The upload and publish behavior remains unchanged.

## 22. Public profile information hierarchy (implemented)

Public profile statistics (posts, followers, and following) now live inside the profile hero card below the identity block, keeping the key account summary in one visual surface on desktop and mobile. The temporary About tab and its content section were removed; the public profile currently keeps Posts as the only visible tab. No database, query, or RLS behavior changed.
