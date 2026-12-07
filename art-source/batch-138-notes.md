# Batch 138 — prp_rubble
Built-in imagegen sprite. Original unmodified generation raw-v1.png preserved. Targeted built-in edit repaired cropped base ends without replacing the source; selected raw-v2.png also preserved unmodified. Exact prompts and manifest job in batch-138-prompts.json.
Native128×64: whole-canvas nearest-neighbour sampling, magenta key before palette quantisation, normal palette0–34 without dithering, binary alpha. No native repainting or synthesized outline. Bounds [2,2]–[125,63]: clear side margins, rebar tips inside top, heavy base on bottom row. No fullbright pixels.
Front-facing wide pile of concrete slabs and bent rusty rebar. Reviewed on light/dark/checkerboard previews. Both high-resolution sources retained.
AssetStore loads one real frame with alpha and no placeholder. Manifest marks it as a blocking prop. Current Scavenge kits already use it in Z2 wreck field, Z4 tunnel and Z7 overgrown street; verified exact weights, no kit edit needed.
All existing assets pass;34 workspace tests pass. Tier2 now432/450.
Scoped HD matcher and builder run. Current tools omit category levels, so rubble uses native fallback. Existing509 HD PNGs plus map/index unchanged. No runtime code changes.

