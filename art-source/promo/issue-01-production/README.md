# WALLROT #1: Day Zero — production sources (originally published as ROTLINE #1)

The issue follows the existing30-panel script in promo/manifest.json and tools/promo-source.mjs. plan.json snapshots all exact issue and reference jobs. No game-code changes are required.

Chosen unlettered art is in promo/comic/issue-01/panels/ and cover.png. All generated source candidates are retained unmodified in art-source/promo/<job>/candidate-NN.png. Character/location sheets are in promo/comic/references/. Font files and SIL Open Font Licenses are in promo/comic/fonts/.

The user explicitly chose one candidate per panel with corrections as needed. The cover and page-one four-candidate requests were already underway before that instruction; all are retained. The final selection is documented in generation-log.json. Targeted edits correct bandana duplication and axe ownership. Morrow is the young, unscarred, dark-haired paramedic throughout this issue; Dana has one red bandana and hands it to Morrow near the end.

One additional hospital-corridor reference attempt was rejected by the image service at input (violence), request97ff746d-812f-4a99-8aec-7ceb5a2af7bd. No image was returned. The accepted hospital building/entrance reference remains in use; completed corridor panels were checked against the script's white tiles, green stripe and fluorescent lights.

## Rebuild

Requirements: Python3, Pillow, ReportLab, pypdf and pypdfium2.

Run from any directory:

    python art-source/promo/issue-01-production/build.py
    python art-source/promo/issue-01-production/validate.py

build.py creates10 page images at2063x3131 (300dpi comic size including bleed), the PDF,30 individual1080x1440 lettered panel slides and two carousel folders (pages1–4 and5–8). All lettering is drawn from the script, separately from the AI art, using Comic Neue Bold; sound effects use Bangers. The logo is the existing native pixel wordmark at a whole-number scale.

validate.py checks all required art, dimensions, script-text coverage and text-box bounds, preflights the10-page PDF with0.125-inch trim/bleed boxes, and renders every PDF page to qa/. validation.json records the result. Generated panels are resampled with Lanczos to print dimensions; the PDF embeds high-quality JPEG page composites. RGB artwork; no CMYK separations or printer-specific ICC profile is claimed.

This delivery is the first comic issue and its reading slides. The separate motion-comic Reel job remains a promotional capture/editing task.


## Layout standard, revision 2

The cover uses a 1990s comic corner box, enlarged native ROTLINE masthead, red issue title, cover lines and a first-issue burst. The back cover is an illustrated house ad. All eight story pages use art to the page edges with black panel borders and narrow gutters. Lettering is composited directly over the illustration; no black lettering header is reserved. layout_v2.py contains the shared print and phone renderer. The original unlettered artwork and script remain unchanged.

Validation now also checks full-frame artwork coverage and over-art lettering for all 60 print and phone panel layouts.

## Art corrections, revision 3

Two targeted built-in image-generation edits correct page 4 panel 3 and page 5 panel 2. The supporting orderly now has a bald crown, grey moustache and glasses so readers cannot confuse him with Morrow. The axe-cabinet panel now shows Morrow's complete bent forearm and blue-gloved fist. Candidate 01 remains preserved for both panels; candidate 02 is selected. Exact edit prompts and visual-review notes are recorded in revision-03.json. Story, lettering and revision-2 layout are unchanged.
