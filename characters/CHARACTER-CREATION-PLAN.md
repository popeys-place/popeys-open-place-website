# POP Character Creation — Implementation Plan

## Purpose
Replace the current name-only character creation form with a proper character customisation flow in the standalone POP Character List.

## Confirmed design rules
- Character creation happens in Character List, before entering the game.
- The player chooses gender during character creation.
- Every new character begins as a Nobody / No One at Level 1.
- There is no race selection and no class selection.
- Appearance choices customise identity only; they must not grant progression, stats, abilities, or a class.
- POP2D and POP3D character records and saves remain separate.
- Keep the existing five-slot limit per edition and the existing secure account ownership checks.

## Implementation sequence
1. Inspect the current toon schema, creation/list RPCs, and both game editions' existing appearance/save formats.
2. Define the smallest compatible, validated gender and appearance data model. Do not guess field names or overwrite existing save data.
3. Add the customisation UI to Character List, with a clear preview and accessible controls.
4. Extend the secure creation RPC to validate and persist customisation while forcing the starting role/progression server-side.
5. Update character cards to show the saved appearance where supported.
6. Test creation, reload persistence, duplicate names, slot limits, edition separation, and existing character selection/launch behaviour.

## Out of scope
- Race or class selection.
- Changing existing characters' progression or role.
- Mixing POP2D and POP3D toon data.
- Deploying to production before review and testing.

## Open design details
Appearance options beyond gender will be chosen only after inspecting the existing game data and sprite/character systems, so the Character List stores values the games can actually use.
