# Comic bible

*ROTLINE*, the comic: a six-issue prequel that ends where the game begins. It promotes the game on social media one panel per slide, and it holds together as a printable comic. This is the direction. The cast, places and every panel of the scripted issues are data in [`tools/promo-source.mjs`](../tools/promo-source.mjs). Every prompt, ready to paste with its references and lettering, is in [PROMO_PROMPTS.md](PROMO_PROMPTS.md).

- [The series](#the-series)
- [Story and tone](#story-and-tone)
- [Cast](#cast)
- [Places](#places)
- [Look](#look)
- [Working with the image AI](#working-with-the-image-ai)
- [Writing the next issue](#writing-the-next-issue)
- [Pages and lettering](#pages-and-lettering)
- [The social cut](#the-social-cut)
- [Checklist for an issue](#checklist-for-an-issue)

## The series

| # | Title | Story | Status |
| --- | --- | --- | --- |
| 1 | **Day Zero** | Eleven years ago: paramedics Morrow and Dana Reyes answer a call to St. Agnes on the night the Rot wakes up. Morrow finds the fire axe; Dana gives Morrow the red bandana. | Scripted: 30 panels |
| 2 | **The Wall** | The first weeks behind the Rotline. Colonel Marsh holds the gate; Morrow gets the scar on the left cheek; the wall falls. | Page outline |
| 3 | **Eleven Winters** | Morrow becomes the Scavenger (the shaved head) and crosses Brann's raiders at the Foundry. | Page outline |
| 4 | **The Warden** | The Rotline's command post: Colonel Marsh is still on duty, swollen with fungus, his arm a rotary gun. | Page outline |
| 5 | **The Underline** | Under the city for a radio antenna; the Abomination in the flooded subway. | Page outline |
| 6 | **Last Call** | The radio speaks: one evac flight beyond the wall, tonight. The last page is the game's first shot. | Page outline |

Each issue is a cover, 8 story pages and a back-cover ad (*Play ROTLINE free*). The page outlines for issues 2–6 are in `tools/promo-source.mjs` (`beats`) and below; each becomes about 32 panels when it's scripted ([Writing the next issue](#writing-the-next-issue)).

**Why a prequel:** every issue sets up something you'll meet in the game: the axe, the bandana, the scar, St. Agnes, the Warden, the Abomination, the Hive Heart growing under the hospital. Issue #6 hands straight over to Main Street, and every issue ends on the game.

## Story and tone

**Timeline.** Day Zero (#1) → the wall goes up the next morning → the first weeks and the fall of the Rotline (#2) → eleven winters (#3–#5) → the last night (#6) → the game.

**Tone.** Horror with a heart. The dead are frightening and the city is grim, but the story is about one promise: Dana's *find the way out*. The red bandana stands for it and is always red, even in a panel with no other colour.

**Rules.**
- Violence is shown, not lingered on: a bite, a swing, a splash. No dismemberment close-ups, no torture.
- No sexual content. No real places, brands, logos, people or other games. The city has no name.
- Morrow's pronoun is *they*. Morrow speaks little and plainly, and the narration is Morrow's own voice, past tense, dry.
- The dead never talk. Raiders and soldiers do.
- One idea per panel. Sound effects only for things that matter.

## Cast

Each character has a **canon description** in `tools/promo-source.mjs` (`CAST`). Every panel prompt repeats it word for word, and attaches the character's reference sheet. To change how someone looks, change the canon there, then regenerate the reference sheet; never change a single panel's description.

| Character | Issues | Look (short) | Notes |
| --- | --- | --- | --- |
| **The Scavenger (Morrow, now)** | 3–6 | Early 40s, shaved head, pale diagonal scar on the **left** cheek, grey stubble, faded red bandana at the throat, olive field jacket, black fingerless gloves with grey tape, rucksack, red-headed fire axe | Matches the status-bar portrait and the gloved hands on every weapon in the game. |
| **Morrow (then)** | 1–2 | Early 30s paramedic, short messy dark hair, clean-shaven, **no scar**, navy uniform with silver stripes | Gets the scar in #2 and shaves their head in #3. |
| **Dana Reyes** | 1 | Paramedic, late 20s, curly black hair under a **red bandana headband**, crooked grin | Bitten in #1; gives Morrow the bandana. Appears in #6 as a memory. |
| **Colonel Marsh** | 2, 4 | 50s, grey moustache, peaked cap, olive greatcoat, gloves | Holds the gate in #2; becomes the Warden. |
| **The Warden** | 4, 6 | Marsh infected: towering, grey rotting skin, glowing green eyes under the cap, red-capped fungus at the shoulders, right arm fused into a rotary gun | The Z6 boss. |
| **Brann** | 3, 5 | Raider boss: scrap-plate armour over a leather apron, welding mask pushed up, burn scars, red sash on the left arm, a firebomb | Leads the Foundry raiders. |
| **Shambler, Runner** | all | As in the game: glowing green eyes, grey-green skin; office shirts, hi-vis vests, scrubs; tracksuits | Same designs as the game's enemies. |
| **The Abomination** | 5 | A fused mass of a dozen bodies, many arms and heads, dragging itself on its hands | The Z4 boss. |
| **Evac Control** | 6 | A voice on the radio; never shown | |

The game's own enemy reference sheets (`art-source/references/enm_*_ref.png`) are a useful second reference for the dead.

## Places

Canon descriptions live in `PLACES` in the source, and each has a location reference sheet. The places are St. Agnes outside, its corridors and its boiler room, the ambulance cab and the back of the ambulance, Main Street, a rooftop, the Rotline, the Foundry, the Underline and the Bloom. They match the game's zones, so a reader who plays recognises them.

## Look

**Style words** (in every prompt, from `COMIC_STYLE`): comic book panel art, bold black ink outlines with brush-like line weight, heavy spot blacks, flat colours with a coarse halftone dot texture in the shadows, a gritty 1990s independent horror comic look. The palette is limited and muted (rust brown, concrete grey, sickly green, dried-blood red) with accents of orange firelight and glowing toxic green. It's the game's palette as colours, not pixels: the comic is never pixel art.

**Never** name an artist, a publisher or another comic in a prompt, for originality and because the AI would imitate them. The style is described in plain words only.

**Colour script.** Each issue has a dominant light, so a reader can tell them apart at a glance:

| Issue | Light |
| --- | --- |
| 1 Day Zero | Night rain; red siren light against the green glow of the spores |
| 2 The Wall | Cold white floodlights on grey concrete; one warm campfire |
| 3 Eleven Winters | The seasons: blue snow, dusty summer; orange furnace light at the Foundry |
| 4 The Warden | Sodium yellow floodlights, black shadows, green eyes |
| 5 The Underline | Green-black water, flares, then flamethrower orange |
| 6 Last Call | Dusk orange turning to the Bloom's toxic green |

**Lettering space.** Panels with captions or dialogue are prompted to leave a calm, uncluttered area along the top. Keep it; balloons go there.

## Working with the image AI

The rules that keep 200 panels looking like one comic:

1. **References first, and lock them.** Make every character sheet (`ref_<character>`) and location sheet (`ref_place_<place>`) before any panel. Generate until a sheet matches its canon exactly: the scar on the **left** cheek, bandana colour, hair, costume. Save the chosen sheet to `promo/comic/references/` and the raw candidates to `art-source/promo/<job>/`. A locked sheet doesn't change mid-issue. If one must change, regenerate every panel that attaches it.
2. **One panel per generation.** Paste the job's prompt exactly as it is. Attach every reference the job lists (the characters in it and its place), as character or image references. Use the negative prompt from the top of PROMO_PROMPTS.md if your tool takes one. Generate at the aspect the job lists.
3. **Make four, keep one.** Choose the candidate that matches the canon and the action, then check: right face and scar side, right costume, red bandana, five fingers, no extra people, and **no text anywhere**.
4. **Fix, don't settle.** Inpaint hands and faces. Paint out any lettering, signs or watermarks the AI adds: the image AI can't spell, and all words are added later.
5. **Keep continuity.** Wounds, dirt and gear carry from panel to panel and issue to issue: Dana's bandaged forearm after page 6 of #1, the scar from #2 on, the shotgun from #3 on. The script's action line says so when it matters; check it.
6. **Save the panel** at the job's path (`promo/comic/issue-NN/panels/<id>.png`). For print, upscale it two to three times with an image upscaler, and never upscale the references.

**Covers** are generated the same way, tall, with the top fifth left as dark sky. The logo (from `promo/out/logo_x8.png`), the issue number and the title are laid on top in layout.

## Writing the next issue

Issues 2–6 have a page-by-page outline (`beats`). To script one, turn each page into panels in `tools/promo-source.mjs`, in the same form as Issue #1:

```js
P('wide', 'medium', ['morrow_then', 'marsh'], 'rotline',
  'Morrow at the gate holding up a medical bag; Marsh looks down from the parapet, unmoved',
  'cold white floodlight, rain',
  { dialogue: [['MORROW', 'We have sick people. We need medicine.'], ['MARSH', 'The wall doesn\'t open.']] }),
```

- **Shape:** `splash` (a full page), `wide`, `strip` (very wide), `tall`, `square`. **Shot:** `establishing`, `wide`, `medium`, `close`, `xclose`, `low`, `high`, `ots`.
- **Cast:** keys from `CAST`. A new character needs a `CAST` entry first, with a canon description and the issues it's in. **Place:** a key from `PLACES`; add one the same way.
- **Action:** one moment, concrete and visual: who, doing what, where in the frame. **Mood:** the light and the feeling.
- **Words:** `caption` (narration), `dialogue` ([speaker, line] pairs, at most about 25 words a balloon), `sfx`.
- **Pages:** 1–6 panels each, usually 4. A splash only for a big reveal. Let a page's last panel make the reader swipe.

Then run `npm run build:promo`. It refuses unknown characters or places, a character in an issue they aren't in (no shaved-head Morrow in #1), pages with more than six panels, and any prompt without *no text*. Add the issue's covers and panels to the list and generate in order.

**Outlines, issues 2–6:**

**#2 The Wall.** 1: week three, a survivor camp at the foot of the wall; Morrow treats the sick from the old ambulance. 2: a loudspeaker: no one leaves; Colonel Marsh on the parapet. 3: Morrow asks for medicine at the gate; Marsh refuses. 4: night, survivors try to climb; Morrow pulls a child back and the razor wire opens their left cheek. 5: stitches by firelight; the scar in a cracked mirror. 6: the Bloom splits the concrete under the checkpoint; soldiers turn. 7: the wall falls; Marsh fires from the parapet as a spore cloud takes him. 8: Morrow walks into the dead city alone: *Nobody came back for the rest of us.*

**#3 Eleven Winters.** 1: the same rooftop through snow and summer. 2: Morrow shaves their head with a mirror shard: the Scavenger. 3: the rules of the city. 4: a trade at the Foundry gate; Brann. 5: the trade turns. 6: a fight through furnaces and catwalks. 7: escape with a pump shotgun; Brann swears revenge. 8: a dead patrol car's radio crackles: *…Rotline…*

**#4 The Warden.** 1: the Rotline by night. 2: the command post, a looped order in Marsh's voice. 3: fresh shell casings, bodies laid out in rows. 4: floodlights snap on: the Warden. 5: cover among the sandbags. 6: the Scavenger kills the generator; the Warden enrages and calls dogs. 7: escape through the containers; the Warden still guarding a gate nobody uses. 8: the Scavenger takes the radio: *He never left his post.*

**#5 The Underline.** 1: down into the subway. 2: wading the tunnel; crawlers under the water. 3: a raider ambush; a flamethrower taken from a dead raider. 4: the pump-room switch. 5: the water drains and reveals the Abomination. 6: a running fight as acid floods the floor. 7: flamethrower and a fuel tank. 8: daylight at the far end; the antenna on a rooftop.

**#6 Last Call.** 1: the antenna rigged. 2: Evac Control, a voice only: the last flight leaves tonight. 3: packing the axe, the pistol and the bandana. 4: memory: Dana, *find the way out*. 5: the route on a stained map. 6: at St. Agnes the Bloom pulses: the heart under the hospital has grown into the city. 7: dusk on Main Street, the first shamblers turn. 8: the game's opening shot: *Seven zones. One night.* Back cover: play ROTLINE.

## Pages and lettering

**Print page.** US comic size: 6.625 × 10.1875 in trim, 0.125 in bleed. At 300 dpi the file is **2063 × 3131 px** with bleed. Keep lettering and faces inside the live area, 0.25 in inside the trim (1838 × 2906 px centred).

**Layout.** Usually 4 panels a page on a three-tier grid: tiers of one or two panels, gutters 0.125 in (37 px), panel borders 4 px black. A splash fills the page to the bleed. Lay out in any layout tool (Krita, Affinity Publisher, Clip Studio, Photopea).

**Lettering**, never generated:
- **Dialogue:** Comic Neue Bold (SIL OFL) or a licensed lettering font, all capitals, about 9 pt in print (38 px at 300 dpi). White oval balloons with a 3 px black outline, tails toward the speaker's mouth.
- **Radio and voices off-panel:** square balloons with a jagged tail.
- **Captions (Morrow's narration):** Bone (`#F2ECE0`) boxes with a black outline, top left of a panel, black text.
- **Sound effects:** Bangers (SIL OFL) or hand-drawn, in Fire or Rot green with a black outline, drawn into the art's space; they may break panel borders.
- Reading order is left to right, top to bottom; place balloons so it can't be misread.

## The social cut

On social media the comic is posted **one panel per slide**: 1080 × 1440 (3:4), the same as the game's carousels.

- Fit the panel to the slide's width on Night (`#0B0A0C`), centred. A tall panel fills the slide.
- Re-letter it for a phone: balloons inside the slide's safe zone (150 px clear at the top and bottom), text about 44 px.
- Slide 1 is the cover. The last slide is *To be continued* with the next issue's title and *Play ROTLINE free: link in bio*.
- A carousel takes up to 20 slides, so an issue posts as two parts (pages 1–4 and 5–8), a few days apart.
- The motion-comic Reel (`reel_comic`) pans across the same panels with balloons popping in and the game's music underneath.

## Checklist for an issue

1. Script it in `tools/promo-source.mjs`; `npm run build:promo` passes.
2. Any new character or place: generate and lock its reference sheet.
3. Generate the cover and every panel in order; check each against the canon.
4. Upscale panels for print; lay out and letter the 8 pages, cover and back cover; export the print PDF.
5. Make the social slides and the motion-comic Reel.
6. Read the whole issue once on a phone, then once in print size.
