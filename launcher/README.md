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

## Character selection
When a signed-in player selects POP2D or POP3D, the launcher reads that account's own rows from `public.toons` (protected by Supabase RLS), shows their toon names, levels and XP, and lets them select a character. The complete per-toon state already lives in the `toons` row, including `save_data`; this launcher change does not add or alter database tables.

The actual PLAY handoff is intentionally not enabled yet. The game must authenticate with the same POP account, verify the selected toon belongs to that account, and load the authoritative toon row/save data from Supabase. The launcher must pass only a selected toon identifier plus a short-lived authenticated session context to a supported game bridge; the game must not trust client-supplied XP, level, inventory or other stats. The current Dune preview does not yet have this shared account/game handoff.


## Separate 2D and 3D characters

The `public.toons.game_type` column is restricted to `2d` or `3d` (default `2d` for existing POP2D character creation). The launcher filters by the selected edition, so POP2D only lists `game_type = '2d'` toons and POP3D only lists `game_type = '3d'` toons. Each edition retains its own selected toon and save. Future POP3D toon creation must explicitly write `game_type = '3d'`.


## Standalone POP Character List

The orange-themed character manager is a separate installable app at `/characters/`. It shares the same Supabase auth session with the launcher because both apps are served from the same POP website origin. The launcher links to it with the current edition selected; the character manager writes the selected toon ID to per-edition browser storage, and the launcher reads that selection when the player returns. Direct visits require the normal POP login when no shared session is present. See `characters/README.md` for details.
