# 0021. Dress the HTML menus in the game's UI art

- **Status:** Accepted
- **Date:** 2026-12-06
- **Builds on:** [ADR 0015](0015-html-menus-over-the-canvas.md), [ADR 0010](0010-placeholder-art.md)

## Context

[ADR 0015](0015-html-menus-over-the-canvas.md) made the menus HTML over the canvas and left a door open: once `ui_font_small` and `ui_menu_cursor` existed, a pixel-drawn menu could replace them. The font sheet is now drawn. The menus still looked like a clean web page in a monospace font next to a hand-drawn status bar, and the asset list had no art for them beyond the cursor, which nothing used.

Redrawing the menus in the canvas would cost what ADR 0015 avoided: hand-built focus, sliders, text input, file picking and screen-reader support.

## Decision

Keep the menus HTML and dress them in art from the asset list (`src/ui/skin.js`):

- **Frames are nine-slice art.** `ui_panel` (8 px border), `ui_button` (4 px; idle, chosen, switched on) and `ui_slider` (3 px) become CSS `border-image`s; `ui_slider_knob`, `ui_checkbox` and the two-frame `ui_menu_cursor` become backgrounds. All are drawn at 2× (3× on screens at least 1100 × 1000) with no smoothing.
- **Labels are set in the pixel font** (`ui_font_small`, or the built-in 3 × 5 font until it exists): headings, buttons, labels, table keys and slider values. Each word is a mask over the element's text colour, so the chosen button's label turns dark on amber through CSS. The original words stay in the page, hidden visually, for screen readers. Sentences (hints, the story, descriptions) stay in the browser's font.
- **The title has no panel:** its buttons stand on the scene under the logo, in two columns on short screens.
- **Screens get their pictures:** the level-complete tally is drawn on a `ui_panel` over `ui_intermission_bg`; the ending shows `ui_ending_bg` once it exists; the touchscreen buttons show `ui_icons_touch`.
- Every piece has a placeholder, so this is the look with zero PNGs too. `?plainmenus` shows the undressed HTML.

## Consequences

- The menus match the HUD and keep everything ADR 0015 bought: keyboard, pad, touch, screen readers, file import.
- Text in input boxes (the Scavenge seed) stays in the browser's font.
- Word masks are made once per word and kept; a screen builds in a few milliseconds.
- Nine-slice art has to keep its border widths and flat centres exactly ([ART_BIBLE.md](../ART_BIBLE.md#menus-and-ui)); a generation that drifts needs cleaning by hand before it's usable.

## Alternatives considered

- **Draw the menus in the canvas:** the most authentic look, at the cost of rebuilding every control ADR 0015 got for free.
- **A web font made from the sheet:** browsers can't load a font from pixels without a font file, and building one needs a toolchain this project doesn't have.
- **Leave them as they were:** the one part of the game that didn't look like the game.
