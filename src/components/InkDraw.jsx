import { useEffect, useRef } from 'react';

// Draws the linework the way a pen would, without repainting vector paths:
// a tiny WebGL shader reveals each pixel of the pre-rendered line image when the
// clock passes its value in the drawing-order map, with a hot-ink glow at the front.
// The context lives only for the duration of the stroke, then is released.

const VERT = `attribute vec2 a; varying vec2 v; void main(){ v = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }`;
const FRAG = `
precision mediump float;
varying vec2 v;
uniform sampler2D uLine, uOrder;
uniform float uP;
void main() {
  vec4 c = texture2D(uLine, v);
  float o = texture2D(uOrder, v).r;
  float shown = smoothstep(uP + .004, uP - .012, o);
  float edge = smoothstep(.035, 0., abs(o - uP)) * step(o, uP + .004);
  vec3 col = mix(c.rgb, vec3(.92, .3, .14), edge * .85);
  float a = c.a * max(shown, edge * .9);
  gl_FragColor = vec4(col * a, a);
}`;

const load = (src) => new Promise((res, rej) => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = rej; i.src = src; });

export default function InkDraw({ line, order, duration = 2400, maxDpr = 1, onDone }) {
  const ref = useRef(null);

  useEffect(() => {
    const cv = ref.current;
    let raf = 0, dead = false, gl = null;
    const finish = () => { if (!dead) { dead = true; onDone?.(); } };

    (async () => {
      let lineImg, orderImg;
      try { [lineImg, orderImg] = await Promise.all([load(line), load(order)]); } catch { finish(); return; }
      if (dead) return;
      const dpr = Math.min(maxDpr, window.devicePixelRatio || 1);
      cv.width = Math.max(1, Math.round(cv.clientWidth * dpr));
      cv.height = Math.max(1, Math.round(cv.clientHeight * dpr));
      gl = cv.getContext('webgl', { premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
      if (!gl) { finish(); return; }

      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
      const p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { finish(); return; }
      gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      const tex = (img, unit) => {
        const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      };
      tex(lineImg, 0); tex(orderImg, 1);
      gl.uniform1i(gl.getUniformLocation(p, 'uLine'), 0);
      gl.uniform1i(gl.getUniformLocation(p, 'uOrder'), 1);
      const uP = gl.getUniformLocation(p, 'uP');
      gl.viewport(0, 0, cv.width, cv.height);
      gl.clearColor(0, 0, 0, 0);

      const t0 = performance.now();
      const dur = duration * (location.search.includes('inkslow') ? 8 : 1); // ?inkslow = slow-motion check
      const ease = (x) => 1 - Math.pow(1 - x, 2.2);
      const frame = (now) => {
        if (dead) return;
        const u = Math.min(1, (now - t0) / dur);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(uP, ease(u) * 1.05);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (u < 1) raf = requestAnimationFrame(frame);
        else finish();
      };
      raf = requestAnimationFrame(frame);
    })();

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      // free GPU memory right away (each canvas gets its own fresh context)
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [line, order, duration]);

  return <canvas ref={ref} className="ink-draw" aria-hidden="true" />;
}
