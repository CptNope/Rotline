# Batch 133 — ui_overlay_gasmask
Generated with the built-in imagegen tool from the manifest prompt plus the clear-centre constraint. The original transparent PNG is preserved unmodified at art-source/ui_overlay_gasmask/raw-v1.png. Exact prompt and tool settings: batch-133-prompt.json.
Processed via whole-image nearest-neighbour to native 384×216, generated-alpha threshold128, neutral palette indices0–4 without dithering. No synthetic transparency shapes or repainted holes. Original alpha gives the two curved lens surrounds and open centre.
Verified transparent region [96,60)–[288,132), both lens centres and actual crosshair location (192,92). Opaque pixels13462, transparent pixels69482 (83.77%). Binary alpha, exact palette, no fullbright pixels.
The existing HUD applies this asset at (0,0) only while gasmask power is active; no runtime changes required. AssetStore and the current upstream HUD condition verified with an in-memory alpha blit: inactive zero calls, active one call, all transparent pixels preserve the underlying view. Upstream source excerpt retained.
Preview mask-gameplay-composite.png is explicitly an offline composite over batch110's real s01_main_street screenshot, resized for layout review, with status bar restored because HUD draws later. It is not a new gameplay capture. Checkerboard preview is also included.
All existing assets pass; 34/34 workspace tests pass. Tier2 422/450. UI stays native; HD files/map/index preserved.

