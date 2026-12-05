# Rotline art batch 82

Complete8-frame boss tendril set at64x128: rise3, sway2 and lash3. The original khaki fungal bulb, rust/olive stalk and attached angular scales remain recognisable throughout. The lash has a coiled wind-up, down/forward strike and recovery.

Three unmodified source strips are retained as rise-raw.png, sway-raw.png and lash-raw.png. Sway and lash use the rise strip's extended figure as an additional continuity reference.

Native processing normalises source image heights to a724px working coordinate system, then uses ONE shared scale across all8 frames with maximum60px width/120px height. The width constraint yields approximately103px fully extended occupied height. Shorter rise/strike poses retain the same material scale rather than being independently enlarged. The root centre is measured in the source bottom15% and aligned to native x32, removing cell-spacing drift while preserving the bulb's motion. Exact bounds, normalisation, root centre, scale and placed sizes are in processing.json.

Nearest-neighbour conversion, exact palette colours0–34 without dithering, binary alpha and bottom anchoring. All surfaces are non-emissive, matching the manifest. No eyes or glow added.

Validation: npm run check:assets passed; tier1 151/151, tier2 287/422, tier3 29/76. Every root touches the bottom row; source/native side clipping is checked. Each state has distinct native frames, and decoded preview GIFs have3/2/3 frames. Native contact sheet reviewed for bulb identity, scale, rooted motion and complete extremities.

Exact built-in image_gen prompts and reference roles are in prompts.json. No game code changed. Previews are viewing aids, not runtime assets.

