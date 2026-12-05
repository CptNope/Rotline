// Rotline promotional art: source of truth for the press kit, social media and the comic.
//
// `npm run build:promo` expands it into:
//   promo/manifest.json   every job: its format, prompt, references, copy and output path
//   docs/PROMO_PROMPTS.md every prompt and every line of copy, in reading order
//
// Direction lives in docs/PRESS_KIT.md and docs/COMIC_BIBLE.md; this file is the data.
//
// Job kinds
//   generate  the image AI makes it (prompt below); then it's finished by hand
//   derive    made from another job's finished image (reframe, crop, add the logo)
//   export    made by `npm run promo:export` from existing game art (integer upscale)
//   capture   a real screenshot or video from the game (never AI)
//   layout    assembled in a layout tool from other jobs, screenshots, game sprites and copy
//   hand      drawn or lettered by hand
//
// Text is never put in a prompt: the image AI can't spell. Every headline, caption and
// speech balloon is in `copy` or a panel's `dialogue`, and is lettered afterwards.

// ------------------------------------------------------------------ brand
export const BRAND = {
  name: 'ROTLINE',
  url: 'https://cptnope.github.io/Rotline/',
  tagline: 'Cross the dead city. Reach the wall.',
  taglines: [
    'Cross the dead city. Reach the wall.',
    'Eleven years after the Rot, the last evac flies tonight.',
    'A 1990s-style zombie shooter. Free in your browser.',
    'Extract, or go deeper?',
  ],
  // From the game palette (tools/palette.mjs). Promo pixel art uses only the 40 game colours.
  colours: [
    ['Night', '#0B0A0C', 'backgrounds, letterbox bars'],
    ['Concrete', '#45434D', 'panels, frames'],
    ['Bone', '#F2ECE0', 'body text on dark'],
    ['Sodium', '#FFD25A', 'headlines, calls to action'],
    ['Fire', '#FF9A2E', 'accents, highlights'],
    ['Rot green', '#3BFF6A', 'eyes, glow, the logo drip; use sparingly'],
    ['Blood', '#C03028', 'warnings, the bandana, sale tags'],
    ['Rust', '#6E3A1F', 'secondary panels'],
  ],
  fonts: {
    pixel: 'Headlines on pixel art: an openly licensed pixel font at a whole-number scale (Press Start 2P, SIL Open Font License), or the game\'s own 8 × 8 font sheet (assets/ui/ui_font_small.png) scaled ×5.',
    body: 'Body copy, press release and fact sheet: a plain sans (Inter or Source Sans 3, both SIL OFL).',
    comicDialogue: 'Comic dialogue and captions: Comic Neue Bold (SIL OFL), all capitals, or a licensed lettering font.',
    comicSfx: 'Comic sound effects: Bangers (SIL OFL), hand-distorted, in Fire or Rot green with a black outline.',
  },
};

// ------------------------------------------------------------------ formats
// Pixel-art formats: `canvas` is the art's real size in game pixels; `scale` blows it up
// with nearest-neighbour to the platform's `size`. One promo pixel is the same chunk as one
// game pixel on a 1080p screen (384 × 216 × 5 = 1920 × 1080).
// `safe`: margins in output pixels that platform buttons and captions cover: keep text,
// faces and the logo inside. `center`: a centred box that must hold them instead.
const fmt = (name, size, canvas, scale, extra = {}) => ({ name, size, canvas, scale, ...extra });
export const FORMATS = {
  wide: fmt('Landscape 16:9 (screenshots, press, trailer frames)', [1920, 1080], [384, 216], 5),
  ig_portrait: fmt('Instagram feed and carousel 3:4', [1080, 1440], [216, 288], 5, { safe: { top: 150, bottom: 150, left: 60, right: 60 } }),
  feed_45: fmt('Facebook feed and Meta ads 4:5', [1080, 1350], [216, 270], 5, { safe: { top: 190, bottom: 270, left: 40, right: 40 } }),
  square: fmt('Square 1:1 (Facebook carousel, avatar art)', [1080, 1080], [216, 216], 5),
  vertical: fmt('Reels, Stories, TikTok, Shorts 9:16', [1080, 1920], [216, 384], 5, { safe: { top: 250, bottom: 340, left: 60, right: 60 } }),
  yt_thumb: fmt('YouTube thumbnail', [1280, 720], [256, 144], 5, { safe: { top: 0, bottom: 90, left: 0, right: 200 } }),
  yt_banner: fmt('YouTube channel banner', [2560, 1440], [512, 288], 5, { center: [1546, 423] }),
  x_post: fmt('X post image 16:9', [1600, 900], [320, 180], 5),
  x_header: fmt('X profile header', [1500, 500], [300, 100], 5, { safe: { top: 0, bottom: 150, left: 300, right: 0 } }),
  fb_link: fmt('Facebook link preview', [1200, 630], [240, 126], 5),
  fb_cover: fmt('Facebook page cover (desktop shows 820 × 312, mobile 640 × 360 of an 820 × 360 design)', [1640, 720], [328, 144], 5, { center: [1280, 624] }),
  itch_cover: fmt('itch.io cover', [630, 500], [126, 100], 5),
  itch_banner: fmt('itch.io page banner', [1920, 640], [384, 128], 5),
  // Steam, for later: the 2024 capsule sizes. Logo legible at the smallest size; no other text.
  steam_header: fmt('Steam header capsule', [920, 430], [184, 86], 5),
  steam_small: fmt('Steam small capsule', [462, 174], [154, 58], 3),
  steam_main: fmt('Steam main capsule', [1232, 706], [616, 353], 2),
  steam_vertical: fmt('Steam vertical capsule', [748, 896], [187, 224], 4),
  steam_library: fmt('Steam library capsule', [600, 900], [120, 180], 5),
  steam_hero: fmt('Steam library hero (no logo)', [3840, 1240], [768, 248], 5),
  // Comic: not pixel art, so no canvas. Print page with bleed at 300 dpi.
  comic_page: { name: 'Comic page (US comic, 6.625 × 10.1875 in trim, 0.125 in bleed, 300 dpi)', size: [2063, 3131], live: [1838, 2906] },
  comic_slide: { name: 'Comic carousel slide (one panel per slide)', size: [1080, 1440], safe: { top: 150, bottom: 150, left: 60, right: 60 } },
};

/** Aspect to ask the image AI for: its closest supported shape, then crop or reframe. */
export const GENERATE_AT = {
  landscape: '3:2 or wider (for example 1536 × 1024)',
  portrait: '2:3 (for example 1024 × 1536)',
  square: '1:1 (for example 1024 × 1024)',
  strip: '3:1 if your tool allows it, else 3:2 cropped',
};

// ------------------------------------------------------------------ styles
export const PIXEL_STYLE = 'retro pixel art key art for a 1990s boomer-shooter, chunky hard-edged pixels with no anti-aliasing, crisp clusters of solid colour, limited muted palette of rust brown, concrete grey, sickly green and dried-blood red with orange fire glow and glowing toxic-green accents, strong readable silhouettes, dramatic back-lighting, no text, no letters, no logo';
export const PIXEL_NEGATIVE = 'blurry, smooth gradients, anti-aliasing, soft edges, 3D render, photorealistic, painterly, airbrushed, text, letters, numbers, logo, watermark, signature, border, frame, UI';

export const COMIC_STYLE = 'comic book panel art, bold black ink outlines with brush-like line weight, heavy spot blacks, flat colours with a coarse halftone dot texture in the shadows, gritty 1990s independent horror comic look, limited muted palette of rust brown, concrete grey, sickly green and dried-blood red with accents of orange fire light and glowing toxic green, dramatic lighting, no text, no letters, no speech balloons, no captions, no sound effects, no panel borders';
export const COMIC_NEGATIVE = 'text, letters, words, speech bubble, caption box, sound effect lettering, logo, watermark, signature, panel borders, multiple panels, comic page layout, photorealistic, 3D render, anime style, manga, chibi, glossy digital painting, extra fingers, deformed hands, different face, inconsistent costume, missing scar, wrong scar side';

// ------------------------------------------------------------------ the comic's canon
// Every panel prompt repeats these descriptions word for word, and attaches the reference
// sheet. Change a description here, never in a single panel.
export const CAST = {
  morrow_now: { name: 'The Scavenger (Morrow, now)', issues: [3, 4, 5, 6],
    canon: 'a weathered survivor in their early forties, lean and wiry, shaved head, a pale diagonal scar across the left cheek, grey stubble, hard tired eyes, a faded red bandana knotted around the neck, olive-drab field jacket over a grey hooded top, black fingerless gloves with grey duct tape around the wrists, dark cargo trousers, worn brown combat boots, a patched canvas rucksack, a fire axe with a red head' },
  morrow_then: { name: 'Morrow (eleven years ago)', issues: [1, 2],
    canon: 'a paramedic in their early thirties, short messy dark hair, clean-shaven, no scars, navy paramedic uniform with reflective silver stripes, a radio clipped to the chest, blue latex gloves' },
  dana: { name: 'Dana Reyes', issues: [1],
    canon: 'a paramedic woman in her late twenties, warm brown skin, curly black hair tied back under a red bandana worn as a headband, navy paramedic uniform with reflective silver stripes, a quick crooked grin' },
  marsh: { name: 'Colonel Marsh', issues: [2, 4],
    canon: 'a severe army colonel in his fifties, square jaw, grey moustache, peaked officer\'s cap, long olive greatcoat with shoulder boards, black leather gloves, a pistol holstered at the hip' },
  warden: { name: 'The Warden (Marsh, infected)', issues: [4, 6],
    canon: 'Colonel Marsh years after infection: towering and swollen, grey rotting skin, glowing green eyes under the peaked cap, the torn olive greatcoat spotted with mould, red-capped fungus bursting through the uniform at the shoulders, his right arm fused into a heavy rotary machine gun' },
  brann: { name: 'Brann, raider boss', issues: [3, 5],
    canon: 'a broad raider in his forties, scrap-metal plate armour strapped over a leather apron, a welding mask pushed up on his head, burn scars down the neck, a red sash tied on the left arm, a lit firebomb bottle in one hand' },
  shambler: { name: 'Shambler', issues: [1, 2, 3, 4, 5, 6],
    canon: 'a rotting zombie in torn everyday clothes (an office shirt and tie, a hi-vis vest or hospital scrubs), grey-green skin, glowing green eyes, arms reaching forward, slack jaw' },
  runner: { name: 'Runner', issues: [1, 2, 3],
    canon: 'an emaciated zombie in a ripped tracksuit, hunched forward mid-sprint, jaw hanging open, glowing green eyes' },
  abomination: { name: 'The Abomination', issues: [5],
    canon: 'a fused mass of a dozen rotting bodies with many arms and several heads, dragging itself forward on its hands, glowing green eyes, dripping green acid' },
};

export const PLACES = {
  ambulance: 'inside a city ambulance cab at night, dashboard lights, rain on the windscreen, siren light flashing red across the cab',
  ambulance_back: 'the back of a city ambulance at night: a stretcher, oxygen bottles, steel cabinets, dim red interior light, rain drumming on the roof',
  st_agnes: 'St. Agnes Hospital: a grey 1970s concrete city hospital, white tiled corridors with a green stripe, flickering fluorescent ceiling lights, linoleum floors, gurneys and IV stands',
  st_agnes_out: 'the front of St. Agnes Hospital at night: a grey concrete tower block with a glowing red emergency sign shape (no readable letters), an ambulance bay crowded with ambulances and coughing people',
  st_agnes_basement: 'the boiler room under St. Agnes: dripping pipes and old boilers, walls and ceiling overgrown with a pale pulsing fungus that glows faint green, spores hanging in the air',
  main_street: 'Main Street: a run-down city high street of sooty red-brick shopfronts with steel shutters, burnt-out cars, street lamps, overflowing dumpsters',
  rooftop: 'a flat city rooftop with water tanks and air vents at dawn, the whole city spread out below, smoke rising from many fires',
  rotline: 'the Rotline: a towering grey concrete quarantine wall topped with razor wire, floodlight towers, sandbag checkpoints, shipping containers and chain-link fences',
  foundry: 'the Foundry: a dead power plant of rusted corrugated metal, riveted plate, pipes, hazard stripes and cold furnaces, raider camp fires in the yard',
  underline: 'the Underline: a flooded subway station of cracked cream tiles, standing green-black water, dead trains, near darkness',
  bloom: 'the Bloom: city streets swallowed by living fungus, flesh-like walls with glowing pustules and veins, a toxic green sky',
};

// ------------------------------------------------------------------ press kit: key art and derived formats
export const KEY_SUBJECT = 'the scavenger, seen from behind, standing in the torn-open gap of a breached quarantine wall at dusk, fire axe in one hand, red bandana catching the floodlight, a crowd of the dead with glowing green eyes stumbling toward them through drifting smoke, floodlight towers and razor wire above, the burning city skyline far behind';

export const KEY_ART = [
  { id: 'key_wide', format: 'wide', at: 'landscape', compose: 'the scavenger on the left third, the wall gap and the dead centre-right, empty smoky sky in the upper right for the logo' },
  { id: 'key_portrait', format: 'ig_portrait', at: 'portrait', compose: 'the scavenger large in the lower half, the breached wall and floodlights above, empty smoky sky in the top quarter for the logo' },
  { id: 'key_vertical', format: 'vertical', at: 'portrait', compose: 'tall composition: the scavenger in the lower middle, floodlight beams rising to the top, nothing important in the top eighth or the bottom fifth' },
  { id: 'key_square', format: 'square', at: 'square', compose: 'the scavenger centred and large, the dead closing in from both sides, empty band at the top for the logo' },
  { id: 'key_closeup', closeup: true, format: 'itch_cover', at: 'landscape', compose: 'a close shot of the scavenger\'s head and shoulders in three-quarter view: shaved head, scar on the left cheek, red bandana, axe over the shoulder; glowing green eyes in the dark behind',
    note: 'Small canvas: downscale hard and clean up by hand; the face must read at 126 × 100.' },
];

// Platform images made from the key art (reframe at canvas size, add the logo by hand).
export const DERIVED = [
  ['x_post', 'key_wide'], ['x_header', 'key_wide'], ['fb_link', 'key_wide'], ['fb_cover', 'key_wide'], ['yt_banner', 'key_wide'],
  ['itch_banner', 'key_wide'], ['feed_45', 'key_portrait'],
  ['steam_header', 'key_wide'], ['steam_small', 'key_closeup'], ['steam_main', 'key_wide'], ['steam_vertical', 'key_portrait'],
  ['steam_library', 'key_portrait'], ['steam_hero', 'key_wide'],
];

export const EXPORTS = [
  { id: 'logo_x4', from: 'assets/ui/ui_logo.png', scale: 4, background: null, note: 'Transparent PNG.' },
  { id: 'logo_x8', from: 'assets/ui/ui_logo.png', scale: 8, background: null, note: 'Transparent PNG, for big headers.' },
  { id: 'logo_x4_dark', from: 'assets/ui/ui_logo.png', scale: 4, background: '#0B0A0C' },
  { id: 'avatar', from: 'assets/ui/ui_face_hp_c_f1.png', scale: 32, background: '#1A1820', note: '1024 × 1024 profile picture from the status-bar portrait; platforms crop it to a circle, so the face is centred.' },
];

// One painted backdrop per zone, used behind sprites and screenshots in carousels.
export const ZONE_BACKDROPS = [
  ['Z1', 'Main Street', 'a sooty red-brick high street at dusk, steel shutters, overturned burning cars, street lamps'],
  ['Z2', 'The Overpass', 'an elevated highway at night, a pile-up of wrecked cars, concrete pillars and jersey barriers, wind-blown smoke'],
  ['Z3', 'St. Agnes Hospital', 'an abandoned hospital ward, white tiles, plastic quarantine sheeting, flickering fluorescent lights'],
  ['Z4', 'The Underline', 'a flooded subway platform in near darkness, cracked cream tiles, standing green-black water, a dead train'],
  ['Z5', 'The Foundry', 'a dead power plant of rusted corrugated metal and pipes, steam, hazard stripes, a raider campfire'],
  ['Z6', 'The Rotline', 'an overrun military checkpoint under floodlights, sandbags, shipping containers, chain-link and razor wire'],
  ['Z7', 'The Bloom', 'city streets swallowed by living fungus, flesh-like walls with glowing pustules, a toxic green sky'],
];

// ------------------------------------------------------------------ screenshots (real captures only)
// Capture in Chrome at a 1920 × 1080 window with the URL options below (?video=clean hides
// scanlines; ?art=high&scale=4 is the sharpest). Hide the mouse. PNG, no compression.
const CAP = 'video=clean&art=high&scale=4';
export const SCREENSHOTS = [
  ['s01_main_street', `?level=z1_main_street&${CAP}`, 'Main Street at dusk from the start: storefronts, burning cars, the first shamblers coming down the street.'],
  ['s02_shotgun', `?level=z1_main_street&${CAP}&god=1`, 'The pump shotgun firing at a shambler at close range: muzzle flash and gore in the same frame.'],
  ['s03_overpass', `?level=z2_overpass&${CAP}`, 'The Overpass wreck field at night with a Rot Hound mid-lunge.'],
  ['s04_ward', `?level=z3_st_agnes&${CAP}`, 'St. Agnes ward: drop-ceiling lights, gurneys, a scrubs shambler in the doorway.'],
  ['s05_underline', `?level=z4_underline&${CAP}`, 'Flooded Underline tunnel lit by a flamethrower burst.'],
  ['s06_abomination', `?level=z4_underline&${CAP}&god=1`, 'The Abomination filling the frame, boss bar on screen.'],
  ['s07_foundry', `?level=z5_foundry&${CAP}`, 'Raiders in the Foundry yard, a firebomb in the air.'],
  ['s08_warden', `?level=z6_rotline&${CAP}&god=1`, 'The Warden under the floodlights, tracers flying.'],
  ['s09_bloom', `?level=z7_bloom&${CAP}`, 'The Bloom: flesh walls, toxic sky, glowing pustules.'],
  ['s10_hive_heart', `?level=z7_bloom&${CAP}&god=1`, 'The Hive Heart with its core exposed.'],
  ['s11_scavenge', `?${CAP}&unlock=all`, 'A Scavenge floor (any zone): the HUD shows FLOOR and the run score.'],
  ['s12_extract', `?${CAP}&unlock=all`, 'The Scavenge floor-cleared screen: Go deeper or Extract.'],
  ['s13_classic_vs_high', `?level=z3_st_agnes&video=clean&scale=4`, 'The same view twice, ?art=classic then ?art=high, for a side-by-side.'],
  ['s14_editor', 'editor/?level=z1_main_street', 'The level editor with Main Street open and a playtest tab beside it.'],
];

// ------------------------------------------------------------------ social posts (layout)
const ENEMIES = [
  ['enm_shambler', 'Shambler', 'Slow, and never alone.', 'Anything works. Count them.'],
  ['enm_runner', 'Runner', 'Fast and fragile.', 'Shotgun, or back into a corridor.'],
  ['enm_crawler', 'Crawler', 'Low and hard to hit.', 'Aim down. Explosives.'],
  ['enm_bloater', 'Bloater', 'Bursts into acid.', 'Kill it at range. Never up close.'],
  ['enm_spitter', 'Spitter', 'Spits acid from range.', 'Close the gap or use cover.'],
  ['enm_screamer', 'Screamer', 'Calls the horde.', 'Shoot it first.'],
  ['enm_brute', 'Riot Brute', 'Armoured. Shield up front.', 'Flank it. Blow it up. Burn it.'],
  ['enm_hazmat', 'Hazmat', 'Leaves a toxic cloud.', 'Gas mask, or kill it far away.'],
  ['enm_dog', 'Rot Hound', 'Fast, lunging bite.', 'Shotgun.'],
  ['enm_raider_gun', 'Raider gunner', 'Alive, armed, and smarter than the dead.', 'Cover, then fire.'],
  ['enm_raider_fire', 'Raider firebug', 'Throws firebombs.', 'Close the distance.'],
];
const ZONE_COPY = [
  ['Z1', 'Main Street', 'Where it starts. Sooty storefronts and the first of the dead.'],
  ['Z2', 'The Overpass', 'A highway of wrecks above a city on fire.'],
  ['Z3', 'St. Agnes Hospital', 'Where the Rot was born. The lights still flicker.'],
  ['Z4', 'The Underline', 'Flooded tunnels. Something big lives down here.'],
  ['Z5', 'The Foundry', 'A dead power plant. Raiders run it now.'],
  ['Z6', 'The Rotline', 'The wall that kept us in. Its commander never left.'],
  ['Z7', 'The Bloom', 'The city is being eaten. The heart of it is waiting.'],
];
const WEAPON_COPY = [
  ['wpn_axe', 'Fire axe', 'Silent. Pairs with Rage serum.'], ['wpn_pistol', 'Service pistol', 'Accurate. Your first friend.'],
  ['wpn_shotgun', 'Pump shotgun', 'The workhorse.'], ['wpn_dbl', 'Sawn-off', 'Two barrels. No regrets.'],
  ['wpn_rifle', 'Assault rifle', 'Mid-range, all day.'], ['wpn_nailgun', 'Nail gun', 'Fast and cheap.'],
  ['wpn_flamer', 'Flamethrower', 'Crowd control.'], ['wpn_pipebomb', 'Pipe bombs', 'Throw. Count. Duck.'],
];

export const POSTS = [
  { id: 'carousel_launch', format: 'ig_portrait', title: 'Launch carousel', slides: [
    { art: 'key_portrait + logo', copy: { headline: 'ROTLINE', body: BRAND.tagline } },
    { art: 'screenshot s01_main_street, framed in a Concrete border', copy: { headline: 'A 1990S-STYLE SHOOTER', body: 'Raycast, pixel art, no install. Play it in your browser.' } },
    { art: 'screenshot s04_ward', copy: { headline: 'SEVEN ZONES', body: 'Hand-built levels from Main Street to the Bloom.' } },
    { art: 'screenshot s08_warden', copy: { headline: 'THREE BOSSES', body: 'Meet the Warden. He never left his post.' } },
    { art: 'screenshot s12_extract', copy: { headline: 'SCAVENGE MODE', body: 'Endless generated runs. Extract, or go deeper?' } },
    { art: 'screenshot s13_classic_vs_high, split down the middle', copy: { headline: 'PIXEL OR HIGH-RES', body: 'Classic art, or every frame at 4× detail. Your call.' } },
    { art: 'key_portrait, darkened', copy: { headline: 'PLAY FREE', body: 'cptnope.github.io/Rotline' } },
  ] },
  { id: 'carousel_dead', format: 'ig_portrait', title: 'Meet the dead', slides: [
    { art: 'backdrop_z3, the Shambler HD sprite large in the centre', copy: { headline: 'MEET THE DEAD', body: 'Know them before they know you. Swipe.' } },
    ...ENEMIES.map(([id, name, threat, counter]) => ({ art: `a zone backdrop behind the ${id} HD sprite (assets-hd/), scaled up by a whole number, feet on the bottom third`, copy: { headline: name.toUpperCase(), body: `${threat}\nCounter: ${counter}` } })),
  ] },
  { id: 'carousel_zones', format: 'ig_portrait', title: 'Seven zones', slides: [
    { art: 'key_portrait', copy: { headline: 'SEVEN ZONES', body: 'One way out. Swipe the route.' } },
    ...ZONE_COPY.map(([z, name, line]) => ({ art: `backdrop_${z.toLowerCase()} with screenshot from ${name} inset in a Concrete frame`, copy: { headline: `${z} · ${name.toUpperCase()}`, body: line } })),
  ] },
  { id: 'carousel_arsenal', format: 'ig_portrait', title: 'Arsenal', slides: [
    { art: 'backdrop_z5', copy: { headline: 'ARSENAL', body: 'Eight ways to argue with the dead.' } },
    ...WEAPON_COPY.map(([id, name, line]) => ({ art: `backdrop behind the ${id} idle frame (assets-hd/weapons/), hands and all, scaled up by a whole number`, copy: { headline: name.toUpperCase(), body: line } })),
  ] },
  { id: 'story_play', format: 'vertical', title: 'Story: play now', slides: [{ art: 'key_vertical + logo', copy: { headline: 'PLAY FREE', body: 'Link in bio' } }] },
  { id: 'story_poll', format: 'vertical', title: 'Story: poll', slides: [{ art: 'screenshot s12_extract, reframed tall', copy: { headline: 'EXTRACT OR GO DEEPER?', body: 'Add a poll sticker in the middle third.' } }] },
  { id: 'story_comic', format: 'vertical', title: 'Story: new comic issue', slides: [{ art: 'the issue cover, centred on Night', copy: { headline: 'ISSUE #1 OUT NOW', body: 'Day Zero. Swipe up to read.' } }] },
];

// ------------------------------------------------------------------ short videos (capture + edit)
// 9:16 1080 × 1920, 30 fps. Record the game at 1920 × 1080 and crop the middle, or play in a
// tall 1080 × 1920 window (the view scales). Burn in captions inside the safe zone. Music:
// the game's own (record the tab audio). First two seconds must hook without sound.
export const REELS = [
  { id: 'reel_trailer', title: 'Trailer', seconds: 30, cover: 'key_vertical', shots: [
    ['0–2 s', 'Black. A shambler steps into a floodlight, eyes glowing.', 'ELEVEN YEARS AFTER THE ROT'],
    ['2–6 s', 'Main Street: shotgun blast, the shambler flies back.', ''],
    ['6–10 s', 'Fast cuts, one per zone: Overpass hound, St. Agnes ward, Underline flamethrower.', 'SEVEN ZONES'],
    ['10–15 s', 'The Abomination rears up; the boss bar appears.', 'THREE BOSSES'],
    ['15–21 s', 'Scavenge: a generated floor, then the Go deeper / Extract choice.', 'EXTRACT OR GO DEEPER?'],
    ['21–26 s', 'The Warden under the floodlights, tracers everywhere.', ''],
    ['26–30 s', 'Key art with the logo.', 'PLAY FREE IN YOUR BROWSER'],
  ] },
  { id: 'reel_extract', title: 'Extract or go deeper?', seconds: 20, cover: 'key_vertical', shots: [
    ['0–3 s', 'The floor-cleared screen, cursor hovering between Go deeper and Extract.', 'YOU HAVE 4,200 POINTS'],
    ['3–14 s', 'Go deeper: floor 3, things go wrong fast.', 'GO DEEPER?'],
    ['14–20 s', 'Death; the Run lost screen with the points lost.', 'SHOULD HAVE EXTRACTED'],
  ] },
  { id: 'reel_hires', title: 'Classic vs High', seconds: 15, cover: 'key_vertical', shots: [
    ['0–3 s', 'A zombie close-up with Art detail on Classic.', 'CLASSIC'],
    ['3–6 s', 'Same frame with Art detail on High (hard cut or a wipe).', 'HIGH'],
    ['6–15 s', 'Walking through St. Agnes on High at 4×.', 'YOUR CALL. SETTINGS → ART DETAIL'],
  ] },
  { id: 'reel_hallway', title: 'One shotgun, one hallway', seconds: 15, cover: 'key_vertical', shots: [
    ['0–15 s', 'One unbroken take in a St. Agnes corridor: runners pouring in, the shotgun pumping, the last one dropping at your feet.', 'ONE SHOTGUN. ONE HALLWAY.'],
  ] },
  { id: 'reel_warden', title: 'Meet the Warden', seconds: 20, cover: 'key_vertical', shots: [
    ['0–4 s', 'The Rotline courtyard in the dark; floodlights snap on.', 'HE NEVER LEFT HIS POST'],
    ['4–20 s', 'The Warden fight: rotary gun, cover among sandbags, enrage at half health.', 'THE WARDEN'],
  ] },
  { id: 'reel_comic', title: 'Motion comic teaser', seconds: 20, cover: 'cover_01', shots: [
    ['0–20 s', 'Issue #1 panels one by one with slow pans and zooms, balloons popping in, the game\'s music under it.', 'ROTLINE #1: DAY ZERO'],
  ] },
];

// ------------------------------------------------------------------ the comic
// Panel shapes: what the panel is on the page, and what to ask the image AI for.
export const SHAPES = {
  splash: { at: 'portrait', what: 'full-page splash panel, tall vertical composition' },
  wide: { at: 'landscape', what: 'wide landscape panel' },
  strip: { at: 'strip', what: 'very wide letterbox panel' },
  tall: { at: 'portrait', what: 'tall narrow vertical panel' },
  square: { at: 'square', what: 'square panel' },
};
export const SHOTS = {
  establishing: 'wide establishing shot', wide: 'wide shot', medium: 'medium shot', close: 'close-up', xclose: 'extreme close-up',
  low: 'low-angle shot looking up', high: 'high-angle shot looking down', ots: 'over-the-shoulder shot',
};

// Panels: shape, shot, cast (CAST keys), place (PLACES key), action, mood, then the words
// lettered on it afterwards: caption (narration boxes), dialogue [[who, line]], sfx.
const P = (shape, shot, cast, place, action, mood, words = {}) => ({ shape, shot, cast, place, action, mood, ...words });

export const ISSUES = [
  { n: 1, title: 'Day Zero', logline: 'Eleven years ago, paramedics Morrow and Dana Reyes answer a call to St. Agnes Hospital on the night the Rot wakes up.',
    cover: { cast: ['morrow_then', 'dana'], place: 'st_agnes_out', action: 'Morrow and Dana back to back in the ambulance bay, Morrow gripping a fire axe, Dana holding a trauma bag, the dead with glowing green eyes closing in from every side, a pale green spore cloud rising from the hospital behind them' },
    pages: [
      { n: 1, panels: [
        P('splash', 'establishing', [], 'st_agnes_out', 'an ambulance races through rain-soaked city streets toward St. Agnes Hospital, its lights streaking; a faint pale green haze rises from the hospital roof', 'tense, rain, night, red siren light against green haze',
          { caption: ['ELEVEN YEARS AGO.', 'The night the city stopped breathing.'] }),
        P('wide', 'medium', ['dana', 'morrow_then'], 'ambulance', 'Dana drives one-handed with a crooked grin; Morrow in the passenger seat holds the radio handset, frowning', 'warm cab light, rain on glass',
          { dialogue: [['RADIO', 'All units, St. Agnes. Mass casualty. Respiratory. Unknown cause.'], ['MORROW', 'Third call there tonight.'], ['DANA', 'Then we\'re the cavalry. Hold on.']] }),
      ] },
      { n: 2, panels: [
        P('wide', 'establishing', [], 'st_agnes_out', 'the ambulance bay is chaos: coughing people on the kerb, nurses running, an ambulance with its doors open', 'harsh white floodlight and red emergency light',
          { caption: ['St. Agnes. Every bed full by ten.'] }),
        P('square', 'medium', ['dana', 'morrow_then'], 'st_agnes', 'Dana and Morrow wheel a gurney through a crowded corridor; the patient on it has grey skin and pale threads growing on his neck', 'flickering fluorescent light, grim',
          { dialogue: [['DANA', 'That\'s not a rash.'], ['MORROW', 'Gloves. Masks. Don\'t touch the growths.']] }),
        P('square', 'close', ['morrow_then'], 'st_agnes', 'Morrow stops and stares down at a floor vent: faint green light pulses up through the grille', 'green underglow on the face, unease',
          { dialogue: [['MORROW', '...Dana. The vents are glowing.']] }),
        P('strip', 'wide', [], 'st_agnes', 'a long corridor; at the far end an orderly backs out of a stairwell door marked only by a yellow hazard stripe, screaming', 'sudden alarm',
          { sfx: 'AAAAH!' }),
      ] },
      { n: 3, panels: [
        P('tall', 'high', ['morrow_then', 'dana'], 'st_agnes_basement', 'Morrow and Dana descend a narrow stairwell into the basement with torches; pale fungus creeps up the walls toward them', 'torch beams cutting through spore haze',
          { caption: ['Under the hospital, something had been growing for a long time.'] }),
        P('wide', 'establishing', [], 'st_agnes_basement', 'the boiler room: a huge pulsing mass of pale fungus wrapped around the boilers like a beating heart, veins running into the walls, glowing faint green', 'awe and dread, the heart is enormous',
          {}),
        P('square', 'close', ['dana'], 'st_agnes_basement', 'Dana pulls her red bandana down over her nose and mouth, eyes wide above it', 'green glow, spores drifting',
          { dialogue: [['DANA', 'It\'s breathing.']] }),
        P('square', 'xclose', [], 'st_agnes_basement', 'a pod on the fungus mass bursts, releasing a cloud of glowing green spores straight at the viewer', 'violent, sudden',
          { sfx: 'PFFSSHH' }),
      ] },
      { n: 4, panels: [
        P('wide', 'medium', ['morrow_then', 'dana'], 'st_agnes', 'back in the corridor, coughing; behind them a body under a sheet on a gurney sits up', 'calm before the horror, the sheet slipping',
          { dialogue: [['MORROW', 'We need to clear the building. Now.']] }),
        P('square', 'close', ['shambler'], 'st_agnes', 'the sheet falls away: a dead man in a torn office shirt and tie, his eyes snapping open and glowing green', 'cold fluorescent light, the eyes are the only colour',
          {}),
        P('square', 'medium', ['shambler'], 'st_agnes', 'the dead man lunges and bites the shoulder of a fleeing orderly', 'chaos, blood',
          { sfx: 'KRNCH' }),
        P('strip', 'wide', ['morrow_then', 'dana', 'shambler'], 'st_agnes', 'Morrow drags Dana backward down the corridor as more covered bodies sit up on gurneys behind', 'mounting panic',
          { dialogue: [['DANA', 'He was dead! I bagged him myself!']] }),
      ] },
      { n: 5, panels: [
        P('wide', 'establishing', ['shambler'], 'st_agnes', 'the emergency room overrun: dead patients and a dead nurse in blood-stained scrubs attacking staff, overturned trolleys', 'red emergency light, carnage',
          { caption: ['By midnight the ER belonged to the dead.'] }),
        P('square', 'close', ['morrow_then'], 'st_agnes', 'Morrow smashes the glass of a wall-mounted fire-axe case with an elbow', 'decisive, glass flying',
          { sfx: 'KSSH' }),
        P('tall', 'low', ['morrow_then', 'shambler'], 'st_agnes', 'Morrow swings the red-headed fire axe two-handed into a lunging zombie nurse in scrubs', 'raw, brutal, motion lines',
          { sfx: 'THUNK' }),
        P('square', 'medium', ['dana', 'morrow_then'], 'st_agnes', 'Dana stares at Morrow, axe still raised, both breathing hard', 'shock, a beat of silence',
          { dialogue: [['DANA', 'Where did you learn that?'], ['MORROW', 'Just now.']] }),
      ] },
      { n: 6, panels: [
        P('wide', 'wide', ['morrow_then', 'dana', 'runner'], 'st_agnes_out', 'the two burst out into the ambulance bay; runners in tracksuits sprint toward them across the car park', 'night, rain, floodlight glare',
          { dialogue: [['MORROW', 'Run!']] }),
        P('square', 'close', ['dana', 'runner'], 'st_agnes_out', 'Dana holds the ambulance back door shut against the dead as a runner\'s hand grabs her forearm and teeth sink in', 'pain, rain, the moment everything changes',
          {}),
        P('square', 'medium', ['morrow_then', 'dana'], 'ambulance_back', 'Morrow hauls Dana into the back of the ambulance and slams the doors; her forearm is bleeding', 'cramped, red light',
          { sfx: 'SLAM' }),
        P('strip', 'wide', [], 'main_street', 'the ambulance tears out of the bay and down Main Street past burning cars and running people', 'speed, fire, rain',
          { caption: ['Main Street was already burning.'] }),
      ] },
      { n: 7, panels: [
        P('wide', 'medium', ['morrow_then', 'dana'], 'ambulance_back', 'in the back of the parked ambulance, Morrow bandages Dana\'s forearm; she is pale and sweating', 'quiet, dim red light, rain on the roof',
          { dialogue: [['DANA', 'You know what this means.'], ['MORROW', 'It means you need a hospital.'], ['DANA', 'We just left the hospital, Morrow.']] }),
        P('square', 'close', ['dana', 'morrow_then'], 'ambulance_back', 'Dana unties the red bandana from her hair and presses it into Morrow\'s gloved hand', 'tender, heartbreaking',
          { dialogue: [['DANA', 'Keep it. Find the way out.']] }),
        P('square', 'xclose', ['morrow_then'], 'ambulance_back', 'Morrow\'s hand closing around the red bandana', 'the bandana is the only bright colour',
          {}),
        P('wide', 'medium', ['dana'], 'ambulance_back', 'Dana lies still, eyes closed, a faint green glow beginning under her eyelids', 'dread, stillness',
          { caption: ['She asked me not to wait.', 'I waited anyway.'] }),
      ] },
      { n: 8, panels: [
        P('wide', 'establishing', ['morrow_then'], 'rooftop', 'dawn: Morrow alone on a rooftop, the red bandana knotted around their neck, looking out over the smoking city', 'cold dawn light, grief, smoke',
          { caption: ['By dawn, the army had come.'] }),
        P('wide', 'establishing', [], 'rotline', 'far below, military trucks and cranes lower the first concrete slabs of a wall across the city streets; soldiers in gas masks', 'grey morning, machinery, scale',
          { caption: ['Not to get us out.', 'To keep us in.'] }),
        P('strip', 'low', [], 'rotline', 'the first floodlight tower switches on against the dawn sky, its beam stabbing over the city', 'cold white light, ominous',
          { caption: ['By nightfall they had a name for it.'] }),
        P('square', 'close', ['morrow_then'], 'rooftop', 'Morrow\'s face lit by the distant floodlight, the red bandana at the throat, eyes hard', 'resolve',
          { caption: ['THE ROTLINE.', 'NEXT: THE WALL.'] }),
      ] },
    ] },
  { n: 2, title: 'The Wall', logline: 'The first weeks behind the Rotline. Colonel Marsh holds the gate; Morrow learns what the wall is for, and earns a scar.',
    cover: { cast: ['morrow_then', 'marsh'], place: 'rotline', action: 'Colonel Marsh on top of the wall in a floodlight, gloved hand raised to halt, Morrow below at the gate among desperate survivors, razor wire between them' },
    beats: [
      'Page 1: Week three. A survivor camp at the foot of the Rotline; Morrow treating the sick out of the old ambulance.',
      'Page 2: A loudspeaker voice from the wall: no one leaves. Colonel Marsh introduced on the parapet, unmoved.',
      'Page 3: Morrow negotiates for medicine at the gate; Marsh refuses. "The wall doesn\'t open. Not for you. Not for anyone."',
      'Page 4: Night. Survivors try to climb; floodlights; Morrow climbs to pull a child back and the razor wire opens their left cheek. The scar.',
      'Page 5: Morning stitches by firelight; Morrow looks at the scar in a cracked mirror. The red bandana at the throat.',
      'Page 6: The Bloom rises under the checkpoint: fungus splitting the concrete, soldiers turning.',
      'Page 7: The wall falls. Marsh refuses to retreat, fires from the parapet as his men are overrun; a spore cloud swallows him.',
      'Page 8: Morrow walks into the dead city alone. Caption: "Nobody came back for the rest of us." Next: Eleven Winters.',
    ] },
  { n: 3, title: 'Eleven Winters', logline: 'Years pass. Morrow becomes the Scavenger, and crosses the raiders of the Foundry.',
    cover: { cast: ['morrow_now', 'brann'], place: 'foundry', action: 'the Scavenger crouched on a rusted catwalk, axe ready, while below Brann lifts a lit firebomb, raider fires glowing in the yard' },
    beats: [
      'Page 1: Montage of winters: the same rooftop under snow, summer, snow. Morrow thinner, harder.',
      'Page 2: Morrow shaves their head by a mirror shard (practicality); the transformation into the Scavenger is complete.',
      'Page 3: The rules of the city: never sleep below ground, never trust a fire you didn\'t light, never go to St. Agnes.',
      'Page 4: A trade at the Foundry gate: medicine for shotgun shells. Brann introduced.',
      'Page 5: The trade turns: raiders want the rucksack and the Scavenger in it.',
      'Page 6: Fight through the plant: furnaces, catwalks, a firebomb lighting the yard.',
      'Page 7: The Scavenger escapes with a pump shotgun and a burn on the jacket; Brann swears revenge.',
      'Page 8: On the way home: a military radio crackles in a dead patrol car. Static, then a word: "...Rotline..." Next: The Warden.',
    ] },
  { n: 4, title: 'The Warden', logline: 'Following the signal to the old Rotline command post, the Scavenger finds Colonel Marsh. Still on duty.',
    cover: { cast: ['warden'], place: 'rotline', action: 'the Warden looming in the floodlit checkpoint, rotary gun arm raised, fungus bursting from the shoulders, sandbags and spent shell casings around his boots' },
    beats: [
      'Page 1: The Rotline by night: containers, hedgehogs, dead floodlights.',
      'Page 2: The command post: a radio still broadcasting a looped order in Marsh\'s voice.',
      'Page 3: Signs of someone still guarding: fresh shell casings, bodies laid out in rows.',
      'Page 4: Floodlights snap on. The Warden revealed: Marsh, swollen with fungus, his arm a rotary gun.',
      'Page 5: Cover among sandbags while the gun chews through everything.',
      'Page 6: The Scavenger kills the generator; darkness; the Warden enraged and calling dogs.',
      'Page 7: Escape through the container yard; the Warden on the wall above, still guarding a gate nobody uses.',
      'Page 8: In the command post the Scavenger takes the radio. Caption: "He never left his post." Next: The Underline.',
    ] },
  { n: 5, title: 'The Underline', logline: 'The radio needs a working antenna. The only route to one is under the city.',
    cover: { cast: ['morrow_now', 'abomination'], place: 'underline', action: 'the Scavenger waist-deep in green-black water lighting a flare, the Abomination rising out of the dark behind a derailed train car' },
    beats: [
      'Page 1: Down into the subway: flooded steps, a dead train.',
      'Page 2: Wading the tunnel; crawlers under the water.',
      'Page 3: A raider ambush (Brann\'s men) in the station; a flamethrower recovered from a dead raider.',
      'Page 4: The pump room: the Scavenger throws the switch to drain the tunnel.',
      'Page 5: The water drains and reveals what was under it: the Abomination.',
      'Page 6: Running fight along the platforms; acid flooding the floor.',
      'Page 7: The flamethrower and a fuel tank: the Abomination burns.',
      'Page 8: Up into the light at the far end; the antenna mast on a rooftop. Next: Last Call.',
    ] },
  { n: 6, title: 'Last Call', logline: 'The radio finally speaks. Evac flies tonight from beyond the wall, and the Scavenger has to cross the whole city to make it.',
    cover: { cast: ['morrow_now'], place: 'main_street', action: 'the Scavenger walking away from the viewer down Main Street at dusk, axe in hand, red bandana, the floodlit wall far ahead on the horizon, the Bloom glowing green over the rooftops' },
    beats: [
      'Page 1: Rooftop. The antenna rigged; the radio warming up.',
      'Page 2: Evac Control (a voice only): a last flight from the landing zone beyond the Bloom. Tonight.',
      'Page 3: Packing: axe, pistol, the red bandana. A last look at the rooftop where it all started.',
      'Page 4: Memory: Dana in the ambulance, "Find the way out."',
      'Page 5: The route on a stained map: Main Street, the Overpass, St. Agnes, the Underline, the Foundry, the Rotline, the Bloom.',
      'Page 6: Far off at St. Agnes, the Bloom pulses: the heart under the hospital has grown into the city (the Hive Heart).',
      'Page 7: Dusk on Main Street: the first shamblers turn toward the sound of boots.',
      'Page 8: The game\'s opening shot, drawn: the Scavenger at the start of Main Street. Caption: "Seven zones. One night." Back cover: PLAY ROTLINE.',
    ] },
];
