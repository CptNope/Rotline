# Batch 120 — title survivor foreground

Completed Tier 2 `ui_title_survivor`, a 384 × 216 transparent foreground layer: one rear-view survivor with close-cropped hair, worn brown jacket and backpack, red bandana, dark trousers and boots, holding a lowered red-headed fire axe while standing on rubble. Both arms, hands, legs, grounded boots and the connected axe handle were visually checked in the source and native/composited previews. No wall, buildings, sky, beams, text or logo is baked in.

Generated with the built-in imagegen tool. The unmodified 1672 × 941 RGBA image is `ui_title_survivor/raw.png`. `batch-120-prompts.json` records the exact prompt, manifest job, transparency setting, references and native framing. Costume continuity comes from `assets/ui/ui_intro_road.png`; the lighting/layout reference is retained as `ui_title_survivor/reference-three-layers.png`.

Rebuild: `node art-source/batch-120-process.mjs`. The whole raw canvas is sampled with nearest-neighbour into 288 × 162 and placed at (48,54) on the exact 384 × 216 export canvas. This fits the character into the foreground without cropping anatomy or the axe. His head starts at row 93, clearing the existing logo through row 81; the rubble reaches the bottom edge. Alpha is thresholded at 128 with a magenta-key safeguard, then colours are quantized to non-emissive palette indices 0–34 without dithering. The final frame has 5,421 opaque pixels, zero emissive pixels and binary alpha.

Validation: every existing asset passes the current-manifest checker and all 34 local art-workspace tests pass. `batch-120-loading.mjs` loads the four real title layers plus the static backdrop through the workspace AssetStore and runs the upstream layer renderer from commit d4946cbe81284705c4a5c22bd95d6f743ea30610. It checks clear logo rows, rubble touching the bottom, native opacity/emission rules, transparent compositing and the 2/4/7/1 pixel layer drifts at camera positions −1/0/+1. Pass an upstream `src/ui/title-scene.js` snapshot as its argument, or run without an argument in a current checkout.

The HD matcher and builder were run. UI remains native by the art bible and HD category policy; all 509 prior HD PNGs, the map and index are unchanged. The generated diagnostic report is excluded from this art change.

Previews show all four completed title-scene layers, with the existing logo at engine position (64,18). These are offline layout/drift composites, not browser captures. The beam is still missing, so the engine correctly retains the static title backdrop until that final asset exists. No engine, level or press-media changes.

Tier 2: 400/448 frames (89%). `assets/present.json` adds only the survivor layer; all unrelated upstream files are preserved.

