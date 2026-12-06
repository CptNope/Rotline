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
// sheet. Change a description here, never in a single panel. `from`: the same person at an
// earlier stage; that sheet is attached when this one is made, so the face carries over.
export const CAST = {
  morrow_then: { name: 'Morrow (eleven years ago)', issues: [1, 6],
    canon: 'a paramedic in their early thirties, short messy dark hair, clean-shaven, no scars, navy paramedic uniform with reflective silver stripes, a radio clipped to the chest, blue latex gloves' },
  morrow_wall: { name: 'Morrow (the first weeks, before the scar)', issues: [2], from: 'morrow_then',
    canon: 'a paramedic in their early thirties, short messy dark hair grown shaggy, a few days of dark stubble, tired eyes, no scars, the navy paramedic uniform with reflective silver stripes now filthy and torn at one sleeve, a red bandana knotted around the neck, blue latex gloves' },
  morrow_scarred: { name: 'Morrow (after the scar, before the shaved head)', issues: [2, 3], from: 'morrow_wall',
    canon: 'a lean survivor in their thirties, shaggy dark hair, dark stubble, a raw diagonal scar with stitch marks across their own left cheek, a red bandana knotted around the neck, a torn navy paramedic jacket over a grey hooded top, black fingerless gloves, a patched canvas rucksack, a fire axe with a red head' },
  morrow_now: { name: 'The Scavenger (Morrow, now)', issues: [3, 4, 5, 6], from: 'morrow_scarred',
    canon: 'a weathered survivor in their early forties, lean and wiry, shaved head, a pale diagonal scar across the left cheek, grey stubble, hard tired eyes, a faded red bandana knotted around the neck, olive-drab field jacket over a grey hooded top, black fingerless gloves with grey duct tape around the wrists, dark cargo trousers, worn brown combat boots, a patched canvas rucksack, a fire axe with a red head' },
  dana: { name: 'Dana Reyes', issues: [1, 6],
    canon: 'a paramedic woman in her late twenties, warm brown skin, curly black hair tied back under a red bandana worn as a headband, navy paramedic uniform with reflective silver stripes, a quick crooked grin' },
  marsh: { name: 'Colonel Marsh', issues: [2, 4],
    canon: 'a severe army colonel in his fifties, square jaw, grey moustache, peaked officer\'s cap, long olive greatcoat with shoulder boards, black leather gloves, a pistol holstered at the hip' },
  warden: { name: 'The Warden (Marsh, infected)', issues: [4, 6], from: 'marsh',
    canon: 'Colonel Marsh years after infection: towering and swollen, grey rotting skin, glowing green eyes under the peaked cap, the torn olive greatcoat spotted with mould, red-capped fungus bursting through the uniform at the shoulders, his right arm fused into a heavy rotary machine gun' },
  brann: { name: 'Brann, raider boss', issues: [3, 5],
    canon: 'a broad raider in his forties, scrap-metal plate armour strapped over a leather apron, a welding mask pushed up on his head, burn scars down the neck, a red sash tied on the left arm, a lit firebomb bottle in one hand' },
  shambler: { name: 'Shambler', issues: [1, 2, 3, 4, 5, 6],
    canon: 'a rotting zombie in torn everyday clothes (an office shirt and tie, a hi-vis vest or hospital scrubs), grey-green skin, glowing green eyes, arms reaching forward, slack jaw' },
  runner: { name: 'Runner', issues: [1, 2, 3],
    canon: 'an emaciated zombie in a ripped tracksuit, hunched forward mid-sprint, jaw hanging open, glowing green eyes' },
  crawler: { name: 'Crawler', issues: [5],
    canon: 'a legless zombie torso dragging itself forward on its arms, low to the ground, grey-green skin, glowing green eyes' },
  dog: { name: 'Infected dog', issues: [4],
    canon: 'an infected dog with patchy grey fur, exposed ribs, bared teeth and glowing green eyes' },
  soldier: { name: 'Rotline soldier', issues: [2],
    canon: 'an army soldier in olive fatigues and a steel helmet, the face hidden by a black gas mask with two round lenses, webbing, a rifle' },
  raider: { name: 'Foundry raider', issues: [3, 5],
    canon: 'a raider in scrap-metal plate armour over patched leathers, the face hidden by a battered gas mask, a rifle' },
  abomination: { name: 'The Abomination', issues: [5],
    canon: 'a fused mass of a dozen rotting bodies with many arms and several heads, dragging itself forward on its hands, glowing green eyes, dripping green acid' },
  hiveheart: { name: 'The Hive Heart', issues: [6],
    canon: 'a giant pulsing fungal heart grown into a collapsed building, armoured with bony plates, thick fleshy tendrils, a cluster of glowing green eyes' },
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
  camp: 'the survivor camp at the foot of the Rotline: tarps, tents and abandoned cars packed against the grey concrete wall, burn barrels, washing lines, the wall\'s razor wire and floodlight towers looming above',
  command_post: 'the Rotline command post: a sandbagged concrete bunker, a steel desk with a military field radio and its glowing dial, maps pinned on the walls, ammunition crates, a single bare bulb',
  hideout: 'the Scavenger\'s hideout: a ruined top-floor apartment with boarded windows, a military field radio on a crate beside a candle, a hand-drawn map pinned on the wall, tins stacked in a corner, a mattress, a hatch up to the roof',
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
          { sfx: 'KRNCH', continuity: 'the orderly is a distinct older man: bald crown, grey moustache, glasses, green scrubs. Morrow does not appear in this panel' }),
        P('strip', 'wide', ['morrow_then', 'dana', 'shambler'], 'st_agnes', 'Morrow drags Dana backward down the corridor as more covered bodies sit up on gurneys behind', 'mounting panic',
          { dialogue: [['DANA', 'He was dead! I bagged him myself!']] }),
      ] },
      { n: 5, panels: [
        P('wide', 'establishing', ['shambler'], 'st_agnes', 'the emergency room overrun: dead patients and a dead nurse in blood-stained scrubs attacking staff, overturned trolleys', 'red emergency light, carnage',
          { caption: ['By midnight the ER belonged to the dead.'] }),
        P('square', 'close', ['morrow_then'], 'st_agnes', 'Morrow smashes the glass of a wall-mounted fire-axe case with an elbow', 'decisive, glass flying',
          { sfx: 'KSSH', continuity: 'both of Morrow\'s arms complete and connected: the elbow strikes the glass, that forearm folds across the chest to a blue-gloved fist by the collarbone, the other arm hangs lowered; exactly one axe, still inside the cabinet' }),
        P('tall', 'low', ['morrow_then', 'shambler'], 'st_agnes', 'Morrow swings the red-headed fire axe two-handed into a lunging zombie nurse in scrubs', 'raw, brutal, motion lines',
          { sfx: 'THUNK' }),
        P('square', 'medium', ['dana', 'morrow_then'], 'st_agnes', 'Dana stares at Morrow, axe still raised, both breathing hard', 'shock, a beat of silence',
          { dialogue: [['DANA', 'Where did you learn that?'], ['MORROW', 'Just now.']] }),
      ] },
      { n: 6, panels: [
        P('wide', 'wide', ['morrow_then', 'dana', 'runner'], 'st_agnes_out', 'the two burst out into the ambulance bay; runners in tracksuits sprint toward them across the car park', 'night, rain, floodlight glare',
          { dialogue: [['MORROW', 'Run!']] }),
        P('square', 'close', ['dana', 'runner'], 'st_agnes_out', 'Dana holds the ambulance back door shut against the dead as a runner\'s hand grabs her forearm and teeth sink in', 'pain, rain, the moment everything changes',
          { continuity: 'the runner bites Dana\'s LEFT forearm; no injury on her other arm' }),
        P('square', 'medium', ['morrow_then', 'dana'], 'ambulance_back', 'Morrow hauls Dana into the back of the ambulance and slams the doors; her forearm is bleeding', 'cramped, red light',
          { sfx: 'SLAM', continuity: 'Dana\'s LEFT forearm is bleeding from the bite; no wound on her right arm' }),
        P('strip', 'wide', [], 'main_street', 'the ambulance tears out of the bay and down Main Street past burning cars and running people', 'speed, fire, rain',
          { caption: ['Main Street was already burning.'] }),
      ] },
      { n: 7, panels: [
        P('wide', 'medium', ['morrow_then', 'dana'], 'ambulance_back', 'in the back of the parked ambulance, Morrow bandages Dana\'s forearm; she is pale and sweating', 'quiet, dim red light, rain on the roof',
          { dialogue: [['DANA', 'You know what this means.'], ['MORROW', 'It means you need a hospital.'], ['DANA', 'We just left the hospital, Morrow.']],
            continuity: 'Morrow is bandaging Dana\'s LEFT forearm; Dana\'s red bandana headband is still on her hair' }),
        P('square', 'close', ['dana', 'morrow_then'], 'ambulance_back', 'Dana unties the red bandana from her hair and presses it into Morrow\'s gloved hand', 'tender, heartbreaking',
          { dialogue: [['DANA', 'Keep it. Find the way out.']],
            continuity: 'Dana\'s LEFT forearm is bandaged. Exactly one red bandana, untied and off her head, passing into Morrow\'s blue-gloved hand; Dana\'s curly hair is uncovered, with no second headband' }),
        P('square', 'xclose', ['morrow_then'], 'ambulance_back', 'Morrow\'s hand closing around the red bandana', 'the bandana is the only bright colour',
          { continuity: 'exactly one loose red bandana, gripped in Morrow\'s blue latex glove' }),
        P('wide', 'medium', ['dana'], 'ambulance_back', 'Dana lies still, eyes closed, a faint green glow beginning under her eyelids', 'dread, stillness',
          { caption: ['She asked me not to wait.', 'I waited anyway.'],
            continuity: 'Dana\'s curly hair is uncovered, no bandana anywhere on her; her LEFT forearm stays bandaged; the red interior light is not red fabric' }),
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
    cover: { cast: ['morrow_scarred', 'marsh'], place: 'rotline', action: 'Colonel Marsh on top of the wall in a floodlight, gloved hand raised to halt, Morrow far below at the gate among desperate survivors, razor wire between them, fresh stitches on Morrow\'s left cheek' },
    beats: [
      'Page 1: Week three. A survivor camp at the foot of the Rotline; Morrow treats the sick out of the old ambulance.',
      'Page 2: The loudspeaker: no one leaves. Colonel Marsh on the parapet, counting.',
      'Page 3: Morrow asks for medicine at the gate; Marsh refuses.',
      'Page 4: Night. Survivors rush the wall; Morrow pulls a girl back off the wire, and the wire opens Morrow\'s left cheek.',
      'Page 5: Stitches by firelight; the scar in a cracked mirror.',
      'Page 6: Week six. The Bloom splits the concrete under the checkpoint; the soldiers turn.',
      'Page 7: The wall falls. Marsh holds the parapet alone until a spore cloud swallows him.',
      'Page 8: Morrow walks into the dead city alone: "Nobody came back for the rest of us." Next: Eleven Winters.',
    ],
    pages: [
      { n: 1, panels: [
        P('splash', 'establishing', [], 'camp', 'the survivor camp seen from above at dusk: hundreds of tents and tarps packed against the foot of the endless grey wall, smoke from burn barrels, floodlights starting to glow on the towers, the city dark behind', 'cold white floodlight on grey concrete, one warm campfire in the crowd',
          { caption: ['WEEK THREE.', 'Nine thousand of us at the foot of the wall. The army counted. Nobody else did.'] }),
        P('wide', 'medium', ['morrow_wall'], 'camp', 'Morrow sits in the open back doors of a battered ambulance parked among the tents, listening to the chest of an old man with a stethoscope; a queue of thin survivors waits in the mud', 'grey daylight, patience, exhaustion',
          { dialogue: [['OLD MAN', 'Is it the Rot?'], ['MORROW', 'It\'s a chest cold. Just a cold.']],
            continuity: 'the old man is clearly not Morrow: in his seventies, bald, white beard, a brown cardigan; the ambulance is the same one from Issue #1, now mud-splashed with a cracked windscreen' }),
        P('square', 'close', ['morrow_wall'], 'camp', 'Morrow\'s blue-gloved hands open an almost empty medical bag: three rolls of bandage and a single small pill bottle', 'flat grey light, quiet dread',
          { caption: ['Three days of antibiotics left.', 'After that, the colds would start killing people.'] }),
        P('square', 'wide', ['soldier'], 'rotline', 'high on top of the wall, a soldier in a gas mask watches the camp through binoculars, a rifle slung on his back, razor wire in front of him', 'cold, distant, watched',
          {}),
      ] },
      { n: 2, panels: [
        P('wide', 'low', [], 'rotline', 'a cluster of loudspeaker horns bolted to a floodlight tower, against a grey sky, the beam of the floodlight below them', 'cold, mechanical, ominous',
          { dialogue: [['LOUDSPEAKER', 'Attention. This is a quarantine zone. No one leaves. Approach the wall and you will be fired upon.']] }),
        P('wide', 'medium', ['morrow_wall'], 'camp', 'the survivors in the camp look up toward the voice, faces lit white by the floodlights; Morrow among them in the middle of the crowd, arms folded', 'cold white light on upturned faces',
          { caption: ['Every hour, the same message. Like we\'d forget.'],
            continuity: 'the faces around Morrow are all different people of different ages, none of them look like Morrow' }),
        P('tall', 'low', ['marsh', 'soldier'], 'rotline', 'Colonel Marsh stands on the parapet with his gloved hands clasped behind his back, two soldiers in gas masks either side of him, the floodlight behind his head', 'authority, cold, unmoved',
          { caption: ['Colonel Marsh. Once a day he came up to look at us.'] }),
        P('square', 'close', ['marsh'], 'rotline', 'Marsh\'s eyes under the peak of his cap, looking down, not blinking', 'hard shadow under the cap, cold light',
          { dialogue: [['SOLDIER', 'Fewer again last night, sir.'], ['MARSH', 'Then the wall is working, Sergeant.']] }),
      ] },
      { n: 3, panels: [
        P('wide', 'wide', ['morrow_wall', 'soldier'], 'rotline', 'Morrow walks alone across the empty strip of mud toward the great steel gate, holding up an empty medical bag, while soldiers on the wall aim rifles down at them', 'exposed, tense, floodlight glare',
          { caption: ['So I went to the gate.'] }),
        P('wide', 'medium', ['morrow_wall', 'marsh'], 'rotline', 'Morrow at the foot of the gate holding up the medical bag; high above, Marsh looks down from the parapet, unmoved', 'cold white floodlight, drizzle',
          { dialogue: [['MORROW', 'We have sick people. Children. We need medicine.'], ['MARSH', 'The wall doesn\'t open. Not for you. Not for anyone.']] }),
        P('square', 'ots', ['marsh', 'morrow_wall'], 'rotline', 'over Marsh\'s shoulder from the top of the wall, Morrow looks tiny far below at the gate', 'height, distance, power',
          { dialogue: [['MORROW', 'Then throw it over.'], ['MARSH', 'And tomorrow you\'ll want food. Then a ladder. Then a door.']] }),
        P('square', 'close', ['morrow_wall'], 'rotline', 'Morrow\'s face from below, jaw set, squinting into the floodlight glare', 'anger held in',
          { caption: ['He wasn\'t wrong.', 'That was the worst part.'] }),
      ] },
      { n: 4, panels: [
        P('wide', 'wide', ['soldier'], 'rotline', 'night: dozens of survivors rush the wall with ladders lashed together from scaffolding, sweeping floodlight beams, soldiers on top firing warning shots into the sky', 'chaos, white beams, desperation',
          { sfx: 'BRAKKA BRAKKA', dialogue: [['SOLDIER', 'Get off the wall! Get down!']] }),
        P('tall', 'low', [], 'rotline', 'a girl of about eight in a yellow raincoat climbs the top of a ladder toward the coils of razor wire, a floodlight full on her', 'terrifying, small against the wall',
          { continuity: 'exactly one child, a girl of about eight with two short braids and a bright yellow raincoat' }),
        P('wide', 'medium', ['morrow_wall'], 'rotline', 'at the top of the ladder Morrow grabs the back of the girl\'s yellow raincoat and hauls her down, and a loose coil of razor wire whips across Morrow\'s face', 'violent, fast, motion lines',
          { sfx: 'SHHKK', continuity: 'the wire cuts across Morrow\'s own LEFT cheek; the girl is unhurt' }),
        P('square', 'xclose', ['morrow_wall'], 'rotline', 'Morrow\'s face in profile looking toward the left of the picture, eyes squeezed shut, blood running from a long diagonal cut across the cheek nearest us', 'pain, harsh white light',
          { caption: ['The wire took my cheek.', 'She kept both eyes.'], continuity: 'facing the left of the picture, so Morrow\'s own LEFT cheek is toward us; the fresh cut runs diagonally from below the eye toward the jaw. The cut is the only change from the reference sheet' }),
      ] },
      { n: 5, panels: [
        P('wide', 'medium', ['morrow_scarred'], 'camp', 'at dawn, by a small campfire, Morrow stitches their own cheek with a curved needle, looking into a cracked hand mirror; the girl\'s mother watches, wincing', 'the one warm firelight against grey dawn',
          { dialogue: [['MOTHER', 'Let me do that.'], ['MORROW', 'I\'ve done worse to other people.']],
            continuity: 'the mother is clearly not Morrow: a thin woman in her forties with a grey parka and a long blonde ponytail. The stitches are on Morrow\'s own LEFT cheek' }),
        P('square', 'xclose', ['morrow_scarred'], 'camp', 'a cracked mirror reflecting Morrow\'s face: a row of black stitches across the cheek, firelight', 'raw, quiet',
          { caption: ['Twelve stitches.', 'I never did get them straight.'], continuity: 'in a mirror the image flips: the stitched cut appears on the right side of the reflected face, which is Morrow\'s own LEFT cheek' }),
        P('square', 'medium', ['morrow_scarred'], 'camp', 'the girl in the yellow raincoat holds out a dented tin mug of something steaming to Morrow', 'warm, small kindness',
          { dialogue: [['GIRL', 'Mum says thank you.'], ['MORROW', 'Tell her to keep you off the wall.']], continuity: 'the same girl: about eight, two short braids, bright yellow raincoat' }),
        P('wide', 'wide', ['morrow_scarred'], 'camp', 'Morrow alone by the fire, the red bandana knotted at the throat, looking up at the wall and its floodlights', 'grey, lonely, the bandana the only bright red',
          { caption: ['Dana\'s bandana hid the worst of it.'] }),
      ] },
      { n: 6, panels: [
        P('wide', 'establishing', [], 'rotline', 'at dawn the concrete at the foot of the checkpoint gate splits open and pale fungus bursts up through the cracks, glowing green veins spreading across the wall', 'sickly green light breaking through grey',
          { caption: ['WEEK SIX.', 'The Rot came up from underneath.'], sfx: 'KRRRAK' }),
        P('square', 'medium', ['soldier'], 'rotline', 'a soldier on the parapet staggers back from the edge as a pale green cloud of spores rolls up the face of the wall over him', 'panic, green haze',
          {}),
        P('square', 'xclose', ['soldier'], 'rotline', 'the round lenses of a soldier\'s gas mask, and behind them his eyes glowing green', 'horror, only the eyes glow',
          {}),
        P('strip', 'wide', ['soldier', 'shambler'], 'rotline', 'along the top of the wall, infected soldiers turn on the others; a rifle fires wildly into the air', 'chaos, muzzle flashes, green haze',
          { dialogue: [['SOLDIER', 'Medic! MEDIC!']], continuity: 'the infected are soldiers in olive fatigues with glowing green eyes, not civilians' }),
      ] },
      { n: 7, panels: [
        P('splash', 'establishing', ['shambler'], 'camp', 'a whole section of the Rotline collapses outward onto the camp, concrete slabs and floodlight towers toppling, the dead pouring through the breach among the tents', 'catastrophe, dust, cold light and green spores',
          { caption: ['The Rotline held for forty-one days.'], sfx: 'KRA-KOOOM' }),
        P('tall', 'low', ['marsh', 'shambler'], 'rotline', 'Marsh alone on the parapet, his men fled, firing his pistol down at the dead climbing the fallen slabs', 'defiant, floodlight behind him',
          { dialogue: [['MARSH', 'Hold the line! Nobody leaves! NOBODY!']] }),
        P('wide', 'wide', ['marsh'], 'rotline', 'a vast pale green spore cloud rolls over the parapet and swallows Marsh; only his dark silhouette and peaked cap show inside it', 'awe, green glow, silence after noise',
          { caption: ['The last I saw of the Colonel, he was still holding it.'] }),
      ] },
      { n: 8, panels: [
        P('wide', 'wide', ['morrow_scarred', 'shambler'], 'camp', 'the camp in ruins, tents burning, the dead wandering among them; Morrow walks away through the smoke with a rucksack and the red-headed fire axe', 'smoke, grey ash, orange fire',
          { caption: ['The wall was open at last.', 'There was nowhere left to go.'] }),
        P('square', 'medium', ['morrow_scarred'], 'camp', 'Morrow stops by the abandoned ambulance, its back doors hanging open, and rests a hand on it one last time', 'quiet goodbye',
          { caption: ['I left the ambulance where it was.'] }),
        P('strip', 'wide', ['morrow_scarred'], 'main_street', 'Morrow small and alone, walking into the dead city between dark buildings, smoke rising behind', 'lonely, vast, grey',
          { caption: ['Nobody came back for the rest of us.'] }),
        P('square', 'close', ['morrow_scarred'], 'main_street', 'Morrow\'s face: the stitched scar, the red bandana at the throat, the axe on one shoulder, eyes ahead', 'hardening resolve',
          { caption: ['NEXT: ELEVEN WINTERS.'] }),
      ] },
    ] },
  { n: 3, title: 'Eleven Winters', logline: 'Years pass. Morrow becomes the Scavenger, and crosses the raiders of the Foundry.',
    cover: { cast: ['morrow_now', 'brann'], place: 'foundry', action: 'the Scavenger crouched on a rusted catwalk, axe ready, while below Brann lifts a lit firebomb, raider fires glowing in the yard' },
    beats: [
      'Page 1: The same rooftop through snow and summer, winter after winter. Morrow thinner, harder.',
      'Page 2: Morrow shaves their head with a mirror shard: the Scavenger.',
      'Page 3: The rules of the city.',
      'Page 4: A trade at the Foundry gate: medicine for shotgun shells. Brann.',
      'Page 5: The trade turns: the raiders want the rucksack, and the Scavenger with it.',
      'Page 6: A fight through furnaces and catwalks.',
      'Page 7: Escape with a pump shotgun and a burnt sleeve; Brann swears revenge.',
      'Page 8: A dead patrol car\'s radio crackles: "...Rotline..." Next: The Warden.',
    ],
    pages: [
      { n: 1, panels: [
        P('wide', 'establishing', ['morrow_scarred'], 'rooftop', 'Morrow alone on the flat rooftop under heavy snow, hunched beside a water tank, a small fire in an oil drum, the frozen city below', 'blue snow light, cold, silence',
          { caption: ['WINTER ONE.', 'You learn the city, or it eats you.'] }),
        P('wide', 'establishing', ['morrow_scarred'], 'rooftop', 'the same rooftop in a dusty summer heat haze, Morrow setting out tins and tarps to catch rain, thinner now', 'dusty yellow summer light, heat',
          { caption: ['SUMMER FOUR.', 'I stopped counting the dead. I started counting tins.'], continuity: 'the same rooftop as the panel before: the same water tank and air vents in the same places' }),
        P('square', 'medium', ['morrow_scarred'], 'rooftop', 'the same rooftop in deep snow again, Morrow gaunt, hair grown long and matted under a hood, breath steaming', 'blue snow light, endurance',
          { caption: ['WINTER SEVEN.'] }),
        P('square', 'close', ['morrow_scarred'], 'hideout', 'Morrow\'s hands in black fingerless gloves wrapped with grey duct tape, counting a short row of tins by candlelight', 'warm candlelight, scarcity',
          { caption: ['WINTER TEN.', 'Eleven tins. Good year.'] }),
      ] },
      { n: 2, panels: [
        P('wide', 'medium', ['morrow_scarred'], 'hideout', 'by candlelight Morrow, with long matted dark hair, holds up a long shard of broken mirror in one hand and a razor in the other', 'warm candlelight, a decision',
          { caption: ['Hair is something to grab.', 'Anything that grabs you, gets you.'], continuity: 'Morrow\'s hair is long and matted here, past the shoulders; the scar on their own LEFT cheek has healed pale' }),
        P('square', 'xclose', ['morrow_scarred'], 'hideout', 'the razor scraping across a half-shaved scalp, clumps of dark hair falling', 'intimate, harsh',
          { sfx: 'SKRITCH' }),
        P('tall', 'close', ['morrow_now'], 'hideout', 'the mirror shard reflects the finished face: shaved head, the pale scar, grey stubble, the red bandana at the throat. The Scavenger', 'cold, final, transformation',
          { caption: ['Morrow the paramedic didn\'t make it.', 'The Scavenger did.'], continuity: 'in the mirror the image flips: the scar appears on the right side of the reflected face, which is the Scavenger\'s own LEFT cheek' }),
      ] },
      { n: 3, panels: [
        P('wide', 'wide', ['morrow_now'], 'rooftop', 'the Scavenger crosses between two rooftops on a narrow plank bridge, far above a street full of the dead', 'grey daylight, vertigo',
          { caption: ['Rule one: never sleep below ground.'] }),
        P('wide', 'high', [], 'main_street', 'seen from high above, an inviting campfire burns in a ruined street; in the shadows of the doorways around it, figures wait with weapons', 'warm fire, menace in the dark',
          { caption: ['Rule two: never trust a fire you didn\'t light.'] }),
        P('wide', 'establishing', ['morrow_now'], 'rooftop', 'from a rooftop the Scavenger looks across the city at St. Agnes Hospital in the far distance, a faint green glow hanging over its roof', 'dusk, a quiet warning',
          { caption: ['Rule three: never go back to St. Agnes.'] }),
        P('square', 'medium', ['morrow_now', 'runner'], 'main_street', 'in a narrow alley the Scavenger brings the fire axe down on a runner without a sound', 'swift, silent, brutal',
          { caption: ['Rule four: be quieter than them.'], sfx: 'THUK' }),
      ] },
      { n: 4, panels: [
        P('splash', 'establishing', [], 'foundry', 'the Foundry at dusk in snow: a dead power plant walled with welded car doors and scrap, raider fires in the yard, one great furnace glowing orange inside', 'blue snow, orange furnace light, smoke',
          { caption: ['The Foundry.', 'Brann\'s people had the only working furnace in the city. And a lot of guns.'] }),
        P('wide', 'low', ['morrow_now', 'raider'], 'foundry', 'at the scrap gate, raiders aim rifles down from the wall at the Scavenger, who holds up a sealed white medicine box', 'tense, snow falling, firelight above',
          { dialogue: [['RAIDER', 'Brann! Walker at the gate. Says they\'ve got pills.']] }),
        P('tall', 'low', ['brann'], 'foundry', 'Brann leans on the rail of a catwalk above the gate, welding mask pushed up, firebomb dangling lazily from his fingers, grinning down', 'orange firelight from below, a showman',
          { dialogue: [['BRANN', 'Medicine for shells. Fair\'s fair. Come in out of the cold, friend.']] }),
        P('square', 'close', ['morrow_now'], 'foundry', 'the Scavenger\'s eyes narrowing under falling snow', 'distrust',
          { caption: ['Nobody in this city says friend.'] }),
      ] },
      { n: 5, panels: [
        P('wide', 'medium', ['morrow_now', 'brann'], 'foundry', 'inside the yard by the furnace, a steel table between Brann and the Scavenger: the medicine box on one side, a box of red shotgun shells on the other', 'orange furnace light, negotiation',
          { dialogue: [['BRANN', 'And the bag.'], ['MORROW', 'Not part of the deal.']] }),
        P('wide', 'wide', ['brann', 'raider'], 'foundry', 'raiders close in from every side of the yard; two of them light rags in firebomb bottles', 'the ring tightening, firelight',
          { dialogue: [['BRANN', 'Walker, everything\'s part of the deal.']] }),
        P('square', 'xclose', ['morrow_now'], 'foundry', 'under the table, the Scavenger\'s taped glove tightening on the haft of the fire axe', 'held breath',
          {}),
        P('square', 'medium', ['brann'], 'foundry', 'Brann hurls his lit firebomb straight at the table', 'sudden, fire',
          { sfx: 'FWOOMP' }),
      ] },
      { n: 6, panels: [
        P('tall', 'low', ['morrow_now', 'raider'], 'foundry', 'the Scavenger runs up a rusted catwalk stair as fire spreads across the yard below and raiders shoot from the gantries', 'orange fire, sparks, speed',
          { sfx: 'BRAKKA' }),
        P('wide', 'wide', ['morrow_now', 'raider'], 'foundry', 'on a high catwalk the Scavenger\'s axe swing knocks a raider over the rail into the dark below', 'impact, height',
          { sfx: 'KLANG' }),
        P('square', 'medium', ['morrow_now'], 'foundry', 'the Scavenger dives behind a boiler as a firebomb bursts against it', 'heat, flame wash',
          { sfx: 'FWOOSH' }),
        P('square', 'close', ['morrow_now'], 'foundry', 'the Scavenger wrenches a pump shotgun out of a fallen raider\'s hands', 'a turn, determination',
          { continuity: 'the fallen raider wears a gas mask and scrap armour; only the shotgun and the Scavenger\'s hands are in focus' }),
      ] },
      { n: 7, panels: [
        P('wide', 'low', ['morrow_now', 'raider'], 'foundry', 'the Scavenger fires the pump shotgun from the hip, raiders scattering across the burning yard', 'muzzle flash, chaos',
          { sfx: 'BOOM  KA-CHK' }),
        P('wide', 'wide', ['morrow_now'], 'foundry', 'the Scavenger drops from the top of the Foundry wall into deep snow outside, smoke pouring out behind', 'blue snow outside, orange inside',
          { continuity: 'from here on the Scavenger carries the pump shotgun, and the left sleeve of the olive jacket is scorched black and still smoking' }),
        P('tall', 'low', ['brann'], 'foundry', 'Brann on top of the wall, lit from below by fire, armour blackened, pointing out into the night', 'fury, firelight',
          { dialogue: [['BRANN', 'You\'re a dead walker, Scavenger! You hear me? I\'ll find you!']] }),
        P('square', 'wide', ['morrow_now'], 'main_street', 'the Scavenger walks on through falling snow, shotgun over one shoulder, not looking back', 'cold, calm',
          { caption: ['He meant it.', 'They always do.'] }),
      ] },
      { n: 8, panels: [
        P('wide', 'wide', ['morrow_now'], 'main_street', 'night on Main Street in snow: the Scavenger walks past a dead police patrol car, snow piled on its roof, no markings or lettering on it', 'blue night, silence',
          { caption: ['On the way home.'] }),
        P('square', 'close', [], 'main_street', 'inside the patrol car, a dashboard radio\'s small green light flickers on in the dark', 'a tiny green light, unexpected',
          { sfx: 'KSSSHHT' }),
        P('square', 'xclose', ['morrow_now'], 'main_street', 'the Scavenger\'s face at the car window, lit green by the radio, listening hard', 'green glow, stillness',
          { dialogue: [['RADIO', '...kssht... Rotline... kssht...']] }),
        P('strip', 'wide', [], 'rotline', 'far away on the horizon, the dark line of the wall under snow, a single floodlight still burning on it', 'distant, cold, one light',
          { caption: ['Somebody was still at the wall.', 'NEXT: THE WARDEN.'] }),
      ] },
    ] },
  { n: 4, title: 'The Warden', logline: 'Following the signal to the old Rotline command post, the Scavenger finds Colonel Marsh. Still on duty.',
    cover: { cast: ['warden'], place: 'rotline', action: 'the Warden looming in the floodlit checkpoint, rotary gun arm raised, fungus bursting from the shoulders, sandbags and spent shell casings around his boots' },
    beats: [
      'Page 1: The Rotline by night; a fresh tripwire across the way in.',
      'Page 2: The command post: a radio still playing a looped order in Marsh\'s voice.',
      'Page 3: Someone still on guard: fresh shell casings, the dead laid out in rows.',
      'Page 4: Floodlights snap on. The Warden: Marsh, swollen with fungus, his arm a rotary gun.',
      'Page 5: Pinned behind sandbags while the gun chews through everything.',
      'Page 6: The Scavenger kills the generator; in the dark the Warden enrages and the dogs come.',
      'Page 7: Escape through the containers; the Warden back on the wall, guarding a gate nobody uses.',
      'Page 8: At dawn the Scavenger takes the radio: "He never left his post." Next: The Underline.',
    ],
    pages: [
      { n: 1, panels: [
        P('splash', 'establishing', [], 'rotline', 'the Rotline at night seen from a distance: the breached wall, rows of anti-tank hedgehogs, stacked shipping containers, dead floodlight towers, one sodium lamp still burning over a checkpoint', 'sodium yellow light, black shadows, rain',
          { caption: ['The Rotline.', 'I hadn\'t been back in eleven years.'] }),
        P('wide', 'medium', ['morrow_now'], 'rotline', 'the Scavenger crawls on their belly through a cut in a chain-link fence, the pump shotgun slung across their back', 'wet, careful, yellow light from behind',
          { caption: ['Nobody had.', 'That was the point.'] }),
        P('square', 'xclose', ['morrow_now'], 'rotline', 'a thin tripwire glinting across the gap at ankle height, strung to a row of tin cans; the Scavenger\'s taped glove stops an inch short of it', 'held breath, one glint of light',
          { caption: ['Somebody had set wire.', 'Recently.'] }),
      ] },
      { n: 2, panels: [
        P('wide', 'wide', ['morrow_now'], 'command_post', 'the steel door of the sandbagged command post stands ajar, a dim yellow bulb glowing inside; the Scavenger at the threshold, shotgun raised', 'yellow light spilling into black',
          {}),
        P('wide', 'medium', ['morrow_now'], 'command_post', 'inside, a military field radio on the steel desk, its dial glowing; the Scavenger leans in to listen', 'dim bulb, dust, an empty room',
          { dialogue: [['RADIO', 'This is Colonel Marsh. The Rotline is closed. Return to your homes. This is Colonel Marsh...']] }),
        P('square', 'close', ['marsh'], 'command_post', 'a framed photograph propped on the desk: Colonel Marsh years ago, clean uniform, stern, saluting', 'faded, dusty, the past',
          { continuity: 'this is a photograph in a frame on the desk, not a living person in the room' }),
        P('square', 'xclose', ['morrow_now'], 'command_post', 'the Scavenger\'s finger switches the radio off; the dial goes dark', 'sudden silence',
          { caption: ['Eleven years on a loop.'] }),
      ] },
      { n: 3, panels: [
        P('square', 'xclose', [], 'rotline', 'bright new brass shell casings scattered in the mud by the boot of the Scavenger, rain beading on them', 'gleam of new brass in sodium light',
          { caption: ['The casings were new.'] }),
        P('wide', 'establishing', [], 'rotline', 'in the checkpoint courtyard, dozens of the dead laid out in perfectly straight rows like soldiers on parade, arms folded across their chests', 'eerie order, yellow light, rain',
          { caption: ['And somebody had been tidying up.'] }),
        P('wide', 'medium', ['morrow_now'], 'rotline', 'the Scavenger crouches by a row of the bodies and looks at a boot print in the mud, far too large for a man', 'dread, close to the ground',
          { caption: ['Big boots.'] }),
        P('square', 'low', [], 'rotline', 'looking straight up the dead floodlight towers around the courtyard into the rain', 'stillness before',
          {}),
      ] },
      { n: 4, panels: [
        P('wide', 'high', ['morrow_now'], 'rotline', 'a ring of floodlights snaps on all at once, blinding sodium yellow, catching the Scavenger alone in the middle of the courtyard', 'blinding glare, exposed',
          { sfx: 'KA-CHUNK  KA-CHUNK  KA-CHUNK' }),
        P('splash', 'low', ['warden'], 'rotline', 'the Warden rises on the sandbagged parapet above the courtyard: towering, rotting, cap on, fungus bursting from his shoulders, the rotary gun arm lifting', 'the reveal, glowing green eyes, floodlight behind',
          { dialogue: [['LOUDSPEAKER', 'No one leaves.']] }),
        P('square', 'close', ['morrow_now'], 'rotline', 'the Scavenger\'s face in the glare, recognition dawning', 'shock, yellow light',
          { dialogue: [['MORROW', '...Colonel.']], caption: ['I\'d know that cap anywhere.'] }),
        P('square', 'xclose', ['warden'], 'rotline', 'the barrels of the rotary gun beginning to spin', 'menace, motion blur',
          { sfx: 'WHIRRRR' }),
      ] },
      { n: 5, panels: [
        P('strip', 'wide', ['morrow_now', 'warden'], 'rotline', 'the rotary gun tears a line through sandbags and a shipping container as the Scavenger dives for cover', 'devastation, sparks, flying sand',
          { sfx: 'BRRRRRRRT' }),
        P('wide', 'medium', ['morrow_now'], 'rotline', 'the Scavenger pressed flat behind a sandbag wall that is being shredded, sand spraying over them, shotgun clutched', 'pinned, deafening',
          { caption: ['A shotgun is a conversation.', 'That gun was a speech.'] }),
        P('square', 'ots', ['morrow_now'], 'rotline', 'over the Scavenger\'s shoulder: across the open yard, a generator shed, thick cables running from it up to the floodlight towers', 'a plan forming',
          {}),
        P('square', 'wide', ['morrow_now'], 'rotline', 'the Scavenger sprints across the open ground toward the shed as bullets kick up the mud at their heels', 'desperate speed',
          {}),
      ] },
      { n: 6, panels: [
        P('square', 'medium', ['morrow_now'], 'rotline', 'inside the shed, the Scavenger swings the fire axe through the generator\'s thick cables in a burst of sparks', 'sparks, decisive',
          { sfx: 'KRZZAK' }),
        P('wide', 'wide', ['warden'], 'rotline', 'total darkness: only the Warden\'s glowing green eyes and the flash of his gun firing blind', 'black, green eyes, muzzle flash',
          { sfx: 'BRRRT' }),
        P('square', 'close', ['warden'], 'rotline', 'the Warden throws back his head in rage, fungus pulsing; a siren starts on the wall', 'fury, red siren light',
          { sfx: 'WAOOOOO' }),
        P('wide', 'wide', ['dog'], 'rotline', 'infected dogs pour out from between the containers, a pack of glowing green eyes racing through the dark', 'terror, speed',
          {}),
      ] },
      { n: 7, panels: [
        P('tall', 'high', ['morrow_now', 'dog'], 'rotline', 'the Scavenger runs through a maze of stacked shipping containers, dogs close behind', 'claustrophobic, red siren light',
          {}),
        P('square', 'medium', ['morrow_now', 'dog'], 'rotline', 'the Scavenger slams a container door shut on a leaping dog', 'impact',
          { sfx: 'KLANNG' }),
        P('wide', 'wide', ['warden'], 'rotline', 'from far off, the Warden stands on top of the wall above the open, broken gate, silhouetted against a single burning floodlight, keeping watch', 'tragic, lonely, the last light',
          { caption: ['He went back to the gate.', 'Guarding a door nobody used anymore.'] }),
      ] },
      { n: 8, panels: [
        P('wide', 'medium', ['morrow_now'], 'command_post', 'grey dawn through the bunker door: the Scavenger unclips the field radio from the desk and straps it to their rucksack', 'grey dawn, quiet',
          {}),
        P('square', 'close', ['marsh'], 'command_post', 'the framed photo of Marsh lying face up on the empty desk', 'still, sad',
          { caption: ['He never left his post.'], continuity: 'a photograph in a frame, not a living person' }),
        P('wide', 'wide', ['morrow_now'], 'rotline', 'the Scavenger walks away from the wall in the grey dawn, the radio on their back', 'cold dawn, purpose',
          { caption: ['The radio worked. It just needed an antenna.', 'The only mast still standing was across the river.'] }),
        P('strip', 'wide', [], 'underline', 'a subway entrance in a ruined street, steps descending into black flooded water', 'cold, dark, inviting nobody',
          { caption: ['NEXT: THE UNDERLINE.'] }),
      ] },
    ] },
  { n: 5, title: 'The Underline', logline: 'The radio needs a working antenna. The only route to one is under the city, and Brann is waiting there.',
    cover: { cast: ['morrow_now', 'abomination'], place: 'underline', action: 'the Scavenger waist-deep in green-black water lighting a flare, the Abomination rising out of the dark behind a derailed train car' },
    beats: [
      'Page 1: Down into the flooded subway with a flare.',
      'Page 2: Wading the tunnel; crawlers under the water.',
      'Page 3: Brann\'s ambush in the station; a flamethrower taken from a dead raider.',
      'Page 4: The pump room: the Scavenger drains the tunnel, and Brann catches up.',
      'Page 5: The water drains and reveals the Abomination. It takes Brann.',
      'Page 6: A running fight along the platforms; acid floods the floor.',
      'Page 7: The flamethrower and a fuel tank: the Abomination burns.',
      'Page 8: Daylight at the far end; the antenna cut from its mast. Next: Last Call.',
    ],
    pages: [
      { n: 1, panels: [
        P('wide', 'establishing', ['morrow_now'], 'underline', 'a subway entrance in the rain, its steps disappearing into still green-black water; the Scavenger stands at the top looking down, radio on the rucksack', 'grey rain, a black mouth in the ground',
          { caption: ['The bridges were gone.', 'The Underline wasn\'t. Not all of it.'] }),
        P('tall', 'medium', ['morrow_now'], 'underline', 'the Scavenger wades down the flooded steps lighting a red flare, the water already at their knees', 'red flare light on green-black water',
          { sfx: 'FSSST' }),
        P('wide', 'establishing', [], 'underline', 'a flooded station hall: a dead train half sunk at the platform, cracked cream tiles, the red flare light reflecting across black water', 'eerie stillness, red and green',
          {}),
      ] },
      { n: 2, panels: [
        P('wide', 'wide', ['morrow_now'], 'underline', 'waist-deep in a black tunnel, the Scavenger holds the flare high, the shotgun held above the water in the other hand', 'claustrophobic, red light, ripples',
          { caption: ['Waist-deep, for half a mile.', 'I tried not to think about what else was in it.'] }),
        P('square', 'xclose', ['crawler'], 'underline', 'just below the dark surface of the water, pale shapes with glowing green eyes glide toward the Scavenger\'s legs', 'dread, green eyes under water',
          {}),
        P('square', 'medium', ['morrow_now', 'crawler'], 'underline', 'a crawler bursts up out of the water clawing at the Scavenger', 'sudden, spray',
          { sfx: 'SPLSSH' }),
        P('square', 'close', ['morrow_now'], 'underline', 'the Scavenger chops down into the churning water with the fire axe', 'violent, splashing',
          { sfx: 'THUK' }),
      ] },
      { n: 3, panels: [
        P('wide', 'wide', ['brann', 'raider'], 'underline', 'on the station platform, lantern light: raiders rise from behind the dead train with rifles aimed; Brann stands on the train roof, firebomb in hand', 'ambush, warm lantern light, grins',
          { dialogue: [['BRANN', 'Told you I\'d find you, Scavenger.']] }),
        P('square', 'low', ['morrow_now', 'raider'], 'underline', 'from the water, the Scavenger fires the shotgun up at a raider wearing a flamethrower tank on his back', 'muzzle flash, chaos',
          { sfx: 'BOOM' }),
        P('square', 'medium', ['morrow_now'], 'underline', 'the Scavenger hauls a flamethrower and its fuel tank off a fallen raider on the platform edge', 'grim practicality',
          { caption: ['His loss.'], continuity: 'the fallen raider lies face-down, gas mask on; from here on the Scavenger wears the flamethrower tank on their back over the rucksack' }),
        P('strip', 'wide', ['morrow_now', 'brann', 'raider'], 'underline', 'the Scavenger runs off down a side passage as Brann waves his raiders after them', 'pursuit, lantern light swinging',
          { dialogue: [['BRANN', 'After them!']] }),
      ] },
      { n: 4, panels: [
        P('wide', 'establishing', ['morrow_now'], 'underline', 'an old pump room: great rusted pumps, pipes and one huge lever switch on the wall, a single caged emergency light still burning', 'dim yellow emergency light, machinery',
          { caption: ['The pumps still had power.', 'Somebody had wanted this tunnel dry, once.'] }),
        P('square', 'medium', ['morrow_now'], 'underline', 'the Scavenger hauls the huge lever down with both hands', 'effort, sparks',
          { sfx: 'KA-CHUNK' }),
        P('square', 'wide', [], 'underline', 'the pumps roar to life and the black water in the tunnel swirls down into the drains', 'motion, noise',
          { sfx: 'GLLRRRRRG' }),
        P('wide', 'medium', ['brann', 'raider'], 'underline', 'Brann and his raiders crowd the pump-room door, rifles up, Brann grinning with the firebomb', 'cornered, lantern light',
          { dialogue: [['BRANN', 'Nowhere to go now, walker.']] }),
      ] },
      { n: 5, panels: [
        P('splash', 'establishing', ['abomination'], 'underline', 'the water drains away from the tunnel floor to reveal what lay under it: the Abomination curled in the mud between the tracks, every one of its heads opening glowing green eyes', 'the reveal, green eyes in black mud, dripping',
          { caption: ['The water had been the only thing keeping it asleep.'] }),
        P('square', 'close', ['brann'], 'underline', 'Brann turns around, his grin gone, face lit green from below', 'horror, green light',
          { dialogue: [['BRANN', '...what is that?']] }),
        P('wide', 'wide', ['abomination', 'brann'], 'underline', 'many arms of the Abomination drag Brann off his feet into the dark of the tunnel; his firebomb falls spinning', 'violence shown, not lingered on, darkness swallowing',
          { caption: ['Brann found me.', 'Something else found Brann.'], sfx: 'SKRAAACH' }),
      ] },
      { n: 6, panels: [
        P('strip', 'wide', ['morrow_now', 'abomination'], 'underline', 'the Scavenger runs along the station platform as the Abomination drags itself after them on its hands, spraying green acid', 'speed, green glow, dripping',
          { sfx: 'HSSSSS' }),
        P('square', 'medium', ['morrow_now'], 'underline', 'acid eats through the platform floor and the Scavenger leaps across the gap', 'peril, motion',
          {}),
        P('square', 'xclose', ['morrow_now'], 'underline', 'drops of acid hissing and smoking on the Scavenger\'s boot', 'close call',
          {}),
        P('wide', 'low', ['morrow_now', 'abomination'], 'underline', 'the Scavenger turns and fires a burst of the flamethrower; the Abomination flinches but keeps coming', 'orange flame against green',
          { sfx: 'FWOOOSH', caption: ['Not enough.'] }),
      ] },
      { n: 7, panels: [
        P('wide', 'medium', ['morrow_now'], 'underline', 'the Scavenger kicks a rusted diesel tank on a maintenance trolley rolling down the rails toward the Abomination', 'desperate idea',
          {}),
        P('square', 'low', ['morrow_now'], 'underline', 'the Scavenger braces and aims the flamethrower down the tunnel', 'calm before',
          { caption: ['One chance.'] }),
        P('splash', 'wide', ['abomination'], 'underline', 'the fuel tank explodes and orange fire fills the tunnel, the Abomination burning in the heart of it', 'flamethrower orange, blinding',
          { sfx: 'KA-WHOOOOM' }),
        P('square', 'close', ['morrow_now'], 'underline', 'the empty flamethrower drops from the Scavenger\'s hand onto the wet tracks, smoke drifting past', 'exhaustion, quiet',
          { caption: ['The fuel was gone.', 'So was it.'], continuity: 'from here on the Scavenger no longer carries the flamethrower' }),
      ] },
      { n: 8, panels: [
        P('tall', 'low', ['morrow_now'], 'underline', 'the Scavenger climbs a stairway up toward a square of daylight at the far end, smoke rising behind', 'daylight at last',
          {}),
        P('wide', 'establishing', [], 'rooftop', 'across a ruined street, a tall rusted radio mast stands on a rooftop against the sky', 'pale daylight, a goal',
          {}),
        P('wide', 'medium', ['morrow_now'], 'rooftop', 'on the rooftop the Scavenger cuts an antenna free from the mast, the whole city spread out below', 'wind, height, achievement',
          {}),
        P('strip', 'wide', ['morrow_now'], 'rooftop', 'the Scavenger in silhouette walking along the rooftops against sunset, the antenna over one shoulder', 'orange sunset, hope',
          { caption: ['NEXT: LAST CALL.'] }),
      ] },
    ] },
  { n: 6, title: 'Last Call', logline: 'The radio finally speaks. Evac flies at dawn from beyond the wall, and the Scavenger has one night to cross the whole city.',
    cover: { cast: ['morrow_now'], place: 'main_street', action: 'the Scavenger walking away from the viewer down Main Street at dusk, axe in hand, red bandana, the floodlit wall far ahead on the horizon, the Bloom glowing green over the rooftops' },
    beats: [
      'Page 1: The antenna rigged on the rooftop where it all started; the radio warms up.',
      'Page 2: Evac Control, a voice only: one last flight, from beyond the Bloom, at dawn.',
      'Page 3: Packing: the axe, the pistol, the empty shotgun left behind. The bandana knotted at the throat.',
      'Page 4: Memory: Dana in the ambulance, "Find the way out."',
      'Page 5: The route on a stained map. Seven zones.',
      'Page 6: Far off, the Bloom pulses: what grew under St. Agnes now has a heart the size of a building.',
      'Page 7: Dusk on Main Street; the first shamblers turn toward the sound of boots.',
      'Page 8: The game\'s opening shot: "Seven zones. One night." Back cover: PLAY ROTLINE.',
    ],
    pages: [
      { n: 1, panels: [
        P('wide', 'establishing', ['morrow_now'], 'rooftop', 'the Scavenger bolts the antenna to the water tank on the same flat rooftop from years ago, a cable trailing down through a roof hatch', 'dusk orange, wind',
          { caption: ['The same roof.', 'Eleven winters later.'] }),
        P('wide', 'medium', ['morrow_now'], 'hideout', 'below in the hideout, the field radio sits on a crate beside a candle; the Scavenger kneels and turns its dial', 'warm candle, green dial glow',
          { sfx: 'KSSSHHHH' }),
        P('square', 'xclose', [], 'hideout', 'the radio\'s dial glowing green, its needle sweeping slowly', 'waiting, hum',
          { continuity: 'the dial has plain tick marks and no numbers or letters' }),
      ] },
      { n: 2, panels: [
        P('square', 'close', [], 'hideout', 'the radio\'s speaker grille in the candlelight', 'a voice from nowhere',
          { dialogue: [['RADIO', '...any survivors, any survivors, this is Evac Control. Respond.']] }),
        P('wide', 'medium', ['morrow_now'], 'hideout', 'the Scavenger snatches up the radio handset, almost knocking the candle over', 'urgency, disbelief',
          { dialogue: [['MORROW', 'Evac Control, I hear you. I\'m here. I\'m alive.']] }),
        P('square', 'close', [], 'hideout', 'the radio dial glowing in the dark, the candle flame bending', 'tension',
          { dialogue: [['RADIO', 'One last flight. Landing zone beyond the Bloom. Wheels up at dawn. We can\'t wait for anyone.']] }),
        P('square', 'medium', ['morrow_now'], 'hideout', 'the Scavenger sits back against the wall, handset loose in one hand, staring at nothing', 'stillness, the weight of it',
          { caption: ['Eleven years of static.', 'Then the radio spoke.'] }),
      ] },
      { n: 3, panels: [
        P('wide', 'high', [], 'hideout', 'seen from above, laid out on a crate: the red-headed fire axe, a pistol with one magazine, and a pump shotgun with its breech open and empty', 'candlelight, inventory',
          { caption: ['The shotgun was empty.', 'The pistol nearly was.'], continuity: 'exactly one axe, one pistol and one shotgun' }),
        P('square', 'close', ['morrow_now'], 'hideout', 'the Scavenger knots the faded red bandana at their throat', 'ritual, quiet',
          {}),
        P('wide', 'wide', ['morrow_now'], 'rooftop', 'the Scavenger on the rooftop at dusk with the axe and rucksack, looking across the city to the floodlit wall far away on the horizon', 'dusk orange, the long view',
          { caption: ['This is where it started.'] }),
      ] },
      { n: 4, panels: [
        P('wide', 'medium', ['morrow_then', 'dana'], 'ambulance_back', 'a memory: in the back of the ambulance, Dana presses the red bandana into young Morrow\'s gloved hand', 'faded, washed-out memory colours, the bandana the only strong red',
          { dialogue: [['DANA', 'Keep it. Find the way out.']], continuity: 'a memory of Issue #1: Dana\'s LEFT forearm is bandaged, her curly hair uncovered; exactly one red bandana' }),
        P('square', 'xclose', ['morrow_then'], 'ambulance_back', 'young Morrow\'s blue latex glove closing around the red bandana', 'memory, faded except for the red',
          {}),
        P('square', 'xclose', ['morrow_now'], 'hideout', 'now: the Scavenger\'s taped, fingerless-gloved hand closing around the same faded red bandana at their throat', 'the present, candlelight, the same red',
          { caption: ['Took me eleven years, Dana.'] }),
      ] },
      { n: 5, panels: [
        P('wide', 'high', [], 'hideout', 'from above, a stained hand-drawn map of the city spread across a crate, a red route snaking through seven districts toward a wall at the far edge, a candle at the corner', 'candlelight, planning',
          { caption: ['Main Street. The Overpass. St. Agnes. The Underline. The Foundry. The Rotline. The Bloom.'], continuity: 'the map is drawn with shapes only: streets, blocks, a hospital cross, a river, the wall; no words, letters or numbers anywhere on it' }),
        P('square', 'xclose', ['morrow_now'], 'hideout', 'the Scavenger\'s gloved finger tracing the red route past the small hospital cross on the map', 'focus',
          { caption: ['Seven zones.'], continuity: 'no words or letters on the map' }),
        P('square', 'close', ['morrow_now'], 'hideout', 'the Scavenger pinches out the candle; only their eyes and the scar catch the last light', 'darkness falls',
          {}),
      ] },
      { n: 6, panels: [
        P('wide', 'establishing', [], 'bloom', 'far across the city at dusk, glowing green veins spread out under the streets from St. Agnes and run past the wall into a sea of living fungus, pulsing all at once', 'toxic green against dusk orange, scale',
          { caption: ['Far across the city, the ground was breathing.'] }),
        P('splash', 'low', ['hiveheart'], 'bloom', 'beyond the wall, inside a collapsed building wrapped in fungus, the Hive Heart beats, its cluster of green eyes opening one after another', 'awe, dread, glowing toxic green',
          { caption: ['What Dana and I found under St. Agnes', 'had grown up.'] }),
      ] },
      { n: 7, panels: [
        P('tall', 'medium', ['morrow_now'], 'main_street', 'the Scavenger drops down the last rung of a fire escape onto Main Street at dusk', 'dusk orange, quiet street',
          {}),
        P('square', 'xclose', ['morrow_now'], 'main_street', 'worn brown combat boots landing on wet asphalt beside the axe head', 'sound in a silent street',
          { sfx: 'THUD' }),
        P('strip', 'wide', ['shambler'], 'main_street', 'all down the street, shamblers turn their heads toward the sound, their eyes lighting up green one by one', 'dusk turning dark, green eyes multiplying',
          {}),
      ] },
      { n: 8, panels: [
        P('splash', 'ots', ['morrow_now'], 'main_street', 'the Scavenger seen from behind at the start of Main Street: rucksack, red bandana, fire axe in one hand; ruined shopfronts on either side, the dead in the street ahead, the floodlit wall far away on the horizon and the Bloom glowing green above the rooftops', 'dusk orange and toxic green, the beginning',
          { caption: ['Seven zones.', 'One night.'], continuity: 'the same view as the game\'s first shot: the Scavenger left of centre, the street running straight to the wall on the horizon' }),
      ] },
    ] },
];
