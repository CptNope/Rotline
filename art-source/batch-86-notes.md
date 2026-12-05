# Rotline art batch 86

Three32x32 pickups completed: fuel tank, charcoal gas mask with twin filters and yellow keycard.

Two new unmodified image_gen outputs are retained in the fuel/mask art-source folders. The keycard is a native recolour of the finished red keycard, following its manifest instructions. art-source/pkp_key_yellow/source-key-red.png preserves the exact original PNG used.

Fuel/mask conversion keys magenta, fits within30x28px, downsamples with nearest-neighbour, quantises without dithering and bottom-anchors with binary alpha. Each gets exactly one fullbright glint. Low-chroma mask pixels use neutral0–7 to retain charcoal rubber and dark lenses; other materials are non-emissive.

The keycard changes only139 opaque pixels of red palette index25 (#8C1C1E) to muted yellow/ochre index13 (#E0B46A), matching the same stripe mask used for the existing blue card. Every pixel position, alpha value, other colour and original glint remains unchanged. It is not resized or regenerated.

The attempted single pipe-bomb pickup was rejected by image service: moderation_blocked, input stage, category violence, request2daa5a4d-e83a-4c6b-9e74-1632b468f549. No image was returned, no replacement request was made, and that asset remains pending. The related three-pack icon was not attempted. Exact attempted prompt and rejection details are retained in batch-86-prompts.json and batch-86-rejections.json. These are service-reported categories, not a claim about policy.

Validation: npm run check:assets passed; tier1 151/151, tier2 298/422, tier3 29/76. All final pickups match the palette/canvas/alpha rules; fuel/mask bottom anchoring and single-glint counts are checked. Keycard recolour asserts139 changed stripe pixels. Native preview reviewed for complete collar/filters and readable yellow stripe.

Exact generation prompts and recolour instructions are saved. No game code changed. Previews are enlarged viewing aids.

The high-resolution pipeline landed on main during this batch. Per the updated AGENTS.md, npm run match:hd was run for the two new generated pickups and npm run build:hd rebuilt the set. Fuel/mask matched with scores0.158/0.153 (both ok); the yellow card derives from the existing high-resolution red-card base. All three have128x128 exports with exact palette colours and binary alpha, reviewed beside the32x32 versions. Existing matcher entries marked to check were left unchanged. All pre-existing high-resolution PNGs rebuilt byte-identically to the remote baseline; only these3 PNGs, generated index/report and the two new map entries are added/updated. No generated HD image was edited by hand.

