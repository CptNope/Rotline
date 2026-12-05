# Rotline art batch 83

Three32x32 pickups: canned food, olive trauma bag and adrenaline syringe. Each uses the manifest's exact path. The can's torn label and bag are unlettered; the syringe has no dose marks or labels.

The existing medkit raw image is used only as a style/lighting reference. Each new source image is retained unmodified in its own art-source directory. No previous sprites are replaced.

Native processing keys magenta, fits the silhouette within30x28px, downsamples with nearest-neighbour, quantises without dithering and bottom-anchors on32x32 transparent canvases. All opaque pixels use the exact palette; alpha is0/255. Can/bag materials use palette0–34, with exactly one fullbright highlight pixel restored at the visible source glint. The syringe permits warm fullbright within the central yellow fluid area, plus one glass glint; the metal, plunger and barrel remain non-emissive. Exact source boxes, scales, glint coordinates and pixel counts are in processing.json.

Validation: npm run check:assets passed; tier1 151/151, tier2 290/422, tier3 29/76. All three pickups touch the bottom row, side margins are clear, can/bag each have exactly1 fullbright pixel and the syringe has42 including its glint. Native sprites reviewed on a nearest-neighbour preview for readability and complete extremities.

Exact built-in image_gen prompts and reference roles are in prompts.json. No game code changed. Previews are enlarged viewing aids.

