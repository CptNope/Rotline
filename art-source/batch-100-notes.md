# Rotline art batch 100

Tier 2 prp_campfire: four looping 64x64 campfire frames, with left-curled flame, tall split crest, right-curled flame and a lower central fork. The same stone-ring/log design is registered at a common scale and ground line. This ID already appears in the military-camp Scavenge room kit. No game-code, level, manifest or asset-ID changes.

Built-in image_gen generated one horizontal four-frame strip with the palette swatch as a colour reference. The unmodified original is art-source/prp_campfire/raw.png. Exact prompt, reference role and generated filename: batch-100-prompts.json. All four complete rings and flame tips have source margins; no framing correction was necessary.

Native pipeline: magenta key, shared-scale nearest-neighbour sampling, no-dither palette quantisation, binary alpha and bottom anchoring. Per-cell source bounds are registered using a common maximum-width/height window and lower baseline; individual poses are not stretched to equal flame height. Stones and charred wood remain non-emissive. Warm bright flame pixels use only the orange/yellow/pale fullbright ramp, with native counts 388, 569, 379 and 276. Source transforms, trimmed bounds and placement metadata: batch-100-processing.json. Reproduce with node art-source/batch-100-process.mjs.

Run node tools/hd-match.mjs --only prp_campfire, then node art-source/batch-100-hd-crops.mjs to retain the common registration in the exact source crops. Source scores recomputed using the matcher's neighbour-tolerant method are 0.153, 0.149, 0.149 and 0.143. node tools/build-hd.mjs produces four 256x256 frames. No HD PNG is edited by hand.

Validation: node tools/check-assets.mjs passes; Tier 1 151/151, Tier 2 349/433 (81%), Tier 3 29/76. Workspace npm test passes all 28 tests. Native/HD dimensions, exact palette, binary alpha, bottom anchoring and flame-only emission checks pass. Both versions have four distinct frames and their preview GIFs decode to four frames. The loop and frame strip were reviewed in both resolutions. All 461 pre-existing HD PNGs rebuild byte-identically to baseline ab35dd23e77efc7fb67211331d05ec9a8d6e6ff1; all 443 prior map entries remain unchanged. Detailed results: batch-100-hd-check.json. Existing HD review and seam entries remain outside this batch; generated report is local-only.

The local ZIP includes all native/HD frames, the raw strip, exact prompt, reproducible native/crop scripts, mappings, checks, static strip and looping previews.
