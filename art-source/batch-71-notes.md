# Rotline art batch 71

Five Abomination boss attack sprites: slam (3 frames) and acid attack (2 frames), 160x160 transparent PNGs.

The slam wind-up keeps the lower-right brown head visible. Processing uses cell 1 from slam-raw.png and cells 2–3 from slam-initial-raw.png, because the visibility edit also changed the later arm poses. All three source images are retained unmodified. Both striking pale palms plant at impact; other hands support the body during wind-up. Acid stays inside the central silhouette gap.

Native processing uses nearest-neighbour resampling, the exact Rotline palette, binary alpha, bottom anchoring and green fullbright restricted to eyes/acid. See processing.json and process.mjs for source boxes and conversion details. Prompts preserve the exact generation instructions.

Validation: npm run check:assets passed; tier 1 151/151, tier 2 194/422, tier 3 29/76. Contact sheet reviewed against the approved idle; GIF frame counts verified. Boss now has 11/18 frames; pain (1) and death (6) remain.

Previews are viewing aids, not runtime assets.

