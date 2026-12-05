# Rotline art batch 75

Six Warden death sprites, 160x160 transparent PNGs. This completes the manifest's 16-frame Warden set.

The sequence progresses from a grounded flinch through buckled knees, hand-supported descent, a side slump and a fully lying final corpse. The cap, fungus, normal hand, boots and integrated rotary gun remain visible and attached.

The generated strip contains exactly six separate, complete silhouettes. Their spacing drifts from the requested equal cells, with overlapping horizontal bounds between figures 2 and 3. Extraction uses eight-neighbour foreground component labels rather than rigid rectangles, preserving complete extremities and excluding neighbouring figures. Six large components and no small detached components were found; every source silhouette has margin to the sheet edges. Exact component boxes and sizes are recorded in processing.json and source-components.json.

A single scale (152/548) is shared by all six poses. Each extracted figure is centred on the 160px canvas and bottom anchored. Pose height decreases from152px to48px, while head/boot/barrel scale is retained. Nearest-neighbour conversion uses exact palette colours, no dithering and binary alpha. Two green eye highlights per frame are restored from source components; other surfaces are non-emissive.

Validation: npm run check:assets passed; tier 1 151/151, tier 2 217/422, tier 3 29/76. Every frame touches the bottom row. Contact sheet reviewed against the existing idle; decoded death preview has6 frames.

The raw source is an unmodified built-in image_gen output; prompts.json preserves the exact prompt. Preview animations are viewing aids, not runtime assets. This download contains the six new death frames; the full16-frame set is in the repository.

