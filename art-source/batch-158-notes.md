# Batch 158 — night-vision goggles pickup

Adds `pkp_nightvision`: compact charcoal/olive binocular goggles with a folded strap and one green lens glint. Native canvas is 32×32; HD is 128×128. Both preserve binary transparency and the bottom-centre pickup anchor. The existing game definition grants night vision for 60 seconds and Scavenge already includes the item in its rare table at weight 4; no gameplay or kit code change was needed.

Created with the built-in image generation tool. The unmodified 1254×1254 raw and exact prompt are included. True generated transparency replaces the manifest prompt's magenta backdrop. The reproducible process applies an alpha128 cutoff, crops to source bounds [26,598,1227,1254], fits with nearest-neighbour into [1,16,30,16] on the fixed native canvas, quantizes opaque pixels to the non-emissive palette without dithering, then restores a single fullbright green glint at [15,27].

The official HD builder cuts the complete alpha-bounded goggles and strap from that same source. The crop is locked to the native processing bounds and glowPalette is [38], so the emitted highlight remains green. Native/HD previews were reviewed on a checkerboard that exists only in the preview. All 523 prior HD PNGs and all prior HD metadata entries remain unchanged. The newer upstream game-code changes are preserved by committing only the asset and its supporting files.

Actual AssetStore loading succeeds without placeholders. Binary alpha, palette, bottom anchoring, native one-pixel glint and HD lens-confined glow checks pass. Every existing asset passes the checker and all 34 workspace tests pass. Tier 3 is now 45/77; Tier 2 remains 443/450.

The official Scavenge promotional still job was attempted. Capture remains blocked by ERR_MODULE_NOT_FOUND for playwright-core. No promotional media was replaced and video exports were not rebuilt. The capture report and ZIP attempt log record this limitation.
