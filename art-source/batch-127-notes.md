# Batch 127 — menu slider track and knob

Completed Tier 2 `ui_slider` (32 × 8) and `ui_slider_knob` (8 × 12), matching the menu's matte gunmetal and amber accent. The track has a 3-pixel nine-slice rim around a flat 26 × 2 Night groove. The upright knob has three four-pixel amber grip stripes, at native rows 4, 6 and 8.

Generated with the built-in imagegen tool, one call per manifest asset, using `ui_statusbar` and `ui_panel` as references. Both unmodified sources are retained: `ui_slider/raw.png` (2172 × 724) and `ui_slider_knob/raw.png` (1024 × 1536). Exact prompts, manifest jobs, negatives and references are in `batch-127-prompts.json`.

Rebuild with `node art-source/batch-127-process.mjs`. The processor crops the plates from magenta, samples with nearest-neighbour, quantizes without dithering and writes exact native canvases. Track source corner cuts map to 3-pixel native cuts, edge bands are made uniform along their stretch direction, and the groove is constrained to Night. The knob is cropped and sampled directly, with the source's warm grip pixels classified as hazard amber (palette 36). All three separate grip rows survive; no additional lines are painted into the export. Exact source boxes and cuts are in `batch-127-processing.json`.

Validation: every existing asset passes the checker and all 34 local workspace tests pass. `batch-127-loading.mjs` confirms two real opaque textures with no placeholders and executes the upstream skin's PNG URL function using an in-memory canvas. Its PNG pixels match both exports. The CSS contract is inspected: 3-pixel track slices, the correct knob variable, and WebKit/Firefox selectors. The track has no emissive pixels; the knob has exactly 12 amber pixels. Both use binary alpha and the exact palette.

Offline layout checks cover 32/96/160-pixel track widths at 2× and 3× UI scale, preserving the 3 × 3 corners and flat groove. Knob placements at 0%, 25%, 50%, 75% and 100% remain fully visible, with the 12-pixel knob extending 2 pixels above and below the 8-pixel track. The previews illustrate those layouts; these are not browser interaction captures.

The HD matcher and builder were run. UI remains native by the art bible and HD category policy. All 509 prior HD PNGs, the map and index are unchanged; the generated diagnostic report is excluded. No engine, level, cursor, logo, button, panel or press-media changes.

Tier 2: 411/450 frames (91%). `assets/present.json` adds only the track and knob. All unrelated upstream files are preserved.

