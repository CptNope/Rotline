# Batch 162 — empty rusty wheelchair

Adds `prp_wheelchair`: an empty manual wheelchair with worn dark upholstery, rusted metal tubes, push handles, armrests, large rear wheels, smaller front casters and raised footrest plates. The front-facing silhouette keeps open gaps in the frame. Native canvas is 64×64 and HD is 256×256; both preserve binary transparency and have no emissive pixels.

Created with the built-in image generation tool. The unmodified 1254×1254 raw and exact prompt are included. True generated transparency replaces the manifest prompt's magenta background. The reproducible process applies an alpha128 cutoff, crops to [139,10,1115,1254], fits with nearest-neighbour into [7,2,49,62] on the fixed native canvas, and quantizes opaque pixels to the non-emissive palette without dithering.

The official HD builder uses the same source, with the crop locked to the complete native-processing bounds so the handles, wheels and footrests remain. Native/HD previews were reviewed on a checkerboard used only for the preview. All 527 prior HD PNGs and all prior HD metadata entries remain unchanged.

Actual AssetStore loading succeeds without placeholders. The manifest already marks the wheelchair as a blocking prop, and existing Z3 ward and corridor kits place it at weight 1 each. No gameplay or kit code change was needed. This validation checks metadata, not collision simulation. Native wheel-contact spans at row63 are [9,12), [13,16), [47,50) and [51,54). Binary alpha, palette, bottom anchoring and zero-emission checks pass. Every existing asset passes the checker and all 34 workspace tests pass. Tier 3 is now 49/77; Tier 2 remains 443/450.

The official ward promotional still and clip jobs were attempted. Capture remains blocked by ERR_MODULE_NOT_FOUND for playwright-core. No promotional media was replaced and video exports were not rebuilt. The capture report and ZIP attempt log record this limitation.
