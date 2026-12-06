# Batch 116 — title backdrop

Completed Tier 2 `ui_title_bg`: one fully opaque 384 × 216 title background, matching the final intro card's survivor, clothing and warm ruined-city palette. The survivor is seen from behind on rubble facing a floodlit quarantine wall, with two towers and a burning skyline. Both arms are visible. The dark, quiet upper third leaves room for the existing logo; the open right foreground leaves the menu area readable.

Generated with the built-in imagegen tool. The unmodified 1672 × 941 output is `ui_title_bg/raw.png`. `batch-116-prompts.json` records the manifest prompt, negative, composition guidance and the reference `assets/ui/ui_intro_road.png`. No lettering or logo is baked into the background.

Rebuild: `node art-source/batch-116-process.mjs`. The processor samples the full image with nearest-neighbour to the exact native canvas, then quantizes to non-emissive palette indices 0–34 without dithering. No soft alpha, off-palette colours or emissive pixels. UI remains native by the art bible and HD category policy. The HD matcher and builder were run; all 509 prior HD PNGs, the index and HD map are unchanged. The diagnostic report is not part of this art change.

Validation: the asset checker passes against the current upstream manifest (base 62fde699cce6a7bcbc44f84edbad0dada706d8d8). All 34 tests in the local art workspace pass. `batch-116-loading.mjs` confirms the workspace AssetStore loads a real opaque 384 × 216 texture with zero placeholders. The upstream `src/main.js` drawTitle fallback selects this image until all five title layers exist, then blits the existing 256 × 64 logo at (64,18). The packaged enlarged logo composite uses exactly those positions; it is an offline layout preview, not a browser capture. No engine or level changes.

Tier 2 is now 396/448 frames (88%). The denominator includes the newly merged menu UI jobs; it was 433 before that expansion. `assets/present.json` adds only the new title backdrop. The concurrent menu changes and all other upstream files are preserved.

