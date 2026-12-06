# Comic bible

*ROTLINE*, the comic: a six-issue prequel that ends where the game begins. It promotes the game on social media one panel per slide, and it holds together as a printable comic. This is the direction. The cast, places and every panel of the scripted issues are data in [`tools/promo-source.mjs`](../tools/promo-source.mjs). Every prompt, ready to paste with its references and lettering, is in [PROMO_PROMPTS.md](PROMO_PROMPTS.md).

- [The series](#the-series)
- [Story and tone](#story-and-tone)
- [Cast](#cast)
- [Places](#places)
- [Look](#look)
- [Working with the image AI](#working-with-the-image-ai)
- [Writing the next issue](#writing-the-next-issue)
- [The story, page by page](#the-story-page-by-page)
- [Pages and lettering](#pages-and-lettering)
- [The social cut](#the-social-cut)
- [Checklist for an issue](#checklist-for-an-issue)

## The series

| # | Title | Story | Status |
| --- | --- | --- | --- |
| 1 | **Day Zero** | Eleven years ago: paramedics Morrow and Dana Reyes answer a call to St. Agnes on the night the Rot wakes up. Morrow finds the fire axe; Dana gives Morrow the red bandana. | Drawn and lettered (`promo/comic/issue-01/`) |
| 2 | **The Wall** | The first weeks behind the Rotline. Colonel Marsh holds the gate; Morrow gets the scar on the left cheek pulling a girl off the wire; the wall falls. | Scripted: 31 panels |
| 3 | **Eleven Winters** | Morrow becomes the Scavenger (the shaved head), crosses Brann's raiders at the Foundry and takes their shotgun. | Scripted: 31 panels |
| 4 | **The Warden** | The Rotline's command post: Colonel Marsh is still on duty, swollen with fungus, his arm a rotary gun. The Scavenger takes his radio. | Scripted: 30 panels |
| 5 | **The Underline** | Under the city for an antenna; Brann's ambush, and the Abomination in the flooded subway, which takes Brann. | Scripted: 30 panels |
| 6 | **Last Call** | The radio speaks: one evac flight beyond the Bloom, at dawn. The last page is the game's first shot. | Scripted: 22 panels |

Each issue is a cover, 8 story pages and a back-cover ad (*Play ROTLINE free*). Every panel is scripted in `tools/promo-source.mjs`, and every prompt is in PROMO_PROMPTS.md. The story, page by page, is [below](#the-story-page-by-page).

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

Morrow changes across the series, so each stage is its own entry with its own sheet: then → the first weeks → scarred → the Scavenger. Each later sheet is made with the earlier one attached (`from` in the source), so it's the same face aged and changed, not a new person. The Warden's sheet is made from Marsh's the same way.

| Character | Issues | Look (short) | Notes |
| --- | --- | --- | --- |
| **Morrow (then)** | 1, 6 | Early 30s paramedic, short messy dark hair, clean-shaven, **no scar**, navy uniform with silver stripes, blue latex gloves | #1, and the memory in #6. |
| **Morrow (the first weeks)** | 2 | The same, three weeks on: shaggy hair, stubble, filthy torn uniform, the red bandana at the throat, **no scar yet** | #2 pages 1–4, until the wire. |
| **Morrow (scarred)** | 2–3 | Shaggy dark hair, stubble, a raw stitched scar on the **left** cheek, bandana, torn paramedic jacket over a grey hoodie, black fingerless gloves, rucksack, the axe | #2 from page 5, and #3 until the head is shaved. |
| **The Scavenger (Morrow, now)** | 3–6 | Early 40s, shaved head, pale diagonal scar on the **left** cheek, grey stubble, faded red bandana at the throat, olive field jacket, black fingerless gloves with grey tape, rucksack, red-headed fire axe | Matches the status-bar portrait and the gloved hands on every weapon in the game. |
| **Dana Reyes** | 1, 6 | Paramedic, late 20s, curly black hair under a **red bandana headband**, crooked grin | Bitten on the **left** forearm in #1; gives Morrow the bandana. A memory in #6. |
| **Colonel Marsh** | 2, 4 | 50s, grey moustache, peaked cap, olive greatcoat, gloves | Holds the gate in #2; becomes the Warden. |
| **The Warden** | 4, 6 | Marsh infected: towering, grey rotting skin, glowing green eyes under the cap, red-capped fungus at the shoulders, right arm fused into a rotary gun | The Z6 boss. |
| **Brann** | 3, 5 | Raider boss: scrap-plate armour over a leather apron, welding mask pushed up, burn scars, red sash on the left arm, a firebomb | Leads the Foundry raiders; the Abomination takes him in #5. |
| **Rotline soldier, Foundry raider** | 2; 3, 5 | Fatigues, helmet and round-lensed gas mask; scrap armour and a battered gas mask | Faces always masked, so they never drift toward the lead. |
| **Shambler, Runner, Crawler, infected dog** | as listed in the source | As in the game: glowing green eyes, grey-green skin; office shirts, hi-vis vests, scrubs; tracksuits | Same designs as the game's enemies. |
| **The Abomination** | 5 | A fused mass of a dozen bodies, many arms and heads, dragging itself on its hands | The Z4 boss. |
| **The Hive Heart** | 6 | A giant fungal heart grown into a collapsed building, bony plates, tendrils, a cluster of green eyes | The Z7 boss: what grew under St. Agnes in #1. |
| **Evac Control** | 6 | A voice on the radio; never shown | |

The game's own enemy reference sheets (`art-source/references/enm_*_ref.png`) are a useful second reference for the dead.

## Places

Canon descriptions live in `PLACES` in the source, and each has a location reference sheet. The places are St. Agnes outside, its corridors and its boiler room, the ambulance cab and the back of the ambulance, Main Street, a rooftop, the Rotline, the survivor camp under it and its command post, the Scavenger's hideout (the same room as the intro's radio card), the Foundry, the Underline and the Bloom. They match the game's zones, so a reader who plays recognises them.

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
5. **Keep continuity.** Wounds, dirt and gear carry from panel to panel and issue to issue: Dana's bandaged forearm after page 6 of #1, the scar from #2 on, the shotgun from #3 on. Where it matters, a panel has a **continuity** line, added to its prompt as `Continuity: …`; check the result against it.

What Issue #1 taught, and the scripts now do:
- **Name the side, from the character's own point of view, in capitals:** "Dana's LEFT forearm", "Morrow's own LEFT cheek". For a profile, say which way the face points ("facing the left of the picture, so the LEFT cheek is toward us"). In a mirror the side flips, and the line says so.
- **Describe every extra as clearly someone else:** age, hair, clothes ("in his seventies, bald, white beard, a brown cardigan"). An extra described vaguely comes out looking like the lead.
- **Say "exactly one"** for anything unique: the bandana, the axe. Otherwise it may be drawn twice.
- **Say who isn't there:** "Morrow does not appear in this panel".
- A change from the reference sheet (a fresh cut, uncovered hair) is stated as the only change.
6. **Save the panel** at the job's path (`promo/comic/issue-NN/panels/<id>.png`). For print, upscale it two to three times with an image upscaler, and never upscale the references.

**Covers** are generated the same way, tall, with the top fifth left as dark sky. The logo (from `promo/out/logo_x8.png`), the issue number and the title are laid on top in layout.

## Writing the next issue

All six issues are scripted. To change a panel, or to write a new issue (a seventh, a one-shot), work in `tools/promo-source.mjs` in the same form:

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
- **Continuity:** `continuity`, one line added to the prompt: sides, what carries over, extras, exactly one.
- **Pages:** 1–6 panels each, usually 4. A splash only for a big reveal. Let a page's last panel make the reader swipe.

Then run `npm run build:promo`. It refuses unknown characters or places, a character in an issue they aren't in (no shaved-head Morrow in #1), pages with more than six panels, and any prompt without *no text*. Add the issue's covers and panels to the list and generate in order.

## The story, page by page

*Issue #1 is in the source and drawn. Issues 2–6:*

**#2 The Wall.** 1: week three, nine thousand people camped under the wall; Morrow treats the sick out of the old ambulance, with three days of antibiotics left. 2: the loudspeaker (*no one leaves*); Colonel Marsh on the parapet, counting fewer each night. 3: Morrow asks at the gate; Marsh: *The wall doesn't open.* 4: night, the camp rushes the wall; Morrow pulls a girl in a yellow raincoat off the wire, and the wire opens Morrow's left cheek. 5: twelve stitches by firelight, the scar in a cracked mirror, a mug of something hot from the girl. 6: week six, the Bloom splits the concrete under the checkpoint and the soldiers turn. 7: the wall falls after forty-one days; Marsh holds the parapet alone until a spore cloud swallows him. 8: Morrow leaves the ambulance and walks into the dead city: *Nobody came back for the rest of us.*

**#3 Eleven Winters.** 1: the same rooftop through winter after winter; counting tins. 2: Morrow shaves their head with a mirror shard (*hair is something to grab*): the Scavenger. 3: the rules: never sleep below ground, never trust a fire you didn't light, never go back to St. Agnes, be quieter than them. 4: the Foundry in snow; medicine for shells; Brann calls the Scavenger *friend*. 5: Brann wants the rucksack too and throws his firebomb. 6: a fight up the catwalks; the Scavenger takes a raider's pump shotgun. 7: out over the wall into the snow with a scorched sleeve; Brann swears to find them. 8: a dead patrol car's radio: *…Rotline…*

**#4 The Warden.** 1: the Rotline by night, and a fresh tripwire. 2: the command post; Marsh's order on a loop; his photograph. 3: new shell casings, the dead laid out in rows, boot prints too big for a man. 4: the floodlights snap on: the Warden. *…Colonel.* 5: pinned behind sandbags (*a shotgun is a conversation; that gun was a speech*). 6: the axe through the generator cables; darkness, the siren, the dogs. 7: through the containers; the Warden goes back to his gate. 8: at dawn the Scavenger takes the radio. *He never left his post.* It needs an antenna, across the river.

**#5 The Underline.** 1: down the flooded steps with a flare. 2: waist-deep, crawlers under the water. 3: Brann's ambush on the platform; the Scavenger takes a flamethrower from a dead raider. 4: the pump room; the tunnel drains; Brann has them cornered. 5: under the water was the Abomination, and it takes Brann. 6: a running fight along the platforms as acid eats the floor. 7: a diesel tank and the last of the fuel: it burns. 8: daylight; the antenna cut from its mast.

**#6 Last Call.** 1: the antenna on the rooftop where it all started; the radio warms up in the hideout. 2: Evac Control: one flight, beyond the Bloom, at dawn. 3: the axe, the pistol, the empty shotgun left behind; the bandana knotted. 4: memory: Dana, *find the way out*. *Took me eleven years, Dana.* 5: the route on the map, seven zones. 6: the ground is breathing: what grew under St. Agnes is the Hive Heart now. 7: dusk on Main Street; the dead turn toward the sound. 8: the game's first shot, as a splash: *Seven zones. One night.* Back cover: play ROTLINE.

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
