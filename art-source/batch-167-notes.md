# Batch 167: prp_generator

Added the tier3 dead portable generator with connected cables. A chipped olive fuel tank sits above a ribbed motor inside a rusted steel carry-frame. The blank gauge and power panel stay unlit; two cords loop below the frame, with a loose plug at the lower left. No labels or brands.

- Native: assets/sprites/props/prp_generator.png,64×64.
- HD: assets-hd/sprites/props/prp_generator.png,256×256, rebuilt by official build:hd.
- Raw: art-source/prp_generator/raw-v1.png,1254×1254, unmodified built-in image_gen output.
- Exact manifest job and generation prompt: batch-167-prompts.json.
- Processing: binary alpha cutoff128; source bounds[23,58,1230,1244]; nearest-neighbour fit to60×59 at[2,5]; exact non-emissive palette0–34 with no dithering. Complete silhouette centred and bottom anchored, no fullbright pixels.
- Scoped match:hd followed by reviewed exact crop override and build:hd.
- Native/HD preview reviewed for complete frame, connected cable loops, plug and controls.
- Actual AssetStore loading verifies one real asset, no placeholder, alpha connectivity, bottom contact and HD index. Existing kit references: Z2 maintenance tunnel weight1, Z4 maintenance room weight1, Z5 machine room weight2, Z6 command centre weight1. No kit or gameplay code changes.
- check:assets passes every existing file. All34 tests in the partial local workspace pass; full upstream suite was not run.
- All532 pre-existing HD PNGs and previous HD metadata entries unchanged.
- Tier1:151/151; tier2:443/450; tier3:54/77.
- Scavenge capture attempted with tools/capture.mjs s11_scavenge. Blocked before capture by missing playwright-core. No screenshots, clips or promotional video fabricated or refreshed.
- Parent:0ecece943d93894ad2a19435c0ac74e516b368ea.

Package includes native/HD art, preserved raw, exact prompt, reproducible processing/configuration, validation reports and previews.

