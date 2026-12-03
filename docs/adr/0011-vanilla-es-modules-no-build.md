# 0011. Write the game as vanilla ES modules with no build step

- **Status:** Accepted
- **Date:** 2026-12-03

## Context

Rotline is a browser game meant to deploy to GitHub Pages straight from `main`. The renderer is a software raycaster writing into a pixel buffer, so it needs no framework or WebGL library. Tooling (asset build, checks, tests) runs on Node.

## Decision

- Game code is plain JavaScript ES modules in `src/`, loaded by `index.html` with `<script type="module">`. No bundler, no transpiler, no runtime dependencies.
- Shared data code (the palette) lives in `tools/` and is imported by both Node and the browser.
- Tests use Node's built-in test runner (`npm test`). The only dev dependency is `pngjs`, for the asset tools.
- `npm start` runs a zero-dependency static server, because ES modules don't load from `file://`.

## Consequences

- What's in the repo is what runs: deploy is "push to `main`" with Pages pointed at the repo root.
- Engine code runs unchanged under Node, so gameplay is unit-tested headless.
- No TypeScript. JSDoc comments carry the important types.
- If load time ever matters, a bundler can be added later without changing the code.

## Alternatives considered

- **Vite or a similar bundler:** nicer dev server, but a build step and a deploy pipeline for no runtime gain.
- **A game framework (Phaser, three.js):** built for different renderers. A raycaster is a few hundred lines on its own.
