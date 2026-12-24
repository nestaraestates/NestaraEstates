# AI Context & Session Memory

## Project State: Nestara Estates (Monorepo: Expo + Next.js + Supabase)

### Latest Update (Dec 24, 2026 — Bengaluru Web Presentation Redesign)
- **Live Production (`nestara-estates-web`)**: `https://nestara-estates-web.vercel.app` (merged to `main` at `39708781e44a9c596ad8b85cfc30385328d24357`; `nestara-estates-admin` unaffected/`inactive`).
- **Visual System & Config**: Centralized Bengaluru contact (`+91 99011 17057`, `+91 79967 74541`, `nestaraestates@gmail.com`), localities (`Whitefield`, `Sarjapur Road`, `Electronic City`, `Hebbal`, `Devanahalli`, `Hoskote`, `KR Puram`, `Kolar Road`), RERA-pending notice, verification checklist, and `Website by PawarClick` credit in `apps/web/src/config/site.ts`. Warm Ivory / Charcoal / Deep Emerald / Brass theme with `Playfair_Display` headings and `Geist` sans UI/numerals.
- **Zero 3D in Web Bundle**: Removed all Three.js / 3D UI imports from active routes (`page.tsx`, `DiscoveryListingView.tsx`, `property/[id]/page.tsx`, `build-your-home/page.tsx`) while keeping `apps/web/src/components/3d/*` untouched on disk; verified `ZERO_THREE_IN_CHUNKS` in `.next/static/chunks/`.
- **Combined Header + Body + UX Fixes**: Restored original header links/icons (`Bengaluru`, `Buy`, `Rent`, `Commercial`, `Build Home`, `Hire Pros`, `Join as Pro`/`Pro Dashboard`, `Tools`, `Get App`, `List Your Property`, `Log in` / user avatar & bell/inbox/logout), added `footer.tsx`, `privacy/page.tsx`, `StickyContactBar.tsx` (auto-hiding on auth/dashboard/property & footer), `listingFormat.ts` presentation helpers, balanced 2-photo gallery, seeded EMI & Rent-vs-Buy calculators, `Seller Inbox` dashboard tab, Google `full_name` fallback, `card.tsx` spacing fix, Bengaluru-centered `LocationPickerClient.tsx`, and route `loading.tsx` skeletons.
- **Untouched Boundaries**: Zero changes to `supabase/`, `apps/admin/`, `apps/mobile/`, `apps/web/src/app/api/`, `apps/web/src/app/actions/`, `apps/web/src/middleware.ts`, auth, or DB schema.

### Recent Accomplishments (Nov 10, 2026 Session)
1. **Security Audit & Dependency Upgrades**:
   - Fixed 81 of 82 package vulnerabilities across the monorepo (eliminated all 6 Critical, 28 High, and 37 Moderate advisories; the only remaining 1 is an unpatched upstream advisory for `deepmerge` in `@expo/config`).
   - Upgraded Next.js from `16.3.2` to `16.4.6` in `apps/web` and `apps/admin`, remediating unauthenticated Remote Code Execution and SSRF advisories.
   - Upgraded `zod` to `^4.6.7` to remediate High DoS advisory.
   - Added centralized overrides in `pnpm-workspace.yaml` patching vulnerabilities in `shell-quote`, `undici`, `node-forge`, `source-map-js`, `sharp`, `@modelcontextprotocol/sdk`, `body-parser`, `uuid`, and `fast-uri`.
   - Updated core packages (`@supabase/supabase-js`, `@base-ui/react`, `lucide-react`, `react-hook-form`, `shadcn`, `wrangler`, `zustand`).

2. **Application Security Hardening**:
   - **Removed Debug Endpoints**: Deleted `apps/web/src/app/api/debug-chat/route.ts` and `apps/admin/src/app/api/debug-chat/route.ts` which exposed unauthenticated access to database messages.
   - **Admin Portal Authorization**: Secured `apps/admin/src/utils/supabase/middleware.ts` and `apps/admin/src/app/auth/callback/route.ts` to strictly verify `ADMIN` or `SUPER_ADMIN` role and reject unauthorized regular users.
   - **Open Redirect Protection**: Sanitized `next` redirect query parameters in OAuth callback handlers across both web and admin applications.
   - **Privilege Escalation Guard**: Enforced hardcoded `USER` default role on user creation in `apps/admin/src/app/login/actions.ts`, blocking arbitrary role injection.
   - **Security Headers**: Added `X-Frame-Options`, `X-Content-Type-Options: nosniff`, and `Referrer-Policy: strict-origin-when-cross-origin` to `next.config.ts` for both `apps/web` and `apps/admin`.
   - **Web Middleware Route Protection**: Protected routes (`/dashboard`, `/inbox`, `/notifications`, `/list-property`, `/edit-property`, `/verification`) in `apps/web/src/utils/supabase/middleware.ts`.

3. **Push Notifications (Native)**: 
   - Successfully wired up OS-level Expo Push Notifications.
   - Built a Supabase Edge Function (`send-push-notification`) to hit the Expo Push API.
   - Set up `pg_net` database webhooks and triggers to automatically fire pushes when new rows are added to the `notifications` table.

4. **Permissions Gate**:
   - Built a sleek `PermissionsGate.tsx` modal for first-time app launches.
   - Elegantly asks for Location, Media Library, and Push Notification permissions sequentially.

5. **Dark Mode Implementation**:
   - Added NativeWind `dark:` variants across all 31+ screens in the mobile app.
   - Wired up the toggle in the App Settings screen (`app-settings.tsx`) using `useColorScheme`.

6. **Web Downloads Page**:
   - Created a public, unauthenticated marketing page at `apps/web/src/app/downloads/page.tsx`.
   - Directed the "Get App" navbar and mobile menu links to this landing page.
   - Explains native advantages (Speed, Push, Camera) and links directly to the `.apk` GitHub release.

7. **Build & Infrastructure Fixes**:
   - Fixed a local Gradle build crash by bumping `react-native-worklets` to `^0.13.0` (resolving an incompatibility with `react-native-reanimated@4.7.0`).
   - Fixed a Vercel build failure where a stray `apps/web/package-lock.json` caused Vercel to run `npm install` instead of `pnpm`, breaking module hoisting.
   - Cleaned repository hygiene: purged obsolete scratch test scripts, stray lockfiles, and duplicate dumps. Verified clean builds of `nestara-admin`, `nestara-web`, and mobile TypeScript checks.

### Recent Verifications
- **Security & Dependency Audit**: Verified with `pnpm audit` (0 critical, 0 high, 0 moderate).
- **Full Production Builds**: Verified `pnpm --filter nestara-web build` (Next.js 16.4.6) and `pnpm --filter nestara-admin build` (Next.js 16.4.6) both compile successfully.
- **Mobile Typecheck**: Verified `cd apps/mobile && npx tsc --noEmit` passes with 0 errors.
- **Google Authentication**: Verified and working in production.
- **Device & APK Testing**: Verified working on physical devices (Push Notifications, Dark Mode, APK release).

### Next Steps / Pending Features
- **Codebase Review**: Proceed with Web App Dashboard & User Profile review as tracked in `CODE_REVIEW_TRACKER.md`.
