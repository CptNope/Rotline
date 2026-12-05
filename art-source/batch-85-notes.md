# Rotline art batch 85

Three32x32 ammunition pickups: curved rifle magazine, olive ammo can and yellow-ochre nail carton. Distinct silhouettes, blank surfaces and no lettering, logos or insignia. The existing medkit raw is a style/lighting reference only.

Each new source image is retained unmodified in its own art-source directory. Native processing keys magenta, fits within30x28px, downsamples with nearest-neighbour, quantises without dithering and bottom-anchors on a32x32 binary-alpha canvas. All surfaces use non-emissive palette colours except exactly one restored fullbright highlight pixel per item.

Low-chroma magazine pixels map to neutral ramp0–7 so the metal remains charcoal/gunmetal. Coloured rust and dirt, olive ammo can and muted ochre cardboard use the regular non-emissive palette. The yellow carton does not emit light. Glint source/native coordinates and fullbright counts are recorded in processing.json.

Connected-component cleanup checks for isolated1–2px downsampling specks outside the main silhouette and protects the glint. No such specks required removal in these final exports.

Validation: npm run check:assets passed; tier1 151/151, tier2 295/422 (70%), tier3 29/76. All3 pickups touch the bottom row, have clear source side margins, and contain exactly1 fullbright pixel each. Native preview reviewed for complete extremities, readable magazine curve, box distinctions and no markings.

Exact built-in image_gen prompts and reference roles are in prompts.json. No game code changed. Previews are enlarged viewing aids.

