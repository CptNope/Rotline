# Batch 157 — wet mud and tyre tracks

Adds `flr_mud`: a top-down wet mud floor with two parallel chevron-tread ruts, churned earth and shallow dark puddles. Native and HD versions are fully opaque, exact-palette and non-emissive.

Created with the built-in image generation tool. Both unmodified 1254×1254 generated raws, the initial prompt and the targeted repeat-correction prompt are preserved. The second generation improved the tread rhythm, but its edges still needed finishing. The reproducible processing script mirror-averages opposite source-edge samples across the outer 12 pixels and fades back to the original across a 48px edge band. The interior is unchanged. This creates a separately named `processed-seam-source-v1.png`; neither generated raw is overwritten. Native reduction uses nearest-neighbour, exact palette quantization without dithering, and final perimeter matching. HD is cut from the processed source through the official builder, never edited in assets-hd by hand.

The final whole-source HD crop [0,0,1254,1254] has a seam ratio of 0.026. Native/HD 3×3 previews were reviewed: both tread lanes continue through the repeat. The final mud texture has no HD seam diagnostic. All 522 earlier HD PNGs and previous HD metadata entries remain unchanged.

The Foundry's outdoor yard floor table now offers dirt:2, asphalt:1, mud:1. This is the only kit change; reversing that one literal table addition reconstructs the exact upstream kit blob. Actual AssetStore loading succeeds without placeholders. The generator's actual seeded RNG and weighted selector choose mud 39 times in 128 samples while also selecting dirt and asphalt; this is a floor-choice check, not a generated-level or browser capture. All floor IDs have the correct manifest role. Every existing asset passes the checker and all 34 workspace tests pass. Tier 3 is now 44/77; Tier 2 remains 443/450.

The official Foundry promotional still job was attempted. Capture remains blocked by ERR_MODULE_NOT_FOUND for playwright-core. No promotional media was replaced and video exports were not rebuilt. The capture report and ZIP attempt log record this limitation.
