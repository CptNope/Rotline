# Rotline art batch 90

Tier 2 props: prp_barrel_toxic_f1/f2, a two-frame glowing leak loop, and prp_cone, a worn traffic cone. All standard frames are64x64; all generated HD frames are256x256.

Built-in image_gen produced one two-cell barrel strip and one cone image. Unmodified raws are retained in art-source/prp_barrel_toxic/raw.png and art-source/prp_cone/raw.png. Exact prompts and reference roles are in batch-90-prompts.json. The existing plain barrel raw was a style/proportion reference; the palette swatch was the cone's only reference.

Native pipeline: key magenta, use a shared bounding box/scale for the barrel cells, nearest-neighbour resize, quantise to non-emissive palette except saturated green ooze, bottom-anchor with binary alpha. Barrel height56px, cone height60px within64px canvases. The second barrel frame's non-ooze pixels were stabilised against the first:217 pixels, while26 final pixels change around the drip/puddle and none change above native row52. This keeps the drum body still. Green fullbright pixels:24 then11; cone uses0. Per-frame source coordinates, scale, bottom counts and HD matches are recorded in batch-90-processing.json.

HD matches all ok: barrel0.123/0.122, cone0.139. Automatic build from raw sources generated all three256x256 frames. Existing map entries were retained. Every existing HD file rebuilt byte-identically to remote baseline cfd5a519ec9a2f097332c6e936854046f123329e. Only3 new HD PNGs plus generated index/report changed; no baseline file lost. No HD image edited by hand. Pre-existing seam warnings and review entries remain unchanged.

Validation: npm run check:assets passed; tier1 151/151, tier2 308/422, tier3 29/76. All native and HD frames pass dimensions, exact palette and binary alpha. Standard frames touch the bottom row. Side-by-side preview reviewed for readable blank props, complete silhouettes and the changing green puddle.

The output ZIP includes original raw sources, native/HD PNGs, exact built-in prompts, native processing script, metadata, standard/HD comparison and animated barrel preview. No game code changes.

