# Batch 114 — native nail and tracer

Completed the two Tier 2 hand jobs `fx_nail` and `fx_tracer`, each 16×16. The manifest explicitly requests hand-drawn native sprites for these tiny effects. No AI generation or generated raw was used; the editable pixel grids are the authoritative sources.

The nail is a side-view steel fastener with a flat head, narrow shaft and tapered point. It uses neutral indices 0, 2, 3, 4 and 5, with an upper highlight and darker underside. It has 33 opaque pixels and no emissive pixels. The tracer is a short tapered light streak using fullbright orange, yellow and pale-yellow indices 35–37. All 20 of its opaque pixels are emissive.

Edit `fx_nail/source-grid.txt` or `fx_tracer/source-grid.txt`, then run `node art-source/batch-114-process.mjs`. Every source row is exactly 16 characters; `.` means transparent. The shared symbol-to-palette mapping is recorded in `batch-114-processing.json`. The original manifest instructions are preserved in `batch-114-brief.json`. Exports use exact palette colours, binary alpha and no resampling or dithering.

These hand jobs intentionally stay at native resolution. The normal matcher and HD builder were run; neither asset is added to the HD map or index, and no synthetic high-resolution raw is fabricated. All 507 previous HD PNGs, the HD index and all 488 HD-map entries remain byte-for-byte unchanged.

Validation: native asset checker and all 34 workspace tests pass. `batch-114-loading.mjs` confirms that the workspace engine AssetStore loads both real native textures with no placeholders and the correct emission masks. The batch check verifies dimensions, exact palette, binary alpha, clear margins and intentional native-only handling. Enlarged previews were inspected on dark and light backgrounds. No engine, level or press-media changes.

Tier 2 now has 393/433 frames (91%).
