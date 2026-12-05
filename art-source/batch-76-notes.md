# Rotline art batch 76

Four Hive Heart idle frames at192x192. The integrated building/root silhouette stays planted while interior ridges pulse subtly and eyes brighten/relax. This begins the boss's24-frame set;20 frames remain.

Two small auxiliary eye nodes faded out in some initial source frames. A targeted image edit restores those nodes. The original and correction PNGs are retained unmodified as idle-initial-raw.png and idle-raw.png. Processing starts from the initial strip and copies only two15x15 source windows per cell from the correction, centred at local(249,230) and(301,248); all other source pixels remain from the initial strip.

Native processing uses one shared184px height fit, nearest-neighbour, exact palette colours, no dithering, binary alpha and bottom anchoring. All four placed silhouettes are150x184px. The source eye mask is restricted to the upper central cluster, excluding moss and other materials. Each of the ten connected eye nodes receives a native fullbright green centre. Concrete, bone, red fungal mass, tendrils and moss stay non-emissive. Exact bounds, scale and eye restoration coordinates are in processing.json.

Validation: npm run check:assets passed; tier1 151/151, tier2 259/422, tier3 29/76. Both root bases touch the bottom row in each frame. Ten source eye components are asserted in every frame; the four PNGs have distinct hashes and the decoded preview GIF has4 frames. Native contact sheet reviewed against the approved reference. No gameplay code changed.

The exact prompts used with built-in image_gen are saved in prompts.json. Previews are viewing aids, not runtime assets.

