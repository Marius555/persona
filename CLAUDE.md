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

The project uses Next.js App Router. All routes live under `app/`. The root layout (`app/layout.tsx`) applies font CSS variables and the `cn()` class merge utility.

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

### Path aliases

```
@/components  →  components/
@/lib         →  lib/
@/hooks       →  hooks/
@/components/ui → components/ui/
```
### GUIDE

- Use REST system for this project, dont create server actions unless necessary
- Always use '/coss' skill to create ui with pre installed shardcn components
- Always use hugeicons free icons library for icons, replace if some componets use lucid icons with hugeicons
- Dont use "middleware.ts" it doenst exists in next.js v16