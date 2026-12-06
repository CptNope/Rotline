# Batch 121 — title floodlight beam; layered title complete

Completed Tier 2 `ui_title_beam`, a 96 × 216 pale-yellow light cone widening upward from the bottom-centre pivot. Every opaque pixel is fullbright palette index 37. The beam has 9,992 opaque/emissive pixels, binary alpha, no hollow rows, a 96-pixel-wide top and a single-pixel tip at (48,215).

Generated with the built-in imagegen tool. The first source, `ui_title_beam/raw-v1.png`, was rejected for a hollow centre. An imagegen edit filled the cone, producing the selected unmodified 863 × 1822 RGBA source `raw-v2.png`. Both originals are retained. The exact generation and correction prompts, manifest job and transparency settings are in `batch-121-prompts.json`.

Rebuild with `node art-source/batch-121-process.mjs`: crop source box [9,8,854,1815], sample with nearest-neighbour to the exact 96 × 216 canvas, align the central sample axis to the engine's integer x=48 pivot, threshold alpha at 128, and quantize only to warm fullbright indices 36–37. The selected source quantizes entirely to index 37. Every row must be one connected opaque span containing the centre axis; the last row must contain a narrow opaque point. No renderer or game code changed.

The five title assets now exist, so the existing `TitleScene.ready()` switches from false to true when the beam is loaded. The game already loads these IDs, and `assets/present.json` adds only the new beam. This enables the existing animated title automatically, with the current wall lamps detected at (118,146) and (285,146).

Validation: every existing asset passes the current-manifest checker and all 34 local art-workspace tests pass. `batch-121-playback.mjs` uses the workspace AssetStore and the complete upstream TitleScene implementation from commit a6394bb1376fcff0ff29d34eee32f0f38f8a0873. It deliberately checks readiness before loading the beam (creating one temporary probe placeholder), then loads all six real backdrop/title textures and confirms no current placeholders remain. It renders 80 distinct frames over eight seconds at 10 fps, verifies opacity without gaps, additive light without darkening, real lamp pivots, and that foreground survivor pixels occlude the beams in every frame. Pass an upstream `src/ui/title-scene.js` snapshot as its argument, or use no argument in a current checkout.

The packaged animation is an offline excerpt rendered by that engine title class with the existing logo composited at (64,18). The GIF repeats the excerpt for preview; it is not a seamless production loop or a browser capture. The running game evaluates the animation continuously. The native scene art and engine remain unchanged by preview generation.

The HD matcher and builder were run. UI stays native under the art bible and HD category policy. All 509 previous HD PNGs, the map and index are unchanged; the generated diagnostic report is excluded from this art change. No level or press-media changes.

Tier 2: 401/448 frames (90%). All unrelated upstream files are preserved.

