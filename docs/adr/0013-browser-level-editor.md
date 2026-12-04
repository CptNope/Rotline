# 0013. A browser level editor that shares the engine, the level format and the level checks

- **Status:** Accepted
- **Date:** 2026-12-03

## Context

Main Street and The Overpass were written by hand as JSON, The Overpass through a one-off script. That works for two levels but not for five more: placing things by coordinate is slow, mistakes only show up in play, and every change to a trigger means reading coordinates off a grid. [ADR 0007](0007-shared-level-file-format.md) already fixed the file format; this decides how levels get made.

## Decision

- **A page in the repo, not a separate app.** `editor/index.html` and `src/editor/` run from the same dev server and import the engine's own modules: the asset store (so palettes show the real art, or placeholders), the marker list and the trigger action list. There's no second copy of anything the game knows.
- **One set of level checks.** `src/engine/validate.js` holds every rule a level must meet. The editor shows its results live and `tests/levels.test.mjs` fails on its errors, so a level that passes in the editor passes CI, and the reverse.
- **The model is separate from the UI.** `src/editor/model.js` has no DOM code, so loading, editing, undo and saving are unit-tested in Node.
- **Saving keeps the hand-written layout.** The editor writes the legend-and-rows form, reuses the legend characters a file already has, and puts one row, thing or action per line. Loading and saving an untouched level gives the same file, so diffs show only what changed and hand edits stay possible.
- **Playtest runs the real game.** The editor puts the level in browser storage and opens `index.html?level=@editor`; there's no separate preview renderer to drift from the game.
- **Saving uses the File System Access API** where the browser has it (Chrome, Edge) and falls back to a download.

## Consequences

- New levels are built in the editor, and Z3 onward should be much quicker to make and to change.
- New level rules go in `validate.js` once and reach both the editor and the tests.
- Saving straight into `levels/` works only in Chromium browsers; elsewhere you move the downloaded file.
- Playtest needs browser storage. It fails with a message where storage is turned off.
- A new level still has to be added to `levels/index.json` by hand (the editor prints the line).

## Alternatives considered

- **An existing tile editor (Tiled, LDtk)** with an exporter: no triggers, no first-person playtest, and a second format to keep in sync.
- **Keep generating levels with scripts:** fine for the procedural generator, poor for scripted, hand-tuned campaign levels.
- **Editing inside the running game:** mixes editor code into the shipped game for no gain.
