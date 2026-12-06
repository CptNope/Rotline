# Batch 117 — title sky layer

Completed Tier 2 `ui_title_sky`, the fully opaque back layer of the animated title scene, at 384 × 216. Dark charcoal smoke leaves the upper third quiet for the logo; rust-orange and dried-blood red light catches the lower cloud banks. No buildings, ground, survivor, lettering or beams are baked into this layer.

Generated with the built-in imagegen tool, using `assets/ui/ui_title_bg.png` as a palette, lighting and cloud-shape reference. The unmodified 1672 × 941 output is `ui_title_sky/raw.png`. The exact augmented prompt, manifest job and negative are saved in `batch-117-prompts.json`.

Rebuild with `node art-source/batch-117-process.mjs`: whole-image nearest-neighbour sampling to the native canvas, quantization to palette indices 0–34 without dithering, and fully opaque alpha. UI remains native by the art bible and HD category policy. The HD matcher and builder were run; all 509 prior HD PNGs, the HD map and index are unchanged. The generated diagnostic report is excluded from this art change.

Validation: every existing asset passes the checker against the current upstream manifest, and all 34 local art-workspace tests pass. `batch-117-loading.mjs` uses the workspace AssetStore with the upstream title renderer from commit 3025be9b5f7d591c547299de217143a1c1654efc. It checks real native texture loading, opacity, zero emissive pixels, the sky's −2/0/+2 pixel drift positions and repeated edge columns without gaps. Run it with an upstream `src/ui/title-scene.js` snapshot argument, or with no argument in a current checkout. The loading report and enlarged previews are offline checks, not browser captures.

The layered title remains inactive until city, wall, survivor and beam art also exist. The completed `ui_title_bg` continues to display in the meantime. No engine, level or press-media changes.

Tier 2: 397/448 frames (89%). `assets/present.json` adds only the sky layer. All unrelated upstream files are preserved.
