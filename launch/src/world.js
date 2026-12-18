// The studio as a world you fly through as you scroll (Anderson 2026-12-15: "towards me as i scroll like a three.js world", "my DAW's DNA
// deconstructed"). Built from a real Make a beat song (dna.json, exported from the studio): the playlist is the road, one lane per sound and
// a block per clip; then the channel rack's steps as a wall of pads that opens as you pass; the piano roll's notes hanging in the air beside
// a keyboard; the mixer as one console laid back like a desk; and the record at the end. The pad board's beat makes it all pulse.
import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { gsap } from 'gsap';
import { on as onBeat } from './beat.js';
import DNA from './dna.json';

const sec = document.querySelector('.world'), cv = sec && sec.querySelector('canvas');
const caps = sec ? [...sec.querySelectorAll('.cap li')] : [];
const DRUMS = ['Kick', 'Snare', 'Closed Hat', 'Open Hat', 'Clap', 'Rim', 'Crash'];
const BAR = 8; // world units per bar on the road

function start() {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'high-performance' }); renderer.setClearColor(0x000000, 0); } catch (e) { document.documentElement.classList.remove('world-on'); dispatchEvent(new Event('resize')); return; } // the section folds away: ScrollTrigger measures the page again
  const small = innerWidth < 700;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.25 : 1.75));
  // Look, v2 (Anderson 2026-12-17: the fly-through was "awesome and cheesy at the same time"): neon on black like the logo instead of
  // candy blocks. Dark glass lanes lit by their own colour at the rim, a glossy floor that reflects them, filmic tone
  // mapping, and light only on what plays (waves, notes, steps, meters, the playhead).
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.12; pmrem.dispose(); scene.fog = new THREE.FogExp2(new THREE.Color('#1f2638'), 0.028); // no background of its own: the page's surface shows through (Anderson: no black box around the 3D); far things fade toward that surface's colour
  const camera = new THREE.PerspectiveCamera(small ? 70 : 58, 1, 0.1, 400);
  scene.add(new THREE.HemisphereLight('#a8c6ff', '#241640', 0.9));
  const key = new THREE.DirectionalLight('#ffffff', 2.2); key.position.set(4, 10, 6); scene.add(key);
  const fill = new THREE.DirectionalLight('#8f88ff', 0.8); fill.position.set(-6, 1.5, -4); scene.add(fill);
  const mats = [];
  const glow = (c, e = 0.55) => { const m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: e, roughness: 0.35, metalness: 0.1, toneMapped: false }); // lit parts keep full colour
    m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#ifdef USE_COLOR\ntotalEmissiveRadiance *= vColor;\n#endif'); }; // glow in each part's own colour, not white m.userData.e = e; mats.push(m);
    // the glow takes each part's own colour, not white
    m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('vec3 totalEmissiveRadiance = emissive;', '#ifdef USE_INSTANCING_COLOR\n vec3 totalEmissiveRadiance = emissive * vColor;\n#else\n vec3 totalEmissiveRadiance = emissive;\n#endif'); };
    return m; };
  // dark glass or metal; its rim lights up in the part's own colour (Fresnel), so shapes read by their edges, not by flat colour
  const body = (base = '#1b2233', rim = 0.9, rough = 0.28, metal = 0.55) => { const m = new THREE.MeshStandardMaterial({ color: base, roughness: rough, metalness: metal });
    m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      float fres = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0);
      #ifdef USE_COLOR
        totalEmissiveRadiance += vColor * fres * ${rim.toFixed(2)};
      #else
        totalEmissiveRadiance += vec3(0.45, 0.6, 1.0) * fres * ${rim.toFixed(2)};
      #endif`); };
    return m; };
  const box = new THREE.BoxGeometry(1, 1, 1), round = new RoundedBoxGeometry(1, 1, 1, 3, 0.14);
  const inst = (n, mat, geo = box) => { const m = new THREE.InstancedMesh(geo, mat, n); scene.add(m); return m; };
  const o = new THREE.Object3D(), col = new THREE.Color();
  const vivid = (c) => { const h = {}; col.set(c).getHSL(h); return '#' + col.setHSL(h.h, Math.max(h.s, 0.78), 0.56).getHexString(); }; // track colours, saturated
  const put = (m, i, x, y, z, sx, sy, sz, c) => { o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(0, 0, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (c) m.setColorAt(i, col.set(c)); };
  const label = (text, size = 0.9, color = '#e8ecff') => {
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 512; c.height = 128;
    x.font = '700 64px Archivo, system-ui, sans-serif'; x.fillStyle = color; x.textBaseline = 'middle'; x.fillText(text, 8, 64);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Mesh(new THREE.PlaneGeometry(4 * size, size), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
    scene.add(s); return s;
  };

  // ---- 1. the playlist is the road: lanes across, bars along the way
  const lanes = DNA.lanes.length, W = 1.7, x0 = -((lanes - 1) * W) / 2;
  const songBars = Math.max(...DNA.clips.map((c) => c[1] + c[2]));
  const ROAD = songBars * BAR;
  const clipMesh = inst(DNA.clips.length, body('#0b0f1c', 0.22, 0.3, 0.5));
  DNA.clips.forEach(([lane, start, len, c], i) => put(clipMesh, i, x0 + lane * W, 0.3, -(start + len / 2) * BAR, W * 0.8, 0.6, len * BAR - 1.1, vivid(c)));
  const edges = inst(DNA.clips.length * 2, glow('#ffffff', 2.2)); // two thin lit edges per clip, in its colour
  DNA.clips.forEach(([lane, start, len, c], i) => { for (const k of [0, 1]) put(edges, i * 2 + k, x0 + lane * W + (k ? 1 : -1) * W * 0.4, 0.61, -(start + len / 2) * BAR, 0.035, 0.02, len * BAR - 1.1, vivid(c)); });
  // waves on the road: each clip carries its sound's waveform, its peaks on that pattern's real hits and notes, coloured like the logo's wave
  const waves = [], waveA = new THREE.Color('#4fc8ff'), waveB = new THREE.Color('#ff4fd8');
  DNA.clips.forEach(([lane, start, len]) => {
    const m = DNA.melodic.find((x) => x[0] === DNA.lanes[lane]); if (!m || !m[2].length) return;
    const ns = m[2], per = Math.max(16, Math.ceil(Math.max(...ns.map((n) => n[0] + n[1])) / 16) * 16), env = new Float32Array(len * 16);
    for (let k = 0; k * per < len * 16; k++) for (const [st, l] of ns) {
      const at = k * per + st;
      for (let j = at; j < len * 16 && j < at + l + 6; j++) env[j] = Math.max(env[j], Math.exp(-(j - at) / Math.max(1, l * 0.8)));
    }
    env.forEach((e, j) => waves.push([x0 + lane * W, -(start * BAR + ((j + 0.5) / 16) * BAR), (0.1 + e * 0.9) * (0.65 + 0.35 * Math.abs(Math.sin(j * 12.99 + lane * 78.23))), lane / Math.max(1, lanes - 1)]));
  });
  // drawn flat into the clip like an audio clip in the studio: mirrored about the clip's middle, the logo's blue-to-pink
  const waveMesh = inst(waves.length, glow('#ffffff', 0.7)); // cyan to pink, not blown out to white
  waves.forEach(([x, z, h, u], i) => put(waveMesh, i, x, 0.605, z, W * 0.72 * h, 0.02, 0.34, '#' + col.copy(waveA).lerp(waveB, u).getHexString()));
  // and every drum hit and note of its pattern on top, as the studio draws them inside a clip
  const ticks = [];
  DNA.clips.forEach(([lane, start, len]) => {
    const m = DNA.melodic.find((x) => x[0] === DNA.lanes[lane]); if (!m || !m[2].length) return;
    const ns = m[2], per = Math.max(16, Math.ceil(Math.max(...ns.map((n) => n[0] + n[1])) / 16) * 16), ps = ns.map((n) => n[2]), lo0 = Math.min(...ps), hi0 = Math.max(...ps);
    for (let k = 0; k * per < len * 16; k++) for (const [st, l, pitch] of ns) {
      const at = k * per + st; if (at >= len * 16) continue;
      const dz = Math.max(0.18, (Math.min(l, len * 16 - at) / 16) * BAR - 0.08);
      ticks.push([x0 + lane * W + (hi0 > lo0 ? ((pitch - lo0) / (hi0 - lo0) - 0.5) * W * 0.55 : 0), -(start * BAR + (at / 16) * BAR) - dz / 2, dz]);
    }
  });
  const tickMesh = inst(ticks.length, glow('#ffffff', 1.2));
  ticks.forEach(([x, z, dz], i) => put(tickMesh, i, x, 0.64, z, 0.09, 0.025, dz, '#fff6e8'));
  const lineGeo = new THREE.BufferGeometry(), pts = [];
  for (let l = 0; l <= lanes; l++) pts.push(x0 + (l - 0.5) * W, 0, 4, x0 + (l - 0.5) * W, 0, -ROAD);
  for (let b = 0; b <= songBars; b++) pts.push(x0 - W / 2, 0, -b * BAR, x0 + (lanes - 0.5) * W, 0, -b * BAR);
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  scene.add(new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({ color: '#2a3a66', transparent: true, opacity: 0.3 })));
  DNA.lanes.forEach((n, l) => { const s = label(n.toUpperCase(), 0.55, '#9fb4e6'); s.rotation.x = -Math.PI / 2; s.position.set(x0 + l * W + 0.9, 0.02, 2.4); });
  const head = new THREE.Group(); // the playhead: a thin beam of light and its spill on the road
  head.add(new THREE.Mesh(new THREE.BoxGeometry(lanes * W + 0.6, 0.025, 0.035), new THREE.MeshBasicMaterial({ color: '#ffe3f7', toneMapped: false })));
  const spill = new THREE.Mesh(new THREE.PlaneGeometry(lanes * W + 1.4, 1.6), new THREE.MeshBasicMaterial({ color: '#ff6fe0', transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false }));
  spill.rotation.x = -Math.PI / 2; spill.position.y = -0.02; head.add(spill);
  scene.add(head);

  // ---- 2. the channel rack: a wall of step pads, 16 steps per drum row, that opens as you fly through it
  const ZB = -ROAD - 26, drums = DNA.melodic.filter((m) => DRUMS.includes(m[0]));
  const rows = drums.length, padMesh = inst(rows * 16, glow('#ffffff', 0.32), round), pads = [];
  const K = small ? 0.5 : 1; // a phone sees a narrow slice: a half-width rack fits it while its title is up (Anderson 2026-12-15)
  drums.forEach(([n, c, notes], r) => {
    const on = new Set(notes.filter((x) => x[0] < 16).map((x) => Math.round(x[0])));
    for (let s = 0; s < 16; s++) pads.push({ x: ((s - 7.5) * 1.05 + (s >= 8 ? 0.35 : -0.35)) * K, y: 1.2 + (rows - 1 - r) * 1.15, on: on.has(s), c: on.has(s) ? '#dff54a' : '#232733', r, s }); // the NW-16's lime on the steps that play
    const lb = label(n, small ? 0.4 : 0.6); lb.position.set(-10.8 * K, 1.2 + (rows - 1 - r) * 1.15, ZB);
  });

  // ---- 3. the piano roll: every note hanging in the air, a keyboard down the left
  const ZC = ZB - 30, mel = DNA.melodic.filter((m) => !DRUMS.includes(m[0]));
  const all = mel.flatMap(([, c, ns], k) => ns.map((n) => [...n, c, k]));
  const lo = Math.min(...all.map((n) => n[2])), hi = Math.max(...all.map((n) => n[2]));
  const noteMesh = inst(all.length, glow('#ffffff', 0.6), round);
  const py = (p) => 0.8 + (p - lo) * 0.42; // pitch is height, like the roll; the camera flies through the middle of it
  all.forEach(([st, len, p, c, k], i) => put(noteMesh, i, -6 + k * 4.5, py(p), ZC - st * 0.9 - (len * 0.9) / 2, 1.1, 0.22, Math.max(0.3, len * 0.9 - 0.12), vivid(c)));
  const keys = inst(hi - lo + 1, new THREE.MeshStandardMaterial({ roughness: 0.18, metalness: 0.05 }), round);
  for (let p = lo; p <= hi; p++) { const black = [1, 3, 6, 8, 10].includes(p % 12); put(keys, p - lo, -8.4 + (black ? 0.3 : 0), py(p), ZC + 1.5, black ? 1.3 : 2, 0.27, black ? 0.9 : 0.6, black ? '#11131c' : '#d9dce6'); } // the keyboard stands at the start of the roll
  mel.forEach(([n], k) => { const lb = label(n, 0.7); lb.position.set(-6 + k * 4.5, py(hi) + 1.2, ZC + 1); });
  const ZC_END = ZC - Math.max(...all.map((n) => n[0] + n[1])) * 0.9;

  // ---- 4. the mixer, v2 (Anderson 2026-12-17: "i dont like the mixer in the 3d" ... "you had to fix it"): one console laid back like a
  // mixing desk, the camera flying low over it, instead of grey towers splitting apart. Per strip: a lit bar in its colour with its name,
  // a chrome pan knob, a fader slot with a chrome cap at the track's level, two LED meters (cyan to pink, like the logo) that move with the beat.
  const ZD = ZC_END - 26, S = DNA.strips.length, SW = 1.5, TILT = 1.0; // TILT: how far the desk leans back (radians)
  const desk = new THREE.Group(); desk.position.set(0, 0.2, ZD); desk.rotation.x = -TILT; scene.add(desk);
  const own = (m) => { scene.remove(m); desk.add(m); return m; };
  const mx = (i) => (i - (S - 1) / 2) * SW;
  const chrome = () => new THREE.MeshStandardMaterial({ color: '#dfe3ea', metalness: 1, roughness: 0.22 });
  const SEG = 18, segH = 4.9 / SEG;
  const segCol = Array.from({ length: SEG }, (_, k) => '#' + col.copy(waveA).lerp(waveB, k / (SEG - 1)).getHexString());
  const base = own(new THREE.Mesh(round, body('#0d1120', 0.5, 0.32, 0.7))); base.scale.set(S * SW + 0.9, 8.4, 0.5); base.position.set(0, 3.9, -0.3);
  const bars = own(inst(S, glow('#ffffff', 0.7))), slots = own(inst(S, new THREE.MeshBasicMaterial({ color: '#03050b' })));
  const capsF = own(inst(S, chrome(), round)), meters = own(inst(S * 2 * SEG, glow('#ffffff', 0.6))), seams = own(inst(S - 1, new THREE.MeshBasicMaterial({ color: '#03050b' })));
  const knobGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.12, 32); knobGeo.rotateX(Math.PI / 2);
  const knobs = own(new THREE.InstancedMesh(knobGeo, chrome(), S));
  const names = DNA.strips.map(([n]) => own(label(n, 0.32)));
  const faderY = (db) => 1 + Math.max(0, Math.min(1, 0.78 + db / 40)) * 4.8;
  DNA.strips.forEach(([, db, c], i) => {
    const x = mx(i);
    put(bars, i, x, 7.55, 0.02, SW * 0.82, 0.09, 0.04, vivid(c));
    names[i].position.set(x - 0.55 + 0.64, 7.15, 0.03);
    put(knobs, i, x, 6.45, 0.06, 1, 1, 1);
    put(slots, i, x - 0.25, 3.4, 0.0, 0.08, 4.9, 0.02);
    put(capsF, i, x - 0.25, faderY(db), 0.1, 0.5, 0.18, 0.14);
    if (i) put(seams, i - 1, x - SW / 2, 3.9, 0.0, 0.02, 7.8, 0.02);
  });
  const levels = DNA.strips.map(() => 0.3);
  const meter = () => DNA.strips.forEach((_, i) => { for (const k of [0, 1]) { const lit = Math.round(levels[i] * (k ? 0.93 : 1) * SEG);
    for (let g = 0; g < SEG; g++) put(meters, (i * 2 + k) * SEG + g, mx(i) + 0.22 + k * 0.17, 0.95 + (g + 0.5) * segH, 0.02, 0.12, segH * 0.72, 0.03, g < lit ? segCol[g] : '#121624'); } });
  meter();

  // ---- the floor: a mirror pass (planar reflection), blurred a little and only as strong as what it reflects; desktop only
  let floor = null;
  if (!small) {
    const len = -(ZD - 34) + 80, dpr = renderer.getPixelRatio();
    floor = new Reflector(new THREE.PlaneGeometry(70, len), { clipBias: 0.003, textureWidth: Math.round(innerWidth * dpr * 0.5), textureHeight: Math.round(innerHeight * dpr * 0.5), shader: {
      uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null } },
      vertexShader: Reflector.ReflectorShader.vertexShader,
      fragmentShader: `uniform sampler2D tDiffuse; varying vec4 vUv;
        #include <logdepthbuf_pars_fragment>
        void main() {
          #include <logdepthbuf_fragment>
          vec2 o = vec2(0.006, 0.004) * vUv.w; vec4 c = vec4(0.0);
          c += texture2DProj(tDiffuse, vUv) * 0.4; c += texture2DProj(tDiffuse, vUv + vec4(o.x, o.y, 0.0, 0.0)) * 0.15; c += texture2DProj(tDiffuse, vUv - vec4(o.x, o.y, 0.0, 0.0)) * 0.15;
          c += texture2DProj(tDiffuse, vUv + vec4(-o.x, o.y * 2.0, 0.0, 0.0)) * 0.15; c += texture2DProj(tDiffuse, vUv + vec4(o.x, -o.y * 2.0, 0.0, 0.0)) * 0.15;
          float l = max(c.r, max(c.g, c.b));
          gl_FragColor = vec4(c.rgb * 0.55, clamp(l * 0.6, 0.0, 0.7));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` } });
    floor.material.transparent = true; floor.material.depthWrite = false;
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, -0.02, 20 - len / 2); scene.add(floor);
  }

  // ---- 5. the record, at the end of the flight
  const ZE = ZD - 34;
  const vinyl = new THREE.TextureLoader().load('/assets/site/vinyl-1100.webp?v=2'); vinyl.colorSpace = THREE.SRGBColorSpace;
  const disc = new THREE.Mesh(new THREE.CircleGeometry(6, 96), new THREE.MeshBasicMaterial({ map: vinyl, transparent: true }));
  disc.position.set(0, 3, ZE); scene.add(disc);
  const archT = new THREE.TextureLoader().load('/assets/site/logo-arch.webp?v=3'); archT.colorSpace = THREE.SRGBColorSpace;
  const arch = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 9.6), new THREE.MeshBasicMaterial({ map: archT, transparent: true, depthWrite: false })); // his logo, arched on the record
  arch.position.set(0, 3, ZE + 0.02); scene.add(arch);

  // the flight: down the road, up to the rack wall and through it, among the notes, low over the mixing desk, to the record
  const path = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 9, 18), new THREE.Vector3(0, 5.2, -ROAD * 0.3), new THREE.Vector3(0, 4.6, -ROAD * 0.8), new THREE.Vector3(0, 4.2, ZB + 14),
    new THREE.Vector3(0, 3.6, ZB - 4), new THREE.Vector3(0.75, py((lo + hi) / 2) + 0.6, ZC + 8), new THREE.Vector3(0.75, py((lo + hi) / 2) + 0.6, ZC_END), // between two instruments' notes
    new THREE.Vector3(0, 5.6, ZD + 12), new THREE.Vector3(0, 6.6, ZD - 3), new THREE.Vector3(0, 4.8, ZD - 14), new THREE.Vector3(0, 3.4, ZE + 13)]);
  const zAt = (u) => path.getPointAt(u).z;
  // Scroll to path: the camera slows at the channel rack and the mixer, so each takes about three times the scroll of the road
  // (Anderson: "the channel rack and the mixer scrolls by too fast"). u = place on the path, s = scroll progress; both 0..1.
  const uAtZ = (z) => { let a = 0, b = 1; for (let k = 0; k < 30; k++) { const m = (a + b) / 2; if (zAt(m) > z) a = m; else b = m; } return a; };
  const slow = [[uAtZ(ZB + 18), uAtZ(ZB - 6)], [uAtZ(ZD + 16), uAtZ(ZD - 8)]];
  const N = 600, cum = new Float32Array(N + 1);
  for (let i = 1; i <= N; i++) { const u = (i - 0.5) / N; cum[i] = cum[i - 1] + (slow.some(([a, b]) => u >= a && u <= b) ? 3 : 1); }
  for (let i = 0; i <= N; i++) cum[i] /= cum[N];
  const sOf = (u) => { const f = Math.min(N, Math.max(0, u * N)), i = Math.floor(f); return i >= N ? 1 : cum[i] + (cum[i + 1] - cum[i]) * (f - i); };
  const uOf = (s2) => { let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; if (cum[m] <= s2) a = m; else b = m; } return (a + (s2 - cum[a]) / Math.max(1e-9, cum[b] - cum[a])) / N; };

  let kick = 0, p = 0, pTo = 0, last = performance.now(), t0 = last;
  const words = gsap.timeline({ paused: true });
  onBeat((row) => { if (row === 0) kick = 1; else if (row === 1) kick = Math.max(kick, 0.6); });
  const progress = () => { const r = sec.getBoundingClientRect(); pTo = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))); };
  addEventListener('scroll', progress, { passive: true }); progress(); p = pTo;
  const look = new THREE.Vector3();
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)), t = (now - t0) / 1000; last = now; // a frame time can run behind the clock on resume
    p = Math.min(1, Math.max(0, p + (pTo - p) * (1 - Math.exp(-dt * 5)))); kick *= Math.exp(-dt * 5);
    const u = Math.min(1, Math.max(0, uOf(p))); camera.position.copy(path.getPointAt(u)); look.copy(path.getPointAt(Math.min(1, u + 0.035))); look.y -= 0.6; camera.lookAt(look);
    const cz = camera.position.z, step = Math.floor(t * (DNA.bpm / 60) * 4) % 16;
    head.position.set(0, 0.64, Math.max(-ROAD, Math.min(0, cz - 12)));
    for (const m of mats) m.emissiveIntensity = m.userData.e * (1 + kick * 0.5); // a pulse, not a blow-out to white (the glows are not tone mapped)
    // the rack wall: lit pads flash on their step; the wall parts as the camera reaches it
    const open = small ? THREE.MathUtils.smoothstep(ZB + 9 - cz, 0, 7) : THREE.MathUtils.smoothstep(ZB + 16 - cz, 0, 10); // the wall parts to the sides before the camera reaches it
    pads.forEach((d, i) => { const live = d.on && d.s === step; const sx2 = d.x + Math.sign(d.x) * open * 14; put(padMesh, i, sx2, d.y + (d.y - 3) * open * 0.6, ZB, 0.9 * K, 0.9 * K, live ? 0.7 : 0.35, live ? '#ffffff' : d.c); });
    padMesh.instanceMatrix.needsUpdate = true; padMesh.instanceColor.needsUpdate = true;
    // the meters dance to the song (and jump with the beat)
    DNA.strips.forEach(([, db], i) => { levels[i] = Math.max(0.06, Math.min(1, (0.55 + db / 30) * (0.5 + 0.35 * Math.abs(Math.sin(t * 3.1 + i * 1.7)) + kick * 0.45))); });
    meter(); meters.instanceMatrix.needsUpdate = true; meters.instanceColor.needsUpdate = true;
    disc.rotation.z -= dt * (0.6 + kick * 2); arch.rotation.z = disc.rotation.z; // the logo spins with the record
    // the words for the part you are flying through
    words.seek(p, false);
    renderer.render(scene, camera);
  }
  const size = () => { const w = cv.clientWidth, h = cv.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  size(); addEventListener('resize', size);
  let raf = 0, visible = false;
  const loop = (now) => { raf = 0; if (!visible || document.hidden) return; frame(now); raf = requestAnimationFrame(loop); };
  const go = () => { if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; go(); }).observe(sec);
  document.addEventListener('visibilitychange', go);
  addEventListener('pagehide', () => { cancelAnimationFrame(raf); if (floor) { floor.dispose(); } scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); scene.environment?.dispose(); renderer.dispose(); }, { once: true });
  document.documentElement.classList.add('world-on');
  frame(performance.now());
  // the words sit where the flight reaches each part
  const at = (z) => sOf(uAtZ(z)); // the scroll progress at which the camera reaches z
  const marks = [[0, at(-ROAD * 0.85)], [at(-ROAD * 0.85), at(ZB)], [at(ZB), at(ZC_END + 8)], [at(ZC_END + 8), at(ZD - 8)], // each title comes in as the one before it goes, ahead of its part (Anderson: "the titles need to come before the 3D")
    [Math.max(at(ZD - 8), Math.min(at(ZE + 22), 0.975)), 1.5]];
  // Each title arrives ahead of its part and leaves before the camera flies into it, so the 3D never runs through the words and no title
  // stays up for more than about a screen and a half of scrolling (taste-skill: a pinned title earns two screens). A GSAP timeline laid
  // out on the scroll (0..1) and seeked to the camera's smoothed place, so the words move with the flight.
  const HOLD = 0.15, FADE = 0.02;
  caps.forEach((li, i) => { if (!marks[i]) return; const a = marks[i][0], last = i === caps.length - 1, out = last ? 2 : Math.min(marks[i][1], a + HOLD);
    words.fromTo(li, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: FADE, ease: 'power2.out', immediateRender: false }, a); // the one before is gone by now: titles never overlap
    if (!last) words.to(li, { autoAlpha: 0, y: -20, duration: FADE, ease: 'power2.in' }, out - FADE); });
  gsap.set(caps, { autoAlpha: 0 }); words.seek(p, false);
}
if (cv && !false /* the owner wants the page to move even with the phone's reduce-motion setting on */) start();
