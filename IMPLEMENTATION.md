# ULIONG-AI authentication UI implementation

This package contains complete replacement files for the current `main` branch.

## Files
- `src/pages/AuthPage.tsx` — sign-up and sign-in UI wired to the existing Zustand/Supabase auth store.
- `src/App.tsx` — `/auth` route and authentication guard around dashboard, scan, history and settings.
- `src/components/layout/Sidebar.tsx` — account email and sign-out action on desktop and mobile.
- `src/components/landing/HeroSection.tsx` — public Create account and Sign in CTAs.

## Existing file deliberately unchanged
`src/main.tsx` already calls `useAuthStore.getState().bootstrapSession()` before rendering. Do not add a second bootstrap call.

## Apply
Replace the four repository files with the files in this package, preserving their paths. Do not replace `authStore.ts`, `analysesApi.ts`, Supabase policies, or Edge Function authentication.

## Important Supabase Auth behaviour
If email confirmation is enabled, sign-up creates the account but does not create an authenticated session. The UI explicitly tells the user to confirm their email and then sign in. The Supabase Auth email redirect URL must include the deployed app origin, e.g. `https://uliong-ai.vercel.app/**`, in Supabase Auth URL configuration.

## Verification gate
1. Run `npm run build`.
2. Deploy the resulting commit to the connected Vercel project.
3. Create a new account and confirm email if requested.
4. Sign in and open `/scan`.
5. Submit a small text sample and verify that `analyze-content` returns success (not 401).
6. Confirm the result appears in `/history`.
7. Sign out and confirm `/dashboard`, `/scan`, `/history`, and `/settings` redirect to `/auth`.

Do not disable RLS or remove the Edge Function's authenticated-user check to make tests pass. Image OCR and file extraction remain unavailable and are labelled as such on the landing page.
