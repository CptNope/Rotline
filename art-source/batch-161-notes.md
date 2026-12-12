# Batch 161 — broken-slat bench

Adds `prp_bench`: a wide wooden bus-stop bench with jagged slat breaks, rusted metal supports and intact armrests. Both feet share the bottom baseline. The transparent gaps between and within broken slats remain clear. Native canvas is 128×64 and HD is 512×256; both preserve binary transparency and have no emissive pixels.

Created with the built-in image generation tool. The unmodified 1774×887 raw and exact prompt are included. True generated transparency replaces the manifest prompt's magenta background. The reproducible process applies an alpha128 cutoff, crops to [24,128,1749,887], fits with nearest-neighbour into [2,9,124,55] on the fixed native canvas, and quantizes opaque pixels to the non-emissive palette without dithering.

The official HD builder uses the same source with the crop locked to the complete native-processing bounds, preserving both armrests, broken slat ends and feet. Native/HD previews were reviewed on a checkerboard used only for the preview. All 526 prior HD PNGs and all prior HD metadata entries remain unchanged.

Actual AssetStore loading succeeds without placeholders. The manifest already marks the bench as a blocking prop. Existing kits place it in Z1 apartments (weight 1), Z3 corridors (weight 1) and Z4 platforms (weight 3), so no gameplay or kit code change was needed. This validation checks metadata, not collision simulation. Native foot spans at row63 are [5,16) and [112,123). Binary alpha, palette, bottom anchoring and zero-emission checks pass. Every existing asset passes the checker and all 34 workspace tests pass. Tier 3 is now 48/77; Tier 2 remains 443/450.

The official Main Street, ward and Underline promotional still jobs were attempted. Capture remains blocked by ERR_MODULE_NOT_FOUND for playwright-core. No promotional media was replaced and video exports were not rebuilt. The capture report and ZIP attempt log record this limitation.
