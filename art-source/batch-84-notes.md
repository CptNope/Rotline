# Rotline art batch 84

Two32x32 armour pickups: riveted bent scrap plate and scuffed black riot chest piece. Original shapes with no lettering, insignia or logos. The existing medkit source is used as a style/lighting reference only.

Both new raw outputs are retained unmodified in their corresponding art-source directories. Native processing keys magenta, fits within30x28px, downsamples with nearest-neighbour, quantises to the exact palette without dithering, and bottom-anchors with binary alpha. A single fullbright glint is restored at each upper-left rivet. All other surfaces use non-emissive colours.

For the riot chest piece, low-chroma source pixels (RGB channel spread less than35) map to the neutral ramp0–7, preserving the intended charcoal-black shell rather than letting nearest-colour matching introduce an olive cast. Coloured rust/dirt/scuffs use the ordinary non-emissive palette. The scrap retains its painted grey/olive/rust material mix. Exact source bounds, scale, glint positions and pixel counts are in processing.json.

Validation: npm run check:assets passed after final colour conversion; tier1 151/151, tier2 292/422, tier3 29/76. Both sprites touch the bottom row, source side margins are clear, and each has exactly1 fullbright pixel. Native previews reviewed for distinct armour silhouettes, complete straps/corners, blank surfaces and charcoal riot armour.

Exact built-in image_gen prompts and reference roles are in prompts.json. No game code changed. Previews are enlarged viewing aids.

