# Batch 118 — title city layer

Completed Tier 2 `ui_title_city`, the burning skyline behind the quarantine wall in the layered title scene, at 384 × 216. Ruined towers, attached smoke columns and sparse orange-yellow fires occupy the lower half. The first opaque row is 114, leaving the entire top half transparent for the sky and logo. The city extends to the canvas edges for small sideways drift.

Generated with the built-in imagegen tool, using `assets/ui/ui_title_sky.png` only as a palette, lighting and pixel-style reference. The original 1672 × 941 RGBA output is `ui_title_city/raw.png`, unmodified. The exact prompt, manifest job, negative and transparency setting are in `batch-118-prompts.json`.

Rebuild with `node art-source/batch-118-process.mjs`: whole-image nearest-neighbour sampling to the native canvas, alpha threshold 128 and a magenta-key safeguard, then palette quantization without dithering. Dark structures and smoke use non-emissive indices 0–34; bright fire cores use warm fullbright indices 35–37. The final asset contains 22,319 opaque pixels and 211 emissive pixels; alpha is only 0/255. No scene, person, quarantine wall, text or logo is baked in.

UI remains native under the art bible and HD category policy. The HD matcher and builder were run; all 509 prior HD PNGs, the index and map are unchanged. The generated diagnostic report is excluded from this art change.

Validation: every existing asset passes the checker against the current manifest and all 34 local art-workspace tests pass. `batch-118-loading.mjs` uses the workspace AssetStore with upstream title rendering from commit ce2d759211d96fcd0d93e6380d06bb6d17d0b451. It checks real texture loading, the empty top half, 211 emissive pixels, compositing transparent areas over the sky, and camera positions −1/0/+1 using the renderer's sky drift of 2 pixels and city drift of 4 pixels. No gaps occur at the edges. Pass an upstream `src/ui/title-scene.js` snapshot as its argument, or run without an argument in a current checkout.

Packaged previews show only the two completed layers, with the existing logo at its engine position (64,18) in the logo composite. They are offline layer-layout previews, not browser captures or a completed title animation. The static title backdrop remains active until wall, survivor and beam art also exist. No engine, level or press-media changes.

Tier 2: 398/448 frames (89%). `assets/present.json` adds only the city layer; all unrelated upstream files are preserved.

