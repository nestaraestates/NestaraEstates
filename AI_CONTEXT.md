# AI Context & Session Memory

## Project State: Nestara Estates (Monorepo: Expo + Next.js + Supabase)

### Recent Accomplishments (Latest Session)
1. **Push Notifications (Native)**: 
   - Successfully wired up OS-level Expo Push Notifications.
   - Built a Supabase Edge Function (`send-push-notification`) to hit the Expo Push API.
   - Set up `pg_net` database webhooks and triggers to automatically fire pushes when new rows are added to the `notifications` table.

2. **Permissions Gate**:
   - Built a sleek `PermissionsGate.tsx` modal for first-time app launches.
   - Elegantly asks for Location, Media Library, and Push Notification permissions sequentially.

3. **Dark Mode Implementation**:
   - Added NativeWind `dark:` variants across all 31+ screens in the mobile app.
   - Wired up the toggle in the App Settings screen (`app-settings.tsx`) using `useColorScheme`.

4. **Web Downloads Page**:
   - Created a public, unauthenticated marketing page at `apps/web/src/app/downloads/page.tsx`.
   - Directed the "Get App" navbar and mobile menu links to this landing page.
   - Explains native advantages (Speed, Push, Camera) and links directly to the `.apk` GitHub release.

5. **Build & Infrastructure Fixes**:
   - Fixed a local Gradle build crash by bumping `react-native-worklets` to `^0.13.0` (resolving an incompatibility with `react-native-reanimated@4.7.0`).
   - Fixed a Vercel build failure where a stray `apps/web/package-lock.json` caused Vercel to run `npm install` instead of `pnpm`, breaking module hoisting.
   - Cleaned repository hygiene: purged 24,000+ lines of obsolete scratch test scripts, stray lockfiles (`apps/admin/package-lock.json`, sub-app `pnpm-lock.yaml`s), duplicate text/PDF dumps, legacy applied patch files, and consolidated all database migrations (0001–0016) centrally into `/supabase/migrations/`. Verified full clean builds of `nestara-admin` and `nestara-web`.

### Recent Verifications
- **Google Authentication**: Verified and working in production.
- **Device & APK Testing**: Verified working on physical devices (Push Notifications, Dark Mode, APK release).

### Next Steps / Pending Features
- **Codebase Review**: Proceed with Web App Dashboard & User Profile review as tracked in `CODE_REVIEW_TRACKER.md`.
