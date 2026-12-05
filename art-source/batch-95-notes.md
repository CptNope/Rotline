# Rotline art batch95: six intro story cards

Completed all6 ui_intro_* jobs from the art bible and manifest: bloom, rise, wall, fall, years, road. Each finished asset is an opaque384x216 PNG. Exact file paths are the manifest's assets/ui/ui_intro_<name>.png.

Built-in image_gen generated6 original16:9 scenes. All raw images are retained unmodified in the corresponding art-source/ui_intro_*/raw.png folders. Exact prompts and reference roles are in batch-95-prompts.json. The hospital card establishes the pixel-art colour/material continuity; the fall card also references the intact wall card. The road card attaches ui_face_ref for the scavenger's identity: shaved head, red bandana, olive jacket, rucksack and fire axe, seen from behind. No comic panels, title layers or production code changed.

Story: hospital spore outbreak; green-eyed dead past a burning car; quarantine wall and crowd; same checkpoint breached with trucks and fungal sandbags; eleven-winters hideout radio/candle/axe/blank map; back-facing scavenger on Main Street facing the distant wall at dusk. All labels, screens and maps remain unlettered. No text baked into shipped scene assets.

Native pipeline: full-frame nearest-neighbour downsample to384x216, fixed40-colour palette with no dithering, opaque alpha. Fullbright colours permitted by the first5 manifest jobs, excluded for road as specified. A palette-constrained dark caption bed is preserved below row173; brighter pixels transition down over rows160..172. Caption rows173..215 use only dark neutral/earth/cold colours and have maximum luminance42.86/255. Per-card processing metadata records raw dimensions, fullbright counts and caption adjustments.

Validation: npm run check:assets passes; tier1 151/151, tier2 334/433 (77%), tier3 29/76. All6 cards are384x216, exact-palette and fully opaque. The caption-check script uses the actual game font and the6 verbatim manifest captions: all fit within the bottom43px. Storyboard reviewed at2x nearest-neighbour, and a5-seconds-per-card GIF provides sequence review. Captions appear ONLY on preview copies; production PNGs contain no text.

Ran npm run match:hd -- --only ui_intro_, then npm run build:hd. UI is excluded by HD_CATEGORIES and kept native by ADR0017. No new map/HD files are expected; every pre-existing HD image and index rebuilt byte-identically, none lost. The generated local report is excluded from commits per art-bible instructions.

This is the art-only scope requested by the repo: its intro playback and layered title are described as not implemented yet. Existing game runtime unchanged. The output ZIP includes all6 native assets and raw sources, prompts, processing script/metadata, caption-check script/report, storyboard and animated preview.

