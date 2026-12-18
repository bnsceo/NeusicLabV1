// The studio as a world you fly through as you scroll (Anderson 2026-12-15: "towards me as i scroll like a three.js world", "my DAW's DNA
// deconstructed"). Built from a real Make a beat song (dna.json, exported from the studio): the playlist is the road, one lane per sound and
// a block per clip; then the channel rack's steps as a wall of pads that opens as you pass; the piano roll's notes hanging in the air beside
// a keyboard; the mixer as a console of strips (pan, fader, meters, M and S); and the record at the end. The pad board's beat makes it all pulse.
import * as THREE from 'three';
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
  // no tone mapping: the studio's colours stay as punchy as they are in the app
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(new THREE.Color('#1f2638'), 0.028); // no background of its own: the page's surface shows through (Anderson: no black box around the 3D); far things fade toward that surface's colour
  const camera = new THREE.PerspectiveCamera(small ? 70 : 58, 1, 0.1, 400);
  scene.add(new THREE.HemisphereLight('#a8c6ff', '#241640', 1.5));
  const key = new THREE.DirectionalLight('#ffffff', 2.4); key.position.set(4, 10, 6); scene.add(key);
  const mats = [];
  const glow = (c, e = 0.55) => { const m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: e, roughness: 0.35, metalness: 0.1 }); m.userData.e = e; mats.push(m);
    // the glow takes each part's own colour, not white
    m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('vec3 totalEmissiveRadiance = emissive;', '#ifdef USE_INSTANCING_COLOR\n vec3 totalEmissiveRadiance = emissive * vColor;\n#else\n vec3 totalEmissiveRadiance = emissive;\n#endif'); };
    return m; };
  const box = new THREE.BoxGeometry(1, 1, 1);
  const inst = (n, mat) => { const m = new THREE.InstancedMesh(box, mat, n); scene.add(m); return m; };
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
  const clipMesh = inst(DNA.clips.length, glow('#ffffff', 0.25));
  DNA.clips.forEach(([lane, start, len, c], i) => put(clipMesh, i, x0 + lane * W, 0.3, -(start + len / 2) * BAR, W * 0.8, 0.6, len * BAR - 1.1, vivid(c)));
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
  const waveMesh = inst(waves.length, glow('#ffffff', 0.5));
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
  ticks.forEach(([x, z, dz], i) => put(tickMesh, i, x, 0.65, z, 0.16, 0.06, dz, '#fff6e8'));
  const lineGeo = new THREE.BufferGeometry(), pts = [];
  for (let l = 0; l <= lanes; l++) pts.push(x0 + (l - 0.5) * W, 0, 4, x0 + (l - 0.5) * W, 0, -ROAD);
  for (let b = 0; b <= songBars; b++) pts.push(x0 - W / 2, 0, -b * BAR, x0 + (lanes - 0.5) * W, 0, -b * BAR);
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  scene.add(new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({ color: '#2a3a66', transparent: true, opacity: 0.55 })));
  DNA.lanes.forEach((n, l) => { const s = label(n.toUpperCase(), 0.55, '#9fb4e6'); s.rotation.x = -Math.PI / 2; s.position.set(x0 + l * W + 0.9, 0.02, 2.4); });
  const head = new THREE.Mesh(new THREE.BoxGeometry(lanes * W + 0.6, 0.06, 0.12), new THREE.MeshBasicMaterial({ color: '#ff6fe0' })); // the playhead
  scene.add(head);

  // ---- 2. the channel rack: a wall of step pads, 16 steps per drum row, that opens as you fly through it
  const ZB = -ROAD - 26, drums = DNA.melodic.filter((m) => DRUMS.includes(m[0]));
  const rows = drums.length, padMesh = inst(rows * 16, glow('#ffffff', 0.4)), pads = [];
  const K = small ? 0.5 : 1; // a phone sees a narrow slice: a half-width rack fits it while its title is up (Anderson 2026-12-15)
  drums.forEach(([n, c, notes], r) => {
    const on = new Set(notes.filter((x) => x[0] < 16).map((x) => Math.round(x[0])));
    for (let s = 0; s < 16; s++) pads.push({ x: ((s - 7.5) * 1.05 + (s >= 8 ? 0.35 : -0.35)) * K, y: 1.2 + (rows - 1 - r) * 1.15, on: on.has(s), c: on.has(s) ? vivid(c) : '#232c44', r, s });
    const lb = label(n, small ? 0.4 : 0.6); lb.position.set(-10.8 * K, 1.2 + (rows - 1 - r) * 1.15, ZB);
  });

  // ---- 3. the piano roll: every note hanging in the air, a keyboard down the left
  const ZC = ZB - 30, mel = DNA.melodic.filter((m) => !DRUMS.includes(m[0]));
  const all = mel.flatMap(([, c, ns], k) => ns.map((n) => [...n, c, k]));
  const lo = Math.min(...all.map((n) => n[2])), hi = Math.max(...all.map((n) => n[2]));
  const noteMesh = inst(all.length, glow('#ffffff', 0.35));
  const py = (p) => 0.8 + (p - lo) * 0.42; // pitch is height, like the roll; the camera flies through the middle of it
  all.forEach(([st, len, p, c, k], i) => put(noteMesh, i, -6 + k * 4.5, py(p), ZC - st * 0.9 - (len * 0.9) / 2, 1.1, 0.22, Math.max(0.3, len * 0.9 - 0.12), vivid(c)));
  const keys = inst(hi - lo + 1, new THREE.MeshStandardMaterial({ roughness: 0.4 }));
  for (let p = lo; p <= hi; p++) { const black = [1, 3, 6, 8, 10].includes(p % 12); put(keys, p - lo, -8.4 + (black ? 0.3 : 0), py(p), ZC + 1.5, black ? 1.3 : 2, 0.27, black ? 0.9 : 0.6, black ? '#11131c' : '#d9dce6'); } // the keyboard stands at the start of the roll
  mel.forEach(([n], k) => { const lb = label(n, 0.7); lb.position.set(-6 + k * 4.5, py(hi) + 1.2, ZC + 1); });
  const ZC_END = ZC - Math.max(...all.map((n) => n[0] + n[1])) * 0.9;

  // ---- 4. the mixer: a fader tower per track with a live meter
  const ZD = ZC_END - 26, S = DNA.strips.length;
  // the mixer as the studio draws it, stood up as a console: per strip its colour and name, a pan knob, a fader at the track's level, two meters, M and S
  const SW = 1.5, mx = (i) => (i - (S - 1) / 2) * SW, side = (i) => (i < S / 2 ? -1 : 1);
  const knobGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.12, 24); knobGeo.rotateX(Math.PI / 2);
  const panels = inst(S, glow('#151c2e', 0.15)), chips = inst(S, glow('#ffffff', 0.5)), slots = inst(S * 3, new THREE.MeshBasicMaterial({ color: '#05070f' }));
  const capsF = inst(S, glow('#e1e0e6', 0.5)), meters = inst(S * 2, glow('#ffffff', 0.5)), ms = inst(S * 2, glow('#2a3350', 0.3));
  const knobs = new THREE.InstancedMesh(knobGeo, glow('#c9d2ea', 0.35), S); scene.add(knobs);
  const names = DNA.strips.map(([n]) => label(n, 0.3));
  const faderY = (db) => 1 + Math.max(0, Math.min(1, 0.78 + db / 40)) * 4.8;
  const mixer = (open, lv) => DNA.strips.forEach(([, db, c], i) => {
    const x = mx(i) + side(i) * open * 11, z = ZD;
    put(panels, i, x, 3.85, z, 1.38, 7.1, 0.3, '#151c2e');
    put(chips, i, x - 0.52, 7.05, z + 0.2, 0.2, 0.2, 0.05, vivid(c));
    names[i].position.set(x - 0.32 + 0.64, 7.05, z + 0.2);
    put(knobs, i, x, 6.35, z + 0.2, 1, 1, 1);
    put(slots, i, x - 0.25, 3.4, z + 0.16, 0.07, 4.9, 0.02); put(slots, S + i, x + 0.3, 3.4, z + 0.16, 0.1, 4.9, 0.02); put(slots, 2 * S + i, x + 0.45, 3.4, z + 0.16, 0.1, 4.9, 0.02);
    put(capsF, i, x - 0.25, faderY(db), z + 0.24, 0.46, 0.16, 0.12);
    for (const k of [0, 1]) { const h = Math.max(0.05, lv[i] * (k ? 0.93 : 1) * 4.9); put(meters, i * 2 + k, x + 0.3 + k * 0.15, 0.95 + h / 2, z + 0.19, 0.08, h, 0.03, vivid(c)); }
    put(ms, i * 2, x - 0.25, 0.55, z + 0.2, 0.36, 0.24, 0.06); put(ms, i * 2 + 1, x + 0.25, 0.55, z + 0.2, 0.36, 0.24, 0.06);
  });
  const levels = DNA.strips.map(() => 0.3); mixer(0, levels);

  // ---- 5. the record, at the end of the flight
  const ZE = ZD - 34;
  const vinyl = new THREE.TextureLoader().load('/assets/site/vinyl-1100.webp?v=2'); vinyl.colorSpace = THREE.SRGBColorSpace;
  const disc = new THREE.Mesh(new THREE.CircleGeometry(6, 96), new THREE.MeshBasicMaterial({ map: vinyl, transparent: true }));
  disc.position.set(0, 3, ZE); scene.add(disc);
  const archT = new THREE.TextureLoader().load('/assets/site/logo-arch.webp?v=3'); archT.colorSpace = THREE.SRGBColorSpace;
  const arch = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 9.6), new THREE.MeshBasicMaterial({ map: archT, transparent: true, depthWrite: false })); // his logo, arched on the record
  arch.position.set(0, 3, ZE + 0.02); scene.add(arch);

  // the flight: down the road, up to the rack wall and through it, among the notes, between the faders, to the record
  const path = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 9, 18), new THREE.Vector3(0, 5.2, -ROAD * 0.3), new THREE.Vector3(0, 4.6, -ROAD * 0.8), new THREE.Vector3(0, 4.2, ZB + 14),
    new THREE.Vector3(0, 3.6, ZB - 4), new THREE.Vector3(0.75, py((lo + hi) / 2) + 0.6, ZC + 8), new THREE.Vector3(0.75, py((lo + hi) / 2) + 0.6, ZC_END), // between two instruments' notes
    new THREE.Vector3(0, 4.4, ZD + 11), new THREE.Vector3(0, 4.2, ZD - 4), new THREE.Vector3(0, 3, ZE + 13)]);
  const zAt = (u) => path.getPointAt(u).z;
  // Scroll to path: the camera slows at the channel rack and the mixer, so each takes about three times the scroll of the road
  // (Anderson: "the channel rack and the mixer scrolls by too fast"). u = place on the path, s = scroll progress; both 0..1.
  const uAtZ = (z) => { let a = 0, b = 1; for (let k = 0; k < 30; k++) { const m = (a + b) / 2; if (zAt(m) > z) a = m; else b = m; } return a; };
  const slow = [[uAtZ(ZB + 18), uAtZ(ZB - 6)], [uAtZ(ZD + 16), uAtZ(ZD - 6)]];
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
    for (const m of mats) m.emissiveIntensity = m.userData.e * (1 + kick * 1.4);
    // the rack wall: lit pads flash on their step; the wall parts as the camera reaches it
    const open = small ? THREE.MathUtils.smoothstep(ZB + 9 - cz, 0, 7) : THREE.MathUtils.smoothstep(ZB + 16 - cz, 0, 10); // the wall parts to the sides before the camera reaches it
    pads.forEach((d, i) => { const live = d.on && d.s === step; const sx2 = d.x + Math.sign(d.x) * open * 14; put(padMesh, i, sx2, d.y + (d.y - 3) * open * 0.6, ZB, 0.9 * K, 0.9 * K, live ? 0.7 : 0.35, live ? '#ffffff' : d.c); });
    padMesh.instanceMatrix.needsUpdate = true; padMesh.instanceColor.needsUpdate = true;
    // the meters dance to the song (and jump with the beat)
    DNA.strips.forEach(([, db], i) => { levels[i] = Math.max(0.06, Math.min(1, (0.55 + db / 30) * (0.5 + 0.35 * Math.abs(Math.sin(t * 3.1 + i * 1.7)) + kick * 0.45))); });
    mixer(THREE.MathUtils.smoothstep(ZD + 7 - cz, 0, 8), levels); // the console splits as the camera reaches it
    for (const m of [panels, chips, slots, capsF, meters, ms, knobs]) m.instanceMatrix.needsUpdate = true; meters.instanceColor.needsUpdate = true;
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
  document.documentElement.classList.add('world-on');
  frame(performance.now());
  // the words sit where the flight reaches each part
  const at = (z) => sOf(uAtZ(z)); // the scroll progress at which the camera reaches z
  const marks = [[0, at(-ROAD * 0.85)], [at(-ROAD * 0.85), at(ZB)], [at(ZB), at(ZC_END + 8)], [at(ZC_END + 8), at(ZD - 6)], // each title comes in as the one before it goes, ahead of its part (Anderson: "the titles need to come before the 3D")
    [Math.max(at(ZD - 6), Math.min(at(ZE + 22), 0.975)), 1.5]];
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
