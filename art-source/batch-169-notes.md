# Batch 169: dcl_blood_floor_a

Added the tier3 floor blood-splatter decal. Flat directly overhead stain with irregular short streaks and detached droplets. Transparent clearance on every side allows game rotation; this is a surface decal and must not use prop bottom anchoring.

- Native: assets/sprites/props/dcl_blood_floor_a.png,64×64.
- HD: assets-hd/sprites/props/dcl_blood_floor_a.png,256×256, rebuilt with official build:hd.
- Raw: art-source/dcl_blood_floor_a/raw-v1.png,1254×1254, unmodified built-in image_gen output.
- Exact manifest job, floor-decal direction and generation prompt: batch-169-prompts.json.
- Processing: alpha cutoff128; source bounds[111,152,1140,1109]; nearest-neighbour fit to52×48 at[6,8]. Palette indices0,23,24,25,26 only, no dithering or fullbright. Every opaque pixel stays at least5 native pixels away from canvas edges.
- Scoped match:hd then reviewed exact crop, locked blood/soot normalPalette and build:hd.
- Native/HD preview reviewed for flat appearance, readable splatter and complete droplets. Intentional detached droplets; no single-component requirement.
- Actual AssetStore loading verifies one real asset with no placeholder; native/HD margin checks, HD index and manifest role:decal/surface:floor tags pass. Non-blocking. No kit or gameplay code changes.
- Upstream docs/ENGINE.md at parent describes surface decal rendering and automatic blood placement. This partial local engine predates surface rendering; no in-game decal rendering claim is made.
- check:assets passes every existing file. All34 partial-workspace tests pass; full upstream suite not run.
- All534 pre-existing HD PNGs and previous HD metadata entries unchanged.
- Tier1:151/151; tier2:443/450; tier3:56/77.
- Scavenge capture attempted; blocked before capture by missing playwright-core. No screenshots, clips or promotional video fabricated or refreshed.
- Parent:6a4dad631def8c32cb556af6151cc74428061e90.

Package includes native/HD art, raw source, exact prompt, processing/configuration, validation reports and previews.

