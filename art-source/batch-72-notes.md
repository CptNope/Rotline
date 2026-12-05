# Rotline art batch 72

Seven Abomination boss sprites: pain (1 frame) and death (6 frames), all 160x160 transparent PNGs. This completes the manifest's 18-frame boss set.

The pain pose recoils while supporting hands stay planted. Death progresses from softened elbows through a folded-arm collapse to a low, motionless heap; all eight heads remain attached. Camera scale is shared across death frames, so pose height decreases without independently enlarging the later poses.

The first death frame's outer left grey hand was clipped at the source edge. die-raw.png is the unmodified correction output; die-initial-raw.png is the unmodified initial strip. Conversion uses the corrected first figure and original figures 2–6. The nominal equal cells drift a few source pixels: actual magenta gutters determine slicing boundaries [0,366,728,1090,1447,1807,2172], preventing truncation of complete fingers. This changes extraction boundaries only.

Processing uses nearest-neighbour, exact palette colours without dithering, binary alpha, bottom anchoring, and fullbright green restricted to eyes. Small source eye highlights receive native pixel restoration. See processing.json and process.mjs for bounds, scale and eye restoration.

Validation: npm run check:assets passed. Tier 1 151/151, tier 2 201/422, tier 3 29/76. Contact sheet reviewed against existing idle; decoded death GIF has 6 frames. Previews are viewing aids, not runtime assets.

The prompts.json file preserves exact prompts used with the built-in image_gen tool. Raw source PNGs are unmodified. Inputs include the approved boss reference, idle strip and palette.

