# Rotline

A retro first-person zombie-survival shooter for the browser, in the style of 1990s boomer shooters. A 2.5D raycaster, palette-locked pixel art, a hand-built scripted campaign and a procedural Scavenge mode.

> **Status: pre-production.** The design, art bible and full asset list are done. Sprite and texture generation is next. No game code yet; see the [roadmap](ROADMAP.md).

Eleven years ago a fungal plague, **the Rot**, started raising the dead. The military walled off the city behind a quarantine perimeter, **the Rotline**, and then lost it. You're a scavenger crossing seven zones of the dead city to reach the last evacuation point beyond the wall.

## At a glance

| | |
| --- | --- |
| Engine | Grid raycaster with floor and ceiling casting, HTML5 canvas ([ADR 0001](docs/adr/0001-raycaster-engine.md)) |
| Resolution | 384 × 216, integer-scaled ×5 to 1080p ([ADR 0002](docs/adr/0002-internal-resolution-384x216.md)) |
| Art | AI-generated, hand-finished pixel art in one 40-colour palette ([ADR 0003](docs/adr/0003-fixed-40-colour-palette.md), [ADR 0005](docs/adr/0005-ai-art-with-cleanup-pipeline.md)) |
| Assets | 649 images in 242 assets; 151 for the vertical slice |
| Levels | Hand-built scripted campaign plus procedural Scavenge runs, one level format ([ADR 0007](docs/adr/0007-shared-level-file-format.md), [ADR 0009](docs/adr/0009-campaign-handbuilt-scavenge-procedural.md)) |
| Content | 7 zones, 8 weapons, 11 enemy types, 3 bosses |
| License | [MIT](LICENSE) |

## How it fits together

```mermaid
flowchart LR
    subgraph Art
        S[tools/asset-source.mjs] -->|npm run build:assets| M[(assets/manifest.json)]
        S --> D[docs/ASSETS.md<br/>docs/PROMPTS.md]
        M --> AI[Image AI agent<br/>see AGENTS.md]
        AI --> P[Pipeline: key, downscale,<br/>quantise, clean up]
        P --> A[assets/ PNGs]
        A -->|npm run check:assets| A
    end
    subgraph Levels
        E[Level editor] --> L[[Level file JSON]]
        G[Procedural generator] --> L
    end
    M --> E
    M --> G
    A --> R[Raycast engine]
    L --> R
```

## The art

Every image has an ID, a size, a frame count and a ready-made prompt.

```mermaid
pie showData
    title Images by category (649)
    "Enemies" : 199
    "Bosses" : 66
    "FX" : 63
    "Weapons" : 60
    "Walls" : 53
    "Props and decals" : 52
    "Floors, ceilings, sky" : 35
    "Pickups" : 35
    "HUD and UI" : 34
    "Level systems" : 31
    "Doors and switches" : 21
```

| Tier | Images | What it gets you |
| --- | ---: | --- |
| 1 | 151 | A playable, scripted Main Street level: 3 weapons, Shambler and Runner, Z1 textures, HUD |
| 2 | 422 | The full campaign: zones Z2–Z7, every weapon, enemy and boss, and the Scavenge kits |
| 3 | 76 | Polish: extra textures, decals, two more enemies, small FX |

588 images come from the image AI (308 generation jobs plus 16 reference sheets), 34 are recolours and 27 are drawn by hand.

### Making art

```sh
npm install
npm run check:assets            # progress by tier, and a rule check of every PNG
npm run check:assets -- --tier 1
npm run build:assets            # after editing tools/asset-source.mjs
```

An AI agent generating sprites should start with [AGENTS.md](AGENTS.md). A person should start with the [art bible](docs/ART_BIBLE.md) and the [prompt book](docs/PROMPTS.md).

## Zones

| Zone | Code | Look |
| --- | --- | --- |
| Main Street | Z1 | Sooty storefronts at dusk |
| The Overpass | Z2 | Elevated highway, wreck pileups |
| St. Agnes Hospital | Z3 | Abandoned quarantine ward |
| The Underline | Z4 | Flooded subway and sewers |
| The Foundry | Z5 | Dead power plant |
| The Rotline | Z6 | Overrun military perimeter |
| The Bloom | Z7 | The city eaten by living fungus |

## Documentation

| Document | What's in it |
| --- | --- |
| [docs/DESIGN.md](docs/DESIGN.md) | Setting, zones, modes, weapons, enemies, items |
| [docs/ART_BIBLE.md](docs/ART_BIBLE.md) | Palette, rules, sizes, animation states, naming, pipeline, prompt templates |
| [docs/ASSETS.md](docs/ASSETS.md) | Every asset, by category (generated) |
| [docs/PROMPTS.md](docs/PROMPTS.md) | Every generation prompt in work order (generated) |
| [docs/LEVEL_SYSTEMS.md](docs/LEVEL_SYSTEMS.md) | Level file format, triggers, editor, procedural generator |
| [docs/adr/](docs/adr/README.md) | Architecture decision records |
| [ROADMAP.md](ROADMAP.md) | Phases and gates |
| [CHANGELOG.md](CHANGELOG.md) | What changed |
| [AGENTS.md](AGENTS.md) | Instructions for AI agents |

## Repository layout

```text
assets/          finished, palette-locked PNGs + manifest.json + palette/
art-source/      raw AI outputs and reference sheets (never shipped)
docs/            design, art bible, generated asset list and prompts, ADRs
tools/           asset source list, build script, asset checker
levels/          hand-built level files (planned)
editor/          the level editor (planned)
src/             the engine and the procedural generator (planned)
```

## License

[MIT](LICENSE) © 2026 Jeremy Anderson
