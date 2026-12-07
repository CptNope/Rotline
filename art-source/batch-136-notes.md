# Batch 136 — int_terminal
Built-in imagegen base preserved unmodified at art-source/int_terminal/raw-v1.png. Prompt, manifest job and reference in batch-136-prompt.json.
Native64×64, opaque, nearest-neighbour downsample, palette quantisation without dithering, green-only fullbright emission, paired concrete-edge cleanup. Blank screen field cleaned to a flat dark green (g1) so no letters, marks or pseudo-code are baked into the art.
Both native frames drawn from native-base.png. Hand-authored green scanline moves from y20 to y35 across x15–48; exact68 frame2 pixel edits in scanline-edits.json. No pixels of housing, screws, keys, wall or screen rim change. Each frame155 green fullbright pixels; no orange/amber emission.
Permanent blank centre [16,24)–[48,32). The supplied scene has no text. Manifest reserves terminal lettering for runtime.
AssetStore loads both frames without placeholders. Automatic frame selection at2fps verified at t0,0.5,1.0; this matches current wall renderer's ordinary texture animation rate. No game code changed. Preview GIF is a native frame enlargement, not a gameplay capture.
All existing assets pass;34 workspace tests pass. Tier2 430/450.
Scoped HD matcher and builder run; current tools exclude category levels, so terminal uses native fallback. Existing509 HD PNGs and map/index unchanged. Full-size raw and all editable processing inputs retained for later HD tooling support.

