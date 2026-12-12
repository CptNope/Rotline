# Batch 164 — payphone with hanging receiver

Adds `prp_payphone`: a battered metal payphone on a pedestal, with an empty cradle, a receiver hanging to the left on a connected cord, blank keypad buttons, a blank header and dark coin recesses. There is no generated lettering, numbering or branding. Native canvas is 64×128 and HD is 256×512; both preserve binary transparency and have no emissive pixels.

Created with the built-in image generation tool. The unmodified 887×1774 raw and exact prompt are included. True generated transparency replaces the manifest prompt's magenta background. The reproducible process applies an alpha128 cutoff, crops to [32,9,723,1774], fits with nearest-neighbour, quantizes opaque pixels without dithering, then shifts the assembly four native pixels left to centre the pedestal's bottom contact at x31.5. Final placement is [3,2,49,126] on the fixed canvas, retaining clearance for the hanging handset.

The official HD builder uses the same source with its crop locked to the complete native-processing bounds and the pedestal-centred placement. Native/HD previews were reviewed on a checkerboard used only for the preview. All 529 prior HD PNGs and all prior HD metadata entries remain unchanged.

Actual AssetStore loading succeeds without placeholders. The whole native silhouette is connected under 8-neighbour alpha connectivity, including the hanging handset and cord. The manifest already marks the phone as a blocking prop, and existing Z1 storefront and Z4 platform kits place it at weight 1 each. No gameplay or kit code change was needed; this validation checks metadata, not collision simulation. Binary alpha, palette, bottom anchoring and zero-emission checks pass. Every existing asset passes the checker and all 34 workspace tests pass. Tier 3 is now 51/77; Tier 2 remains 443/450.

The official Main Street and Underline promotional still jobs were attempted. Capture remains blocked by ERR_MODULE_NOT_FOUND for playwright-core. No promotional media was replaced and video exports were not rebuilt. The capture report and ZIP attempt log record this limitation.
