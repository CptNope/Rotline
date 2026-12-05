# Rotline art batch 74

Four Warden boss sprites: fire (3 frames) and pain (1 frame), 160x160 transparent PNGs. Original approved identity, fungus placement and viewer-right rotary arm are retained.

The attack uses a braced spin-up followed by two compact muzzle flashes. Both boots stay grounded in all three attack frames and the recoil pose. The pain frame tilts the upper body and draws in the pale hand while retaining the complete gun arm.

Processing uses nearest-neighbour, shared scale within the attack strip, exact palette colours without dithering, binary alpha and bottom anchoring. Two source eye highlights are restored at native resolution. Eyes alone use the two green fullbright colours. Warm fullbright is restricted to bright muzzle pixels in the viewer-right muzzle area of fire frames 2–3; clothing, metal and fungus remain non-emissive. Flash pixel counts are 0,49,51; pain has none.

Validation: npm run check:assets passed; tier 1 151/151, tier 2 211/422, tier 3 29/76. Both grounded boots are asserted per frame. Contact sheet reviewed against the existing idle; decoded attack GIF has 3 frames.

Warden now has 10/16 frames. Death (6) remains.
Sources are unmodified built-in image_gen outputs; prompts.json preserves exact generation prompts. Preview animations are viewing aids, not runtime assets.

