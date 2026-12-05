// Renders audio off the main thread, so the game never stutters making it:
// zone music on request, and every sound effect once at startup.
import { renderMusic, renderSound, SOUNDS, soundVariants } from './synth.js';

self.onmessage = (e) => {
  const msg = e.data;
  if (msg.type === 'effects') {
    // Most-needed first; each sound is sent as soon as it's ready.
    const ids = [...new Set([...(msg.first || []), ...Object.keys(SOUNDS)])].filter((id) => SOUNDS[id]);
    for (const id of ids) {
      const variants = [];
      for (let v = 0; v < soundVariants(id); v++) variants.push(renderSound(id, v));
      self.postMessage({ type: 'effect', id, variants }, variants.map((s) => s.buffer));
    }
    return;
  }
  const m = renderMusic(msg.zone);
  self.postMessage({ type: 'music', id: msg.id, ...m }, [m.ambient.buffer, m.combat.buffer]);
};
