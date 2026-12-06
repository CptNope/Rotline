// The browser tab icon: the logo mark (ui_logo_mark_small at 16 px, ui_logo_mark at 32),
// drawn from the game's art, or its placeholder until that exists.

import { url } from './skin.js';

export const FAVICON_IDS = ['ui_logo_mark', 'ui_logo_mark_small'];

export function setFavicon(assets) {
  for (const link of document.querySelectorAll('link[rel="icon"]')) link.remove();
  for (const [id, size] of [['ui_logo_mark_small', 16], ['ui_logo_mark', 32]]) {
    const link = document.createElement('link');
    link.rel = 'icon';
    link.type = 'image/png';
    link.sizes = `${size}x${size}`;
    link.href = url(assets.frame(id));
    document.head.append(link);
  }
}
