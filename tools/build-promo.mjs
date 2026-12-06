#!/usr/bin/env node
// Builds the promotional job list from tools/promo-source.mjs: npm run build:promo
//
//   promo/manifest.json    every job, in the order to make them (references first)
//   docs/PROMO_PROMPTS.md  the same, readable: prompts to paste, copy to letter
//
// Checks as it goes: every comic panel names known characters and places, characters only
// appear in issues they belong to, pixel formats scale to exactly their platform size, and
// no prompt asks the image AI for text.

import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as S from './promo-source.mjs';
import { SHOTS } from './capture/shots.js';
import { REELS as CUTS } from './capture/reels.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const problems = [];
const check = (ok, msg) => { if (!ok) problems.push(msg); };

// ------------------------------------------------------------------ formats
for (const [id, f] of Object.entries(S.FORMATS)) {
  if (!f.canvas) continue;
  check(f.canvas[0] * f.scale === f.size[0] && f.canvas[1] * f.scale === f.size[1], `format ${id}: ${f.canvas.join('×')} × ${f.scale} isn't ${f.size.join('×')}`);
}
const fmtWords = (f) => {
  const [w, h] = f.size, r = w / h;
  return r > 2.2 ? 'very wide banner composition' : r > 1.5 ? 'wide 16:9 composition' : r > 1.1 ? 'landscape composition' : r > 0.9 ? 'square composition' : r > 0.7 ? 'vertical 3:4 composition' : 'tall vertical 9:16 composition';
};
const safeWords = (f) => (f.safe ? `, keep the top ${Math.round((100 * f.safe.top) / f.size[1])}% and bottom ${Math.round((100 * f.safe.bottom) / f.size[1])}% free of anything important` : '');

const jobs = [];
const add = (job) => {
  check(!jobs.some((j) => j.id === job.id), `duplicate job ${job.id}`);
  if (job.prompt) check(/no text/.test(job.prompt), `${job.id}: the prompt must say "no text"`);
  jobs.push(job);
};
const out = (id) => `promo/out/${id}.png`;
const master = (id) => `promo/master/${id}.png`;

// ------------------------------------------------------------------ 1. comic references (make these first)
const REF_STYLE = S.COMIC_STYLE.replace(', no panel borders', '');
for (const [id, c] of Object.entries(S.CAST)) {
  if (c.from) check(S.CAST[c.from], `${id}: from ${c.from} isn't in the cast`);
  const earlier = c.from ? S.CAST[c.from] : null;
  add({ id: `ref_${id}`, group: 'Comic references', kind: 'generate', at: S.GENERATE_AT.landscape, file: `promo/comic/references/${id}.png`, raw: `art-source/promo/ref_${id}/`,
    title: `${c.name}: character sheet`,
    ...(earlier && { references: [`promo/comic/references/${c.from}.png`] }),
    prompt: `character reference sheet of ${c.canon}, the same person shown full figure from the front, three-quarter, side and back, plus three head close-ups (neutral, angry, afraid), on a plain light grey background${earlier ? `. This is ${earlier.name} at a later time: the same face and build as the attached sheet, changed only as described` : ''}, ${REF_STYLE}`,
    negative: S.COMIC_NEGATIVE.replace('multiple panels, comic page layout, ', ''),
    note: `Generate until the face, scar side, hair and costume match the canon exactly. This sheet is attached to every panel with this character.${earlier ? ` Attach ${earlier.name}'s locked sheet: same face, older or changed only as the canon says.` : ''}` });
}
for (const [id, p] of Object.entries(S.PLACES)) {
  add({ id: `ref_place_${id}`, group: 'Comic references', kind: 'generate', at: S.GENERATE_AT.landscape, file: `promo/comic/references/place_${id}.png`, raw: `art-source/promo/ref_place_${id}/`,
    title: `Location: ${id}`, prompt: `location reference, wide establishing view with no people: ${p}, ${S.COMIC_STYLE}`, negative: S.COMIC_NEGATIVE });
}

// ------------------------------------------------------------------ 2. press kit: key art, backdrops, derived, exports
for (const k of S.KEY_ART) {
  const f = S.FORMATS[k.format];
  check(f, `${k.id}: unknown format ${k.format}`);
  add({ id: k.id, group: 'Key art', kind: 'generate', format: k.format, size: f.size, canvas: f.canvas, scale: f.scale, at: S.GENERATE_AT[k.at],
    master: master(k.id), file: out(k.id), raw: `art-source/promo/${k.id}/`, references: ['art-source/references/ui_face_ref.png'],
    // The close-up has its own subject; every other key art is the same scene, recomposed.
    title: `Key art: ${f.name}`, prompt: `${k.closeup ? '' : `${S.KEY_SUBJECT}, `}${k.compose}, ${fmtWords(f)}${safeWords(f)}, ${S.PIXEL_STYLE}`,
    negative: S.PIXEL_NEGATIVE, note: k.note });
}
for (const [z, name, subject] of S.ZONE_BACKDROPS) {
  const f = S.FORMATS.ig_portrait;
  add({ id: `backdrop_${z.toLowerCase()}`, group: 'Backdrops', kind: 'generate', format: 'ig_portrait', size: f.size, canvas: f.canvas, scale: f.scale, at: S.GENERATE_AT.portrait,
    master: master(`backdrop_${z.toLowerCase()}`), file: out(`backdrop_${z.toLowerCase()}`), raw: `art-source/promo/backdrop_${z.toLowerCase()}/`,
    title: `Backdrop: ${name}`, prompt: `${subject}, an empty scene with no people or creatures, the lower middle left open for a character to stand in, ${fmtWords(f)}, ${S.PIXEL_STYLE}`, negative: S.PIXEL_NEGATIVE,
    note: 'Sprites and screenshots go on top of this: keep it a little darker and calmer than key art.' });
}
for (const [format, from] of S.DERIVED) {
  const f = S.FORMATS[format];
  add({ id: `derive_${format}`, group: format.startsWith('steam') ? 'Steam (later)' : 'Platform images', kind: 'derive', format, size: f.size, canvas: f.canvas, scale: f.scale, from,
    master: master(`derive_${format}`), file: out(`derive_${format}`), title: f.name,
    note: `Reframe ${from}'s master at ${f.canvas.join(' × ')} (move, crop, extend the sky by hand), add the logo where there's room${f.safe ? ', inside the safe zone' : ''}${f.center ? `, inside the centre ${f.center.join(' × ')} px` : ''}, then npm run promo:export.` });
}
for (const e of S.EXPORTS) {
  if (!existsSync(join(ROOT, e.from))) console.warn(`Note: ${e.id} exports ${e.from}, which doesn't exist yet.`);
  add({ id: e.id, group: 'Brand', kind: 'export', from: e.from, scale: e.scale, background: e.background, file: out(e.id), title: `Export ${e.from} × ${e.scale}`, note: e.note });
}

// ------------------------------------------------------------------ 3. screenshots and social
// Screenshots and short videos are made from the game itself: the capture scripts
// (tools/capture/shots.js) and the cut (tools/capture/reels.js) are the list.
for (const [id, shot] of Object.entries(SHOTS)) {
  if (shot.kind === 'clip' || shot.kind === 'audio') continue;
  add({ id, group: 'Screenshots', kind: 'capture', size: [1920, 1080], file: `promo/screenshots/${id}.png`, title: shot.title,
    note: `A real capture from the game, never AI: \`npm run capture -- ${id}\`.` });
}
for (const p of S.POSTS) {
  const f = S.FORMATS[p.format];
  add({ id: p.id, group: 'Social posts', kind: 'layout', format: p.format, size: f.size, title: p.title, files: p.slides.map((_, i) => `promo/social/${p.id}/${String(i + 1).padStart(2, '0')}.png`),
    slides: p.slides, note: `${p.slides.length} slide${p.slides.length === 1 ? '' : 's'} at ${f.size.join(' × ')}. Letter the copy in the brand fonts inside the safe zone.` });
}
for (const [id, r] of Object.entries(CUTS)) {
  const seconds = r.segments.reduce((t, x) => t + x.seconds, 0);
  let t = 0;
  const shots = r.segments.map((x) => {
    const from = t; t += x.seconds;
    const what = x.clip ? `${SHOTS[x.clip]?.title || x.clip} (clip ${x.clip})` : x.still ? `Screenshot ${x.still}, slowly pushed in` : x.slide ? `Comic slide ${x.slide.split('/').slice(-2).join('/')}` : 'End card: the logo on Night';
    const words = (x.captions || []).map((c) => (Array.isArray(c) ? c[0] : c).replaceAll('|', ' ')).join(' / ');
    return [`${from.toFixed(1)}–${t.toFixed(1)} s`, what, words];
  });
  add({ id, group: 'Short videos', kind: 'capture', format: 'vertical', size: S.FORMATS.vertical.size, title: `${r.title} (${Math.round(seconds)} s)`, file: `promo/video/${id}.mp4`,
    shots, note: 'Cut from real gameplay by `npm run capture` then `npm run promo:video`. H.264 MP4, 30 fps, captions lettered in the game font, sound at -14 LUFS. Post the same file to Instagram Reels, Facebook Reels, TikTok and YouTube Shorts.' });
  if (r.wide) add({ id: 'trailer_16x9', group: 'Short videos', kind: 'capture', format: 'wide', size: [1920, 1080], title: `${r.title}, 16:9 (${Math.round(seconds)} s)`, file: 'promo/video/trailer_16x9.mp4',
    note: 'The same cut at 1920 × 1080, for YouTube and the press page (press/index.html).' });
}

// ------------------------------------------------------------------ 4. the comic
const castLine = (id) => `${S.CAST[id].name}: ${S.CAST[id].canon}`;
for (const issue of S.ISSUES) {
  const nn = String(issue.n).padStart(2, '0');
  const dir = `promo/comic/issue-${nn}`;
  const c = issue.cover;
  for (const id of c.cast) check(S.CAST[id]?.issues.includes(issue.n), `issue ${issue.n} cover: ${id} isn't in this issue`);
  add({ id: `cover_${nn}`, group: `Comic issue ${issue.n}`, kind: 'generate', at: S.GENERATE_AT.portrait, size: S.FORMATS.comic_page.size, file: `${dir}/cover.png`, raw: `art-source/promo/cover_${nn}/`,
    references: [...c.cast.map((id) => `promo/comic/references/${id}.png`), `promo/comic/references/place_${c.place}.png`],
    title: `Issue #${issue.n} cover: ${issue.title}`,
    prompt: `comic book cover illustration, tall vertical composition, the top fifth left as empty dark sky for the masthead, ${c.action}. ${c.cast.map(castLine).join('. ')}. Setting: ${S.PLACES[c.place]}. ${S.COMIC_STYLE}`,
    negative: S.COMIC_NEGATIVE, copy: { masthead: 'ROTLINE', issue: `#${issue.n}`, title: issue.title.toUpperCase() },
    note: 'Masthead (the logo), issue number and title are added in layout, never generated.' });
  if (!issue.pages) continue;
  issue.pages.forEach((page) => {
    check(page.panels.length >= 1 && page.panels.length <= 6, `issue ${issue.n} page ${page.n}: ${page.panels.length} panels (1 to 6)`);
    page.panels.forEach((p, i) => {
      const id = `i${nn}_p${String(page.n).padStart(2, '0')}_${i + 1}`;
      check(S.SHAPES[p.shape], `${id}: unknown shape ${p.shape}`);
      check(S.SHOTS[p.shot], `${id}: unknown shot ${p.shot}`);
      check(S.PLACES[p.place], `${id}: unknown place ${p.place}`);
      for (const cid of p.cast) { check(S.CAST[cid], `${id}: unknown character ${cid}`); check(S.CAST[cid]?.issues.includes(issue.n), `${id}: ${cid} isn't in issue ${issue.n}`); }
      const words = Boolean(p.caption?.length || p.dialogue?.length);
      add({ id, group: `Comic issue ${issue.n}`, kind: 'generate', at: S.GENERATE_AT[S.SHAPES[p.shape].at], file: `${dir}/panels/${id}.png`, raw: `art-source/promo/${id}/`,
        references: [...p.cast.map((cid) => `promo/comic/references/${cid}.png`), `promo/comic/references/place_${p.place}.png`],
        title: `Issue #${issue.n}, page ${page.n}, panel ${i + 1}`,
        prompt: `${S.SHAPES[p.shape].what}, ${S.SHOTS[p.shot]}: ${p.action}. ${p.cast.map(castLine).join('. ')}${p.cast.length ? '. ' : ''}Setting: ${S.PLACES[p.place]}. Mood and light: ${p.mood}${p.continuity ? `. Continuity: ${p.continuity}` : ''}${words ? '. Leave a calm, uncluttered area along the top of the panel for lettering' : ''}. ${S.COMIC_STYLE}`,
        negative: S.COMIC_NEGATIVE, copy: { caption: p.caption || [], dialogue: p.dialogue || [], sfx: p.sfx || null } });
    });
  });
  const panels = jobs.filter((j) => j.id.startsWith(`i${nn}_`));
  add({ id: `pages_${nn}`, group: `Comic issue ${issue.n}`, kind: 'layout', size: S.FORMATS.comic_page.size, title: `Issue #${issue.n}: lettered pages`,
    files: issue.pages.map((pg) => `${dir}/pages/page-${String(pg.n).padStart(2, '0')}.png`),
    note: `${issue.pages.length} pages from the panels above, laid out and lettered per docs/COMIC_BIBLE.md, plus the cover and the back-cover ad.` });
  add({ id: `social_${nn}`, group: `Comic issue ${issue.n}`, kind: 'layout', format: 'comic_slide', size: S.FORMATS.comic_slide.size, title: `Issue #${issue.n}: carousel slides`,
    files: panels.map((_, i) => `${dir}/social/slide-${String(i + 1).padStart(2, '0')}.png`),
    note: `${panels.length} panels, one per slide, lettered; post as carousels of up to 20 slides (cover first, "to be continued" last).` });
}

function manifestOf() {
  return { name: 'Rotline promotional art', generatedBy: 'npm run build:promo', brand: S.BRAND, formats: S.FORMATS, generateAt: S.GENERATE_AT,
    styles: { pixel: S.PIXEL_STYLE, pixelNegative: S.PIXEL_NEGATIVE, comic: S.COMIC_STYLE, comicNegative: S.COMIC_NEGATIVE },
    cast: S.CAST, places: S.PLACES,
    issues: S.ISSUES.map(({ n, title, logline, beats, pages }) => ({ n, title, logline, scripted: Boolean(pages), beats: beats || null })),
    jobs };
}

if (problems.length) {
  console.error(`Promo source has ${problems.length} problem(s):\n  ${problems.join('\n  ')}`);
  process.exit(1);
}

// ------------------------------------------------------------------ write
// PROMO_CHECK=1: print the manifest instead of writing files (tests compare it with the committed one).
if (process.env.PROMO_CHECK) process.stdout.write(JSON.stringify(manifestOf(), null, 1) + '\n');
else writeAll();

function writeAll() {
  const write = (rel, data) => { const p = join(ROOT, rel); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, data); };
  const manifest = manifestOf();
  write('promo/manifest.json', JSON.stringify(manifest, null, 1) + '\n');

  const md = [];
  const counts = jobs.reduce((m, j) => ((m[j.kind] = (m[j.kind] || 0) + 1), m), {});
  md.push('# Promo prompts', '', '*Generated by `npm run build:promo` from `tools/promo-source.mjs`. Don\'t edit by hand.*', '',
    `${jobs.length} jobs: ${Object.entries(counts).map(([k, n]) => `${n} ${k}`).join(', ')}. Direction: [PRESS_KIT.md](PRESS_KIT.md), [COMIC_BIBLE.md](COMIC_BIBLE.md). Rules for the image AI: [AGENTS.md](../AGENTS.md#promotional-art).`, '');
  md.push('**Every pixel-art job** gets this style (already in its prompt) and negative prompt:', '', '```text', S.PIXEL_NEGATIVE, '```', '',
    '**Every comic job** gets this negative prompt:', '', '```text', S.COMIC_NEGATIVE, '```', '');
  const groups = [...new Set(jobs.map((j) => j.group))];
  md.push('## Contents', '', ...groups.map((g) => `- [${g}](#${g.toLowerCase().replace(/[^a-z0-9 -]/g, '').replace(/ /g, '-')})`), '');
  for (const g of groups) {
    md.push(`## ${g}`, '');
    for (const j of jobs.filter((x) => x.group === g)) {
      md.push(`### \`${j.id}\``, '');
      const facts = [`**${j.kind}**`, j.title];
      if (j.size) facts.push(`${j.size.join('×')}${j.canvas ? ` (pixel canvas ${j.canvas.join('×')}, ×${j.scale})` : ''}`);
      if (j.at) facts.push(`generate at ${j.at}`);
      md.push(facts.join(' · '), '');
      if (j.file) md.push(`Output: \`${j.file}\`${j.master ? ` · master: \`${j.master}\`` : ''}`, '');
      if (j.references?.length) md.push(`Attach: ${j.references.map((r) => `\`${r}\``).join(', ')}`, '');
      if (j.url) md.push(`Capture: ${j.url}`, '');
      if (j.from) md.push(`From: \`${j.from}\``, '');
      if (j.note) md.push(`Note: ${j.note}`, '');
      if (j.prompt) md.push('```text', j.prompt, '```', '');
      if (j.copy) {
        const c = j.copy;
        if (c.masthead) md.push(`Lettering: masthead ${c.masthead}, ${c.issue}, "${c.title}"`, '');
        for (const line of c.caption || []) md.push(`> **Caption:** ${line}`);
        for (const [who, line] of c.dialogue || []) md.push(`> **${who}:** ${line}`);
        if (c.sfx) md.push(`> **SFX:** ${c.sfx}`);
        if (c.caption?.length || c.dialogue?.length || c.sfx) md.push('');
      }
      if (j.slides) {
        md.push('| # | Art | Headline | Body |', '| --- | --- | --- | --- |');
        j.slides.forEach((s, i) => md.push(`| ${i + 1} | ${s.art} | ${s.copy.headline} | ${s.copy.body.replace(/\n/g, '<br>')} |`));
        md.push('');
      }
      if (j.shots) {
        md.push(...(j.cover ? [`Cover: \`${j.cover}\``, ''] : []), '| Time | Shot | On-screen text |', '| --- | --- | --- |');
        for (const [t, shot, text] of j.shots) md.push(`| ${t} | ${shot} | ${text} |`);
        md.push('');
      }
    }
  }
  write('docs/PROMO_PROMPTS.md', md.join('\n'));
  console.log(`Built ${jobs.length} promo jobs (${Object.entries(counts).map(([k, n]) => `${n} ${k}`).join(', ')}) into promo/manifest.json and docs/PROMO_PROMPTS.md`);
}
