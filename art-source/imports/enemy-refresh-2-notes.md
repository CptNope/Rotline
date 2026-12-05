# Tier 2 and 3 enemy export refresh

Reviewed user-supplied rotline-tier2-enemies (2).zip and rotline-tier3-enemies (2).zip. Together they contain87 runtime frames and12 high-resolution source sheets. All supplied sprites use the manifest's required64x64 canvas, exact Rotline palette and binary alpha.

Accepted57 changed runtime frames:28 for the Spitter and Dog, and29 for the Screamer and fire-bomb Raider. The30 hi-vis/scrubs frames already match the repository. All12 raw source sheets are also unchanged and already committed. Before importing, all99 existing files were verified against the current remote Git tree. New PNG bytes are preserved exactly; no resampling or palette edits were applied during import.

The low resolution is intentional for the384x216 renderer. The revised exports generally widen the occupied silhouette or enlarge collapse poses within the same64px canvas. A64px sprite remains visibly blocky when enlarged; retained source sheets support future reprocessing. No canvas sizes or asset IDs were changed.

All87 frames were reviewed on six enlarged contact sheets, with old/new comparisons for the four changed enemy sets. Every frame has clear side margins. Glowing green zombie eyes and dark human eyes are preserved; fullbright fire remains on the Raider's incendiary effects. The updated Raider death frame4 fixes the previous1px gap above the bottom edge.

Two Dog action frames retain airborne poses: run frame2 and bite frame2 have5px of transparent space beneath the figure. These poses were already airborne in the previous import and are retained as running/pouncing animation stages. Other frames touch the bottom edge. This is recorded explicitly rather than treating every action pose as grounded.

npm run check:assets passed after import. No game code changes or interactive gameplay tests are part of this asset refresh. Progress stays tier1 151/151, tier2 265/422 and tier3 29/76 because these replace existing frames. See enemy-refresh-2-report.json for archive provenance and per-file hashes, bounds and pixel checks.
