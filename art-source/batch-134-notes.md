# Batch 134 — tex_z0_collapse
Four native64×64 frames, following the explicit manifest instruction: generate cracked frame1 and rubble frame4, then paint frames2/3 by hand.
Built-in imagegen endpoints are preserved unmodified in art-source/tex_z0_collapse/cracked-raw-v1.png and rubble-raw-v1.png. Prompts/references in batch-134-prompts.json.
Nearest-neighbour downsample, nearest palette colour0–34, no dithering; opaque alpha. Intermediate frames use individually authored irregular slab polygons in paint-construction.json, translated down and apart over dark gaps and rubble. They retain the cracked endpoint's surface details rather than dissolving images. Frames3 smaller fragments expose more of final rubble. Source polygons, movements and all cleanup reproducible via batch-134-process.py.
Native opposite-edge texels paired to nearest palette colour after composition; all frames repeat without a border colour jump. Each inspected in3×3 tiled preview.
Current upstream World.collapse and updateCollapses methods extracted and exercised with the actual AssetStore: four real frames, zero placeholders, frame0/1/2/3 at6fps, wall removed after2/3second; sound/dust calls and navigation invalidation verified. No runtime code changes. Review GIF deliberately holds first/last frames longer; not gameplay capture.
All existing assets pass;34 workspace tests pass. Tier2 now426/450.
HD limitation: current HD_CATEGORIES omits category levels, including this wall-role asset. Ran scoped matcher and builder; neither adds this sequence to HD. It uses native64×64 in both art modes for now. Existing509 HD PNGs plus map/index remain byte-identical. Endpoints kept at full resolution for a later tooling correction and HD review.

