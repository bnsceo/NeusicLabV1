// The page's background (Anderson 2026-12-15: "build the background"): a dark studio surface behind everything, one small fragment
// shader on a fixed canvas. Brushed grain like a desk, two faint pools of the logo's cyan and pink that drift and shift with the scroll,
// and a soft swell on each kick and snare from the pad board and the record (beat.js), so the page plays as one instrument.
// Visible but under the content (Anderson: "i dont see anything" at the first, fainter version); the headline and the record stay brightest.
// Half resolution, no library, and when nothing plays it draws only a few frames a second.
import { on as onBeat } from './beat.js';

const cv = document.createElement('canvas');
cv.className = 'bg';
cv.setAttribute('aria-hidden', 'true');
const gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });

if (gl) {
  const css = getComputedStyle(document.documentElement);
  const hex = (v, d) => { const s = (css.getPropertyValue(v).trim() || d).replace('#', ''); return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) / 255); };
  const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fs = `precision mediump float;
uniform vec2 uRes;uniform float uT,uScroll,uKick,uSnare;uniform vec3 uGround,uPanel,uCyan,uPink;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p*=2.03;a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;vec2 q=uv;q.x*=uRes.x/uRes.y;
  // the surface: brushed along its length, a slow drift through the grain
  float brush=fbm(vec2(q.x*1.2+uT*.004,q.y*38.))*.55+fbm(q*3.+uT*.01)*.45;
  vec3 c=mix(uGround,uPanel,.35+brush*.9);
  // two pools of light, drifting, moving against the scroll a little
  float s=uScroll*.35;
  vec2 a=vec2(.25+.06*sin(uT*.05),.82-s+.05*cos(uT*.04)),b=vec2(.85+.05*cos(uT*.045),.18-s*.6+.06*sin(uT*.05));
  a.x*=uRes.x/uRes.y;b.x*=uRes.x/uRes.y;
  float la=exp(-dot(q-a,q-a)*1.6),lb=exp(-dot(q-b,q-b)*1.8);
  c+=uCyan*la*(.16+uKick*.14)+uPink*lb*(.14+uSnare*.14);
  // fine grain so the dark never bands, and a soft vignette
  c+=(h(gl_FragCoord.xy+fract(uT))-.5)*.02;
  vec2 v=uv-.5;c*=1.-dot(v,v)*.55;
  gl_FragColor=vec4(c,1.);
}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
  if (gl.getProgramParameter(pr, gl.LINK_STATUS)) {
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); // one triangle covers the screen
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = Object.fromEntries(['uRes', 'uT', 'uScroll', 'uKick', 'uSnare', 'uGround', 'uPanel', 'uCyan', 'uPink'].map((k) => [k, gl.getUniformLocation(pr, k)]));
    gl.uniform3fv(U.uGround, hex('--ground', '#040612')); gl.uniform3fv(U.uPanel, hex('--panel', '#141622'));
    gl.uniform3fv(U.uCyan, hex('--cyan', '#73c9ff')); gl.uniform3fv(U.uPink, hex('--pink', '#ff8bc2'));

    const size = () => { const k = 0.5; cv.width = Math.max(1, Math.round(innerWidth * k)); cv.height = Math.max(1, Math.round(innerHeight * k)); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.uRes, cv.width, cv.height); };
    let kick = 0, snare = 0, lastHit = -1e9, lastDraw = 0, raf = 0;
    const t0 = performance.now();
    onBeat((row) => { if (row === 0) kick = 1; else if (row === 1) snare = 1; lastHit = performance.now(); wake(); });
    const draw = (now) => {
      raf = 0;
      if (document.hidden) return;
      const busy = now - lastHit < 2500 || kick > 0.01 || snare > 0.01;
      if (busy || now - lastDraw > 120) { // a few frames a second when nothing plays
        const dt = Math.min(0.1, (now - (lastDraw || now)) / 1000); lastDraw = now;
        kick *= Math.exp(-dt * 6); snare *= Math.exp(-dt * 6);
        const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
        gl.uniform1f(U.uT, (now - t0) / 1000); gl.uniform1f(U.uScroll, scrollY / max);
        gl.uniform1f(U.uKick, kick); gl.uniform1f(U.uSnare, snare);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      raf = requestAnimationFrame(draw);
    };
    const wake = () => { if (!raf && !document.hidden) raf = requestAnimationFrame(draw); };
    size();
    addEventListener('resize', size);
    document.addEventListener('visibilitychange', wake);
    document.body.prepend(cv);
    wake();
  }
}
