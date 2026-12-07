# Batch 151 — Foundry industrial vent

Adds `tex_z5_vent`, a flush industrial vent grille with worn steel louvers, rusted edge chips and four corner bolts. The slots are opaque painted darkness, with no glow or transparent openings.

Created with the built-in image generation tool. The unmodified 1254×1254 raw and exact prompt are included. The reproducible native process downsamples the whole image to 64×64 with nearest-neighbour, quantizes to exact non-emissive palette colours without dithering, excludes rot-green wall paint, and matches opposing perimeter texels (128 assignments, 127 unique coordinates).

The standard scoped HD matcher selected crop [35.1,39.9,1213.9,1219], score 0.079 and seam score 0.49. The 256×256 HD image was cut with the existing builder. Native and HD 3×3 previews were visually reviewed: the louvers, inner rim and all corner bolts remain, and the finished vent has no HD seam diagnostic. All 514 previous HD PNGs and all previous HD metadata entries are unchanged.

The existing Z5 machine-room accent reference already uses this asset at weight 1. No kit code change was needed. Actual AssetStore loading succeeds without placeholders; every existing asset passes its checker and all 34 workspace tests pass. Tier 3 is now 36/77; Tier 2 remains 443/450.

The official Foundry promotional still and clip jobs were attempted under the current capture instruction. Capture stopped at ERR_MODULE_NOT_FOUND for playwright-core, as in batch 150. No press image, gameplay clip or video export was replaced. The capture report records the blocker and the ZIP includes the attempt log.
