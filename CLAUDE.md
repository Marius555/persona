# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

```bash
npm run dev      # Start dev server on http://localhost:3000
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

No test runner is configured.

## Stack

- **Next.js 16.2.6** with App Router — breaking changes from earlier versions; read `node_modules/next/dist/docs/` before writing code
- **React 19.2.4**
- **Tailwind CSS v4** — configured via CSS imports, not `tailwind.config.js`
- **TypeScript** with strict mode; path alias `@/` maps to the repo root
- **Appwrite** (`node-appwrite`) for backend/database
- **`jose`** for JWT authentication
- **`react-hook-form`** for forms

## Architecture

### Route structure

All routes live under `app/`. Public routes: `/`, `/login`, `/signup`, `/onboarding/influencer`, `/onboarding/company`. Protected routes: `/auth/[id]/dashboard`, `/auth/[id]/content`, `/auth/[id]/memberships`.

Protected pages manually check `cookies()` for both `appwrite-session` and `user-id`, then verify the URL `[id]` matches the cookie before rendering. If either check fails, they call `redirect("/login")`. There is no `middleware.ts` — auth is enforced per-page and per-API-route.

### Authentication

Appwrite email/password auth. On login/signup, the Appwrite session secret is stored as an HTTP-only `appwrite-session` cookie (30 days). A separate `user-id` cookie holds the Appwrite user ID. Both cookies are set together in `/api/auth/login` and `/api/auth/signup`.

API routes extract `userId` by calling `Account.get()` with a session-scoped client, then use a separate admin client (API key) for all database operations.

### API layer

All API routes live under `app/api/`. Key areas: `auth/`, `onboarding/`, `content/`, `games/`, `memberships/`, `storage/`. Every route follows this pattern:

1. Read `appwrite-session` from cookies → 401 if missing
2. Call `getUserId(sessionSecret)` to verify the session and get the user ID
3. Perform operations with `adminDatabases()` (API key client)
4. For mutations, verify `doc.userId === userId` before modifying → 403 if not owner
5. Validate request body with Zod → 400 with `{ error, issues }` if invalid
6. Return `{ error: string }` on failure or `{ itemType: T }` on success

```typescript
// Two Appwrite client patterns used in every API route:
function adminDatabases() { /* Client().setKey(APPWRITE_KEY) */ }
async function getUserId(sessionSecret: string) { /* Client().setSession(secret) → Account.get() */ }
```

### Appwrite database

Schema constants live in `lib/appwrite-schema.ts`:
- `DB_ID = "mascon_db"`
- `COLLECTION` — keys: `userProfiles`, `influencerProfiles`, `companyProfiles`, `contentCollections`, `contentItems`, `games`, `memberships`

The setup script is `scripts/setup-appwrite.mjs` — run it to create or update the Appwrite collection schema. The `tryCreate` wrapper skips attributes that already exist, so it is safe to re-run.

Complex fields are serialized as JSON strings and stored in Appwrite as single string attributes: `perksJson` (memberships), `slotsJson` (games). Parse/stringify at the API boundary; never store parsed arrays directly in those fields.

### Domain modules (`lib/`)

Each feature has a module under `lib/` with three files:
- `types.ts` — TypeScript interfaces
- `schemas.ts` — Zod schemas for POST (with `.default()`) and PATCH (without `.default()`, see Zod pitfall below)
- `rest.ts` — Client-side `fetch` wrappers that call the API routes

Feature modules: `lib/memberships/`, `lib/game-creator/`.

### Zod schema pitfall — update schemas must not inherit defaults

**Critical:** Never define an update schema as `createSchema.partial()`. Zod's `.partial()` preserves `.default()` values from the base schema. When a partial PATCH payload is parsed (e.g., `{ isActive: false }`), Zod fills in all default-bearing fields (`contentAccess: []`, `perksJson: "[]"`, `color: "purple"`, etc.) and those values then overwrite the existing document in Appwrite.

Update schemas must be written as explicit `z.object({...})` with every field `.optional()` and **no** `.default()`. See `lib/memberships/schemas.ts` for the correct pattern.

### Styling

Tailwind v4 is configured entirely through CSS imports in `app/globals.css`:
```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";
```

Design tokens (colors, radius, fonts) are CSS custom properties defined in `:root` and `.dark` using oklch. Dark mode is class-based (`.dark`). Never use a `tailwind.config.js` — all theme customization happens in `globals.css` under `@theme inline`.

Font variables: `--font-sans` (Figtree), `--font-heading` (Geist), `--font-mono` (Geist Mono).

### Component system

UI components live in `components/ui/` and follow the shadcn pattern with style `radix-maia` (see `components.json`). Key conventions:

- Use `cva` (class-variance-authority) for variant-based styling
- Use `cn()` from `@/lib/utils` for conditional class merging
- Use `Slot.Root` from `radix-ui` (not `@radix-ui/react-slot`) for `asChild` composition
- Icons come from `@hugeicons/react` — this is the configured icon library, not lucide-react

Add new shadcn components with:
```bash
npx shadcn@latest add <component>
```

### Content tiers

The content system has three tiers: `free`, `gamified`, `exclusive`. These values come from `CONTENT_TIER_VALUES` in `lib/appwrite-schema.ts` and control which content a membership tier can access. Collections and content items are tagged with a tier; memberships list which tiers members can unlock via the `contentAccess` string array field.

### Path aliases

```
@/components  →  components/
@/lib         →  lib/
@/hooks       →  hooks/
@/components/ui → components/ui/
```

## Guide

- Use REST for all data operations — do not create server actions unless necessary
- Always use `/coss` skill to create UI with pre-installed shadcn components
- Always use the hugeicons free library for icons; replace any lucide-react icons found with hugeicons equivalents
- Do not create `middleware.ts` — it does not exist in Next.js v16
