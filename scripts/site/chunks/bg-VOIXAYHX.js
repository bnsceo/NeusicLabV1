import{a as p}from"./chunk-OUJVCOIH.js";var n=document.createElement("canvas");n.className="bg";n.setAttribute("aria-hidden","true");var e=n.getContext("webgl",{alpha:!1,antialias:!1,depth:!1,powerPreference:"low-power"});if(e){let b=getComputedStyle(document.documentElement),c=(u,t)=>{let a=(b.getPropertyValue(u).trim()||t).replace("#","");return[0,2,4].map(i=>parseInt(a.slice(i,i+2),16)/255)},x="attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}",R=`precision mediump float;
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
}`,d=(u,t)=>{let a=e.createShader(u);return e.shaderSource(a,t),e.compileShader(a),a},o=e.createProgram();if(e.attachShader(o,d(e.VERTEX_SHADER,x)),e.attachShader(o,d(e.FRAGMENT_SHADER,R)),e.linkProgram(o),e.getProgramParameter(o,e.LINK_STATUS)){e.useProgram(o),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let u=e.getAttribLocation(o,"p");e.enableVertexAttribArray(u),e.vertexAttribPointer(u,2,e.FLOAT,!1,0,0);let t=Object.fromEntries(["uRes","uT","uScroll","uKick","uSnare","uGround","uPanel","uCyan","uPink"].map(r=>[r,e.getUniformLocation(o,r)]));e.uniform3fv(t.uGround,c("--ground","#040612")),e.uniform3fv(t.uPanel,c("--panel","#141622")),e.uniform3fv(t.uCyan,c("--cyan","#73c9ff")),e.uniform3fv(t.uPink,c("--pink","#ff8bc2"));let a=()=>{n.width=Math.max(1,Math.round(innerWidth*.5)),n.height=Math.max(1,Math.round(innerHeight*.5)),e.viewport(0,0,n.width,n.height),e.uniform2f(t.uRes,n.width,n.height)},i=0,s=0,h=-1e9,l=0,f=0,y=performance.now();p(r=>{r===0?i=1:r===1&&(s=1),h=performance.now(),m()});let v=r=>{if(f=0,document.hidden)return;if(r-h<2500||i>.01||s>.01||r-l>120){let g=Math.min(.1,(r-(l||r))/1e3);l=r,i*=Math.exp(-g*6),s*=Math.exp(-g*6);let A=Math.max(1,document.documentElement.scrollHeight-innerHeight);e.uniform1f(t.uT,(r-y)/1e3),e.uniform1f(t.uScroll,scrollY/A),e.uniform1f(t.uKick,i),e.uniform1f(t.uSnare,s),e.drawArrays(e.TRIANGLES,0,3)}f=requestAnimationFrame(v)},m=()=>{!f&&!document.hidden&&(f=requestAnimationFrame(v))};a(),addEventListener("resize",a),document.addEventListener("visibilitychange",m),document.body.prepend(n),m()}}
