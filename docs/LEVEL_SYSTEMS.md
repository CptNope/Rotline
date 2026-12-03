# Level systems

Rotline gets its levels from two places: a **level editor** for the hand-built, scripted campaign, and a **procedural generator** for the Scavenge mode. Both write the same level file, so the engine plays any level the same way and never needs to know which one made it ([ADR 0007](adr/0007-shared-level-file-format.md)).

```mermaid
flowchart LR
    M[(Asset manifest<br/>IDs tagged by zone, role, room)]
    E[Level editor<br/>campaign levels + triggers] --> F[[Level file JSON<br/>grids, things, triggers]]
    G[Procedural generator<br/>seeded Scavenge runs] --> F
    F --> R[Raycast engine<br/>plays any level the same]
    M --> E
    M --> G
    M --> R
```

## The level file

One JSON file per level: grid layers of asset IDs, a list of placed things, and a list of triggers. Hand-built levels live in `levels/`; generated levels are built in memory from a seed and can be saved in the same format for debugging.

```json
{
  "id": "z1_main_street",
  "zone": "Z1",
  "size": [64, 64],
  "sky": "sky_dusk",
  "walls":    ["...64 x 64 grid of wall IDs, null = open"],
  "floors":   ["...64 x 64 grid of flr_ IDs"],
  "ceilings": ["...64 x 64 grid of cel_ IDs, null = sky"],
  "things": [
    { "id": "door_3", "type": "int_door_red", "x": 20, "y": 31 },
    { "type": "enm_shambler", "x": 12.5, "y": 30.5, "angle": 90, "flags": ["ambush"] },
    { "id": "sp_2", "type": "ed_spawner", "x": 26.5, "y": 18.5 }
  ],
  "triggers": [
    { "id": "t1", "rect": [10, 28, 4, 4], "once": true, "actions": [
      { "do": "message", "text": "Something is moving in the store." },
      { "do": "spawn", "what": "enm_runner", "at": "sp_2", "count": 3 },
      { "do": "collapse", "target": [22, 30] }
    ]}
  ]
}
```

Grids are stored row by row. Coordinates are in map cells; `x.5` is the middle of a cell. `angle` is in degrees, 0 = east.

## Scripting: triggers and actions

Scripts are data, not code ([ADR 0008](adr/0008-data-driven-triggers.md)). A trigger fires when the player enters its rectangle, presses use on a switch, or when another action calls it. Then it runs its actions in order.

| Action | Fields | Example use |
| --- | --- | --- |
| `open` / `close` | `target` door id | Open the way after a fight |
| `lock` / `unlock` | `target` door id | Lockdown alarm |
| `spawn` | `what`, `at` spawner id, `count` | Ambush closets, a horde through a window |
| `collapse` | `target` cell | Collapsing street, a wall blown open |
| `light` | `area`, `level` 0–255 | Lights die when the generator fails |
| `sound` | `id`, optional `at` | Distant screams, radio static |
| `message` | `text`, optional `seconds` | Radio calls, terminal text |
| `alarm` | `on` / `off` | Switches `int_alarm` walls and alerts nearby enemies |
| `wait` | `seconds` | Pace a sequence |
| `trigger` | `target` trigger id | Chain triggers |
| `end` | optional `next` level id | Level exit |

Triggers have `once` (default `true`) and optional `requires` (a key, or a count of enemies killed).

## The editor

A browser editor in `editor/`, sharing the engine's renderer.

- Paint walls, floors and ceilings on the grid, one layer at a time, from palettes built from `assets/manifest.json`.
- Place enemies, items and props using their real sprites as icons. Invisible things (player start, spawners, triggers, lights, sounds, secrets, exits, waypoints) use the editor markers `ed_icons`.
- Draw trigger rectangles and build their action lists from dropdowns.
- Press a key to walk the level in first person in the real engine.
- Save and load level files in `levels/`.

The editor comes before the vertical slice, because the slice level is built in it.

## The procedural generator

A seeded generator in `src/procgen/`. The same seed always gives the same level. Any failed check throws the level away and tries the next seed.

```mermaid
flowchart TD
    A[Seed + zone] --> B[Split grid into rooms<br/>and corridors with BSP]
    B --> C[Give each room a type<br/>that fits the zone]
    C --> D[Paint walls, floors, ceilings<br/>from the zone kit by tag and weight]
    D --> E[Dress rooms with props<br/>tagged for that room type]
    E --> F[Spend difficulty budget on enemies<br/>and item budget on pickups]
    F --> G[Place keys before<br/>their locked doors]
    G --> H{Exit and every key<br/>reachable from start?}
    H -- no --> A2[Next seed] --> A
    H -- yes --> I[Level file]
```

Room types per zone (first pass):

| Zone | Room types |
| --- | --- |
| Z1 Main Street | street, storefront, apartment, alley, back room |
| Z2 The Overpass | roadway, wreck field, maintenance tunnel, toll booth |
| Z3 St. Agnes Hospital | ward, corridor, office, surgery, quarantine tent |
| Z4 The Underline | platform, tunnel, sewer, maintenance room |
| Z5 The Foundry | machine room, catwalk, storage, furnace hall |
| Z6 The Rotline | checkpoint, barracks, command centre, container yard |
| Z7 The Bloom | hive chamber, overgrown street, nest |

## What the systems need from the art

- **Tags:** the manifest gives each asset a `role` and `zone`. Room types and weights are filled in when the room types above are final.
- **A complete kit per zone:** at least 3 main-wall variants, an accent wall, a door, a door jamb, 2 floors, a ceiling and 6 props.
- **A seam grid:** mortar, panel and tile lines on 0, 16, 32 and 48 px so any two walls from a zone sit side by side cleanly.
- **Scripted-event art:** a collapsing wall, an alarm light, a terminal, a field radio, rubble and falling ceiling dust.

All of these are in the *Level systems* category of [ASSETS.md](ASSETS.md).
