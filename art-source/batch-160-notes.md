# Batch 160 — dented blue street mailbox

Adds `prp_mailbox`: an unbranded blue mailbox with a rounded roof, dark slot, closed blank access door, small lock, chipped paint and restrained rust. Both feet share the native bottom baseline. The slot is opaque painted darkness, not a transparent opening. Native canvas is 64×64 and HD is 256×256; both preserve binary transparency and have no emissive pixels.

Created with the built-in image generation tool. The unmodified 793×1983 raw and exact prompt are included. True generated transparency replaces the manifest prompt's magenta background. The reproducible process applies an alpha128 cutoff, crops to [11,234,781,1983], fits with nearest-neighbour into [18,2,27,62] on the fixed native canvas, and quantizes opaque pixels to the non-emissive palette without dithering.

The official HD builder uses the same source, with its crop locked to the complete native-processing bounds so the roof and feet remain. Native/HD previews were reviewed on a checkerboard used only for the preview. All 525 prior HD PNGs and all prior HD metadata entries remain unchanged.

Actual AssetStore loading succeeds without placeholders. The manifest already marks the mailbox as a blocking prop and the Z1 street kit already places it at weight 1. No gameplay or kit code change was needed. This validation checks the metadata, not collision simulation. Native foot spans at row63 are [18,24) and [39,45). Binary alpha, palette, bottom anchoring and zero-emission checks pass. Every existing asset passes the checker and all 34 workspace tests pass. Tier 3 is now 47/77; Tier 2 remains 443/450.

The official Main Street promotional still and clip jobs were attempted. Capture remains blocked by ERR_MODULE_NOT_FOUND for playwright-core. No promotional media was replaced and video exports were not rebuilt. The capture report and ZIP attempt log record this limitation.
