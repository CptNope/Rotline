# Batch 137 — prp_radio
Built-in imagegen sprite preserved unmodified at art-source/prp_radio/raw-v1.png. Exact manifest job, final prompt and palette reference in batch-137-prompt.json.
Native64×64 sprite processed with magenta key before palette quantisation, whole-image nearest-neighbour sampling, no dithering and binary alpha. Normal palette0–34 plus green38 only for the dial. No hand repainting or synthetic outline. Opaque bounds [6,2]–[57,63]; centred, antenna clear at top, crate touches bottom.
Green dial is blank: no lettering, numbers, insignia or symbols. 33 fullbright green pixels, all confined to the dial. Transparent pixels throughout handle opening and outside silhouette. Reviewed on light/dark/checkerboard previews.
AssetStore loads one real frame with alpha and no placeholder. Manifest marks it as a blocking prop. Current upstream Scavenge kits already reference radio in Z5 yard, Z6 barracks and Z6 command centre; no kit edit needed. Checked those exact references.
All existing assets pass;34 workspace tests pass. Tier2 now431/450.
Scoped HD matcher and builder run. Current tools omit category levels, so this radio uses native fallback. Existing509 HD PNGs plus map/index unchanged. Full-resolution raw and processing source preserved for later HD tooling support.

