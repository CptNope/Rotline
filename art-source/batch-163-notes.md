# Batch 163 — IV stand with empty drip bag

Adds `prp_ivstand`: a tall rusted steel IV stand with two hooks, one collapsed empty bag, a drip chamber and loose tube, an adjustment knob and a wheeled base. The pole remains continuous at native size. Native canvas is 64×128 and HD is 256×512; both preserve binary transparency and have no emissive pixels.

Created with the built-in image generation tool. The unmodified 887×1774 raw and exact prompt are included. True generated transparency replaces the manifest prompt's magenta background. The reproducible process applies an alpha128 cutoff, crops to [93,15,795,1774], fits with nearest-neighbour into [7,2,50,126] on the fixed native canvas, and quantizes opaque pixels to the non-emissive palette without dithering.

The official HD builder uses the same source, with the crop locked to the complete native-processing bounds so hooks, bag, tube and base remain. Native/HD previews were reviewed on a checkerboard used only for the preview. All 528 prior HD PNGs and all prior HD metadata entries remain unchanged.

Actual AssetStore loading succeeds without placeholders. The manifest already marks the stand as a blocking prop, and existing Z3 ward and surgery kits place it at weight 2 each. No gameplay or kit code change was needed. This validation checks metadata, not collision simulation. Native caster-contact spans at row127 are [8,12), [21,24), [40,43) and [52,56); the central pole is present on every middle row from 50 through 109. Binary alpha, palette, bottom anchoring and zero-emission checks pass. Every existing asset passes the checker and all 34 workspace tests pass. Tier 3 is now 50/77; Tier 2 remains 443/450.

The official ward promotional still and clip jobs were attempted. Capture remains blocked by ERR_MODULE_NOT_FOUND for playwright-core. No promotional media was replaced and video exports were not rebuilt. The capture report and ZIP attempt log record this limitation.
