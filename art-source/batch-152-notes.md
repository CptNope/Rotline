# Batch 152 — pulsing furnace door

Adds both frames of `tex_z5_furnace`: a closed iron furnace door with broken orange/amber leaks in its central and bottom seams. The latch, hinges, door faces, mounting rim and four bolts remain fixed. Frame 2 changes the colour of only 18 existing emissive texels; all 28 glowing texels retain their positions.

Created with the built-in image generation tool. The unmodified 1254×1254 raw and exact prompt are included. Native processing uses whole-image nearest-neighbour reduction to 64×64, exact palette quantization without dithering, source-coverage cleanup to preserve thin glowing seams, and matched opposing edges. Non-emissive wall colours exclude the rot-green ramp. Glow uses only orange and amber palette indices 35 and 36.

The scoped matcher chose crop [80.3,99.5,1178.8,1254]. A preflight through the actual HD builder compared this with four near-full-image crops. The full-image crop had a seam ratio of 2.00; the automatic crop with the final palette constraints measured 1.38. The latter was retained for both frames. Visual review confirmed the complete iron mount, all four bolts and all hinges survive. Frame 2 explicitly derives from frame 1 and inherits its geometric match score to keep automatic twin selection stable; independent automatic matches are archived in the config report. Final native/HD tiled previews have been reviewed, and neither frame has a new HD seam warning.

Actual AssetStore loading and animation looping succeed without placeholders. HD pixels outside the 18 edited native blocks remain identical. All 515 earlier HD PNGs and all previous HD metadata entries are unchanged. The existing Z5 furnace-hall accent already uses the asset at weight 3, so no kit code change was needed. Every existing asset passes the checker and all 34 workspace tests pass. Tier 3 is now 38/77; Tier 2 remains 443/450.

The official Foundry promotional still and clip jobs were attempted. Capture remains blocked by ERR_MODULE_NOT_FOUND for playwright-core. No promotional media was replaced and video exports were not rebuilt. The capture report and ZIP attempt log record this limitation.
