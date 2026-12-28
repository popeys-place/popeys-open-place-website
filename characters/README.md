# POP Character List

A standalone, installable POP character-management app at `/characters/`.

- Uses the existing POP Supabase account and `public.toons` table.
- On the same POP website origin as the launcher, Supabase's persisted browser session is shared. Opening from the launcher therefore skips a second login; opening directly shows the login screen when no session exists.
- Lists and creates characters only for the selected edition (`game_type = '2d'` or `'3d'`).
- Five character slots per edition, names 3–16 characters.
- Selection is stored separately per edition in browser local storage and is read by the launcher.
- New characters start as `no_one`, matching current launcher behaviour.

The game-launch handoff remains a separate integration: the game must verify the selected toon against the signed-in account and load authoritative save data from Supabase. The Character List does not pass trusted character stats to the game.
