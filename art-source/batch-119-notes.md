# Batch 119 — title quarantine wall

Completed Tier 2 `ui_title_wall`: a 384 × 216 transparent foreground wall layer with a closed central gate, rust-stained concrete, coils of wire and exactly two warm floodlights. The first opaque row is 143, keeping the top 60% clear. No sky, buildings, survivor or beams are baked in.

The built-in imagegen tool produced `ui_title_wall/raw-v1.png`, then edited tower height and placement into `raw-v2.png` to satisfy the clear-area requirement. Both unmodified 1672 × 941 RGBA sources are retained. The original candidate is not shipped. The exact generation/edit prompts, manifest job, transparency settings and selected candidate are recorded in `batch-119-prompts.json`. The original layout reference, the already completed sky/city composite, is preserved as `ui_title_wall/reference-sky-city.png`.

Rebuild: `node art-source/batch-119-process.mjs`. Whole-image nearest-neighbour sampling, alpha threshold 128, a magenta-key safeguard and palette quantization without dithering produce the exact native canvas. Normal material uses indices 0–34; bright lamp glass uses the warm emitter ramp 35–37. The native frame has 20,276 opaque pixels, 120 fullbright pixels and only binary alpha.

Validation: every existing asset passes the current-manifest checker and all 34 local art-workspace tests pass. `batch-119-loading.mjs` loads real textures through the workspace AssetStore and runs upstream title-layer drawing and `findLamps` from commit 535134ffc37b54367fb8b699128830b2893a6468. It detects lamp pivots at (118,146) and (285,146), both on actual emissive pixels, so the engine does not use fallback positions. It checks sky/city/wall drifts of 2/4/7 pixels at camera positions −1/0/+1, transparency compositing, clear top rows and gap-free edges. Pass an upstream `src/ui/title-scene.js` snapshot as its argument, or use no argument in a current checkout.

The HD matcher and builder were run. UI stays native by the art bible and HD category policy; all 509 prior HD PNGs, the HD map and index are unchanged. The generated diagnostic report is not committed as part of this art change.

Previews show the three completed title layers and the existing logo at (64,18). They are offline composites, not browser captures or a finished title animation. The static title backdrop remains active until survivor and beam art also exist. No engine, level or press-media changes.

Tier 2: 399/448 frames (89%). `assets/present.json` adds only the wall layer. All unrelated upstream files are preserved.

