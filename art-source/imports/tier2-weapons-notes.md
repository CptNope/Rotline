# Tier 2 weapons import

Imported from user-supplied rotline-tier2-weapons.zip without modifying any PNG bytes.

38 runtime frames complete five manifest assets: double-barrel shotgun (9), rifle (9), nailgun (7), flamethrower (7) and pipe bomb (6). Five original sheet-raw.png images are retained under their corresponding art-source folders. assets/present.json is refreshed through the asset checker.

Checks passed: exact manifest paths and frame counts, 192x128 canvases, all opaque pixels in the40-colour palette, alpha only0/255, no empty frames, no side-edge clipping, bottom anchoring for every non-flash frame, and fullbright-only flash overlays. No existing runtime assets were replaced. Each imported PNG was compared byte-for-byte by SHA256 after copying.

All38 frames were visually reviewed on contact sheets. Weapons and hands remain visible during reloads; the pipe-bomb throw ends with empty hands. Fullbright colours appear on flashes/flames/fuse effects rather than weapon bodies. The blue pilot light uses the cold-blue palette ramp, so those blue pixels are distance-shaded; the palette has no blue fullbright colour. These supplied colours were preserved.

npm run check:assets passes: tier1 151/151, tier2 255/422 (60%), tier3 29/76. The existing manifest and weapon animation state mappings already cover these assets; no game code changes were needed. No interactive gameplay test was performed for this import.

See tier2-weapons-report.json for per-file hashes, bounds, pixel counts and archive provenance. The archive's install text was reviewed as supplied documentation; no scripts from the archive were executed.
