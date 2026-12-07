# Batch 147 — tex_z2_billboard (tier3)
Built-in imagegen blank peeling-paper billboard wall with rusted steel rails. Unmodified raw at art-source/tex_z2_billboard/raw-v1.png. Exact manifest/final prompt in batch-147-prompt.json. No lettering, numbers, pictograms or generated text.
Native64×64: whole-image nearest-neighbour, normal palette0–34, no dithering, opaque; paired opposite edge-rail texels for native tiling. Exact assignments in edge-cleanup.json. Broad blank paper centre reviewed; no glow.
HD256×256 built by official tools from the raw. Automatic seam search selected [0.1,60.2,1194,1249], visibly trimming top/right rails. Saved auto mapping, reviewed the full [0,0,1254,1254] crop and locked that instead; source-match score0.084. All four steel rails/bolts retained. Reproducible crop source in batch-147-hd-crop.mjs/json; auto mapping in auto-hd-match.json.
Official HD seam diagnostic flags this tile(1.92 vs0 native). Reviewed full3×3 HD repeats: the rail colour variation produces the metric, with no gap or alignment jump. Retained the full structural frame rather than the auto crop that removes it. Rejected auto-crop preview is labelled accordingly.
AssetStore loads native without placeholder. HD index lists256×256, exact full-source crop checked. Existing Z2 roadway accent already uses the asset at weight1; no kit edit.
All existing native assets pass;34 workspace tests pass. Tier3 now31/77; Tier2 remains443/450.
All509 pre-existing HD PNGs byte-identical. Removing only this asset's HD map/index entries reconstructs both original metadata blob hashes, proving old entries untouched. Commit adds only this asset's native/HD art, present list entry, HD metadata entry and editable sources.
Previews are asset enlargements and tile repeats, not gameplay captures.

