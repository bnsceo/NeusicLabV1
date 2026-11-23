import{a as O,c as $,e as J,f as Q,h as k,j as P,k as Z,l as ee,m as te,n as G,o as F,p as ae,r as oe,s as ne}from"./chunk-QILB35KH.js";var g=document.querySelector(".disc"),u=g&&g.querySelector("canvas"),b=matchMedia("(prefers-reduced-motion: reduce)").matches,le=getComputedStyle(document.documentElement),s=(i,w)=>{let v=(le.getPropertyValue(i).trim()||w).replace("#","");return new Q(...[0,2,4].map(r=>parseInt(v.slice(r,r+2),16)/255))},ie=`
  uniform vec3 uC0, uC1, uC2, uC3; // cyan, blue, violet, pink: the logo's ring and waveform, left to right
  vec3 neon(float t){ t = clamp(t, 0.0, 1.0);
    vec3 c = mix(uC0, uC1, smoothstep(0.0, 0.36, t)); c = mix(c, uC2, smoothstep(0.32, 0.68, t)); return mix(c, uC3, smoothstep(0.64, 1.0, t)); }`,ue=`
  uniform float uTime, uSpin, uKick, uSnare;
  uniform vec2 uLight;
  uniform vec3 uBlack, uDeep, uSheen, uChrome;
  varying vec2 vP;
  ${ie}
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
    gl_FragColor = vec4(col * inside + ring, clamp(max(inside, glow + core), 0.0, 1.0)); // premultiplied: the glow adds light over the page
  }`,he=`
  attribute float aX, aLevel;   // where the bar sits (0..1 left to right) and how tall it is now
  uniform float uSpan, uY, uGap;
  varying vec2 vL; varying float vX, vH, vW;
  void main(){
    float w = uGap * 0.11, pad = uGap * 1.4;                       // the bar's half width, and room for its glow
    vec2 size = vec2(w + pad, aLevel + pad);
    vL = position.xy * 2.0 * size; vX = aX; vH = aLevel; vW = w;
    vec3 p = vec3((aX - 0.5) * uSpan + vL.x, uY + vL.y, 0.05);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`,ve=`
  uniform float uGap;
  varying vec2 vL; varying float vX, vH, vW;
  ${ie}
  void main(){
    vec2 q = abs(vL) - vec2(vW, vH);
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);       // distance to the bar
    float px = fwidth(d);
    float core = smoothstep(px, -px, d);
    float glow = exp(-max(d, 0.0) / (uGap * 0.45)) * 0.55;
    vec3 c = neon(vX);
    gl_FragColor = vec4(mix(c, vec3(1.0), 0.25) * core + c * glow, 1.0); // added to what is under it
  }`;function de(){let i;try{i=new oe({canvas:u,alpha:!0,antialias:!0,powerPreference:"low-power"})}catch{return}i.setClearColor(0,0);let w=innerWidth<700;i.setPixelRatio(Math.min(devicePixelRatio||1,w?1.25:1.75));let v=new te,r=new Z(30,1,.1,50);r.position.set(0,0,4.9);let x=new ee;v.add(x);let B={uC0:{value:s("--cyan","#73c9ff")},uC1:{value:s("--blue","#8f88ff")},uC2:{value:s("--violet","#d75aff")},uC3:{value:s("--pink","#ff8bc2")}},h={...B,uTime:{value:0},uSpin:{value:0},uKick:{value:0},uSnare:{value:0},uLight:{value:new J(.37,.93).normalize()},uBlack:{value:s("--panel","#141622")},uDeep:{value:s("--ground","#040612")},uSheen:{value:s("--sheen","#6e4985")},uChrome:{value:s("--chrome-hi","#e1e0e6")}},W=new P({uniforms:h,transparent:!0,premultipliedAlpha:!0,depthWrite:!1,vertexShader:"varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:ue}),D=new F(2.7,2.7);x.add(new k(D,W));let n=w?56:72,d=new ae().copy(new F(1,1));d.instanceCount=n;let M=new Float32Array(n),q=new Float32Array(n),I=new Float32Array(n),y=new Float32Array(n),X=new Float32Array(n);for(let e=0;e<n;e++){let t=e/(n-1),o=l=>{let a=Math.sin((e+1)*l)*43758.5453;return a-Math.floor(a)};M[e]=t,y[e]=o(12.9898),X[e]=o(78.233),I[e]=Math.pow(Math.sin(Math.PI*t),.7)*(.12+.88*Math.pow(o(39.425),2.2))*(.6+.4*Math.sin(t*19))}d.setAttribute("aX",new G(M,1));let C=new G(q,1);C.setUsage($),d.setAttribute("aLevel",C);let _=1.62,re=_/n,z=new P({uniforms:{...B,uSpan:{value:_},uY:{value:-.36},uGap:{value:re}},vertexShader:he,fragmentShader:ve,transparent:!0,blending:O,depthWrite:!1}),V=new k(d,z);V.frustumCulled=!1,x.add(V);let p=0,S=0,H=0,R=new Float32Array(8);ne((e,t)=>{e===0?p=1:e===1?S=1:H=1,R[t&7]=1,b&&E(f,0)});let m=[0,0],T=[0,0];!b&&matchMedia("(hover: hover)").matches&&addEventListener("pointermove",e=>{T[0]=(e.clientX/innerWidth-.5)*2,T[1]=(e.clientY/innerHeight-.5)*2},{passive:!0});let j=0,f=0;function se(e){for(let t=0;t<n;t++){let o=M[t],l=(o-.5)*2.2,a=Math.exp(-l*l),ce=.32+.3*(.5+.5*Math.sin(e*(1.1+y[t]*1.9)+X[t]*6.283))+.12*Math.sin(e*.7+o*9);q[t]=.01+.2*I[t]*(ce+p*.9*(.5+a)+R[Math.min(7,o*8|0)]*.7+(y[t]>.72?H*.6:0))}C.needsUpdate=!0}function E(e,t){let o=Math.exp(-t*5.5);p*=o,S*=Math.exp(-t*7),H*=Math.exp(-t*9);for(let a=0;a<8;a++)R[a]*=Math.exp(-t*6);j+=t*(.9+p*1.2);for(let a=0;a<2;a++)m[a]+=(T[a]-m[a])*Math.min(1,t*3);x.rotation.set(-.16+m[1]*.08+Math.sin(e*.4)*.015,m[0]*.12+Math.sin(e*.3)*.02,0);let l=1.19+.12*Math.sin(e*.25)+m[0]*.1;h.uLight.value.set(Math.cos(l),Math.sin(l)),h.uTime.value=e,h.uSpin.value=j,h.uKick.value=p,h.uSnare.value=S,se(e),i.render(v,r)}function K(){let e=u.clientWidth||1;i.setSize(e,u.clientHeight||e,!1),r.aspect=(u.clientWidth||1)/(u.clientHeight||1),r.updateProjectionMatrix()}let c=0,L=!0,U=performance.now(),Y=e=>{if(c=0,!L||document.hidden)return;let t=(e-U)/1e3,o=Math.min(.05,t-f);f=t,E(t,o),c=requestAnimationFrame(Y)},A=()=>{!c&&!b&&L&&!document.hidden&&(f=(performance.now()-U)/1e3,c=requestAnimationFrame(Y))},N=()=>{K(),E(2,0),g.classList.add("live"),addEventListener("resize",()=>{K(),b&&E(f,0)}),"IntersectionObserver"in window&&new IntersectionObserver(([e])=>{L=e.isIntersecting,A()}).observe(g),document.addEventListener("visibilitychange",A),A()};i.compileAsync(v,r).then(N,N),u.addEventListener("webglcontextlost",e=>{e.preventDefault(),cancelAnimationFrame(c),c=0,g.classList.remove("live")}),addEventListener("pagehide",()=>{cancelAnimationFrame(c),i.dispose(),D.dispose(),d.dispose(),W.dispose(),z.dispose()})}u&&de();
