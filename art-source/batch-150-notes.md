# Batch 150 — flickering patient monitor wall

Adds both frames of `tex_z3_monitor`: four flush patient monitors, three dead and one with a flickering green trace. The panel remains fixed between frames. Only 18 existing trace texels blink off in frame 2. The actual AssetStore loads both frames without placeholders and loops them correctly.

Created with the built-in image generation tool. The unmodified 1254×1254 source and exact prompt are included. Native processing uses whole-image nearest-neighbour reduction, exact palette quantization without dithering, source-coverage cleanup to retain the thin heartbeat trace, and matched opposing edges. Non-emissive wall pixels exclude the rot-green ramp; only the live display emits green.

The HD config keeps the seam-aware automatic crop for both frames, restricts glow to green palette index 38, and makes frame 2 an explicit sparse variant of frame 1. The variant inherits its base match score to keep the builder's automatic twin selection on frame 1; original independent scores are archived in the config report. A trial full-source crop produced a 1.81 seam diagnostic and was replaced with the automatic crop. Final native/HD tiled previews were reviewed and the final monitor frames have no HD seam warnings. HD pixels outside the 18 edited native blocks remain identical. All 512 earlier HD PNGs and previous metadata entries are unchanged.

The existing Z3 office and surgery accents already reference this asset at weights 1 and 2, respectively. No kit code change was needed. Every existing asset passes its checker and all 34 workspace tests pass. Tier 3 is now 35/77; Tier 2 remains 443/450.

The current AGENTS.md also requests real promotional captures when zone art changes. The official `s04_ward` and `c_ward` capture jobs were attempted, but stopped at `ERR_MODULE_NOT_FOUND` for `playwright-core`. This partial local art workspace also lacks ffmpeg on PATH and the newer game capture hook. No new press screenshot or clip was produced, and video exports were not rebuilt. The capture report records the exact blocker; the ZIP includes the attempt log.
