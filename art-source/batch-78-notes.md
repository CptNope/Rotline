# Rotline art batch 78

Three Hive Heart pod-spawning sprites at192x192: preparation, visible pod emergence and release. The intact rust/olive pod is non-emissive; final release has a transparent gap around the pod. Roots, armour, tendril arrangement, building and ten-eye cluster remain recognisable and planted.

The first generated final pod touched a tendril. A targeted edit moves it outward into clear side space. spawn-initial-raw.png and spawn-raw.png retain both complete generation outputs unmodified. Processing starts with the initial strip and copies only the corrected third-cell region, local x500–723 and y300–450, from the edit. This retains original eyes and the first two frames while applying the pod move and restoring its old location.

Native processing uses one shared184px height fit, nearest-neighbour, exact palette colours without dithering, binary alpha and bottom anchoring. Every frame restores fullbright green centres for ten connected source eye nodes; all other surfaces and the pod remain non-emissive. Source bounds, scale and restoration coordinates are in processing.json.

Validation: npm run check:assets passed; tier1 151/151, tier2 265/422, tier3 29/76. Both root bases touch the bottom row in every frame; ten eye components, clear source side margins and three distinct frames are asserted. Decoded preview GIF has3 frames. Native contact sheet reviewed against idle, including clear pod separation in frame3.

Hive Heart now has10/24 frames; pain2, exposed core4 and death8 remain. No game code changed.
Exact built-in image_gen prompts and reference roles are saved in prompts.json. Previews are viewing aids, not runtime assets.

