# Batch 166: prp_tent

Added the tier3 torn olive military tent. The wide front-facing silhouette has a low pitched roof, tied-back entrance flaps, dark empty doorway, ragged lower canvas and a small roof tear. No generated text, brands or insignia.

- Native: assets/sprites/props/prp_tent.png,128×64.
- HD: assets-hd/sprites/props/prp_tent.png,512×256, rebuilt by the official build:hd pipeline.
- Raw: art-source/prp_tent/raw-v1.png,1774×887, unmodified built-in image_gen output.
- Exact manifest job and generation prompt: batch-166-prompts.json.
- Processing: binary alpha cutoff128, source bounds[0,169,1774,887], nearest-neighbour fit to124×50 at[2,14], exact palette indices0–34 without dithering. No fullbright pixels. Complete tent centred with bottom contact and side clearance.
- Scoped match:hd followed by reviewed exact crop override and build:hd.
- Native/HD preview reviewed for canvas silhouette, complete supports, blank fabric, entrance readability and tears.
- AssetStore loads one real asset with no placeholder; connected silhouette and bottom contact validated. Existing Z5 yard kit reference has weight1; no kit or gameplay code changes.
- check:assets passes every existing file. All34 tests in this partial local workspace pass, not a claim about the full upstream suite.
- All531 pre-existing HD PNGs and prior HD metadata entries unchanged.
- Tier1:151/151; tier2:443/450; tier3:53/77.
- Foundry capture attempted with tools/capture.mjs s07_foundry. Blocked before capture by missing playwright-core. No screenshots, clips or promotional video fabricated or refreshed.
- Parent:2a2ea8dcbeafd5fa088fb874727ece678e8b6634.

Package includes native/HD art, preserved raw, exact prompt, reproducible processing/configuration, validation reports and previews.

