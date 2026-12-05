# Rotline art batch 91: missing player portraits

Audit of remote main57bfa65ba3edcc9eae4bb776d6a5c7b7d8ae2e9d found only the5 centre health portraits. The HUD also requests10 side-glance health frames and4 special expressions, all absent. This batch fills those14 paths: ui_face_hp_l_f1..5, ui_face_hp_r_f1..5 and ui_face_special_f1..4. Existing centre portraits remain unchanged.

Built-in image_gen edited the existing five-stage source strip twice for left/right gaze, preserving identity and scar side, then generated one four-expression strip using the approved character reference. All3 raw strips are saved unmodified. Exact prompts and reference roles are recorded in batch-91-prompts.json.

Native processing keys magenta, crops shared square cells, downsamples with nearest-neighbour and quantises without dithering to non-emissive palette0..34. For glance frames, native cleanup locks the approved corresponding centre sprite outside the eye pixels, then places the pupil left/right in each visible eye. The swollen viewer-right eye at stages4/5 is retained. This deliberately prevents redraw jitter in the face, injury cues, clothing and scar. All5 left/centre/right triplets differ, with all non-eye pixels identical. Special frames are hurt, grin, eyes-closed dead expression, gas mask, in the exact HUD order. Native eye cleanup is recorded with crop coordinates.

Validation: npm run check:assets passes. Tier1 151/151, tier2 322/422 (76%), tier3 29/76. All19 portraits are32x32, palette-locked and binary-alpha. A focused HUD check drives all15 direction/health combinations and4 special states through Hud.face and asserts the selected file exists. All19 select correctly. Previews reviewed for consistent gaze, progressively damaged identity, readable expressions, closed eyes on death and a recognisable gas mask.

Ran npm run match:hd scoped to all3 new IDs, then npm run build:hd. HUD/UI is explicitly excluded by HD_CATEGORIES, and ADR0017 keeps HUD/menu pixel art at native resolution in both art modes. Consequently no new HD frames or map entries are expected. Every pre-existing assets-hd file rebuilt byte-identically to the remote baseline and none were lost. No hand-edits to HD outputs.

No production code or existing sprite changed. The ZIP includes the14 sprites, original sources, exact prompts, native processing script, HUD check script and report, HD unchanged report, contact sheet with the5 existing centre frames for comparison, and animated gaze preview.

