# Batch 130 — intermission city map

Completed Tier 2 `ui_intermission_bg`, a fully opaque 384 × 216 city map on stained paper. Flat building footprints, streets, parks and a river surround a quiet open centre. A red route runs across the lower districts, over the lower bridge and up the right side. No labels, numbers, lettering, legends or UI text are baked in.

Generated with the built-in imagegen tool, then refined with two imagegen edits. All unmodified sources are retained under `ui_intermission_bg/`: raw-v1.png (raised landmark illustrations, not selected), raw-v2.png (flat cartographic footprints), and the selected raw-v3.png (bridge route joined). Each is 1672 × 941. `batch-130-prompts.json` records the exact prompts, edit targets and source selection.

Rebuild: `node art-source/batch-130-process.mjs`. The full selected source is sampled with nearest-neighbour to the exact native canvas and quantized to non-emissive palette indices 0–34 without dithering. All 82,944 output pixels are opaque and there are no fullbright pixels. The central paper stays quiet for the tally.

The current upstream Hud draws this map at (0,0), then draws the existing ui_panel at (72,40), size 240 × 96, followed by its tally text. The current world's common UI list already includes the map, so the art drops in through the existing asset path and present list without a code change.

Validation: every existing asset passes the checker and all 34 local workspace tests pass. `batch-130-loading.mjs` loads the real map and panel without placeholders and executes the current upstream Hud intermission branch, panel method, text methods and bitmap font from commit a9db4c3ca09824006d46885f24a2d568936a15b7. It uses a simple opaque in-memory blitter and sample statistics, covering campaign/keyboard and Scavenge/touch prompts. Pixels outside the tally panel remain identical to the map. The packaged tally previews are offline component renders with fixture values, not captured gameplay or real player results. Pass upstream Hud/font snapshots as arguments, or run with no arguments in a current checkout.

The HD matcher and builder were run. UI remains native under the art bible and HD category policy; all 509 prior HD PNGs, the map and index are unchanged. The generated diagnostic report is excluded. No engine, level, other UI art, logo or press-media changes.

Tier 2: 420/450 frames (93%). `assets/present.json` adds only the intermission map. All unrelated upstream files are preserved.

