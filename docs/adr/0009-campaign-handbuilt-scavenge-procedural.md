# 0009. Hand-build the campaign; use procedural generation for a separate Scavenge mode

- **Status:** Accepted
- **Date:** 2026-12-03

## Context

The game should support both built, scripted levels and procedurally generated ones. Generated levels are good for replay but weak at pacing and story beats. Hand-built levels are the opposite.

## Decision

- **Campaign:** the 7 zones are built by hand in the editor, with scripted triggers.
- **Scavenge:** a separate mode of seeded procedural runs, built from the zone texture kits the player has unlocked in the campaign.
- **Build order:** the editor first, because the vertical-slice level is built in it. The generator after the slice, once the Main Street (Z1) kit exists to test it with.

## Consequences

- The campaign keeps authored pacing and story. Scavenge adds replay without diluting it.
- Every zone needs a complete, tagged kit, which adds 7 filler wall variants to the art list.
- Two level systems roughly double the level-tooling work, which is why they're staggered.

## Alternatives considered

- **Procedural filler levels inside the campaign:** possible later, with the same generator. Not in version 1, because it weakens campaign pacing.
- **Procedural only:** less to build, but no scripted moments or story.
