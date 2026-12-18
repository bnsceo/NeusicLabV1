import{G as W,O as X,g as B,q as I,t as j,u as R,y as O}from"./chunk-PTJ2WFRU.js";import{a as q}from"./chunk-MKVVEY4V.js";import{a as U,b as z}from"./chunk-OUJVCOIH.js";var m=document.querySelector(".nw16"),y=m.querySelector("canvas"),k=e=>document.getElementById(e),A=[...m.querySelectorAll(".key")],Z=[...m.querySelectorAll(".row")],M=k("play"),v=k("volume"),N=["X.......x.x.....","....X.......X..o","x.o.x.o.x.o.x.ox",".......o........"],Y={X:1,x:.75,o:.42},$=N.map(e=>[...e].map(t=>Y[t]||.8)),c=N.map(e=>[...e].reduce((t,o,r)=>Y[o]?t|1<<r:t,0)),te=82,H=60/te/4,oe=H*.29,n=0,s=.72,a=!1,l=()=>{},h=new Float32Array(16),d={live:{value:!0},bits:{value:c[0]},channel:{value:0},hit:{value:h},volume:{value:s},time:{value:0},resolution:{value:new B}},re=`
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
}`;function ie(){let e=new X({canvas:y,alpha:!0,premultipliedAlpha:!1}),t=new O,o=new R,r=new j({uniforms:d,fragmentShader:re,vertexShader:"void main(){ gl_Position = vec4(position.xy, 0., 1.); }"});t.add(new I(new W(2,2),r));let u=!1;e.debug.onShaderError=()=>{u=!0,m.classList.remove("gl")};let P=()=>{let g=Math.min(devicePixelRatio||1,2),_=y.clientWidth||680;e.setSize(Math.round(_*g),Math.round(_*g*580/680),!1),e.getDrawingBufferSize(d.resolution.value)};P(),addEventListener("resize",()=>{P(),l()}),l=()=>{d.channel.value=n,d.bits.value=c[n],d.volume.value=s,u||e.render(t,o)},l(),u||(m.classList.add("gl"),ae()),y.addEventListener("webglcontextlost",g=>{g.preventDefault(),u=!0,m.classList.remove("gl")})}function ae(){let e={s:-2};q.timeline().fromTo(y,{opacity:0},{opacity:1,duration:.45,ease:"power1.out"}).to(e,{s:18,duration:1.1,ease:"power1.inOut",onUpdate:()=>{if(!a){for(let t=0;t<16;t++)h[t]=Math.max(0,1-Math.abs(e.s-t)/1.6);l()}}},.15).add(()=>{a||(h.fill(0),l())})}try{ie()}catch{}var L=document.querySelector(".hero h1");L&&U(e=>{e>1||(L.style.setProperty("--hue",e?"var(--pink)":"var(--cyan)"),q.fromTo(L,{"--pulse":e?.75:1},{"--pulse":0,duration:.32,ease:"power2.out",overwrite:!0}))});function E(){A.forEach((e,t)=>e.setAttribute("aria-pressed",String(!!(c[n]&1<<t)))),Z.forEach((e,t)=>e.setAttribute("aria-pressed",String(n===t))),v.setAttribute("aria-valuenow",Math.round(s*100)),l()}var ne=[1,.72,.32,.45],le=["kick","snare","hat","rim"].map(e=>fetch(`/assets/site/kit/${e}.wav`).then(t=>t.arrayBuffer()).catch(()=>null)),i=null,x=null,p=null,S=[];function C(){if(!i){let e=window.AudioContext||window.webkitAudioContext;if(!e)return null;i=new e,p=i.createGain(),p.gain.value=s,x=i.createDynamicsCompressor(),x.threshold.value=-14,x.ratio.value=3,p.connect(x).connect(i.destination),le.forEach((t,o)=>t.then(r=>r&&i.decodeAudioData(r.slice(0))).then(r=>{r&&(S[o]=r)}).catch(()=>{}))}return i.resume(),i}function F(e,t,o){if(!S[e])return;let r=i.createBufferSource(),u=i.createGain();r.buffer=S[e],u.gain.value=ne[e]*t*t,r.connect(u).connect(p),r.start(o||i.currentTime)}var f=0,w=0,J=0,G=0,b=[];function V(){for(f<i.currentTime-.1&&(f=i.currentTime);f<i.currentTime+.12;){let e=w,t=f+(e%2?oe:0);for(let o=0;o<4;o++)c[o]&1<<e&&F(o,$[o][e],t);b.push([t,e]),w=(w+1)%16,f+=H}}function K(e){for(G=requestAnimationFrame(K);b.length&&b[0][0]<=i.currentTime;){let[,t]=b.shift();A.forEach((o,r)=>o.classList.toggle("now",r===t)),h[t]=1;for(let o=0;o<4;o++)c[o]&1<<t&&z(o,t)}d.time.value=e/1e3,l();for(let t=0;t<16;t++)h[t]*=.85}function T(){a=!1,clearInterval(J),cancelAnimationFrame(G),b.length=0,h.fill(0),k("symbol").setAttribute("d","M-13-19L19 0-13 19Z"),M.setAttribute("aria-pressed","false"),A.forEach(e=>e.classList.remove("now")),l()}function Q(){C()&&(a=!0,w=0,f=i.currentTime+.06,k("symbol").setAttribute("d","M-15-18h11v36h-11ZM4-18h11v36H4Z"),M.setAttribute("aria-pressed","true"),J=setInterval(V,25),V(),G=requestAnimationFrame(K))}function D(e,t){e.addEventListener("click",t),e.addEventListener("keydown",o=>{(o.key==="Enter"||o.key===" ")&&(o.preventDefault(),t())})}D(M,()=>a?T():Q());A.forEach((e,t)=>D(e,()=>{c[n]^=1<<t,$[n][t]=.8,E(),!a&&c[n]&1<<t&&C()&&(F(n,.9),z(n,t))}));Z.forEach((e,t)=>D(e,()=>{n=t,E(),!a&&C()&&F(t,.9)}));function ee(e){s=Math.min(1,Math.max(0,e)),p&&p.gain.setTargetAtTime(s,i.currentTime,.01),E()}v.addEventListener("pointerdown",e=>{v.setPointerCapture(e.pointerId);let t=e.clientY,o=s;v.onpointermove=r=>ee(o+(t-r.clientY)/110)});v.addEventListener("lostpointercapture",()=>{v.onpointermove=null});v.addEventListener("keydown",e=>{e.key.startsWith("Arrow")&&(e.preventDefault(),ee(s+(e.key==="ArrowUp"||e.key==="ArrowRight"?.05:-.05)))});addEventListener("pagehide",()=>{a&&T()});document.addEventListener("visibilitychange",()=>{document.hidden&&a&&T()});E();window.__pads={bits:c,get playing(){return a},toggle:()=>a?T():Q()};
