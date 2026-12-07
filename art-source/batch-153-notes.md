# Batch 153 — command-centre CRT wall

Adds both frames of `tex_z6_consoles`: a six-monitor command-centre rack with two live green phosphor displays and four dead CRTs. Only four existing blip-tip texels pulse from green to lime in frame 2. The scan bars, cabinet metal, bezels, knobs, rails and bolts stay fixed; the 87 glowing native texels retain their positions.

Created with the built-in image generation tool. The unmodified 1254×1254 raw and exact prompt are included. Native processing uses whole-image nearest-neighbour reduction to 64×64, exact palette quantization without dithering, source-coverage cleanup to preserve the thin phosphor, and matched opposing edges. Non-emissive wall pixels exclude the rot-green ramp. Only green/lime indices 38 and 39 emit light. An initial broader pulse looked noisy at HD, so the final edit is confined to the four blip tips.

The HD preflight compared the automatic crop with full and near-full source crops through the actual builder. The whole-source crop [0,0,1254,1254] passed with a seam ratio of 1.34 and was selected to retain the complete rack and its native framing. Both frames share this crop. Frame 2 explicitly derives from frame 1 and inherits its geometric match score to keep automatic twin selection stable; original independent automatic matches are archived in the config report. Native/HD tiled previews were reviewed and neither frame has a new HD seam warning. HD pixels outside the four edited native blocks remain identical.

Actual AssetStore loading and animation looping succeed without placeholders. All 517 earlier HD PNGs and all previous HD metadata entries remain unchanged. The existing Z6 command-centre accent already uses this asset at weight 3, so no kit code change was needed. Every existing asset passes the checker and all 34 workspace tests pass. Tier 3 is now 40/77; Tier 2 remains 443/450.

The official Wall promotional still and clip jobs were attempted. Capture remains blocked by ERR_MODULE_NOT_FOUND for playwright-core. No promotional media was replaced and video exports were not rebuilt. The capture report and ZIP attempt log record this limitation.
