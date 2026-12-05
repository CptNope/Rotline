# Rotline art batch 94

Two Tier 2 props: prp_tree_dead (64x128), a leafless twisted tree, and prp_corpse_pile (128x64), a heap completely covered by a stained tarp. Both are non-emissive, original unmarked front-facing environmental props.

Built-in image_gen produced original source images. The first tarp source touched the image edges; a targeted framing edit added magenta margins around the full cloth silhouette. Both versions are retained unmodified in art-source/prp_corpse_pile/raw-attempt1.png and raw.png. The accepted tree raw is in art-source/prp_tree_dead/raw.png. Exact generation and framing-edit prompts and reference roles are in batch-94-prompts.json. Generation used the palette swatch only; the edit used its original generated source.

Native pipeline: magenta key, nearest-neighbour fit with side margins, no-dither palette quantisation, bottom anchoring and binary alpha. Maximum placed height is canvas height minus4. The branching tree is width-limited to60x85 while keeping its original proportions; the wide tarp124x36. Low-chroma material uses neutral0..7, other material non-emissive0..34. Both use0 fullbright pixels and touch the bottom row. Source bounds, scale and HD matches recorded in batch-94-processing.json.

HD matcher accepted both: tree0.138, tarp0.135. Automatic builder selected the corrected tarp source, generating256x512 and512x256 exports. All previous map entries retained. Every pre-existing HD file rebuilt byte-identically to remote baselinebc375162973bf418f8803dcf01d65f72cf40e67f; no baseline files lost. Only2 new PNGs plus generated index/report changed. No HD image edited by hand. Existing seam warnings and review entries unchanged.

Validation: npm run check:assets passed; tier1 151/151, tier2 328/433 (76%), tier3 29/76. Remote merge55519205824564da99abdab49a9387fa51d9ff3c added11 intro/title images during this batch. Refreshed the manifest, art bible and agent instructions and reran the asset check; this art commit preserves that merge. Native and HD dimensions, exact palette, binary alpha and zero-fullbright checks pass. Preview reviewed for complete tree branch/root tips, full tarp outline, readable folds and concealed covered forms. Both IDs already appear in appropriate Scavenge zone kits, so no code changes required. The generated HD report is included in the local ZIP only, per the art bible.

ZIP includes native/HD images, all3 raw source images, exact built-in prompts, reproducible native processing script, crop metadata, checks and comparison preview. No game code changed.

