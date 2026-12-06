# Batch 125 — repair biohazard source and cursor arms

Restored the missing lower-right crescent arm in the turned source symbol, rebuilt both 16 × 16 game frames, and fixed sampling at the first frame's right edge.

The active source is now `ui_menu_cursor/raw-v2.png`, an unmodified 1774 × 887 imagegen edit of the original source. The original `raw.png` is retained unchanged. The exact correction prompt and source selection are in `batch-125-prompts.json`. The repaired source arm occupies an area that was missing in the original: the review rectangle (1510,520)–(1610,690) contains 6,700 amber pixels in v2 and zero in v1.

`batch-123-process.mjs` now samples BOTH corrected source cells directly at one shared scale, with distances measured between extreme pixel centres. This retains the repaired turned pose and avoids clipping the first frame's rightmost tip. Rebuild with `node art-source/batch-123-process.mjs`. The updated 16-row inspection grids and processing report are committed alongside the repair. The first frame has 36 amber / 112 opaque pixels; the turned frame has 40 amber / 101 opaque pixels. Both keep a one-pixel clear canvas margin, the same two palette colours (Night 0 and hazard amber 36), and binary alpha.

Run `python art-source/batch-125-check.py` for the source/native regression checks. It verifies the restored source arm, the repaired amber tip at native (13,9) and (13,10) in frame 1, and (12,9) in frame 2, plus canvas, palette, alpha and margins. The original batch-123 notes are marked as superseded for the current source and measurements.

All existing assets pass the checker and all 34 local workspace tests pass. The existing cursor loading/strip check was rerun on the corrected exports: both real textures load without placeholders, the upstream skin's 32 × 16 PNG strip matches the native frames, and frame wrapping remains correct. Menu timing is still 180 ms per frame. These are offline art/integration checks, not browser captures.

The HD matcher and builder were run during the repair; UI remains native. All 509 prior HD PNGs, the index and map are unchanged. The present list and progress counts are unchanged (Tier 2 406/450). No engine, level, logo, panel or other art changes.

