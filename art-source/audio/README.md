# Audio sources

The music and sound effects in `assets/audio/` were generated locally with ComfyUI from the
descriptions in [`audio.yaml`](audio.yaml), then cleaned up for the game:

- **Music** (`music_title`, `music_Z1` to `music_Z7`): ACE-Step 1.5 turbo. Each track follows its
  zone's tempo, key and mood from `src/audio/synth.js` (`MUSIC`). Trimmed, levelled to a -1 dB peak,
  and looped: the last 4 seconds are blended into the start, so the game's looping has no seam.
- **Sound effects** (named after `SOUNDS`): Stable Audio 3 Small SFX. Silence trimmed, short
  fades, levelled to about -16 dB.

`sounds.json` lists them; the game loads them over its synthesized sounds (see AGENTS.md,
Sound). Anything not listed (pickups, UI blips, stingers, the combat music layer) stays
synthesized. To drop a sound, remove its line from `sounds.json`.

To regenerate or redo a sound: `audio.py` in the ComfyUI sprite tools
(`python audio.py all audio.yaml --only pistol music_Z3`) makes a new take, cleans it and copies
it into the game. Check each model's licence page before shipping.
