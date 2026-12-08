# Wallrot

**[Play in your browser](https://cptnope.github.io/Wallrot/)** · **[Press kit](https://cptnope.github.io/Wallrot/press/)**: trailer, short videos, screenshots and logos. · **[Art pipeline](https://cptnope.github.io/Wallrot/pipeline/)**: how the sprites, the comic, the music and the sound effects were made locally with ComfyUI, and what comes next.

A retro first-person zombie-survival shooter for the browser, in the style of 1990s boomer shooters. A 2.5D raycaster, palette-locked pixel art, a hand-built scripted campaign and a procedural Scavenge mode.

> **Status: the whole campaign is playable: seven levels, three bosses and an ending, with sound, menus and a level editor. Art in progress.** The engine, all 8 weapons, every enemy type, scripting, all seven campaign levels, from Main Street to the Hive Heart, synthesized sound effects and music, and in-game settings work today. Anything not drawn yet shows as placeholder art, and real sprites replace it with no code changes. See the [roadmap](ROADMAP.md).

Eleven years ago a fungal plague, **the Rot**, started raising the dead. The military walled off the city behind a quarantine perimeter, **the Wall**, and then lost it. You're a scavenger crossing seven zones of the dead city to reach the last evacuation point beyond the wall.

## Play

```sh
npm install
npm start          # http://localhost:8080
```

| Key | Action |
| --- | --- |
| W A S D / arrows | Move and strafe / turn |
| Mouse (click to capture) | Look around, up and down |
| Page Up / Page Down, Home or C | Look up / down, recentre |
| Left click / Ctrl | Fire |
| E / Space | Use: doors, switches, the exit |
| R | Reload |
| 1–8, mouse wheel | Weapons |
| Shift | Walk |
| Tab | Automap |
| V | Video preset: Arcade, Clean, Off |
| Esc | Pause menu: settings, levels, restart, editor |

**Gamepad:** left stick moves, right stick looks, right trigger fires, A uses, X reloads, Y or the bumpers change weapon, Back opens the automap, Start pauses. The d-pad, A and B work the menus. Pick it up and press a button: no mouse to capture.

**Phones and tablets:** hold the device sideways. Put a thumb down anywhere on the left half for a move stick, drag on the right half to look, and hold FIRE to shoot (slide on it to aim while firing). USE, RLD and GUN use, reload and change weapon; MAP and II open the automap and pause. The game goes full screen where the browser allows.

**Settings** (title or pause menu): video preset, render resolution (Auto, or 1× to 4× for sharper distant walls and sprites), master, effects and music volume, mouse sensitivity, invert mouse, view bob, invincible, FPS counter. They're saved in your browser. **Levels** lists the campaign and your own levels, and imports and exports level files.

URL options for testing: `?level=<id>`, `?god=1`, `?placeholders=1`, `?video=arcade|clean|off`, `?scale=1..4|auto`, `?art=auto|classic|high`, `?unlock=all` (every Scavenge zone). See [docs/ENGINE.md](docs/ENGINE.md#url-options).

## Build levels

Choose **Level editor** in the game's menu (or open `/editor/`). Paint walls, floors and ceilings, place things, script triggers, and press P to playtest from the cell under the cursor. **Add to game** puts the level in the game's Levels menu straight away, which works on the GitHub Pages site too, and **Save** writes the level file. See [the editor guide](docs/LEVEL_SYSTEMS.md#the-editor).

## Develop

```sh
npm test           # level checks, ray casting, aiming, progression, editor model, placeholders
```

The game is plain ES modules with no build step, so edit and reload.

## At a glance

| | |
| --- | --- |
| Engine | Grid raycaster with floor and ceiling casting, HTML5 canvas ([ADR 0001](docs/adr/0001-raycaster-engine.md)) |
| Resolution | 384 × 216 pixel-art HUD ([ADR 0002](docs/adr/0002-internal-resolution-384x216.md)); the 3D view renders at 1× to 4× of that, chosen automatically or in Settings ([ADR 0016](docs/adr/0016-render-scale-for-the-3d-view.md)). Shown through a WebGL filter pass: sharp pixel scaling to any screen, bloom on glowing colours, optional scanlines ([ADR 0012](docs/adr/0012-webgl-presenter-with-fallback.md)) |
| Art | AI-generated, hand-finished pixel art in one 40-colour palette ([ADR 0003](docs/adr/0003-fixed-40-colour-palette.md), [ADR 0005](docs/adr/0005-ai-art-with-cleanup-pipeline.md)) |
| Assets | 678 images in 263 assets; 151 for the vertical slice |
| Levels | Hand-built scripted campaign plus procedural Scavenge runs, one level format ([ADR 0007](docs/adr/0007-shared-level-file-format.md), [ADR 0009](docs/adr/0009-campaign-handbuilt-scavenge-procedural.md)) |
| Content | 7 zones, 8 weapons, 11 enemy types, 3 bosses |
| Levels built | Z1 Main Street, Z2 The Overpass, Z3 St. Agnes Hospital, Z4 The Underline with the first boss, Z5 The Foundry, Z6 The Wall with the second boss, Z7 The Bloom with the final boss: the whole campaign, start to ending (gear carries over between levels) |
| Sound | Every effect and each zone's music synthesized in code; recordings can replace any of them ([ADR 0014](docs/adr/0014-synthesized-audio-with-overrides.md)) |
| Tools | Browser level editor with live problem checks and one-key playtest ([ADR 0013](docs/adr/0013-browser-level-editor.md)); level import and export in the game |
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
    title Images by category (678)
    "Enemies" : 199
    "Bosses" : 66
    "FX" : 63
    "Weapons" : 60
    "Walls" : 53
    "Props and decals" : 52
    "Floors, ceilings, sky" : 35
    "Pickups" : 35
    "HUD and UI" : 63
    "Level systems" : 31
    "Doors and switches" : 21
```

| Tier | Images | What it gets you |
| --- | ---: | --- |
| 1 | 151 | A playable, scripted Main Street level: 3 weapons, Shambler and Runner, Z1 textures, HUD. **72 done** |
| 2 | 450 | The full campaign: zones Z2–Z7, every weapon, enemy and boss, the Scavenge kits, the intro, title, menus and logo mark |
| 3 | 77 | Polish: extra textures, decals, two more enemies, small FX, the one-colour logo |

614 images come from the image AI (326 generation jobs plus 18 reference sheets), 34 are recolours and 27 are drawn by hand.

### Making art

```sh
npm run check:assets            # progress by tier, a rule check of every PNG, and updates assets/present.json
npm run check:assets -- --tier 1
npm run build:assets            # after editing tools/asset-source.mjs
npm run match:hd                # find where each shipped frame was cut from its raw
npm run build:hd                # cut the 4× high-res art set into assets-hd/ (review at /tools/hd-review.html)
npm run merge:hd                # during a merge that conflicts in the high-res files: combine both sides and rebuild
npm run procgen -- --zone Z1 --seed K7Q2M9   # print a Scavenge floor as a map (--out file.json to save it, --sweep 100 to test seeds)
npm run build:promo             # after editing tools/promo-source.mjs: promo job list and prompt book
npm run promo:export            # scale finished promo art to platform sizes (promo/out/)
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
| The Wall | Z6 | Overrun military perimeter |
| The Bloom | Z7 | The city eaten by living fungus |

## Documentation

| Document | What's in it |
| --- | --- |
| [docs/DESIGN.md](docs/DESIGN.md) | Setting, zones, modes, weapons, enemies, items |
| [docs/ART_BIBLE.md](docs/ART_BIBLE.md) | Palette, rules, sizes, animation states, naming, pipeline, prompt templates, intro and title screen |
| [docs/PRESS_KIT.md](docs/PRESS_KIT.md) | Fact sheet, descriptions, brand, social media formats and posts, screenshots and video |
| [docs/COMIC_BIBLE.md](docs/COMIC_BIBLE.md) | The six-issue prequel comic: story, cast, look, how to make it with the image AI |
| [docs/PROMO_PROMPTS.md](docs/PROMO_PROMPTS.md) | Every promo job: prompts, sizes, references, copy, comic scripts (generated) |
| [docs/ASSETS.md](docs/ASSETS.md) | Every asset, by category (generated) |
| [docs/PROMPTS.md](docs/PROMPTS.md) | Every generation prompt in work order (generated) |
| [docs/LEVEL_SYSTEMS.md](docs/LEVEL_SYSTEMS.md) | Level file format, triggers, the editor guide, procedural generator |
| [docs/ENGINE.md](docs/ENGINE.md) | Code layout, the frame, video presets, lighting, placeholders, gameplay rules |
| [docs/adr/](docs/adr/README.md) | Architecture decision records |
| [ROADMAP.md](ROADMAP.md) | Phases and gates |
| [CHANGELOG.md](CHANGELOG.md) | What changed |
| [AGENTS.md](AGENTS.md) | Instructions for AI agents |

## Repository layout

```text
index.html       the game page
src/engine/      renderer, ray casting, level loading and validation, assets, placeholders, video, input, browser storage
src/game/        world rules, player and weapons, enemies, triggers, HUD, Scavenge runs
src/procgen/     Scavenge floor generator, zone kits, seeded randomness
src/audio/       synthesized sound effects and music, Web Audio playback
src/ui/          menus: title, pause, settings, levels, controls
levels/          level files + index.json
assets/          finished PNGs + manifest.json + present.json + palette/
art-source/      raw AI outputs and reference sheets (never loaded by the game) + hd-map.json
promo/           press kit, social media and comic art: manifest.json, masters, exports
assets-hd/       the same frames at 4×, cut from the raws (npm run build:hd)
docs/            design, art bible, engine, generated asset list and prompts, ADRs
tools/           asset build, asset checker, dev server
tests/           node:test suite (npm test)
editor/          the level editor page
src/editor/      editor UI and level model
```

Deploy: GitHub Pages from `main`, repo root. There's no build step ([ADR 0011](docs/adr/0011-vanilla-es-modules-no-build.md)).

## License

[MIT](LICENSE) © 2026 Jeremy Anderson
