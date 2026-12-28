# POP Launcher

A standalone, installable web app for the Popey's Open Place ecosystem. It lives in its own `/launcher/` application directory and does not embed launcher code in any game.

## Current milestone
- Existing POP Supabase account sign-in (email/password).
- Separate product tabs for POP2D, POP3D, POP-MESSAGES and Account.
- Responsive layout and PWA install support.
- Version/build label in the footer.
- Production-safe launch behaviour: the Play button remains disabled until a verified live production build manifest and a supported desktop launch bridge are configured. No preview URL is used.

## Important limitations
A browser/PWA cannot directly execute an arbitrary installed Windows game. A desktop shell/launcher bridge is required for that. Mobile can install this app for account and library access; it does not run Windows game builds.

News is currently starter content in `launcher.js`, not yet connected to a publishing feed. Production build manifests and an admin-managed news feed are a later integration step.

## Deploy
The directory can be served as a static app at `/launcher/` from the POP website's existing static hosting. HTTPS is required for service-worker/PWA features.

## Version
POP Launcher v0.1.0 · Build 0001 (initial prototype).