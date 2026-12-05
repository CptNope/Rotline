# Rotline art batch 88

Three pickups: cassette collectible (32x32), double-barrel weapon pickup (64x32) and rifle weapon pickup (64x32). All are original unmarked game sprites, with blank cassette label and complete side-view weapon silhouettes.

New source images are retained unmodified in the corresponding art-source folders. The existing medkit and shotgun pickup raws are style/orientation references only.

Native processing keys magenta, fits within the required canvas with side margins and28px height limit, downsamples with nearest-neighbour, quantises without dithering and bottom-anchors with binary alpha. Low-chroma material uses neutral0–7; other material uses the non-emissive palette. Exactly one restored fullbright upper-left glint per item. Bounds, scale, placement and glint coordinates are recorded in processing.json.

npm run match:hd matched all three sources confidently: scores0.187 (cassette),0.126 (double barrel),0.159 (rifle), all ok. npm run build:hd generated128x128 cassette and256x128 weapon exports from the original raw crops. Existing map entries marked to check were unchanged; all pre-existing HD PNGs rebuilt byte-identically. Only3 new HD PNGs plus generated index/report changed. No generated HD image was edited by hand.

Validation: npm run check:assets passed; tier1 151/151, tier2 303/422, tier3 29/76. Each native sprite touches the bottom row, source side margins are clear and fullbright count is exactly1. Both resolutions pass exact palette, binary-alpha and dimension checks. Standard/HD preview reviewed for blank surfaces, readable reel hubs and complete stock/muzzle/magazine silhouettes.

Exact built-in image_gen prompts and reference roles are in prompts.json. No game code changed. Previews show both resolutions at the same display size, preserving sprite aspect ratios.

