// Decodes high-res art and builds its detail levels off the main thread (src/engine/detail-source.js).
// In: { id, url, density }. Out: { id, levels: [{ f, w, h, idx }] } or { id, levels: null } if
// the image couldn't be loaded. The index buffers are transferred, not copied.

import { indexLevels, indicesOf } from './detail.js';

self.onmessage = async ({ data: { id, url, density } }) => {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(res.status);
    const bmp = await createImageBitmap(await res.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    const c = new OffscreenCanvas(bmp.width, bmp.height);
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(bmp, 0, 0);
    const { data } = ctx.getImageData(0, 0, bmp.width, bmp.height);
    const levels = indexLevels(bmp.width, bmp.height, indicesOf(new Uint32Array(data.buffer)), density);
    self.postMessage({ id, levels }, levels.map((l) => l.idx.buffer));
  } catch {
    self.postMessage({ id, levels: null });
  }
};
