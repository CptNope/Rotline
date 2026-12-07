// The Wallrot master palette: 40 colours in 8 ramps, dark to light.
// Every shipped pixel must be one of these colours (or fully transparent).
// The fullbright ramp (x0-x4) is never darkened by the engine's distance shading.

export const RAMPS = [
  { key: 'n', name: 'Neutral', use: 'Outlines, metal, shadows, UI text',
    colors: ['#0B0A0C', '#1A1820', '#2B2A33', '#45434D', '#6B6873', '#9A97A0', '#CFCBD0', '#F2ECE0'] },
  { key: 'r', name: 'Rust and earth', use: 'Brick, rust, wood, dirt',
    colors: ['#2A160F', '#4A2617', '#6E3A1F', '#9A5A2C', '#C4853F', '#E0B46A'] },
  { key: 'c', name: 'Concrete and khaki', use: 'Concrete, military gear, sandbags',
    colors: ['#3B382C', '#5C5843', '#827C5E', '#AAA37F'] },
  { key: 'g', name: 'Rot green', use: 'Zombie skin, mould, the Bloom, dead grass',
    colors: ['#1F2A1A', '#34452A', '#52663B', '#789152', '#A8B878'] },
  { key: 'b', name: 'Blood', use: 'Blood, gore, red keycards, warning paint',
    colors: ['#2E0A0C', '#5A1014', '#8C1C1E', '#C03028'] },
  { key: 'f', name: 'Flesh and bone', use: 'Living skin, player hands, bone, paper',
    colors: ['#5E3D33', '#8F6450', '#C4987A', '#E6CFAE'] },
  { key: 'k', name: 'Night and cold', use: 'Skies, water, glass, steel highlights',
    colors: ['#10182A', '#1F3048', '#35506E', '#5F86A6'] },
  { key: 'x', name: 'Fullbright', use: 'Fire, sodium lamps, muzzle flash, acid, zombie eyes',
    colors: ['#FF9A2E', '#FFD25A', '#FFF3B0', '#3BFF6A', '#B6FF3A'], fullbright: true },
];

export const COLORS = RAMPS.flatMap((ramp) =>
  ramp.colors.map((hex, i) => ({
    name: `${ramp.key}${i}`,
    hex,
    rgb: [1, 3, 5].map((o) => parseInt(hex.slice(o, o + 2), 16)),
    fullbright: Boolean(ramp.fullbright),
  })),
);

if (COLORS.length !== 40) throw new Error(`Palette must have 40 colours, has ${COLORS.length}`);
