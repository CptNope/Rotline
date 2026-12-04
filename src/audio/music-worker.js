// Renders zone music off the main thread, so loading a level never stutters.
import { renderMusic } from './synth.js';

self.onmessage = (e) => {
  const m = renderMusic(e.data.zone);
  self.postMessage({ id: e.data.id, ...m }, [m.ambient.buffer, m.combat.buffer]);
};
