# Rotline art batch 73

Six Warden boss sprites: idle (2 frames) and walk (4 frames), 160x160 transparent PNGs. Original approved commander identity, fungus placement, pale hand on viewer-left and complete rotary gun arm on viewer-right.

Both boots remain grounded during idle. Walk has viewer-left support in frames 1–2 and viewer-right support in frames 3–4. The initial fourth pose repeated frame 2; a targeted image edit corrected its lower-body phase. Native processing uses original walk cells 1–3 and corrected cell 4. walk-initial-raw.png and walk-raw.png are the complete, unmodified generation outputs.

Nearest-neighbour conversion uses shared scale within each strip, exact palette colours without dithering, binary alpha, and bottom anchoring. Two eye highlights are restored from source connected components. Only the green eyes use fullbright; fungus, uniform and equipment remain non-emissive.

Validation: npm run check:assets passed. Tier 1 151/151, tier 2 207/422, tier 3 29/76. Both idle boots and the intended supporting foot in each walk frame are checked. Contact sheet reviewed; GIF frame counts verified (idle 2, walk 4).

Warden now has 6/16 frames. Fire (3), pain (1) and death (6) remain.
Prompts preserve the exact built-in image_gen instructions. Previews are viewing aids, not runtime assets.

