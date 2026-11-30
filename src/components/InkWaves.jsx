import { useEffect, useRef } from 'react';

// The original hero: ink dropped in water, with a crimson vein and a pointer swirl.
// Same shader as the first version, but rendered in plain WebGL (no three.js) and
// tuned not to lag:
//  - drawn at half resolution and scaled up by CSS (smoke is soft, so it looks the same)
//  - capped at 30 fps
//  - fully paused when the hero is off-screen or the tab is hidden
const RES = 0.5;
const FRAME_MS = 1000 / 30;

const VERT = `
attribute vec2 a;
varying vec2 vUv;
void main() { vUv = a * 0.5 + 0.5; gl_Position = vec4(a, 0.0, 1.0); }`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vUv;
uniform float uTime;
uniform vec2 uMouse;
uniform vec2 uRes;
uniform float uIntro;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 r = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = r * p * 2.02; a *= 0.5; }
  return v;
}

void main() {
  vec2 uv = vUv;
  vec2 p = (uv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
  vec2 m = (uMouse - 0.5) * vec2(uRes.x / uRes.y, 1.0);
  float t = uTime * 0.045;

  float d = length(p - m);
  float swirl = exp(-d * 3.2) * 1.4;
  float ang = swirl;
  p = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * (p - m) + m;

  vec2 q = vec2(fbm(p * 1.6 + t), fbm(p * 1.6 - t + 4.2));
  vec2 r = vec2(fbm(p * 1.4 + 3.0 * q + vec2(1.7, 9.2) + t * 1.4), fbm(p * 1.4 + 3.0 * q + vec2(8.3, 2.8) - t));
  float f = fbm(p * 1.2 + 3.5 * r);

  float plume = smoothstep(1.1, -0.2, length(p - vec2(0.45, -0.05 + sin(t * 3.0) * 0.05)) - f * 0.6);
  plume *= uIntro;

  vec3 base = vec3(0.051);
  vec3 smoke = mix(vec3(0.09), vec3(0.75, 0.73, 0.70), smoothstep(0.35, 0.95, f));
  vec3 col = mix(base, smoke, plume * 0.55);

  float vein = smoothstep(0.03, 0.0, abs(r.x - 0.55)) * plume;
  col += vec3(0.85, 0.22, 0.12) * vein * 0.9;
  col += vec3(0.85, 0.22, 0.12) * swirl * 0.06 * plume;

  col *= smoothstep(1.35, 0.25, length((uv - 0.5) * vec2(1.4, 1.0)));
  col += (hash(uv * uRes + uTime) - 0.5) * 0.035;
  gl_FragColor = vec4(col, 1.0);
}`;

export function webglOk() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl') || c.getContext('experimental-webgl'));
  } catch { return false; }
}

export default function InkWaves() {
  const canvas = useRef(null);

  useEffect(() => {
    const cv = canvas.current;
    const gl = cv.getContext('webgl', { antialias: false, depth: false, stencil: false, powerPreference: 'low-power', preserveDrawingBuffer: false });
    if (!gl) return;

    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); // one big triangle
    const loc = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uMouse = gl.getUniformLocation(prog, 'uMouse');
    const uRes = gl.getUniformLocation(prog, 'uRes');
    const uIntro = gl.getUniformLocation(prog, 'uIntro');

    const resize = () => {
      const w = Math.max(1, Math.round(cv.clientWidth * RES)), h = Math.max(1, Math.round(cv.clientHeight * RES));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
      gl.uniform2f(uRes, w, h);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);

    const mouse = [0.62, 0.5], target = [0.62, 0.5];
    const onMove = (e) => {
      const r = cv.getBoundingClientRect();
      target[0] = (e.clientX - r.left) / r.width;
      target[1] = 1 - (e.clientY - r.top) / r.height;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    let visible = true, raf = 0, last = 0, time = 0, intro = 0;
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (now - last < FRAME_MS) return;
      const dt = Math.min(0.1, (now - last) / 1000 || 0);
      last = now;
      time += dt * 10;
      intro = Math.min(1, intro + dt * 0.35);
      mouse[0] += (target[0] - mouse[0]) * 0.07;
      mouse[1] += (target[1] - mouse[1]) * 0.07;
      gl.uniform1f(uTime, time);
      gl.uniform2f(uMouse, mouse[0], mouse[1]);
      gl.uniform1f(uIntro, intro);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const start = () => { if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); });
    io.observe(cv);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVis);
    start();

    return () => {
      stop(); io.disconnect(); ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVis);
      gl.deleteProgram(prog); gl.deleteBuffer(buf);
    };
  }, []);

  return <canvas ref={canvas} className="ink-waves" aria-hidden="true" />;
}
