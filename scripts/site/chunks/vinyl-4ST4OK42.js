import{C as F,E as ne,H as ie,J as re,a as $,c as J,e as Q,g as Z,h as ee,n as P,p as k,q as te,r as ae,t as oe,u as G}from"./chunk-S7UVKOKQ.js";import{a as O}from"./chunk-OUJVCOIH.js";var E=document.querySelector(".disc"),h=E&&E.querySelector("canvas"),d=matchMedia("(prefers-reduced-motion: reduce)").matches,he=getComputedStyle(document.documentElement),s=(i,b)=>{let p=(he.getPropertyValue(i).trim()||b).replace("#","");return new ee(...[0,2,4].map(r=>parseInt(p.slice(r,r+2),16)/255))},se=`
  uniform vec3 uC0, uC1, uC2, uC3; // cyan, blue, violet, pink: the logo's ring and waveform, left to right
  vec3 neon(float t){ t = clamp(t, 0.0, 1.0);
    vec3 c = mix(uC0, uC1, smoothstep(0.0, 0.36, t)); c = mix(c, uC2, smoothstep(0.32, 0.68, t)); return mix(c, uC3, smoothstep(0.64, 1.0, t)); }`,ve=`
  uniform float uTime, uSpin, uKick, uSnare;
  uniform vec2 uLight;
  uniform vec3 uBlack, uDeep, uSheen, uChrome;
  uniform sampler2D uArch;
  varying vec2 vP;
  ${se}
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
  }`,de=`
  attribute float aX, aLevel;   // where the bar sits (0..1 left to right) and how tall it is now
  uniform float uSpan, uY, uGap;
  varying vec2 vL; varying float vX, vH, vW;
  void main(){
    float w = uGap * 0.11, pad = uGap * 1.4;                       // the bar's half width, and room for its glow
    vec2 size = vec2(w + pad, aLevel + pad);
    vL = position.xy * 2.0 * size; vX = aX; vH = aLevel; vW = w;
    vec3 p = vec3((aX - 0.5) * uSpan + vL.x, uY + vL.y, 0.05);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`,pe=`
  uniform float uGap;
  varying vec2 vL; varying float vX, vH, vW;
  ${se}
  void main(){
    vec2 q = abs(vL) - vec2(vW, vH);
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);       // distance to the bar
    float px = fwidth(d);
    float core = smoothstep(px, -px, d);
    float glow = exp(-max(d, 0.0) / (uGap * 0.45)) * 0.55;
    vec3 c = neon(vX);
    gl_FragColor = vec4(mix(c, vec3(1.0), 0.25) * core + c * glow, 1.0); // added to what is under it
  }`;function me(){let i;try{i=new re({canvas:h,alpha:!0,antialias:!0,powerPreference:"low-power"})}catch{return}i.setClearColor(0,0);let b=innerWidth<700;i.setPixelRatio(Math.min(devicePixelRatio||1,b?1.25:1.75));let p=new oe,r=new te(30,1,.1,50);r.position.set(0,0,4.9);let M=new ae;p.add(M);let D={uC0:{value:s("--cyan","#73c9ff")},uC1:{value:s("--blue","#8f88ff")},uC2:{value:s("--violet","#d75aff")},uC3:{value:s("--pink","#ff8bc2")}},c={...D,uTime:{value:0},uSpin:{value:0},uKick:{value:0},uSnare:{value:0},uLight:{value:new Z(.37,.93).normalize()},uBlack:{value:s("--panel","#141622")},uDeep:{value:s("--ground","#040612")},uSheen:{value:s("--sheen","#6e4985")},uChrome:{value:s("--chrome-hi","#e1e0e6")},uArch:{value:new ne().load("/assets/site/logo-arch.webp?v=3",()=>d&&x(v,0))}};c.uArch.value.colorSpace=J;let q=new k({uniforms:c,transparent:!0,premultipliedAlpha:!0,depthWrite:!1,vertexShader:"varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:ve}),B=new F(2.7,2.7);M.add(new P(B,q));let n=b?56:72,m=new ie().copy(new F(1,1));m.instanceCount=n;let y=new Float32Array(n),W=new Float32Array(n),I=new Float32Array(n),S=new Float32Array(n),X=new Float32Array(n);for(let e=0;e<n;e++){let t=e/(n-1),o=u=>{let a=Math.sin((e+1)*u)*43758.5453;return a-Math.floor(a)};y[e]=t,S[e]=o(12.9898),X[e]=o(78.233),I[e]=Math.pow(Math.sin(Math.PI*t),.7)*(.12+.88*Math.pow(o(39.425),2.2))*(.6+.4*Math.sin(t*19))}m.setAttribute("aX",new G(y,1));let C=new G(W,1);C.setUsage(Q),m.setAttribute("aLevel",C);let _=1.62,ce=_/n,z=new k({uniforms:{...D,uSpan:{value:_},uY:{value:-.36},uGap:{value:ce}},vertexShader:de,fragmentShader:pe,transparent:!0,blending:$,depthWrite:!1}),V=new P(m,z);V.frustumCulled=!1,M.add(V);let f=0,H=0,R=0,T=new Float32Array(8);O((e,t)=>{e===0?f=1:e===1?H=1:R=1,T[t&7]=1,d&&x(v,0)});let g=[0,0],w=[0,0];!d&&matchMedia("(hover: hover)").matches&&addEventListener("pointermove",e=>{w[0]=(e.clientX/innerWidth-.5)*2,w[1]=(e.clientY/innerHeight-.5)*2},{passive:!0}),d||addEventListener("deviceorientation",e=>{e.gamma!=null&&(w[0]=Math.max(-1,Math.min(1,e.gamma/25)),w[1]=Math.max(-1,Math.min(1,(e.beta-45)/25)))},{passive:!0});let K=0,v=0;function le(e){for(let t=0;t<n;t++){let o=y[t],u=(o-.5)*2.2,a=Math.exp(-u*u),ue=.32+.3*(.5+.5*Math.sin(e*(1.1+S[t]*1.9)+X[t]*6.283))+.12*Math.sin(e*.7+o*9);W[t]=.01+.2*I[t]*(ue+f*.9*(.5+a)+T[Math.min(7,o*8|0)]*.7+(S[t]>.72?R*.6:0))}C.needsUpdate=!0}function x(e,t){let o=Math.exp(-t*5.5);f*=o,H*=Math.exp(-t*7),R*=Math.exp(-t*9);for(let a=0;a<8;a++)T[a]*=Math.exp(-t*6);K+=t*(.9+f*1.2);for(let a=0;a<2;a++)g[a]+=(w[a]-g[a])*Math.min(1,t*3);M.rotation.set(-.16+g[1]*.08+Math.sin(e*.4)*.015,g[0]*.12+Math.sin(e*.3)*.02,0);let u=1.19+.12*Math.sin(e*.25)+g[0]*.1;c.uLight.value.set(Math.cos(u),Math.sin(u)),c.uTime.value=e,c.uSpin.value=K,c.uKick.value=f,c.uSnare.value=H,le(e),i.render(p,r)}function j(){let e=h.clientWidth||1;i.setSize(e,h.clientHeight||e,!1),r.aspect=(h.clientWidth||1)/(h.clientHeight||1),r.updateProjectionMatrix()}let l=0,A=!0,N=performance.now(),U=e=>{if(l=0,!A||document.hidden)return;let t=(e-N)/1e3,o=Math.min(.05,t-v);v=t,x(t,o),l=requestAnimationFrame(U)},L=()=>{!l&&!d&&A&&!document.hidden&&(v=(performance.now()-N)/1e3,l=requestAnimationFrame(U))},Y=()=>{j(),x(2,0),E.classList.add("live"),addEventListener("resize",()=>{j(),d&&x(v,0)}),"IntersectionObserver"in window&&new IntersectionObserver(([e])=>{A=e.isIntersecting,L()}).observe(E),document.addEventListener("visibilitychange",L),L()};i.compileAsync(p,r).then(Y,Y),h.addEventListener("webglcontextlost",e=>{e.preventDefault(),cancelAnimationFrame(l),l=0,E.classList.remove("live")}),addEventListener("pagehide",()=>{cancelAnimationFrame(l),i.dispose(),B.dispose(),m.dispose(),q.dispose(),z.dispose()})}h&&me();
