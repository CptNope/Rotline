# Batch 165: prp_hedgehog

Added the tier3 rusted steel crossed-beam hedgehog scenery prop. Three I-beams form six visible arms with a central bolted junction. Front-facing silhouette is centred, with the lower beam tips on the bottom row.

- Native: assets/sprites/props/prp_hedgehog.png,64×64.
- HD: assets-hd/sprites/props/prp_hedgehog.png,256×256, rebuilt by the official build:hd pipeline.
- Raw: art-source/prp_hedgehog/raw-v1.png,1254×1254, saved unmodified from the built-in image_gen tool.
- Exact manifest job and generation prompt: batch-165-prompts.json.
- Processing: binary alpha cutoff128, source bounds[43,72,1205,1254], nearest-neighbour fit to60×61 at[2,3], palette indices0–34 without dithering. No fullbright pixels.
- Scoped match:hd followed by reviewed exact crop override and build:hd. HD map is locked to the preserved raw and processing bounds.
- Native/HD preview reviewed for complete beam ends, centre junction, clipping and silhouette readability.
- AssetStore loads one real asset with no placeholder. Connectivity and bottom-contact checks pass. Existing Z6 checkpoint kit reference has weight2; no kit or gameplay changes needed.
- check:assets passes every existing file. All34 tests in this partial local workspace pass; this is not a claim about the full upstream suite.
- All530 pre-existing HD PNGs and prior HD metadata entries remain unchanged.
- Tier1:151/151; tier2:443/450; tier3:52/77.
- Foundry capture attempted using tools/capture.mjs s07_foundry. Blocked before capture by missing playwright-core; no screenshots, clips or promotional video were fabricated or refreshed.
- Parent: b2251ca223c9067223e37caad56e159bc97f1836.

The package includes native and HD art, the unmodified source, exact prompt, reproducible processing/configuration, validation reports and previews.

