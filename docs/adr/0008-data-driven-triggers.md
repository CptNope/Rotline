# 0008. Make level scripting data: triggers and actions, no code

- **Status:** Accepted
- **Date:** 2026-12-03

## Context

Campaign levels need scripted moments: ambushes, collapsing walls, lockdown alarms, radio calls. Letting levels run arbitrary JavaScript is flexible, but it's unsafe for shared or community levels, hard to build in a visual editor, and hard for the generator to produce.

## Decision

Scripting is a list of triggers in the level file. Each trigger has a condition (enter an area, use a switch, be called by another trigger, optionally require a key or a kill count) and an ordered list of actions from a fixed set: `open`, `close`, `lock`, `unlock`, `spawn`, `collapse`, `light`, `sound`, `message`, `alarm`, `wait`, `trigger`, `end`.

## Consequences

- The editor builds scripts from dropdowns, with no code editor needed.
- Levels can be shared safely, because they can't run code.
- The generator can add simple scripts (an ambush on a key pickup).
- A new kind of scripted moment means adding an action to the engine. That's deliberate.

## Alternatives considered

- **Embedded JavaScript per level:** maximum power, no safety, no visual editing.
- **A custom scripting language:** a whole project of its own.
