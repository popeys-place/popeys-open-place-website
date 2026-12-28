# POP Character Creation — Implementation Plan

## Purpose
Replace the current name-only character creation form with a proper character customisation flow in the standalone POP Character List.

## Confirmed design rules
- Character creation happens in Character List, before entering the game.
- The POP2D Dune demo and the intended POP2D game are the same codebase and use the same appearance/save format.
- The player chooses gender and hair colour during POP2D character creation.
- Every new character begins as a Nobody / No One at Level 1.
- There is no race selection and no class selection.
- Appearance choices customise identity only; they must not grant progression, stats, abilities, or a class.
- POP2D and POP3D character records and saves remain separate.
- Keep the existing five-slot limit per edition and existing secure account ownership checks.
- The demo remains intact during development. The planned wipe of demo data and deletion of the demo happen only at official POP2D launch.

## Implementation progress
- Added the POP2D Character List customisation panel with name, gender, hair colour, preview, and a final Create Character action.
- Added a draft Supabase migration for a server-validated POP2D creation RPC. It stores the Dune-compatible initial save fields: `save_version`, `character_created`, `character_name`, `character_gender`, and `character_hair_colour`.
- The new RPC assigns the Nobody / No One identity and Level 1 on the server.
- POP3D creation remains unchanged until its own appearance/save format is inspected. The UI explains this rather than sending POP2D appearance values into POP3D.

## Remaining implementation and verification
1. Review the migration against the live schema and existing function definitions; do not apply it to production as part of this PR.
2. Verify the UI and RPC together in a test environment, including save reload in Dune.
3. Test duplicate names, slot limits, edition separation, and existing character selection/launch behaviour.
4. Add POP3D customisation only after inspecting its own character system.

## Out of scope
- Race or class selection.
- Changing existing characters' progression or appearance.
- Mixing POP2D and POP3D toon data.
- Wiping demo data or deleting the demo before official POP2D launch.
- Applying database migrations or deploying production before review and testing.
