# Rotline art batch 87

Two pickups: red-serum vial (pkp_rage) and military rucksack (pkp_backpack). Both have32x32 standard sprites and128x128 high-resolution exports cut from their raw source images. The new raw PNGs are retained unmodified.

Native processing keys magenta, fits within30x28px, downsamples with nearest-neighbour, quantises to the palette without dithering and bottom-anchors with binary alpha. Rucksack fabric/hardware is non-emissive except one buckle glint. The vial's serum remains in the blood-red ramp; its small orange/gold liquid highlight uses warm fullbright, plus one glass glint. The palette has no red fullbright colour, so the red liquid body itself stays non-emissive. Native fullbright pixel counts are2 for the vial and1 for the bag.

npm run match:hd was run for each new asset. Match scores0.140 and0.153 are both ok. npm run build:hd generated the4x versions, preserving the standard frame's placement/glow decisions. Existing entries marked to check were not changed. All previously committed HD PNGs rebuilt byte-identically; only the2 new PNGs and generated index/report changed. No HD output was edited by hand.

Validation: npm run check:assets passed; tier1 151/151, tier2 300/422, tier3 29/76. Native bottom anchoring, glint counts and source side margins are checked. Both128x128 exports pass exact palette, binary-alpha and dimension checks, and were reviewed beside their32x32 versions. Existing builder warnings about other tiles are unrelated to these new pickups.

Exact built-in image_gen prompts/reference roles are in prompts.json. Source boxes, scales, glints and HD matches are in processing.json. No game code changed. Previews show both resolutions enlarged to the same display size.

