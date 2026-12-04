# Engine

How the code is laid out and how a frame runs. The level editor is covered in [LEVEL_SYSTEMS.md](LEVEL_SYSTEMS.md#the-editor). Vanilla JavaScript ES modules, no build step and no runtime dependencies ([ADR 0011](adr/0011-vanilla-es-modules-no-build.md)).

## Modules

```mermaid
flowchart TD
    main[src/main.js<br/>boot, loop, title, pause]
    subgraph engine [src/engine]
        assets[assets.js<br/>manifest, PNG loading]
        ph[placeholder.js<br/>stand-in art]
        level[level.js<br/>level file, doors, light]
        ray[raycast.js<br/>DDA, doors, line of sight]
        render[renderer.js<br/>walls, flats, sky, sprites]
        present[present.js<br/>WebGL filters, 2D fallback]
        valid[validate.js<br/>level checks]
        input[input.js]
        tex[texture.js · color.js · font.js]
    end
    subgraph game [src/game]
        world[world.js<br/>rules, damage, pickups, use]
        player[player.js<br/>movement, weapons]
        ents[entities.js<br/>enemies, props, FX, projectiles]
        trig[triggers.js<br/>level scripting]
        hud[hud.js<br/>status bar, automap]
        defs[defs.js<br/>weapon, enemy, pickup numbers]
    end
    manifest[(assets/manifest.json)] --> assets
    present[(assets/present.json)] --> assets
    assets --> ph
    lvl[(levels/*.json)] --> level
    main --> world & render & hud & input & present
    subgraph editor [src/editor]
        edui[editor.js<br/>layers, tools, inspector]
        model[model.js<br/>grids, undo, save format]
    end
    edui --> model & valid & assets
    edui -. playtest .-> main
    lvl --> model
    tests[(tests/)] --> valid
    world --> level & player & ents & trig & defs
    render --> ray & assets
    ents --> ray
```

## A frame

1. `main.js` collects input and runs the simulation in fixed 1/60 s ticks (`World.update`): doors slide, the player moves and fires, every thing updates, triggers run, collapsing walls advance.
2. `Renderer.render` draws the 3D view into a 384 × 216 `Uint32Array`: floors and ceilings by row casting (open ceilings show the sky panorama), walls by DDA per column with a depth buffer, billboard sprites sorted far to near, then the weapon and its muzzle flash.
3. `Hud.draw` adds the status bar, face, messages, automap and overlays.
4. `Presenter.present` puts the frame on screen ([Video](#video)).

## Video

The renderer also writes an emissive layer, `Renderer.glow`: the colour of every fullbright pixel, black elsewhere. The presenter uploads the frame and that layer to WebGL, then:

| Preset | Scaling | Bloom | Scanlines | Vignette |
| --- | --- | --- | --- | --- |
| Arcade (default) | Sharp-bilinear, fills the screen | 0.85, emissive pixels only | 22% (when ≥ 3× scale) | 0.3 |
| Clean | Sharp-bilinear, fills the screen | — | — | — |
| Off | Whole-number nearest, letterboxed | — | — | — |

V cycles the presets, the choice is saved in browser storage, and `?video=` overrides it. Without WebGL, the game falls back to a 2D canvas at whole-number scale. Preset numbers live in `PRESETS` in `src/engine/present.js` ([ADR 0012](adr/0012-webgl-presenter-with-fallback.md)).

## Lighting

Every cell has a light level (0–255) from the level's `ambient`, `light` and `lights`, which the `light` trigger action can change. A pixel's brightness is `light × max(minShade, 1 − distance / 24)`. Y-facing walls are 18% darker for depth. Fullbright palette colours (`x0–x4`) skip shading entirely, so lamps, fire, acid and zombie eyes glow in the dark ([ADR 0003](adr/0003-fixed-40-colour-palette.md)).

## Art loading and placeholders

`AssetStore` turns an asset ID, state and frame into a `Texture`. For each manifest file it loads the PNG if `assets/present.json` lists it. Otherwise `placeholder.js` draws a stand-in at the right size in palette colours, shaped like what it stands for (zombies, guns, barrels, brick). So the game is playable before any art exists, and art drops in without code changes ([ADR 0010](adr/0010-placeholder-art.md)).

`npm run check:assets` rewrites `present.json`. Run it after adding PNGs.

## Gameplay rules worth knowing

- **Doors** are things in the level file, placed on an empty cell between two walls. They slide open with use, need a keycard if they're `int_door_red`, `_blue` or `_yellow`, can be locked by script, and the cell beside them shows `int_door_jamb`. `int_secret_crack` is a secret door that counts toward secrets.
- **Enemies** wake on sight, on hearing gunfire within about 14 cells (unless flagged `ambush`), or when hit. They chase in a straight line when they can see you, and otherwise follow a breadth-first flow field to your cell. They open plain doors.
- **Armour** absorbs a third of incoming damage.
- **Overkill** (damage past −30 hp, or explosions) gibs humanoid enemies with the shared `enm_gib` animation.
- **Looking up and down** shears the view (Build-engine style): the horizon moves by `player.pitch` pixels, up to ±60. Walls stay vertical, the weapon stays put, and the crosshair stays centred.
- **Aiming** is pixel-accurate. A shot hits only if it crosses an opaque pixel of the target's current sprite at the height it's aimed, set by `pitch`. A small vertical aim assist that grows with distance, like Doom's, keeps low targets hittable without perfect aim (`World.traceShot`).
- **Weapon placement:** weapon art is bottom-aligned, then lowered by `drop` pixels (22 by default, 34 for the axe, set in `defs.js`) so the sights sit just under the crosshair.
- **Missing states fall back to real art:** if a weapon or enemy has finished art but one state is still a placeholder (the pistol reload, say), the engine shows the real idle frame, moved to suggest the action, instead of mixing in placeholder art.
- **Progression:** finishing a level carries health, armour, weapons and ammo into the next one (`Player.snapshot` / `applyKit`). Keys and power-ups stay behind. Dying restarts the level with the gear you arrived with. A level started directly from the URL uses its `startKit`.
- **Pickups** are drawn at 3/4 scale because their art fills the whole 32 px canvas.
- **Weapons** read their animation states from the manifest: `idle`, `fire`, `flash`, `reload` / `load`, `pump`, `swing`, `light`, `throw`. Numbers are in `src/game/defs.js`.

## Known limits (version 1)

- See-through wall textures (`tex_z2_fence`) draw as solid.
- Decals (`dcl_*`) aren't drawn; the engine has no flat sprites yet.
- No audio. The `sound` action is accepted and ignored.
- One sprite angle per enemy ([ADR 0004](adr/0004-front-only-enemy-sprites.md)).

## URL options

| Option | Effect |
| --- | --- |
| `?level=z1_main_street` | Start on a level from `levels/index.json` |
| `?placeholders=1` | Skip PNGs; draw everything as placeholders |
| `?god=1` | No damage, and the automap shows enemies |
| `?video=arcade` | Video preset: `arcade`, `clean` or `off` |
| `?level=@editor` | Play the level the editor handed over (its Playtest button); dying or finishing restarts it |

The editor page takes `?level=<id>` to open a level from the index.

`window.rotline` is the running game, for poking at from the console: `rotline.world.player`, `rotline.world.things`.
