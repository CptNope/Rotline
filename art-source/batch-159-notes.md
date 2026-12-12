# Batch 159 — folded city-map pickup

Adds `pkp_map`: an aged three-panel paper city map with sparse grey street blocks, visible fold creases and a muted-red pen route. There is no generated lettering or numbering. Native canvas is 32×32 and HD is 128×128, both with binary transparency and bottom-centre anchoring. The bright paper edge is non-emissive, matching the manifest's glow:false flag.

Created with the built-in image generation tool. The unmodified 1254×1254 raw and exact prompt are included. True generated transparency replaces the manifest prompt's magenta background. The reproducible process applies an alpha128 cutoff, crops to [19,693,1229,1254], fits with nearest-neighbour into [1,18,30,14] on the fixed native canvas, and quantizes opaque pixels to the non-emissive palette without dithering.

The official HD builder cuts the complete paper silhouette from the same source, with the crop locked to the native processing bounds. Native/HD previews were reviewed on a checkerboard used only for the preview. All 524 prior HD PNGs and all prior HD metadata entries remain unchanged.

Actual AssetStore loading succeeds without placeholders. The existing pickup definition already reveals the automap, and Scavenge includes the map in its rare-item table at weight 3. No gameplay or kit code change was needed. Binary alpha, palette, bottom anchoring and zero-emission checks pass. Every existing asset passes the checker and all 34 workspace tests pass. Tier 3 is now 46/77; Tier 2 remains 443/450.

The official Scavenge promotional still job was attempted. Capture remains blocked by ERR_MODULE_NOT_FOUND for playwright-core. No promotional media was replaced and video exports were not rebuilt. The capture report and ZIP attempt log record this limitation.
