# Rotline art batch 81

Eight Hive Heart death frames at192x192. This completes all24 manifest frames for the boss. The exposed phase-two mass and integrated building slump together into a low, still heap; organic bone armour stays absent.

The initial generation produced only7 poses with an overly narrow upright shape and is not used for runtime art. It is retained unmodified as die-initial-raw.png. Two four-frame generations preserve the broad approved proportions: die-frames1-4-raw.png and die-frames5-8-raw.png, both unmodified. The second uses the first half as a continuity reference.

Conversion assembles an8-cell strip in memory from the equal-size source sections, using ONE shared scale for all8 frames. It never rescales late poses independently. Native widths stay about140–143px while occupied heights decrease monotonically184,176,167,145,118,82,57,46px. Source files/cells, bounds, scale, eye restoration coordinates and root cleanup are recorded in processing.json.

Nearest-neighbour conversion uses exact palette colours, no dithering, binary alpha and bottom anchoring. Green emission is restricted to bright eye/core pixels and eye-cluster regions which follow the descending mass. Ten eye components remain visible through frame5; later components reduce naturally as the mass folds over them. Concrete, moss and tendrils remain non-emissive. Lower root-base cleanup is limited to at most3 native pixels in the bottom16px band when needed, retaining connection with existing pixels. Raw files are unchanged.

Validation: npm run check:assets passed; tier1 151/151, tier2 279/422, tier3 29/76. Both root bases touch the bottom row, source side margins are clear,8 native frames are distinct, occupied heights decrease each stage, and decoded preview GIF has8 frames. Native contact sheet reviewed for continuity from upright exposed-core phase through tower folding and final low heap.

Exact built-in image_gen prompts and reference roles are in prompts.json. No game code changed. Previews are viewing aids; the game holds the last death frame.

