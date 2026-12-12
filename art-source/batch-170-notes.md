# Batch 170: dcl_blood_floor_b

Added the tier3 overhead blood pool with drag marks. A broad rounded pool trails into three parallel diagonal smears with uneven tips and sparse droplets. Its directional silhouette is distinct from dcl_blood_floor_a's radial splatter.

- Native: assets/sprites/props/dcl_blood_floor_b.png,64×64.
- HD: assets-hd/sprites/props/dcl_blood_floor_b.png,256×256, rebuilt by official build:hd.
- Raw: art-source/dcl_blood_floor_b/raw-v1.png,1254×1254, unmodified built-in image_gen output.
- Exact manifest job, floor-decal direction and generation prompt: batch-170-prompts.json.
- Processing: alpha cutoff128; source bounds[111,231,1140,1060]; nearest-neighbour fit to52×42 at[6,11]; exact blood/soot palette indices0,23,24,25,26 without dithering or fullbright.
- Centred with at least5 clear native pixels on every canvas edge for rotation. No bottom anchoring; detached droplets intentional.
- Scoped match:hd followed by reviewed exact crop override, locked normalPalette and build:hd.
- Native/HD preview reviewed for the pooled end, three trailing smears, flat appearance and complete tips/droplets.
- Actual AssetStore loading verifies one real asset, no placeholder, native/HD margins, HD index and role:decal/surface:floor tags. Non-blocking; no gameplay or kit changes.
- Upstream docs/ENGINE.md describes floor-decal rendering and automatic blood placement. This partial local engine predates surface rendering; no in-game decal-rendering claim is made.
- check:assets passes every existing file. All34 partial-workspace tests pass; full upstream suite not run.
- All535 pre-existing HD PNGs and previous HD metadata entries unchanged.
- Tier1:151/151; tier2:443/450; tier3:57/77.
- Scavenge capture attempted, blocked before capture by missing playwright-core. No screenshots, clips or promotional video fabricated or refreshed.
- Parent:75db5bc9a2e71dad913c06c622126a44058ee4e1.

Package includes native/HD art, unmodified source, exact prompt, reproducible processing/configuration, validation reports and previews.

