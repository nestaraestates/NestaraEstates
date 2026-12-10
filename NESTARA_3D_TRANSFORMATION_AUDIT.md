# NESTARA ESTATES — PHASE ZERO: HYBRID 3D TRANSFORMATION AUDIT

**Audit Date:** 2026-12-10  
**Scope:** Read-only discovery of `apps/web`, `apps/admin`, `supabase`, and root workspace configuration (`/home/vini/projects122/NestaraEstates`).  
**Status:** Phase Zero Complete — Awaiting Approval Before Phase One.

> **Important Working-Tree Note (Uncommitted Prototype):**  
> Prior to this formal transformation specification, an exploratory homepage showcase prototype was added to the working tree (`apps/web/src/app/page.tsx`, `apps/web/package.json`, `pnpm-lock.yaml`, `apps/web/src/components/showcase/*`, `apps/web/src/data/showcaseSpaces.ts`, `apps/web/src/lib/showcaseAudio.ts`, `apps/web/public/showcase/`).  
> Specifically, `apps/web/src/data/showcaseSpaces.ts` contains illustrative tower floors/unit prices (`SHOWCASE_FLOORS`) that **conflict with Non-Negotiable Rule #8** (*"Do not fabricate property information or represent generic 3D models as actual listed properties"*). During Phase Zero, **zero source files were modified**; reconciling or replacing that prototype data with conceptual architectural storytelling / real verified listings is explicitly scheduled in Phase One & Phase Two.

---

## 1. Existing Architecture

### Monorepo Structure
- **Package Manager & Workspace:** `pnpm` (`pnpm-workspace.yaml` defines `packages: ['apps/*']` plus 30 security overrides).
- **Applications (`apps/`):**
  - `apps/web` (`nestara-web`) — Next.js `16.4.6` (App Router, Turbopack dev/build), React `19.2.8`, Tailwind CSS v4 (`@tailwindcss/postcss`), `@opennextjs/cloudflare` + `wrangler` + `.vercel` output config.
  - `apps/admin` (`nestara-admin`) — Next.js `16.4.6` (App Router, webpack build script), React `19.2.8`, Tailwind CSS v4, Web Push (`web-push`).
  - `apps/mobile` — Separate Expo `~57.0.21` / React Native `0.86.3` application (**out of scope per Rule #10; will not be modified**).
- **Shared Packages:** None. No `packages/` directory exists; UI components (`ui/`, `properties/PropertyMap`, `NotificationBell`, `utils/supabase/*`) are duplicated independently inside `apps/web` and `apps/admin`.
- **Backend & Data Layer (`supabase/`):**
  - Supabase Auth (email/password + Google OAuth PKCE via `/auth/callback`), PostgreSQL with Row-Level Security (`0001`–`0016` migrations), Supabase Realtime (`properties`, `enquiries`, `verifications`, `notifications`, `messages`, `direct_messages`), Supabase Storage buckets (`media`, `documents`, `ads`), and Deno Edge Function `supabase/functions/send-push-notification/index.ts`.

### Design Tokens & Styling Foundation
- **`apps/web/src/app/globals.css`:** Tailwind v4 (`@import "tailwindcss"`, `@import "tw-animate-css"`, `@import "shadcn/tailwind.css"`), `base-nova` shadcn preset (`components.json`), custom `@theme inline` tokens:
  - **Brand Palette (`brand-50`–`brand-900`):** Emerald (`#ecfdf5` → `#064e3b`, primary `#10b981` / `#059669`).
  - **Surface Palette (`surface-50`–`surface-900`):** Zinc neutrals (`#fafafa` → `#18181b`).
  - **Typography:** `Geist` (`--font-geist-sans`) & `Geist_Mono` (`--font-geist-mono`) loaded in `layout.tsx`. *(Minor token mismatch: `globals.css` maps `--font-sans: var(--font-sans)` instead of `var(--font-geist-sans)`).*
- **`apps/admin/src/app/globals.css`:** Tailwind v4 + `shadcn/tailwind.css` (`base-nova` preset), neutral oklch `:root` / `.dark` variables.

### Auth & Session Handling
- **`apps/web`:** `src/middleware.ts` delegates to `updateSession` (`src/utils/supabase/middleware.ts`), protecting `/dashboard`, `/inbox`, `/notifications`, `/verification`, `/list-property`, and `/edit-property`. `RootLayout` (`src/app/layout.tsx`) also fetches `supabase.auth.getUser()` and `profiles.account_status` on every request to block `SUSPENDED` / `BANNED` users.
- **`apps/admin`:** `src/middleware.ts` delegates to `updateSession`, redirecting unauthenticated traffic (except `/login`, `/signup`, `/auth`) to `/login`, and gating all routes to `isSuperAdmin(email)` (`nestaraestates@gmail.com`, `vineethbpawar@gmail.com` in `src/lib/admin.ts`) or `profiles.role` in `['ADMIN', 'admin', 'SUPER_ADMIN']`.

---

## 2. Complete Route Inventory

### `apps/web/src/app/` (31 Pages + 2 Route Handlers + System Files)
| Route | File | Rendering / Notes |
|---|---|---|
| `/` | `src/app/page.tsx` | `revalidate = 60` (forced dynamic by `RootLayout`), `createStaticClient()`, `Hero3DSection`, `InteractiveSpacesShowcase`, `PropertyCard` grid, `ScrollToBuildSection` |
| `/about` | `src/app/about/page.tsx` | Static/server page |
| `/build-your-home` | `src/app/build-your-home/page.tsx` | `'use client'` form (`createServiceRequest`) + `layout.tsx` |
| `/buy` | `src/app/buy/page.tsx` | Server page (`searchParams`), `createStaticClient()`, `get_properties_within_radius` RPC or filtered query, `PropertyFilters`, `RealtimePropertiesListener` |
| `/rent` | `src/app/rent/page.tsx` | Server page (`searchParams`), same discovery pattern for `RENT` |
| `/commercial` | `src/app/commercial/page.tsx` | Server page for `COMMERCIAL` listings |
| `/compare` | `src/app/compare/page.tsx` | Server + `CompareMatrix.tsx` (`localStorage` `nestara_compare`) |
| `/contact` | `src/app/contact/page.tsx` | Contact page |
| `/downloads` | `src/app/downloads/page.tsx` | Public APK marketing page + `DownloadAppButton` |
| `/professionals` | `src/app/professionals/page.tsx` | Server + `ProfessionalsFilter.tsx` |
| `/professionals/[id]` | `src/app/professionals/[id]/page.tsx` | Dynamic metadata + profile, portfolio, reviews, direct request |
| `/join-professional` | `src/app/join-professional/page.tsx` | `'use client'` registration form + `layout.tsx` |
| `/property/[id]` | `src/app/property/[id]/page.tsx` | `generateMetadata`, `PropertyGallery`, `PropertyMap`, `BuyerInteractionTabs`, `EmiCalculator`, `RentVsBuyCalculator`, `RoiCalculator`, `FavoriteButton`, `ShareButton`, `FadeIn`/`FadeInUp` |
| `/tools` | `src/app/tools/page.tsx` | Calculator hub (`EmiCalculator`, `RentVsBuyCalculator`, `RoiCalculator`, `AreaConverter`) |
| `/terms-and-conditions` | `src/app/terms-and-conditions/page.tsx` | Legal terms |
| `/login` | `src/app/login/page.tsx` | Auth + `LoginForm.tsx` + `actions.ts` |
| `/signup` | `src/app/signup/page.tsx` | Auth + `SignupForm.tsx` + inline Google action |
| `/forgot-password` | `src/app/forgot-password/page.tsx` | Password reset request + `actions.ts` |
| `/verify-reset-code` | `src/app/verify-reset-code/page.tsx` | OTP/code verification + `actions.ts` |
| `/update-password` | `src/app/update-password/page.tsx` | Password update + `actions.ts` |
| `/onboarding` | `src/app/onboarding/page.tsx` | Phone/profile completion + `OnboardingForm.tsx` + `actions.ts` |
| `/dashboard/buyer` | `src/app/dashboard/buyer/page.tsx` | `force-dynamic`, saved properties & enquiries (`DashboardLayout`) |
| `/dashboard/seller` | `src/app/dashboard/seller/page.tsx` | `force-dynamic`, seller listings, leads, `DeletePropertyButton` |
| `/dashboard/professional` | `src/app/dashboard/professional/page.tsx` | Professional profile, portfolio uploads, quotes, availability |
| `/dashboard/profile` | `src/app/dashboard/profile/page.tsx` | `ProfileForm` + `actions.ts` |
| `/dashboard/service-requests` | `src/app/dashboard/service-requests/page.tsx` | `force-dynamic`, user service requests + `actions.ts` |
| `/inbox` | `src/app/inbox/page.tsx` | `force-dynamic`, buyer/seller chat threads |
| `/notifications` | `src/app/notifications/page.tsx` | `force-dynamic`, notification list + mark read |
| `/list-property` | `src/app/list-property/page.tsx` | `'use client'` listing creation + `LocationPicker` + `actions.ts` |
| `/edit-property/[id]` | `src/app/edit-property/[id]/page.tsx` | Property editing + `actions.ts` |
| `/verification` | `src/app/verification/page.tsx` | Property verification document upload/status |
| `/api/chat` | `src/app/api/chat/route.ts` | `POST` handler |
| `/auth/callback` | `src/app/auth/callback/route.ts` | `GET` PKCE OAuth callback |
| *(meta/shell)* | `layout.tsx`, `loading.tsx`, `dashboard/layout.tsx`, `dashboard/loading.tsx`, `property/[id]/loading.tsx`, `robots.ts`, `sitemap.ts` | App shells, skeletons, SEO endpoints |

### `apps/admin/src/app/` (16 Pages + 3 Route Handlers + Actions)
| Route | File | Notes |
|---|---|---|
| `/` | `src/app/page.tsx` | `force-dynamic`, KPI counts (`profiles`, `properties`), 5 recent unverified listings, quick links |
| `/login` | `src/app/login/page.tsx` | `AdminLoginForm` + `actions.ts` |
| `/signup` | `src/app/signup/page.tsx` | Signup form (server action forces `role = 'USER'`) |
| `/properties` | `src/app/properties/page.tsx` | `force-dynamic`, full property inventory search & hard delete |
| `/properties/[id]` | `src/app/properties/[id]/page.tsx` | `force-dynamic`, tabs (`details`, `buyers`, `seller`), `VerificationModal`, `DealStatusSelector`, `ImageViewer`, `PropertyMap` |
| `/properties/[id]/seller-chat` | `src/app/properties/[id]/seller-chat/page.tsx` | `force-dynamic`, `FullScreenSellerChat` |
| `/edit-property/[id]` | `src/app/edit-property/[id]/page.tsx` | `force-dynamic`, `EditForm` (`adminUpdatePropertyDetails` + `property_media` client upload/delete) |
| `/seller-hub` | `src/app/seller-hub/page.tsx` | `force-dynamic`, segmented by `purpose` & verification/deal `filter` |
| `/buyer-hub` | `src/app/buyer-hub/page.tsx` | `force-dynamic`, all `enquiries` with status filtering |
| `/enquired` | `src/app/enquired/page.tsx` | `force-dynamic`, properties with deduplicated enquiry counts |
| `/messages` | `src/app/messages/page.tsx` | `force-dynamic`, admin CRM inbox linking to `/crm/[id]` |
| `/crm/[id]` | `src/app/crm/[id]/page.tsx` | `force-dynamic`, `DualChatBoard` (buyer + seller tabs + WhatsApp/phone fallback) |
| `/notifications` | `src/app/notifications/page.tsx` | Static `"All caught up!"` placeholder (not wired to `notifications` table) |
| `/management` | `src/app/management/page.tsx` | User directory (`profiles`) + role/status filtering |
| `/management/[id]` | `src/app/management/[id]/page.tsx` | User detail, counts, promote/demote, status update |
| `/management/admins` | `src/app/management/admins/page.tsx` | Super-admin management gated by key `'ne@2007@sandy'` |
| `/management/professionals` | `src/app/management/professionals/page.tsx` | `professional_profiles` L1–L4 verification level updates |
| `/management/ads` | `src/app/management/ads/page.tsx` | `force-dynamic`, `AdSlotClient` managing 4 `mobile_ads` slots |
| `/management/announcements` | `src/app/management/announcements/page.tsx` | `force-dynamic`, `BroadcastForm` (in-app + Web Push + Expo Push) |
| `/management/audit` | `src/app/management/audit/page.tsx` | `force-dynamic`, latest 100 `admin_audit_logs` gated by `?key=ne@2007@sandy` |
| `/api/chat`, `/api/push/subscribe`, `/auth/callback` | `route.ts` | Admin chat POST, Web Push upsert, OAuth callback |

---

## 3. Existing Feature Inventory

- **Property Discovery & Search:** Buy/Rent/Commercial filtering by keyword (including 3-char prefix matching), price range, BHK, and PostGIS radius search (`get_properties_within_radius` RPC); client location picker via Leaflet + OpenStreetMap Nominatim reverse geocoding; realtime list refresh (`RealtimePropertiesListener`).
- **Property Presentation & Tools:** Lightbox/swipe photo gallery (`PropertyGallery`), interactive Leaflet location map (`PropertyMap`), verification badges, EMI / Rent-vs-Buy / ROI / Area calculators, Favorites (`saved_properties`), up-to-N Property Comparison matrix (`/compare` via `localStorage`), Share button.
- **Buyer/Seller Workflows:** Multi-image property submission with `browser-image-compression`, edit/delete flows, verification document submissions, direct buyer/seller chat (`messages` / `direct_messages`), enquiries (`enquiries`), realtime notification bell.
- **Service Marketplace:** Build-your-home quote requests (`service_requests`), professional directory & filtering, portfolios, verified badges (L1–L4), reviews (`professional_reviews`), direct service requests, quote submissions.
- **Admin Portal (`NestaraOS Admin`):** Property verification checklist modal + approve/hold/reject/hard-delete (`admin_hard_delete_property` RPC), deal status pipeline, CRM DualChatBoard, user/admin RBAC management, professional L1–L4 verification, mobile ad slot management (`mobile_ads`), multi-channel announcement broadcasting (DB + Web Push + Expo Push), audit logs.

---

## 4. Component Reuse Opportunities

1. **Shared Design Primitives (Within Each App):**
   - `ui/button.tsx`, `ui/card.tsx`, `ui/input.tsx`, `ui/label.tsx`, `ui/skeleton.tsx` already wrap `@base-ui/react` and `cva`. They can be elevated into dimensional, depth-aware surfaces (`DepthCard`, `ArchitecturalPanel`, `InteractiveSurface`) without changing form/button APIs.
2. **Motion & Perspective Primitives (`apps/web/src/components/FadeIn.tsx`):**
   - Currently `FadeIn` / `FadeInUp` use `framer-motion` only on `/property/[id]`. Expanding `FadeIn` into a reusable reduced-motion-safe architectural motion kit (`useReducedMotion()`, controlled cubic-bezier easing, subtle perspective hover wrapper) serves Homepage, Discovery, Property Detail, and Auth/Dashboards consistently.
3. **Existing Modular Widgets:**
   - `PropertyCard.tsx` is used across `/`, `/buy`, `/rent`, `/commercial`, `/dashboard/buyer`, and `/dashboard/seller` — upgrading it once with subtle layered image depth and crisp tactile elevation upgrades all discovery and dashboard grids simultaneously.
   - `PropertyMap.tsx` / `LocationPicker.tsx` already use `next/dynamic(..., { ssr: false })` cleanly; this exact lazy-loading pattern should be reused for every WebGL/3D canvas component.
4. **Admin Cleanup Opportunity:**
   - `apps/admin/src/components/` contains ~25 unused web-app component files (`PropertyCard`, `EmiCalculator`, `HomeSearch`, `Navbar`, etc.) and an empty `footer.tsx`. Leaving them untouched avoids risk during initial phases, or they can be safely ignored while transforming only the active `components/admin/*`, `ui/*`, and active admin route pages.

---

## 5. Current Dependency Inventory

### `apps/web/package.json`
- **Core:** `next@16.4.6`, `react@19.2.8`, `react-dom@19.2.8`, `typescript@^5`
- **UI & Styling:** `tailwindcss@^4.0.0`, `@tailwindcss/postcss@^4.0.0`, `@base-ui/react@^1.9.0`, `shadcn@^4.23.0`, `class-variance-authority@^0.7.1`, `clsx@^2.1.1`, `tailwind-merge@^3.6.0`, `tw-animate-css@^1.4.0`, `lucide-react@^1.70.0`, `nextjs-toploader@^3.9.17`
- **Motion & 3D:** `framer-motion@^13.4.6`, `three@^0.187.0` *(uncommitted, currently unused in `src/`)*, `@types/three@^0.187.0` *(uncommitted, devDependencies)*
- **Data, Auth & Maps:** `@supabase/ssr@^0.12.4`, `@supabase/supabase-js@^2.119.0`, `leaflet@^1.9.4`, `react-leaflet@^5.0.0`, `@types/leaflet@^1.9.22`, `browser-image-compression@^2.0.2`, `react-hook-form@^7.91.0` *(unused)*, `zod@^4.6.7` *(unused)*
- **Hosting/Tooling:** `@opennextjs/cloudflare@^1.20.2`, `wrangler@^4.159.0`, `eslint@^9`, `eslint-config-next@16.4.6`

### `apps/admin/package.json`
- **Core:** `next@16.4.6`, `react@19.2.8`, `react-dom@19.2.8`, `typescript@^5`
- **UI & Styling:** `tailwindcss@^4`, `@tailwindcss/postcss@^4`, `@base-ui/react@^1.9.0`, `shadcn@^4.23.0`, `class-variance-authority@^0.7.1`, `clsx@^2.1.1`, `tailwind-merge@^3.6.0`, `tw-animate-css@^1.4.0`, `lucide-react@^1.70.0`
- **Data, Auth, Maps & Push:** `@supabase/ssr@^0.12.4`, `@supabase/supabase-js@^2.119.0`, `leaflet@^1.9.4`, `react-leaflet@^5.0.0`, `browser-image-compression@^2.0.2`, `react-hook-form@^7.91.0`, `zod@^4.6.7`, `web-push@^3.6.7`
- *(Note: `framer-motion` is NOT currently installed in `apps/admin`.)*

---

## 6. Existing Performance Issues

1. **Root Layout Forces Dynamic Rendering Everywhere (`apps/web/src/app/layout.tsx`):**
   - Calling `createClient()` (`cookies()`) + `supabase.auth.getUser()` + `profiles` query inside `RootLayout` disables static generation/ISR across all public pages (including `/` which declares `revalidate = 60`).
2. **Duplicate Auth/Profile Queries on Every Navigation:**
   - `RootLayout` queries user/status on the server, `Navbar` (`'use client'`) re-queries `auth.getUser()`, `notifications`, and `profiles` on mount, and `LocationProvider` also calls `supabase.auth.getSession()`.
3. **Zero `next/image` Optimization & Uncompressed Media:**
   - Raw `<img>` tags are used across `Navbar`, `PropertyCard`, `PropertyGallery`, `Professionals`, and the uncommitted `public/showcase/` prototype (**7.0 MB** across 10 JPEGs, with `PhotorealScrollBuild` mounting all 4 full images simultaneously). `next.config.ts` has no `images` config.
4. **Missing `optimizePackageImports` for `framer-motion` / `three`:**
   - `apps/web/next.config.ts` optimizes `lucide-react`, `leaflet`, `react-leaflet`, `@supabase/supabase-js`—adding `framer-motion` (and `three` if retained for lazy WebGL scenes) reduces bundle overhead.
5. **Pre-existing ESLint Errors & Warnings:**
   - `npx eslint src/` in `apps/web` fails with **157 problems (78 errors, 79 warnings)**, including `react-hooks/set-state-in-effect` and `react-hooks/immutability` in `UrlToasts.tsx`, `no-explicit-any`, and unescaped entities.
6. **Stale Build Artifacts:**
   - `apps/web/.vercel` (**86 MB**) and `apps/web/.next` (**243 MB**) exist side-by-side on disk.

---

## 7. Hybrid 3D Implementation Opportunities

Following the **HYBRID 3D** directive (purposeful, non-fabricated, performance-conscious):

1. **Phase 1 — 3D Architectural Design System (`apps/web` & `apps/admin`):**
   - Define consistent surface elevation layers, architectural lighting gradients, subtle perspective cards (`perspective(1000px)` with reduced-motion fallback), crisp shadow tiers, and a unified emerald/obsidian/slate architectural palette.
   - Fix `--font-sans` token mapping in `apps/web/src/app/globals.css`.
2. **Phase 2 — Homepage Architectural Experience (`apps/web/src/app/page.tsx`):**
   - **Rule #8 Alignment:** Remove/replace fabricated unit pricing/floors from the exploratory `showcaseSpaces.ts` prototype so we never present generic 3D units as real listed properties. Instead:
     - **Interactive 3D Architectural Hero:** Lazy-loaded Three.js atmospheric architectural pavilion/skyline with cursor-linked camera glide, controlled rim/key lighting, non-WebGL photorealistic fallback, and the existing `HomeSearch` bar.
     - **Architectural Storytelling / Scroll Showcase:** Scroll-driven architectural narrative highlighting *Verified Discovery*, *Interactive Map & Compare*, and *Build Your Dream Home* (paired with the matched-camera construction sequence clearly labeled as a conceptual architectural walkthrough linking to `/build-your-home`).
     - **Featured Properties & Dimensional Cards:** Real Supabase verified properties rendered with interactive dimensional cards.
3. **Phase 3 — Property Discovery (`/buy`, `/rent`, `/commercial`, `/compare`, `/professionals`):**
   - Dimensional `PropertyCard` hover elevation + layered image depth (without heavy per-card scroll listeners across large lists), refined glass-bordered filter bar, smooth route/result transitions, and preserved Leaflet map + radius search.
4. **Phase 4 — Property Details (`/property/[id]`):**
   - Architectural hero header, upgraded `PropertyGallery` with depth transitions & optional interactive **3D / Panorama Viewer ONLY when real `FLOORPLAN` / `3D_MODEL` / `PANORAMA` assets exist in `property_media`** (strictly honoring Rule #8 — never inventing property-specific 3D geometry).
   - Dimensional specification grid, verification trust panel, preserved `PropertyMap`, calculators, and `BuyerInteractionTabs`.
5. **Phase 5 — Authentication & User Dashboards (`login`, `signup`, `onboarding`, `forgot-password`, `verification`, `dashboard/*`, `inbox`, `list-property`, `edit-property/[id]`):**
   - Split architectural auth stages with subtle perspective panels and crisp validation feedback; dimensional KPI cards and refined sidebar/table panels in Buyer, Seller, Professional, Service Requests, Profile, and Inbox views.
6. **Phase 6 — Admin Portal (`apps/admin`):**
   - Selective dimensional elevation on KPI summary cards, property review split-panels, and `VerificationModal`, prioritizing high contrast, keyboard accessibility, density, and fast scanning over decorative motion.

---

## 8. Responsive Design Risks

1. **Accessibility & Zoom Lock (`apps/web/src/app/layout.tsx`):**
   - `viewport` currently sets `maximumScale: 1, userScalable: false`, blocking pinch-to-zoom accessibility on mobile.
2. **Mobile Bottom Navigation Clearance (`MobileBottomNav` + `main` `pb-16`):**
   - Floating 3D HUDs, bottom docks, or fixed comparison buttons (`CompareFloatingButton`) can collide with the mobile bottom navigation bar (`pb-16`) on `< 768px` screens if z-index and bottom offsets aren't coordinated.
3. **GPU & Memory Pressure on Mobile Devices:**
   - Unthrottled WebGL canvases, high-DPR rendering (`devicePixelRatio > 2`), or un-disposed Three.js geometries/textures can overheat mobile GPUs or crash WebKit tabs. Every 3D canvas must cap DPR (`<= 1.5`–`2`), pause `requestAnimationFrame` when offscreen (`IntersectionObserver`), dispose resources on unmount, and provide a lightweight static fallback on `prefers-reduced-motion` or low-power devices.
4. **Aspect-Ratio Cropping on Narrow Viewports:**
   - `16:9` architectural scenes (`aspect-video`) shrink vertically on portrait phones (`390×844`) or clip if forced to fill tall containers—mobile breakpoints must switch cleanly to vertical/responsive aspect framing without clipping interactive hotspots.

---

## 9. Security and Backend Regression Risks

Verified during read-only inspection (must be preserved or carefully respected during UI transformations):

1. **Admin Role Check Inconsistency (`apps/admin`):**
   - `middleware.ts` and `auth/callback/route.ts` allow `role` in `['ADMIN', 'admin', 'SUPER_ADMIN']`, whereas `apps/admin/src/app/login/actions.ts`, `layout.tsx`, `properties/page.tsx`, `edit-property/[id]/page.tsx`, `messages/page.tsx`, and `actions.ts` check `role === 'admin' || role === 'ADMIN'` (omitting `'SUPER_ADMIN'` and relying on `isSuperAdmin(email)` for the two hardcoded emails).
2. **Server Actions Relying on Middleware/RLS (`apps/admin`):**
   - `approvePropertyWithChecks`, `approveProperty`, `rejectProperty` (`apps/admin/src/app/actions.ts`) and `apps/admin/src/app/management/ads/actions.ts` do not re-verify admin role inside the server action body; UI changes must never expose or invoke these actions outside protected admin routes.
3. **Hardcoded Gate Keys & Table Mismatches (`apps/admin`):**
   - `/management/admins` and `/management/audit` rely on hardcoded key `'ne@2007@sandy'`.
   - `/properties/[id]/seller-chat` (`FullScreenSellerChat`) reads/subscribes to `direct_messages`, while `sendDirectMessage` (`actions/direct-chat.ts`) writes to `messages` — UI refactoring must keep existing action contracts intact unless explicitly authorized as a bugfix.
4. **Database / Migration Surface (`supabase/migrations/`):**
   - `0008_debug.sql` (`public.debug_policies`) and `0010_grant_execute.sql` (`GRANT EXECUTE ON FUNCTION admin_hard_delete_property(UUID) TO authenticated, anon`) exist in migrations; do not alter RLS, RPCs, or database behavior during the frontend transformation (Rule #4).
5. **Next.js 16.4.6 `middleware` Deprecation Notice:**
   - `next build` emits a deprecation notice for `middleware` -> `proxy`. Do not rename `middleware.ts` without verifying `@opennextjs/cloudflare` and Vercel compatibility, as auth session gating depends on it.
6. **Leading Semicolon Artifacts (`apps/web`):**
   - `src/app/api/chat/route.ts`, `src/app/auth/callback/route.ts`, and `src/app/property/[id]/page.tsx` start with `;` on line 1—avoid breaking server exports when editing `property/[id]/page.tsx`.

---

## 10. Recommended Implementation Sequence

1. **Phase 0.5 (Cleanup/Baseline Decision on Approval):** Reconcile the uncommitted homepage prototype (`showcaseSpaces.ts` fabricated units & unused `three` imports) so the baseline obeys Rule #8 before Phase One begins.
2. **Phase One — 3D Design System:** Establish shared architectural depth, lighting, perspective, and reduced-motion tokens/components in `apps/web` (plus image optimization & `optimizePackageImports`), and create `NESTARA_3D_IMPLEMENTATION_PROGRESS.md`.
3. **Phase Two — Homepage (`apps/web/src/app/page.tsx`):** Lazy-loaded WebGL architectural hero + real Supabase featured properties + conceptual scroll-based architectural storytelling (`/build-your-home` tie-in) + Why Choose Nestara + Owner/Dealer CTA.
4. **Phase Three — Property Discovery (`/buy`, `/rent`, `/commercial`, `/compare`, `/professionals`):** Dimensional `PropertyCard`, smooth filter & result transitions, preserved Leaflet map/radius search.
5. **Phase Four — Property Details (`/property/[id]`):** Architectural detail hero, upgraded `PropertyGallery` (with real-asset-only 3D/floorplan viewer), spec & verification panels, preserved `PropertyMap`, calculators, and enquiry chat.
6. **Phase Five — Authentication & User Dashboards (`apps/web`):** Redesigned Auth routes + Buyer, Seller, Professional, Service Requests, Profile, Inbox, Listing, and Verification pages.
7. **Phase Six — Admin Portal (`apps/admin`):** Selective, high-clarity 3D depth & layout elevation across Dashboard, Seller/Buyer Hubs, Property Review, DualChatBoard CRM, Management, Ads, Announcements, and Audit views.
8. **Final QA & Deployment Verification:** TypeScript (`tsc --noEmit`), production `next build` (`apps/web` & `apps/admin`), desktop & mobile browser checks (0 console errors), performance/reduced-motion checks, and live deployment verification.
