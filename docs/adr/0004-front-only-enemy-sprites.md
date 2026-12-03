# 0004. Draw enemies from the front only in version 1

- **Status:** Accepted
- **Date:** 2026-12-03

## Context

Doom-era enemies are drawn from 5 angles and mirrored to 8 directions. That multiplies frames: about 90 per zombie instead of about 15. AI image tools also struggle to keep one character consistent across many angles.

## Decision

Version 1 ships every enemy and boss facing the camera only (angle A1). Most zombies run straight at the player, so the front view covers almost everything players see. File names still carry `_a1` so more angles can be added without renaming.

## Consequences

- 199 enemy frames instead of about 460.
- Enemies seen from the side or behind (patrolling, fleeing) look flat. Level design favours enemies that face and chase the player.
- An optional version 2 pass adds angles A2–A5 for idle and walk only, about 260 frames. Attack, pain and death stay front-only.

## Alternatives considered

- **5 angles from the start:** correct for the era, but it more than doubles the enemy art before the game is proven fun.
