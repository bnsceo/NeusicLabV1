// The hero's scene, after the logo: a black vinyl record turning, its grooves drawn in a shader with the sheen they throw (a bow tie of light
// that stays put while the grooves turn under it), the neon ring around it, and the logo's waveform as bars that pulse.
// When the visitor plays the pad board, the bars and the ring answer its beat (beat.js). Two draw calls: the disc with its ring, and the bars.
// It starts after the page has loaded (the poster image under it is what paints first), stops when off screen or in a hidden tab,
// and with "reduce motion" it draws one still frame.
import * as THREE from 'three';
import { on as onBeat } from './beat.js';

const box = document.querySelector('.disc');
const cv = box && box.querySelector('canvas');
const still = false /* the owner wants the page to move even with the phone's reduce-motion setting on */;
const css = getComputedStyle(document.documentElement);
// colours as written in the CSS (sampled from the logo by launch/logo-colours.py), passed to the shaders as sRGB and written out as they are
const rgb = (v, d) => { const s = (css.getPropertyValue(v).trim() || d).replace('#', ''); return new THREE.Vector3(...[0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) / 255)); };

const NEON = /* glsl */ `
  uniform vec3 uC0, uC1, uC2, uC3; // cyan, blue, violet, pink: the logo's ring and waveform, left to right
  vec3 neon(float t){ t = clamp(t, 0.0, 1.0);
    vec3 c = mix(uC0, uC1, smoothstep(0.0, 0.36, t)); c = mix(c, uC2, smoothstep(0.32, 0.68, t)); return mix(c, uC3, smoothstep(0.64, 1.0, t)); }`;

const DISC_FRAG = /* glsl */ `
  uniform float uTime, uSpin, uKick, uSnare;
  uniform vec2 uLight;
  uniform vec3 uBlack, uDeep, uSheen, uChrome;
  uniform sampler2D uArch;
  varying vec2 vP;
  ${NEON}
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y); }
  void main(){
    float r = length(vP), a = atan(vP.y, vP.x), aa = fwidth(r) * 1.2;
    vec2 dir = vP / max(r, 1e-4);
    float inside = 1.0 - smoothstep(1.0 - aa, 1.0 + aa, r);
    // grooves: fine ridges across the radius, faded to their average where they get finer than a pixel (no shimmer)
    float gr = r * 150.0, g = 0.5 + 0.5 * cos(gr * 6.2831853);
    g = mix(g, 0.5, smoothstep(0.35, 0.9, fwidth(gr)));
    // the record turns: wear and dust in the grooves turn with it, the tracks are bands of slightly different shine
    float ar = a - uSpin;
    float wear = noise(vec2(cos(ar), sin(ar)) * 2.5 + r * 34.0) * 0.6 + noise(vec2(ar * 9.0, r * 260.0)) * 0.4;
    float track = hash(vec2(floor((r - 0.33) * 11.0), 7.0));
    float gap = smoothstep(0.004, 0.0, abs(fract((r - 0.33) * 11.0) - 0.5) - 0.47); // the quiet gaps between tracks
    // anisotropic sheen: concentric grooves light up where the radius lines up with the light, so the highlight is a bow tie across the disc
    float al = abs(dot(dir, uLight));
    float bow = pow(al, 16.0), broad = pow(al, 3.0);
    float spec = (bow * (0.6 + 0.5 * g) + broad * 0.16 * g) * (0.55 + 0.75 * wear) * (0.75 + 0.5 * track) * (1.0 - 0.6 * gap);
    float label = smoothstep(0.335, 0.325, r);                           // the smooth run-out in the middle has no grooves
    vec3 col = mix(uDeep, uBlack, 0.45 + 0.35 * g + 0.2 * track);
    col += mix(uSheen, uChrome, bow * 0.8) * spec * 0.85;
    col = mix(col, mix(uDeep, uBlack, 0.6) + uSheen * pow(al, 30.0) * 0.12, label);
    col = mix(col, uChrome * 0.75, smoothstep(0.03, 0.026, r));           // the spindle
    col = mix(col, uDeep, smoothstep(0.012, 0.008, r));
    col += uChrome * 0.18 * smoothstep(0.988, 0.998, r) * pow(al, 3.0) * inside; // the edge catches the light where the sheen is
    // the neon ring: a near-white core with the colour around it, running cyan at the top left to pink at the bottom right
    float d = abs(r - 1.05);
    float t = dot(dir, vec2(0.7071, -0.7071)) * 0.5 + 0.5;
    vec3 rc = neon(t + 0.05 * sin(uTime * 0.35 + a * 2.0));
    float glow = (exp(-d / 0.03) * 0.75 + exp(-d / 0.11) * 0.28) * (0.85 + 0.6 * uKick + 0.3 * uSnare) * smoothstep(1.34, 1.16, r); // gone before the plane's edge
    float core = exp(-(d * d) / (0.0065 * 0.0065));
    vec3 ring = rc * glow + mix(rc, vec3(1.0), 0.7) * core;
    float cs = cos(uSpin), sn = sin(uSpin); vec2 q = vec2(cs * vP.x + sn * vP.y, -sn * vP.x + cs * vP.y); // turns with the grooves
    vec4 w = texture2D(uArch, q * 0.5 + 0.5); col = mix(col, w.rgb * (1.0 + 0.25 * uKick), w.a * inside); // his logo, arched on the record
    gl_FragColor = vec4(col * inside + ring, clamp(max(inside, glow + core), 0.0, 1.0)); // premultiplied: the glow adds light over the page
  }`;

const BAR_VERT = /* glsl */ `
  attribute float aX, aLevel;   // where the bar sits (0..1 left to right) and how tall it is now
  uniform float uSpan, uY, uGap;
  varying vec2 vL; varying float vX, vH, vW;
  void main(){
    float w = uGap * 0.11, pad = uGap * 1.4;                       // the bar's half width, and room for its glow
    vec2 size = vec2(w + pad, aLevel + pad);
    vL = position.xy * 2.0 * size; vX = aX; vH = aLevel; vW = w;
    vec3 p = vec3((aX - 0.5) * uSpan + vL.x, uY + vL.y, 0.05);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;
const BAR_FRAG = /* glsl */ `
  uniform float uGap;
  varying vec2 vL; varying float vX, vH, vW;
  ${NEON}
  void main(){
    vec2 q = abs(vL) - vec2(vW, vH);
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);       // distance to the bar
    float px = fwidth(d);
    float core = smoothstep(px, -px, d);
    float glow = exp(-max(d, 0.0) / (uGap * 0.45)) * 0.55;
    vec3 c = neon(vX);
    gl_FragColor = vec4(mix(c, vec3(1.0), 0.25) * core + c * glow, 1.0); // added to what is under it
  }`;

function start() {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'low-power' }); } catch (e) { return; }
  renderer.setClearColor(0x000000, 0);
  const small = innerWidth < 700;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.25 : 1.75)); // capped: the glow is soft, and phones keep their frames
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0, 4.9);
  const group = new THREE.Group(); scene.add(group);
  const C = { uC0: { value: rgb('--cyan', '#73c9ff') }, uC1: { value: rgb('--blue', '#8f88ff') }, uC2: { value: rgb('--violet', '#d75aff') }, uC3: { value: rgb('--pink', '#ff8bc2') } };

  const DU = { ...C, uTime: { value: 0 }, uSpin: { value: 0 }, uKick: { value: 0 }, uSnare: { value: 0 }, uLight: { value: new THREE.Vector2(0.37, 0.93).normalize() },
    uBlack: { value: rgb('--panel', '#141622') }, uDeep: { value: rgb('--ground', '#040612') }, uSheen: { value: rgb('--sheen', '#6e4985') }, uChrome: { value: rgb('--chrome-hi', '#e1e0e6') }, uArch: { value: new THREE.TextureLoader().load('/assets/site/logo-arch.webp?v=3', () => still && frame(last, 0)) } };
  DU.uArch.value.colorSpace = THREE.NoColorSpace; // its pixels go out as they are, like the shader's other colours
  const discMat = new THREE.ShaderMaterial({ uniforms: DU, transparent: true, premultipliedAlpha: true, depthWrite: false,
    vertexShader: /* glsl */ `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: DISC_FRAG });
  const discGeo = new THREE.PlaneGeometry(2.7, 2.7);
  group.add(new THREE.Mesh(discGeo, discMat));

  // the waveform: one bar per instance, across the disc's lower half as in the logo
  const N = small ? 56 : 72;
  const barGeo = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1));
  barGeo.instanceCount = N;
  const xs = new Float32Array(N), level = new Float32Array(N), base = new Float32Array(N), s1 = new Float32Array(N), s2 = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const x = i / (N - 1), h = (k) => { const v = Math.sin((i + 1) * k) * 43758.5453; return v - Math.floor(v); };
    xs[i] = x; s1[i] = h(12.9898); s2[i] = h(78.233);
    // quiet at both ends, in clusters in between, like the logo's wave
    base[i] = Math.pow(Math.sin(Math.PI * x), 0.7) * (0.12 + 0.88 * Math.pow(h(39.425), 2.2)) * (0.6 + 0.4 * Math.sin(x * 19.0));
  }
  barGeo.setAttribute('aX', new THREE.InstancedBufferAttribute(xs, 1));
  const aLevel = new THREE.InstancedBufferAttribute(level, 1); aLevel.setUsage(THREE.DynamicDrawUsage);
  barGeo.setAttribute('aLevel', aLevel);
  const span = 1.62, gap = span / N;
  const barMat = new THREE.ShaderMaterial({ uniforms: { ...C, uSpan: { value: span }, uY: { value: -0.36 }, uGap: { value: gap } },
    vertexShader: BAR_VERT, fragmentShader: BAR_FRAG, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const bars = new THREE.Mesh(barGeo, barMat); bars.frustumCulled = false; group.add(bars);

  // the beat: a kick swells the whole wave and brightens the ring, a snare flashes the ring, a hat or rim lifts a few bars; the step's column flares
  let kick = 0, snare = 0, hat = 0; const colHit = new Float32Array(8);
  onBeat((row, col) => { if (row === 0) kick = 1; else if (row === 1) snare = 1; else hat = 1; colHit[col & 7] = 1; if (still) frame(last, 0); });

  const tilt = [0, 0], tiltTo = [0, 0];
  if (!still && matchMedia('(hover: hover)').matches) addEventListener('pointermove', (e) => { tiltTo[0] = (e.clientX / innerWidth - 0.5) * 2; tiltTo[1] = (e.clientY / innerHeight - 0.5) * 2; }, { passive: true });
  if (!still) addEventListener('deviceorientation', (e) => { if (e.gamma != null) { tiltTo[0] = Math.max(-1, Math.min(1, e.gamma / 25)); tiltTo[1] = Math.max(-1, Math.min(1, (e.beta - 45) / 25)); } }, { passive: true }); // a phone tilts the record

  let spin = 0, last = 0;
  function levels(t) {
    for (let i = 0; i < N; i++) {
      const x = xs[i], d2 = (x - 0.5) * 2.2, mid = Math.exp(-d2 * d2);
      const idle = 0.32 + 0.3 * (0.5 + 0.5 * Math.sin(t * (1.1 + s1[i] * 1.9) + s2[i] * 6.283)) + 0.12 * Math.sin(t * 0.7 + x * 9.0);
      level[i] = 0.01 + 0.2 * base[i] * (idle + kick * 0.9 * (0.5 + mid) + colHit[Math.min(7, (x * 8) | 0)] * 0.7 + (s1[i] > 0.72 ? hat * 0.6 : 0));
    }
    aLevel.needsUpdate = true;
  }
  function frame(t, dt) {
    const k = Math.exp(-dt * 5.5); kick *= k; snare *= Math.exp(-dt * 7); hat *= Math.exp(-dt * 9); for (let c = 0; c < 8; c++) colHit[c] *= Math.exp(-dt * 6);
    spin += dt * (0.9 + kick * 1.2);
    for (let j = 0; j < 2; j++) tilt[j] += (tiltTo[j] - tilt[j]) * Math.min(1, dt * 3);
    group.rotation.set(-0.16 + tilt[1] * 0.08 + Math.sin(t * 0.4) * 0.015, tilt[0] * 0.12 + Math.sin(t * 0.3) * 0.02, 0);
    const la = 1.19 + 0.12 * Math.sin(t * 0.25) + tilt[0] * 0.1; // the light drifts a little, so the sheen slides across the turning grooves
    DU.uLight.value.set(Math.cos(la), Math.sin(la));
    DU.uTime.value = t; DU.uSpin.value = spin; DU.uKick.value = kick; DU.uSnare.value = snare;
    levels(t);
    renderer.render(scene, camera);
  }
  function resize() { const s = cv.clientWidth || 1; renderer.setSize(s, cv.clientHeight || s, false); camera.aspect = (cv.clientWidth || 1) / (cv.clientHeight || 1); camera.updateProjectionMatrix(); }

  let raf = 0, visible = true, t0 = performance.now();
  const loop = (now) => {
    raf = 0;
    if (!visible || document.hidden) return;
    const t = (now - t0) / 1000, dt = Math.min(0.05, t - last); last = t;
    frame(t, dt);
    raf = requestAnimationFrame(loop);
  };
  const go = () => { if (!raf && !still && visible && !document.hidden) { last = (performance.now() - t0) / 1000; raf = requestAnimationFrame(loop); } };
  const begin = () => {
    resize(); frame(2.0, 0); // the first frame (and the only one with "reduce motion")
    box.classList.add('live');
    addEventListener('resize', () => { resize(); if (still) frame(last, 0); });
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { visible = e.isIntersecting; go(); }).observe(box);
    document.addEventListener('visibilitychange', go);
    go();
  };
  // the shaders compile off the main thread where the browser can (KHR_parallel_shader_compile), so the page stays responsive meanwhile
  renderer.compileAsync(scene, camera).then(begin, begin);
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; box.classList.remove('live'); });
  addEventListener('pagehide', () => { cancelAnimationFrame(raf); renderer.dispose(); discGeo.dispose(); barGeo.dispose(); discMat.dispose(); barMat.dispose(); });
}
if (cv) start();
