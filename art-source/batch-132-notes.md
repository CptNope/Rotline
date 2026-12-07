# Batch 132 — ui_ending_bg
Built-in imagegen from the manifest prompt, with the Wallrot palette swatch and the dark lower-third requirement. Prompt and negative preserved in batch-132-prompt.json. Unmodified output is art-source/ui_ending_bg/raw-v1.png.
Processed with whole-image nearest-neighbour sampling to 384×216, nearest normal-palette colour, no dithering, opaque alpha. Fullbright indices excluded. No hand repainting or additional text.
Scene: evac helicopter lifting off from rooftop helipad, rotor wash bending dead grass, quarantine Wall and smoking city, pale dawn. Native and enlarged preview reviewed for rotor/tail clearance and a quiet lower third.
Existing game ending draw branch already blits this asset at (0,0). AssetStore loads it without a placeholder; extracted current upstream branch verified with an in-memory blit. This is not a browser capture.
All existing assets pass; 34 workspace tests pass. Tier 2 now 421/450. UI remains at native resolution; existing HD images, map and index preserved.
Editable processing source, prompt, upstream draw-source snapshot, loading report and validation included. No runtime code changes.

