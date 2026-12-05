# Rotline art batch 89

Two Tier 2 props: prp_van (128x64), a straight rear view with both cargo doors open, and prp_cart (64x64), an empty shopping cart overturned on its side. Original unmarked designs, non-emissive materials and no baked floor shadows.

Built-in image_gen produced the two unmodified raw.png sources, committed beside the finished sprites. Exact prompts and input reference roles are in batch-89-prompts.json. The palette swatch was the only input reference for the completed props.

Native pipeline: key magenta, nearest-neighbour fit with side margins and 60px height limit, palette quantisation without dithering, binary alpha and bottom anchoring. Processing coordinates and palette/glow/anchor counts are recorded in batch-89-processing.json. No fullbright colours are used by these props.

HD matcher: van score 0.155 and cart score 0.215, both ok. The automatic builder generated 512x256 and 256x256 exports. Refreshed the local HD map and library from remote main (1745f24e1b1a380d49399dfafbb4d63c62645fbe) before building. Existing map entries were retained. Every pre-existing HD output rebuilt byte-identically to that remote baseline, no baseline files were lost, and only the two new PNGs plus generated index/report changed. No HD image edited by hand.

Validation: npm run check:assets passed, tier1 151/151, tier2 305/422, tier3 29/76. Both native and HD sizes, palette and binary alpha pass. Standard sprites touch the bottom row. Standard/HD preview reviewed for complete silhouettes, blank panels, open doors and visible cart lattice. The HD build retains the baseline's pre-existing seam warnings and review entries.

Service failures: wpk_nailgun was rejected at input (violence), request 161440e5-f1fa-43ea-8944-5f229b6df966; wpk_flamer was rejected at output (illicit), request 1b8db6be-c94a-44bc-b0b1-17e74ed947dc. No images returned for either; both remain pending, with no retry. Exact attempted prompts and rejection metadata retained.

No game code changes in this art commit. The output ZIP includes standard and HD images, original raw sources, exact prompts, processing data, rejection log, reproducible native processing script and comparison preview.

