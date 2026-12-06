// Presenter: puts the game on screen at full resolution. It combines two layers
// from the renderer: the 3D view (384 x 184 times the render scale) and the
// 384 x 216 HUD layer on top of it (transparent where the view shows through).
//
// WebGL path (one quad, a few tiny shaders):
//   - sharp-bilinear scaling of both layers: fills the screen at any size while
//     keeping pixels crisp; only the one-pixel seams between source pixels are blended
//   - bloom from the renderer's emissive layer (fullbright pixels only), blurred
//     at half resolution in two separable passes
//   - optional CRT scanlines and vignette
// Falls back to a plain 2D canvas with whole-number scaling if WebGL is missing.

import { SCREEN_H, SCREEN_W, VIEW_H, VIEW_W } from '../config.js';

export const PRESETS = {
  off: { label: 'OFF', sharp: false, integer: true, bloom: 0, scan: 0, vignette: 0 },
  clean: { label: 'CLEAN', sharp: true, integer: false, bloom: 0, scan: 0, vignette: 0 },
  arcade: { label: 'ARCADE', sharp: true, integer: false, bloom: 0.85, scan: 0.22, vignette: 0.3 },
};
export const PRESET_ORDER = ['arcade', 'clean', 'off'];

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;

// Separable 9-tap Gaussian. uFlip reads the source upside down (the CPU-uploaded
// glow layer is stored top row first; framebuffers are bottom row first).
const BLUR = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uSrc;
uniform vec2 uStep;
uniform float uFlip;
void main() {
  vec2 uv = uFlip > 0.5 ? vec2(vUv.x, 1.0 - vUv.y) : vUv;
  vec2 st = uFlip > 0.5 ? vec2(uStep.x, -uStep.y) : uStep;
  vec3 c = texture2D(uSrc, uv).rgb * 0.227027;
  c += (texture2D(uSrc, uv + st).rgb + texture2D(uSrc, uv - st).rgb) * 0.1945946;
  c += (texture2D(uSrc, uv + st * 2.0).rgb + texture2D(uSrc, uv - st * 2.0).rgb) * 0.1216216;
  c += (texture2D(uSrc, uv + st * 3.0).rgb + texture2D(uSrc, uv - st * 3.0).rgb) * 0.054054;
  c += (texture2D(uSrc, uv + st * 4.0).rgb + texture2D(uSrc, uv - st * 4.0).rgb) * 0.016216;
  gl_FragColor = vec4(c, 1.0);
}`;

const FINAL = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vUv;
uniform sampler2D uView;   // 3D view, top row first
uniform sampler2D uUi;     // HUD layer, top row first, premultiplied alpha
uniform sampler2D uBloom;  // blurred glow, bottom row first
uniform vec2 uViewTex;     // view size in pixels
uniform vec2 uTex;         // HUD layer size (384 x 216)
uniform vec2 uOut;         // on-screen size in device pixels
uniform float uViewFrac;   // share of the height the view covers (184 / 216)
uniform float uSharp;
uniform float uBloomAmt;
uniform float uScan;
uniform float uVig;

vec2 sharpUv(vec2 uv, vec2 tex, vec2 outSize) {
  vec2 texel = uv * tex;
  vec2 scale = outSize / tex;
  vec2 fl = floor(texel);
  vec2 cd = fract(texel) - 0.5;
  vec2 rr = 0.5 - 0.5 / scale;
  vec2 f = (cd - clamp(cd, -rr, rr)) * scale + 0.5;
  return (fl + f) / tex;
}
vec2 pick(vec2 uv, vec2 tex, vec2 outSize) {
  return uSharp > 0.5 ? sharpUv(uv, tex, outSize) : (floor(uv * tex) + 0.5) / tex;
}

void main() {
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
  vec3 c = vec3(0.043, 0.039, 0.047);
  if (uv.y < uViewFrac) {
    vec2 vuv = vec2(uv.x, uv.y / uViewFrac);
    c = texture2D(uView, pick(vuv, uViewTex, vec2(uOut.x, uOut.y * uViewFrac))).rgb;
    if (uBloomAmt > 0.0) c += texture2D(uBloom, vec2(vuv.x, 1.0 - vuv.y)).rgb * uBloomAmt;
  }
  vec4 ui = texture2D(uUi, pick(uv, uTex, uOut));
  c = c * (1.0 - ui.a) + ui.rgb;
  if (uScan > 0.0) {
    float beam = sin(fract(uv.y * uTex.y) * 3.14159265);
    c *= mix(1.0 - uScan, 1.0, beam) * (1.0 + uScan * 0.35);
  }
  if (uVig > 0.0) {
    vec2 d = uv - 0.5;
    c *= 1.0 - uVig * dot(d, d) * 2.0;
  }
  gl_FragColor = vec4(c, 1.0);
}`;

export class Presenter {
  /** `readable`: keep each frame readable after it's shown, so a capture can copy it. */
  constructor(canvas, preset = 'arcade', { readable = false } = {}) {
    this.canvas = canvas;
    this.preset = PRESETS[preset] ? preset : 'arcade';
    this.gl = canvas.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: readable });
    this.viewSize = { w: 0, h: 0 };
    if (this.gl) this.initGl();
    else this.initFallback();
    this.resize();
    addEventListener('resize', () => this.resize());
  }

  get webgl() {
    return Boolean(this.gl);
  }

  get label() {
    return PRESETS[this.preset].label + (this.gl ? '' : ' (NO WEBGL)');
  }

  setPreset(name) {
    if (!PRESETS[name]) return;
    this.preset = name;
    this.applyFilter();
    this.resize();
  }

  cycle() {
    const i = PRESET_ORDER.indexOf(this.preset);
    this.setPreset(PRESET_ORDER[(i + 1) % PRESET_ORDER.length]);
    return this.preset;
  }

  // ---------------------------------------------------------------- fallback
  initFallback() {
    this.ctx = this.canvas.getContext('2d');
    this.canvas.width = SCREEN_W;
    this.canvas.height = SCREEN_H;
    this.image = this.ctx.createImageData(SCREEN_W, SCREEN_H);
    this.pixels = new Uint32Array(this.image.data.buffer);
  }

  /** Without WebGL: combine the layers on the CPU at 384 x 216 (the view is sampled down). */
  presentFallback(r) {
    const out = this.pixels, ui = r.buf, view = r.view, s = r.scale, vw = r.vw;
    for (let y = 0; y < SCREEN_H; y++) {
      const vrow = y < VIEW_H ? (y * s + (s >> 1)) * vw : -1;
      for (let x = 0; x < SCREEN_W; x++) {
        const i = y * SCREEN_W + x;
        const u = ui[i];
        out[i] = u ? u : vrow >= 0 ? view[vrow + x * s + (s >> 1)] : 0xff0c0a0b;
      }
    }
    this.ctx.putImageData(this.image, 0, 0);
  }

  // ---------------------------------------------------------------- webgl setup
  initGl() {
    const gl = this.gl;
    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    const program = (frag) => {
      const p = gl.createProgram();
      gl.attachShader(p, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(p, compile(gl.FRAGMENT_SHADER, frag));
      gl.bindAttribLocation(p, 0, 'aPos');
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const u = {};
      const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) {
        const name = gl.getActiveUniform(p, i).name;
        u[name] = gl.getUniformLocation(p, name);
      }
      return { p, u };
    };
    this.blur = program(BLUR);
    this.final = program(FINAL);

    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const texture = (w, h, filter) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    };
    this.texture = texture;
    this.uiTex = texture(SCREEN_W, SCREEN_H, gl.LINEAR);
    this.viewTex = texture(1, 1, gl.LINEAR);
    this.glowTex = texture(1, 1, gl.LINEAR);
    // Bloom is blurred at half the view's base size, whatever the render scale.
    this.bw = VIEW_W / 2;
    this.bh = VIEW_H / 2;
    this.fbos = [0, 1].map(() => {
      const tex = texture(this.bw, this.bh, gl.LINEAR);
      const fb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      return { tex, fb };
    });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.applyFilter();
  }

  /** Sharp-bilinear needs linear sampling; the "off" look uses nearest. */
  applyFilter() {
    const gl = this.gl;
    if (!gl) return;
    const f = PRESETS[this.preset].sharp ? gl.LINEAR : gl.NEAREST;
    for (const t of [this.viewTex, this.uiTex]) {
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f);
    }
  }

  // ---------------------------------------------------------------- sizing
  resize() {
    const cfg = PRESETS[this.preset];
    if (!this.gl) {
      const s = Math.max(1, Math.floor(Math.min(innerWidth / SCREEN_W, innerHeight / SCREEN_H)));
      this.canvas.style.width = `${SCREEN_W * s}px`;
      this.canvas.style.height = `${SCREEN_H * s}px`;
      return;
    }
    const dpr = window.devicePixelRatio || 1;
    const W = Math.round(innerWidth * dpr), H = Math.round(innerHeight * dpr);
    this.canvas.style.width = `${innerWidth}px`;
    this.canvas.style.height = `${innerHeight}px`;
    this.canvas.width = W;
    this.canvas.height = H;
    let s = Math.min(W / SCREEN_W, H / SCREEN_H);
    if (cfg.integer) s = Math.max(1, Math.floor(s));
    const w = Math.round(SCREEN_W * s), h = Math.round(SCREEN_H * s);
    this.rect = { x: Math.floor((W - w) / 2), y: Math.floor((H - h) / 2), w, h, scale: s };
  }

  // ---------------------------------------------------------------- draw
  /**
   * @param r       the Renderer: `view` (vw x vh), `glow` (same size) and `buf` (384 x 216 HUD layer)
   * @param bloom   false to skip bloom (title screen)
   */
  present(r, { bloom: wantBloom = true } = {}) {
    if (!this.gl) { this.presentFallback(r); return; }
    const gl = this.gl;
    const cfg = PRESETS[this.preset];
    if (this.viewSize.w !== r.vw || this.viewSize.h !== r.vh) {
      // Render scale changed: resize the view and glow textures.
      for (const t of [this.viewTex, this.glowTex]) {
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, r.vw, r.vh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      }
      this.viewSize = { w: r.vw, h: r.vh };
    }
    const upload = (tex, src, w, h) => {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(src.buffer));
    };
    upload(this.viewTex, r.view, r.vw, r.vh);
    upload(this.uiTex, r.buf, SCREEN_W, SCREEN_H);
    const glow = r.glow;

    const bloom = cfg.bloom > 0 && wantBloom;
    if (bloom) {
      upload(this.glowTex, glow, r.vw, r.vh);
      gl.useProgram(this.blur.p);
      gl.uniform1i(this.blur.u.uSrc, 0);
      gl.viewport(0, 0, this.bw, this.bh);
      gl.activeTexture(gl.TEXTURE0);
      // Two rounds of horizontal + vertical blur for a soft, wide glow.
      const passes = [
        [this.glowTex, 0, [1.5 / VIEW_W, 0], 1],
        [this.fbos[0].tex, 1, [0, 1.5 / this.bh], 0],
        [this.fbos[1].tex, 0, [2.5 / this.bw, 0], 0],
        [this.fbos[0].tex, 1, [0, 2.5 / this.bh], 0],
      ];
      for (const [src, dst, step, flip] of passes) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbos[dst].fb);
        gl.bindTexture(gl.TEXTURE_2D, src);
        gl.uniform2f(this.blur.u.uStep, step[0], step[1]);
        gl.uniform1f(this.blur.u.uFlip, flip);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    const rect = this.rect;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0.043, 0.039, 0.047, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.viewport(rect.x, this.canvas.height - rect.y - rect.h, rect.w, rect.h);
    gl.useProgram(this.final.p);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.viewTex);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.fbos[1].tex);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, this.uiTex);
    gl.uniform1i(this.final.u.uView, 0);
    gl.uniform1i(this.final.u.uBloom, 1);
    gl.uniform1i(this.final.u.uUi, 2);
    gl.uniform2f(this.final.u.uViewTex, r.vw, r.vh);
    gl.uniform1f(this.final.u.uViewFrac, VIEW_H / SCREEN_H);
    gl.uniform2f(this.final.u.uTex, SCREEN_W, SCREEN_H);
    gl.uniform2f(this.final.u.uOut, rect.w, rect.h);
    gl.uniform1f(this.final.u.uSharp, cfg.sharp ? 1 : 0);
    gl.uniform1f(this.final.u.uBloomAmt, bloom ? cfg.bloom : 0);
    // Scanlines need at least 3 screen pixels per game pixel to read as lines, not moire.
    gl.uniform1f(this.final.u.uScan, rect.scale >= 3 ? cfg.scan : 0);
    gl.uniform1f(this.final.u.uVig, cfg.vignette);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.activeTexture(gl.TEXTURE0);
  }
}
