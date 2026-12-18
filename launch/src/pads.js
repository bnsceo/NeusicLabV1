// NeusicWave landing: the NW-16 drum machine in the hero (Anderson's NeusicWave-Preview/Instrument design).
// The case is a picture; one fragment shader draws the pads, LED screen, knob and buttons over it; the SVG on top holds the labels and the
// buttons you press. Pick a drum on the right, tap its 16 steps, press the orange button. It plays the Studio's lo-fi jazz kit.
import * as T from 'three';
import { gsap } from 'gsap';
import { emit, on as onBeat } from './beat.js';

const box = document.querySelector('.nw16'), canvas = box.querySelector('canvas'), $ = (id) => document.getElementById(id);
const keys = [...box.querySelectorAll('.key')], rows = [...box.querySelectorAll('.row')], play = $('play'), knob = $('volume');

// Kick, snare, hat, rim: one bar of the Demo song's chill hip-hop groove. X loud, x medium, o ghost.
const GROOVE = ['X.......x.x.....', '....X.......X..o', 'x.o.x.o.x.o.x.ox', '.......o........'];
const VEL = { X: 1, x: 0.75, o: 0.42 };
const vel = GROOVE.map((r) => [...r].map((c) => VEL[c] || 0.8));
const bits = GROOVE.map((r) => [...r].reduce((b, c, i) => (VEL[c] ? b | (1 << i) : b), 0));
const BPM = 82, STEP = 60 / BPM / 4, SWING = STEP * 0.29; // sixteenths, the off ones late like the Studio's medium swing

let row = 0, level = 0.72, playing = false, draw = () => {};
const hit = new Float32Array(16);
const U = { live: { value: true }, bits: { value: bits[0] }, channel: { value: 0 }, hit: { value: hit }, volume: { value: level }, time: { value: 0 }, resolution: { value: new T.Vector2() } };

const FRAG = /* glsl */ `
precision highp float;
uniform vec2 resolution; uniform float time, volume; uniform float hit[16]; uniform int channel; uniform int bits; uniform bool live;
float hash(vec2 p){ vec3 q = fract(p.xyx * vec3(.1031, .11369, .13787)); q += dot(q, q.yzx + 19.19); return fract((q.x + q.y) * q.z); }
float box(vec2 p, vec2 size, float r){ vec2 q = abs(p) - size + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
float fill(float d){ return 1. - smoothstep(-.6, .6, d); }
vec3 rubber(vec2 p, vec2 size, float r, vec3 col, vec3 bg, float height){
  float socket = box(p, size + 3., r + 3.);
  bg *= 1. - .65 * fill(socket) + .12 * fill(socket - 1.);
  bg *= 1. - .7 * exp(-max(0., box(p - vec2(3., height * .6), size, r)) * .19);
  float d = box(p, size, r), top = box(p + vec2(0., height), size, r);
  vec2 normal = normalize(vec2(box(p + vec2(1., height), size, r) - top, box(p + vec2(0., height + 1.), size, r) - top) + .0001);
  float bevel = dot(normal, vec2(-.37, -.93));
  vec3 side = col * (.37 + .13 * cos(p.x * .06) + .08 * p.y / size.y);
  bg = mix(bg, side, fill(min(d, top)));
  vec3 face = col * (.99 - .08 * p.y / size.y) + vec3(.15 * bevel + .032) * exp(-abs(top + 1.) * .49);
  return mix(bg, face, fill(top));
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, resolution.y - gl_FragCoord.y) * vec2(680., 580.) / resolution;
  vec2 c = p - vec2(340., 280.);
  float rim = box(c, vec2(338., 277.), 33.), back = box(c - vec2(0., 19.), vec2(338., 277.), 33.);
  vec3 base = vec3(.13, .135, .14) * (.9 - .31 * c.y / 280. + .14 * cos(c.x * .01));
  float light = box(c + vec2(1., 1.), vec2(338., 277.), 33.) - rim;
  base -= light * (.19 * exp(-abs(rim + 2.) * .65) + .042 * exp(-abs(rim + 5.) * .22));
  base += .045 * exp(-abs(rim + 5.) * 1.4);
  vec3 col = mix(vec3(.055 + .013 * cos(p.x * .024)) - .03 * exp(-abs(back + 13.)), base, fill(rim));
  vec3 lime = vec3(.83, .98, .17), ink = vec3(.19, .2, .21), white = vec3(.86, .84, .79);
  // recessed LED screen: a waveform that jumps with the beat
  vec2 s = p - vec2(342., 83.);
  float screen = box(s, vec2(139., 49.), 10.);
  col += .13 * fill(screen - 2.);
  vec3 led = vec3(.025, .038, .025) + .012 * cos(s.y * .046);
  float energy = 0.; for (int j = 0; j < 16; j++) energy = max(energy, hit[j]);
  vec2 grid = floor(s / 3.);
  float a = grid.x * .33 - time * 3.;
  float amp = 2. + (8. + 5. * energy) * pow(.5 + .5 * cos(grid.x * .29 - time), 2.) * abs(sin(a) + .28 * sin(a * 2.1));
  led += lime * fill(abs(grid.y + .5) - amp) * (.4 + .6 * fill(length(mod(s, 3.) - 1.5) - 1.)) * step(abs(s.x), 121.);
  col = mix(col, led, fill(screen) * .96);
  // the 16 step pads: lime when on, pressed down when their step plays
  vec2 idx = clamp(floor((p - vec2(37., 164.)) / vec2(102., 93.)), 0., 3.);
  int n = int(idx.x + idx.y * 4.);
  float on = float(((live ? bits : 1345) >> n) & 1);
  vec2 pad = p - vec2(88., 213.) - idx * vec2(102., 93.);
  col = rubber(pad, vec2(46., 41.), 10., mix(white, lime, on) + hit[n] * .22, col, 9. - hit[n] * 7.);
  // the volume knob
  vec2 radio = p - vec2(550., 87.);
  float radius = length(radio), angle = atan(radio.x, -radio.y);
  col *= 1. - .86 * exp(-max(0., length(radio - vec2(8., 15.)) - 41.) * .086);
  col += step(51., radius) * step(radius, 59.) * step(abs(angle), 2.56) * step(.87, cos(angle * 24.)) * .62;
  col = mix(col, vec3(.022), fill(radius - 48.));
  col += fill(radius - 44.) * (.085 + .055 * cos(angle * 59.) - .06 * radio.x / 44.);
  radio.y += 7.; radius = length(radio); angle = atan(radio.x, -radio.y);
  vec3 metal = vec3(.18 + .045 * cos(angle * 3.) + .014 * cos(radius * 5.) - .05 * radio.y / 40.);
  metal += .26 * exp(-abs(radius - 42.)) * (.4 + cos(angle + .9));
  metal += lime * fill(abs(angle - (live ? volume : .72) * 5. + 2.5) * radius - 1.9) * smoothstep(22., 24., radius);
  col = mix(col, metal, fill(radius - 43.));
  // the four drum buttons, the chosen one's lamp lit
  for (int k = 0; k < 4; k++) {
    vec2 v = p - vec2(550., 199. + 59. * float(k));
    col = rubber(v, vec2(79., 24.), 6., ink, col, 4.);
    float d = length(v + vec2(56., 4.));
    col += lime * (fill(d - 4.) + .32 * exp(-d * .12)) * (channel == k ? 1. : .13);
  }
  col = rubber(p - vec2(550., 482.), vec2(79., 48.), 10., vec3(1., .29, .08), col, 9.); // play
  vec2 screw = abs(c) - vec2(309., 249.);
  float bolt = length(screw);
  col = mix(col, vec3(.105 + .06 * sin(bolt * 2.) - .09 * fill(abs(screw.x + screw.y) - 1.3)), fill(bolt - 6.));
  col += .035 * (hash(gl_FragCoord.xy) - .5);
  gl_FragColor = vec4(col, fill(min(rim, back)));
}`;

function setup() {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, premultipliedAlpha: false });
  const scene = new T.Scene(), camera = new T.Camera();
  const material = new T.ShaderMaterial({ uniforms: U, fragmentShader: FRAG, vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0., 1.); }' });
  scene.add(new T.Mesh(new T.PlaneGeometry(2, 2), material));
  let failed = false;
  renderer.debug.onShaderError = () => { failed = true; box.classList.remove('gl'); };
  const size = () => {
    const r = Math.min(devicePixelRatio || 1, 2), w = canvas.clientWidth || 680;
    renderer.setSize(Math.round(w * r), Math.round(w * r * 580 / 680), false);
    renderer.getDrawingBufferSize(U.resolution.value);
  };
  size(); addEventListener('resize', () => { size(); draw(); });
  draw = () => { U.channel.value = row; U.bits.value = bits[row]; U.volume.value = level; if (!failed) renderer.render(scene, camera); };
  draw();
  if (!failed) { box.classList.add('gl'); powerOn(); }
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); failed = true; box.classList.remove('gl'); });
}
// The machine switches on once its shader is up: the screen fades in, then a light runs across the 16 pads (GSAP)
function powerOn() {
  const sweep = { s: -2 };
  gsap.timeline()
    .fromTo(canvas, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: 'power1.out' })
    .to(sweep, { s: 18, duration: 1.1, ease: 'power1.inOut', onUpdate: () => { if (playing) return; for (let i = 0; i < 16; i++) hit[i] = Math.max(0, 1 - Math.abs(sweep.s - i) / 1.6); draw(); } }, 0.15)
    .add(() => { if (!playing) { hit.fill(0); draw(); } });
}
try { setup(); } catch (e) { /* no WebGL: the case picture and the SVG pads stay */ }

// The headline's chrome underline pulses with the kick and the snare (GSAP drives --pulse, the CSS turns it into light)
const h1 = document.querySelector('.hero h1'); // on the headline only: a variable on the page root would restyle the whole page every frame
if (h1) onBeat((r) => { if (r > 1) return; h1.style.setProperty('--hue', r ? 'var(--pink)' : 'var(--cyan)');
  gsap.fromTo(h1, { '--pulse': r ? 0.75 : 1 }, { '--pulse': 0, duration: 0.32, ease: 'power2.out', overwrite: true }); });

function refresh() {
  keys.forEach((k, i) => k.setAttribute('aria-pressed', String(!!(bits[row] & (1 << i)))));
  rows.forEach((b, i) => b.setAttribute('aria-pressed', String(row === i)));
  knob.setAttribute('aria-valuenow', Math.round(level * 100));
  draw();
}

// Sound: the lo-fi jazz kit's kick, snare, hat and rim from the Studio (CC0, Karoryfer Samples), cut to small files.
const GAIN = [1, 0.72, 0.32, 0.45];
const raw = ['kick', 'snare', 'hat', 'rim'].map((k) => fetch(`/assets/site/kit/${k}.wav`).then((r) => r.arrayBuffer()).catch(() => null));
let ac = null, out = null, vol = null;
const bufs = [];
function audio() {
  if (!ac) {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
    ac = new A(); vol = ac.createGain(); vol.gain.value = level;
    out = ac.createDynamicsCompressor(); out.threshold.value = -14; out.ratio.value = 3;
    vol.connect(out).connect(ac.destination);
    raw.forEach((p, i) => p.then((b) => b && ac.decodeAudioData(b.slice(0))).then((d) => { if (d) bufs[i] = d; }).catch(() => {}));
  }
  ac.resume();
  return ac;
}
function sound(r, v, at) {
  if (!bufs[r]) return;
  const src = ac.createBufferSource(), g = ac.createGain();
  src.buffer = bufs[r]; g.gain.value = GAIN[r] * v * v; src.connect(g).connect(vol); src.start(at || ac.currentTime);
}

// Clock: steps are scheduled a little ahead on the audio clock (tight, with swing); the lights follow when each step really sounds.
let next = 0, pos = 0, timer = 0, raf = 0;
const due = [];
function tick() {
  if (next < ac.currentTime - 0.1) next = ac.currentTime;
  while (next < ac.currentTime + 0.12) {
    const s = pos, at = next + (s % 2 ? SWING : 0);
    for (let r = 0; r < 4; r++) if (bits[r] & (1 << s)) sound(r, vel[r][s], at);
    due.push([at, s]); pos = (pos + 1) % 16; next += STEP;
  }
}
function frame(now) {
  raf = requestAnimationFrame(frame);
  while (due.length && due[0][0] <= ac.currentTime) {
    const [, s] = due.shift();
    keys.forEach((k, i) => k.classList.toggle('now', i === s));
    hit[s] = 1;
    for (let r = 0; r < 4; r++) if (bits[r] & (1 << s)) emit(r, s);
  }
  U.time.value = now / 1000;
  draw();
  for (let i = 0; i < 16; i++) hit[i] *= 0.85;
}
function stop() {
  playing = false; clearInterval(timer); cancelAnimationFrame(raf); due.length = 0; hit.fill(0);
  $('symbol').setAttribute('d', 'M-13-19L19 0-13 19Z'); play.setAttribute('aria-pressed', 'false');
  keys.forEach((k) => k.classList.remove('now'));
  draw();
}
function start() {
  if (!audio()) return;
  playing = true; pos = 0; next = ac.currentTime + 0.06;
  $('symbol').setAttribute('d', 'M-15-18h11v36h-11ZM4-18h11v36H4Z'); play.setAttribute('aria-pressed', 'true');
  timer = setInterval(tick, 25); tick(); raf = requestAnimationFrame(frame);
}

function bind(el, fn) {
  el.addEventListener('click', fn);
  el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } });
}
bind(play, () => (playing ? stop() : start()));
keys.forEach((k, i) => bind(k, () => {
  bits[row] ^= 1 << i; vel[row][i] = 0.8; refresh();
  if (!playing && bits[row] & (1 << i) && audio()) { sound(row, 0.9); emit(row, i); }
}));
rows.forEach((b, i) => bind(b, () => { row = i; refresh(); if (!playing && audio()) sound(i, 0.9); }));

function volume(v) { level = Math.min(1, Math.max(0, v)); if (vol) vol.gain.setTargetAtTime(level, ac.currentTime, 0.01); refresh(); }
knob.addEventListener('pointerdown', (e) => {
  knob.setPointerCapture(e.pointerId);
  const y = e.clientY, from = level;
  knob.onpointermove = (ev) => volume(from + (y - ev.clientY) / 110);
});
knob.addEventListener('lostpointercapture', () => { knob.onpointermove = null; });
knob.addEventListener('keydown', (e) => {
  if (!e.key.startsWith('Arrow')) return;
  e.preventDefault(); volume(level + (e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 0.05 : -0.05));
});
addEventListener('pagehide', () => { if (playing) stop(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && playing) stop(); });
refresh();
window.__pads = { bits, get playing() { return playing; }, toggle: () => (playing ? stop() : start()) };
