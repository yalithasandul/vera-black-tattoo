import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

// Full-screen shader: ink dropped in water. Domain-warped noise, with the
// pointer stirring the plume and a thin crimson vein running through it.
const vert = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const frag = /* glsl */ `
  precision highp float;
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
    for (int i = 0; i < 6; i++) { v += a * noise(p); p = r * p * 2.02; a *= 0.5; }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    vec2 p = (uv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
    vec2 m = (uMouse - 0.5) * vec2(uRes.x / uRes.y, 1.0);
    float t = uTime * 0.045;

    // pointer swirl
    float d = length(p - m);
    float swirl = exp(-d * 3.2) * 1.4;
    float ang = swirl;
    p = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * (p - m) + m;

    vec2 q = vec2(fbm(p * 1.6 + t), fbm(p * 1.6 - t + 4.2));
    vec2 r = vec2(fbm(p * 1.4 + 3.0 * q + vec2(1.7, 9.2) + t * 1.4), fbm(p * 1.4 + 3.0 * q + vec2(8.3, 2.8) - t));
    float f = fbm(p * 1.2 + 3.5 * r);

    // plume mask: heavier on the right, rising
    float plume = smoothstep(1.1, -0.2, length(p - vec2(0.45, -0.05 + sin(t * 3.0) * 0.05)) - f * 0.6);
    plume *= uIntro;

    vec3 base = vec3(0.051);
    vec3 smoke = mix(vec3(0.09), vec3(0.75, 0.73, 0.70), smoothstep(0.35, 0.95, f));
    vec3 col = mix(base, smoke, plume * 0.55);

    // crimson vein along a level set of the warp
    float vein = smoothstep(0.03, 0.0, abs(r.x - 0.55)) * plume;
    col += vec3(0.85, 0.22, 0.12) * vein * 0.9;
    col += vec3(0.85, 0.22, 0.12) * swirl * 0.06 * plume;

    // vignette + grain
    col *= smoothstep(1.35, 0.25, length((uv - 0.5) * vec2(1.4, 1.0)));
    col += (hash(uv * uRes + uTime) - 0.5) * 0.035;
    gl_FragColor = vec4(col, 1.0);
  }
`;

function Ink() {
  const mat = useRef();
  const { size, gl } = useThree();
  const mouse = useRef(new THREE.Vector2(0.62, 0.5));
  const target = useRef(new THREE.Vector2(0.62, 0.5));

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(0.62, 0.5) },
    uRes: { value: new THREE.Vector2(1, 1) },
    uIntro: { value: 0 },
  }), []);

  useEffect(() => {
    const on = (e) => {
      const rect = gl.domElement.getBoundingClientRect();
      target.current.set((e.clientX - rect.left) / rect.width, 1 - (e.clientY - rect.top) / rect.height);
    };
    window.addEventListener('pointermove', on, { passive: true });
    return () => window.removeEventListener('pointermove', on);
  }, [gl]);

  useFrame((_, dt) => {
    const u = mat.current.uniforms;
    u.uTime.value += Math.min(dt, 0.05) * 10;
    mouse.current.lerp(target.current, 0.035);
    u.uMouse.value.copy(mouse.current);
    u.uRes.value.set(size.width, size.height);
    u.uIntro.value = Math.min(1, u.uIntro.value + dt * 0.35);
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={mat} vertexShader={vert} fragmentShader={frag} uniforms={uniforms} depthWrite={false} depthTest={false} />
    </mesh>
  );
}

export default function InkScene() {
  // Stop rendering once the hero is scrolled away so scrolling stays at full frame rate.
  const wrap = useRef(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '80px' });
    io.observe(wrap.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={wrap} className="ink-wrap">
      <Canvas className="ink-canvas" dpr={1} gl={{ antialias: false, powerPreference: 'high-performance' }} frameloop={visible ? 'always' : 'never'} aria-hidden="true">
        <Ink />
      </Canvas>
    </div>
  );
}
