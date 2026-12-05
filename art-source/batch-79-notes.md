# Rotline art batch 79

Two Hive Heart pain frames at192x192: contracted central mass and partial recovery. The armour remains present, ten eye nodes stay readable, and rooted bases stay planted.

Native processing uses shared184px height fit, nearest-neighbour, exact palette colours without dithering, binary alpha and bottom anchoring. The source figures have a small horizontal placement difference inside their cells; their equal-width occupied bounds are centred on the native canvas to remove whole-figure drift. Both silhouettes are163x184px. All ten source eye components receive a native green fullbright centre, with an upper-central eye mask excluding moss. Concrete, bone, mass and tendrils remain non-emissive.

Validation: npm run check:assets passed after final alignment; tier1 151/151, tier2 267/422, tier3 29/76. Both root bases touch the bottom row in each frame, all ten eye nodes are detected, source side margins are clear and the two native images differ. Decoded pain preview GIF has2 frames. Contact sheet reviewed beside the existing idle.

Hive Heart now has12/24 frames. Exposed core4 and death8 remain.
The raw strip is an unmodified built-in image_gen output. Exact prompt and reference roles are in prompts.json; source bounds, scale and eye restoration coordinates are in processing.json. No game code changed. Previews are viewing aids, not runtime assets.

