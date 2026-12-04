# 0015. Menus are HTML over the game canvas

- **Status:** Accepted
- **Date:** 2026-12-03

## Context

Players on the GitHub Pages site had no way to change settings, pick a level or reach the editor: everything was a URL option. The game needed a title menu, a pause menu, settings with sliders and toggles, and a levels screen that imports and exports files.

## Decision

Menus are plain HTML elements (`src/ui/menu.js`) in a layer over the canvas, styled to match the game, rather than drawn into the 384 × 216 frame.

- Buttons, sliders and checkboxes are native controls, so the keyboard (arrows, Enter, Esc), the mouse and screen readers work without extra code.
- Importing needs a file picker, which only HTML provides.
- The game frame keeps rendering underneath (dimmed when paused); the menu never touches the renderer.
- Settings, progress and your levels are kept in browser storage (`src/engine/storage.js`).

## Consequences

- Text is drawn by the browser at screen resolution, not in the pixel font. The menus look clean and modern rather than strictly 1990s; their colours and capitals keep them in the game's style.
- Pointer lock is released while a menu is open and requested again on Resume. Browsers refuse it for about a second after Esc, so the game falls back to "click to play".
- When `ui_font_big` and `ui_menu_cursor` art exists, a pixel-drawn menu can still replace this one; the menu's actions and storage would stay.

## Alternatives considered

- **Menus drawn in the canvas with the pixel font:** more authentic, but needs hand-built focus, sliders, text input and accessibility, and still can't open files.
- **A UI framework:** a build step and a dependency for a handful of screens.
