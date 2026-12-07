# Batch 148 — hospital observation window

Adds `tex_z3_window`: a hospital observation window with faint empty beds and an IV stand behind opaque dark glass. The existing Z3 ward kit already references it at weight 2; no code change was needed.

Generated with the built-in image generation tool. Both unmodified 1254×1254 source images and the exact prompts are preserved. Raw v1 had the wrong tile grid and stripe height. Raw v2 corrects these to match the hospital wall and is the active source.

The reproducible native process uses nearest-neighbour reduction to 64×64, exact normal-palette quantization without dithering, and 252 perimeter texels from the existing hospital wall for adjacency. Glass is painted opaque; there are no glow pixels or transparent openings.

The standard scoped HD matcher selected raw v2 with crop [5,0,1254,1254]. Visual review confirmed the complete window and rim remain inside this crop. The 256×256 HD image and native/HD tiled previews were reviewed. All 510 previous HD PNGs and all previous HD metadata entries are unchanged.

Validation: every existing asset passes the asset checker, all 34 workspace tests pass, and the actual AssetStore loads the hospital wall and window without placeholders. Tier 3 is now 32/77; Tier 2 remains 443/450.
