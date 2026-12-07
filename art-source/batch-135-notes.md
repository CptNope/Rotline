# Batch 135 — int_alarm
Built-in imagegen base frame saved unmodified as art-source/int_alarm/raw-v1.png. Prompt and exact manifest job in batch-135-prompt.json.
Native64×64 opaque texture; whole-image nearest-neighbour sampling, palette quantisation without dithering, warm emission confined to lens, paired opposite-edge concrete cleanup. No generated text.
Second frame authored from the first by darkening only the red lens pixels. Lens-edit-mask.png and lens-edits.json preserve the precise463 pixel edits. Wall, housing, screws, rust and silhouette identical. Frame1 has20 fullbright warm pixels; frame2 zero.
Runtime discovery: World constructor fixes alarm walls to frame index1 when off. setAlarm(true) selects automatic animation (-1), setAlarm(false) restores index1. Accordingly frame2 must be unlit. Actual extracted upstream initial-state and setAlarm code verified with the AssetStore; alarm activation also wakes enemies.
All existing assets pass;34 workspace tests pass. Tier2 now428/450.
Current HD tools exclude category levels (this asset's category). Scoped matcher/builder run; this alarm remains native in both art modes. Existing509 HD PNGs plus map/index unchanged. Full-size source retained.
Preview GIF deliberately uses350ms per state for inspection, not a gameplay capture or a runtime-speed demonstration. Frame-sheet and3×3 tile previews included.

