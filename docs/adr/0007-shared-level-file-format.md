# 0007. Make the editor and the generator write the same level file

- **Status:** Accepted
- **Date:** 2026-12-03

## Context

Rotline needs hand-built, scripted levels for the campaign and procedurally generated levels for replay. Two level formats would mean two loaders, two sets of bugs, and features that work in only one mode.

## Decision

One JSON level format ([LEVEL_SYSTEMS.md](../LEVEL_SYSTEMS.md#the-level-file)): grid layers of asset IDs for walls, floors and ceilings, a list of placed things, and a list of triggers. The level editor saves it. The procedural generator produces it in memory and can save it to disk for debugging. The engine only ever loads this format.

## Consequences

- The engine never knows or cares where a level came from.
- A generated level can be opened in the editor to see why it plays badly, or kept and hand-polished.
- Generated levels can use triggers too: alarms, ambush spawns.
- The format must be versioned (a `version` field) once levels exist that shouldn't break.

## Alternatives considered

- **Generator output as code that builds the level at runtime:** saves a step, but it can't be inspected or edited, and the engine would need two code paths.
