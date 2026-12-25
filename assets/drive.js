(function(){
/* AutoHouse Automotive, Fayetteville AR: the scenic drive on the home page (index.php).
   Built 2026-12-13 from autohousenwa.com/concept's October "scenic route" and the Chicago shop's
   autohouseautomotive.com interstate drive (same engine: canvas world, WebGL ground, painted trees, the cockpit
   photo with live gauges). Northwest Arkansas edition: a two-lane Ozark highway with soft bends and hills, a river
   under a green truss bridge, farmhouses, a barn, DOLLAR GENERALLY (a parody store, not the real chain), the raccoon,
   a billboard, and the shop at the last stop. The road loops: after the last sign it carries on to the first.
   Input moves a goal one stop at a time; the car eases toward it with a capped speed, so a fast flick never jumps.
   Reduced motion (or the "Reduce motion" button) = plain static sections over a still picture. */
'use strict';
const D=window.DRIVE||{},BASE=D.base||'';
const STEP=280;
const signLayer=document.getElementById('signs'),signs=[...signLayer.querySelectorAll('.road-sign')];
const N=signs.length,LOOP=N*STEP;
const mod=(a,m)=>((a%m)+m)%m,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let canvas=document.getElementById('world'),ctx=canvas.getContext('2d');
const skyCanvas=document.getElementById('sky'),skyCtx=skyCanvas.getContext('2d'),groundCanvas=document.getElementById('ground');
const dash=document.getElementById('cockpit'),dc=dash.getContext('2d');
const gaugeCanvas=document.getElementById('gauges'),gc=gaugeCanvas.getContext('2d');
let cockpitLayout=null,rpm=900;
const img=src=>{const i=new Image();i.decoding='async';i.onload=()=>wake();i.src=BASE+'/assets/'+src;return i};
const cockpitImage=new Image(),raccoonImage=img('raccoon.webp'),asphaltImage=new Image(),meadowImage=new Image();
const SPR={dollar:img('scene/dollar.webp'),shop:img('scene/shop.webp'),house1:img('scene/house1.webp'),house2:img('scene/house2.webp'),barn:img('scene/barn.webp')};
let asphaltPattern=null,meadowPattern=null;
cockpitImage.onload=()=>{document.body.classList.add('cockpit-ready');drawCockpit();wake()};
asphaltImage.onload=()=>{asphaltPattern=ctx.createPattern(asphaltImage,'repeat');wake()};
meadowImage.onload=()=>{meadowPattern=ctx.createPattern(meadowImage,'repeat');wake()};
let W=innerWidth,H=innerHeight,dpr=Math.min(devicePixelRatio||1,2),position=0,goal=0,target=0,vel=0,last=0,speed=0,active=0;
const motionQuery=matchMedia('(prefers-reduced-motion: reduce)');
let reduced=motionQuery.matches;   // true = static sections, no driving

// ---- The road's shape. Both are periodic in LOOP, so the loop has no seam.
// C(s): the road's sideways wander (metres) at distance s along it; E(s): its height. The river sits at the
// bottom of a valley (E's minimum at RIVER_MID), so the bridge is level.
const TAU=Math.PI*2,RIVER0=668,RIVER1=726,RIVER_MID=697;
const C=s=>18*Math.sin(TAU*3*s/LOOP+.6)+8*Math.sin(TAU*5*s/LOOP+2.1);
const C1=s=>18*TAU*3/LOOP*Math.cos(TAU*3*s/LOOP+.6)+8*TAU*5/LOOP*Math.cos(TAU*5*s/LOOP+2.1);
const E=s=>-13*Math.cos(TAU*(s-RIVER_MID)/LOOP)-5.5*Math.cos(TAU*3*(s-RIVER_MID)/LOOP)+1.4*Math.sin(TAU*7*s/LOOP);
const E1=s=>13*TAU/LOOP*Math.sin(TAU*(s-RIVER_MID)/LOOP)+16.5*TAU/LOOP*Math.sin(TAU*3*(s-RIVER_MID)/LOOP)+1.4*TAU*7/LOOP*Math.cos(TAU*7*s/LOOP);
let camC=0,camC1=0,camE=0,camP=0;          // per frame: road at the car
function roadAtCar(){const s=mod(position,LOOP);if(reduced){camC=camC1=camE=camP=0;return}
 camC=C(s);camC1=C1(s);camE=E(s);camP=.55*E1(s)*F()}
// Sideways offset and height of the road z metres ahead, relative to the car's straight-ahead line.
const bend=z=>reduced?0:C(position+z)-camC-camC1*z;
const rise=z=>reduced?0:E(position+z)-camE;

const SIGN_LEFT=6.8,SIGN_WIDTH=12,SIGN_BASE=1.7;
const horizon=()=>H*.54+(SIGN_BASE-.75)*signWidth()/SIGN_WIDTH,F=()=>H*.86;
const signWidth=()=>Math.min(490,W*.78);
function viewCenter(){return Math.min(W*.47,W-Math.max(18,W*.03)-(SIGN_LEFT+SIGN_WIDTH-1.8)*signWidth()/SIGN_WIDTH)}
let VC=0,HZ=0,FF=0;                         // cached per frame
function project(x,y,z){const s=FF/z;return{x:VC+(x+bend(z)-1.8)*s,y:HZ+camP+(1.65-y-rise(z))*s,s}}
function polygon(points,color){ctx.fillStyle=color;ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fill()}
function quad(x1,x2,z1,z2,color,y=0){polygon([project(x1,y,z1),project(x2,y,z1),project(x2,y,z2),project(x1,y,z2)],color)}

// ---- Ground rows. Each screen row sees the ground at one distance (the road has no camber), so the ground is
// worked out once per row by marching out from the car: hills hide what is behind them, bends shift each row.
// zRow/bRow per device row (0 = sky). occZ/occY: the crest line so far, for hiding things behind a hill.
let zRow=new Float32Array(1),bRow=new Float32Array(1),rowsN=1,occZ=[],occY=[];
function buildRows(){
 const R=Math.ceil(H*dpr);if(zRow.length!==R){zRow=new Float32Array(R);bRow=new Float32Array(R)}rowsN=R;zRow.fill(0);
 occZ.length=0;occY.length=0;let yMin=R,pY=null,pZ=null;
 for(let z=1.2;z<1500;z+=Math.max(.25,z*.014)){
  const y=(HZ+camP+(1.65-rise(z))*FF/z)*dpr;
  if(y<yMin){const top=Math.max(0,Math.ceil(y)),bot=Math.min(R-1,yMin-1);
   for(let r=bot;r>=top;r--){const zz=pZ===null||pY===y?z:pZ+(z-pZ)*clamp((pY-r)/(pY-y),0,1);zRow[r]=zz;bRow[r]=bend(zz)}
   yMin=Math.min(yMin,top)}
  occZ.push(z);occY.push(yMin/dpr);pY=y;pZ=z}
}
// The screen y above which something at distance z is visible (lower parts are behind a nearer crest).
function crestY(z){let lo=0,hi=occZ.length-1;if(hi<0||z<=occZ[0])return H;while(lo<hi){const m=(lo+hi+1)>>1;if(occZ[m]<z)lo=m;else hi=m-1}return occY[lo]}
function clipCrest(z,baseY){const c=crestY(z);if(baseY>c+.5){ctx.beginPath();ctx.rect(-10,-10,W+20,c+10);ctx.clip();return true}return false}

// ---- GPU ground: one draw call; each pixel reads its row's distance and bend from a small table texture.
let gl=null,GL=false,gProg,gU={},gTab=null,tabBytes=null;
(function initGround(){
 if(/[?&]gl=0\b/.test(location.search))return;const forceGL=/[?&]gl=force\b/.test(location.search);
 try{gl=groundCanvas.getContext('webgl',{antialias:false,alpha:true,premultipliedAlpha:false})}catch(e){}
 if(!gl)return;
 // A software WebGL renderer (no GPU) is slower than the 2D path, so fall back to 2D there.
 const dbg=gl.getExtension('WEBGL_debug_renderer_info'),rend=dbg?String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)):'';
 if(!forceGL&&/swiftshader|llvmpipe|software|basic render/i.test(rend)){gl=null;return}
 const vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
 // Edges are antialiased over the distance they move from one screen row to the next (fwidth), not just one pixel:
 // near the car the road edge jumps several pixels per row, which a one-pixel blend leaves as stair steps.
 const deriv=!!gl.getExtension('OES_standard_derivatives');
 const fs=(deriv?'#extension GL_OES_standard_derivatives : enable\n#define FW(v,m) max(m,.5*fwidth(v))\n':'#define FW(v,m) (m)\n')+`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 res;uniform float dpr,hz,F,vc,pos,rows,loop,r0,r1;uniform sampler2D meadow,asphalt,tab;
float band(float x,float lo,float hi,float aa){return smoothstep(lo-aa,lo+aa,x)*(1.-smoothstep(hi-aa,hi+aa,x));}
void main(){
 float row=floor(res.y*dpr-gl_FragCoord.y),v=(row+.5)/rows;
 vec4 a=texture2D(tab,vec2(.25,v))*255.;float z=(a.r*65536.+a.g*256.+a.b)/4096.;if(z<.5)discard;
 vec4 b=texture2D(tab,vec2(.75,v))*255.;float bd=(b.r*65536.+b.g*256.+b.b)/16000.-512.;
 float fx=gl_FragCoord.x/dpr,sc=F/z,wx=(fx-vc)/sc+1.8-bd,wz=pos+z,aa=FW(wx,1./(sc*dpr)),ax=abs(wx),aaz=FW(wz,2./(sc*dpr));
 float dyq=1.65*F/z,fade=clamp((dyq-res.y*.03)/(res.y*.2),0.,1.),t=clamp(dyq/(res.y-hz),0.,1.);
 vec3 col=mix(vec3(.38,.45,.31),texture2D(meadow,vec2(wx/5.,wz/5.)).rgb,.92*fade);
 float rz=mod(wz,loop);
 float river=band(rz,r0,r1,aaz),bank=band(rz,r0-5.,r1+5.,aaz)-river;
 vec3 water=mix(vec3(.25,.47,.5),vec3(.55,.68,.66),1.-t)+.035*sin(wx*1.7+wz*.9)+.025*sin(wx*.6-wz*2.3);
 float off=smoothstep(5.-aa,5.+aa,ax);
 col=mix(col,vec3(.45,.40,.30),bank*.85*off);
 col=mix(col,water,river*off);
 vec3 verge=mix(vec3(.62,.60,.52),vec3(.43,.42,.35),t);
 col=mix(col,verge,band(wx,-5.2,5.2,aa));
 col=mix(col,vec3(.66,.66,.62),river*band(wx,-5.05,5.05,aa));
 vec3 as=t<.28?mix(vec3(.50,.53,.50),vec3(.33,.37,.36),t/.28):mix(vec3(.33,.37,.36),vec3(.15,.18,.2),(t-.28)/.72);
 as=mix(as,texture2D(asphalt,vec2(wx/3.,wz/3.)).rgb,.82*fade);
 col=mix(col,as,band(wx,-4.4,4.4,aa));
 col=mix(col,vec3(.84,.83,.73),band(ax,3.5,3.62,aa));
 col=mix(col,vec3(.85,.70,.38),band(ax,.07,.19,aa));
 gl_FragColor=vec4(col,1.);}`;
 const sh=(t,src)=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o};
 try{gProg=gl.createProgram();gl.attachShader(gProg,sh(gl.VERTEX_SHADER,vs));gl.attachShader(gProg,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(gProg);
  if(!gl.getProgramParameter(gProg,gl.LINK_STATUS))throw 'link'}catch(e){console.warn('ground shader',e);gl=null;return}
 gl.useProgram(gProg);
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const loc=gl.getAttribLocation(gProg,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 ['res','dpr','hz','F','vc','pos','rows','loop','r0','r1','meadow','asphalt','tab'].forEach(n=>gU[n]=gl.getUniformLocation(gProg,n));
 const aniso=gl.getExtension('EXT_texture_filter_anisotropic');
 const mk=(unit,im,fallback)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(fallback));
  const up=()=>{const c=document.createElement('canvas');c.width=c.height=1024;c.getContext('2d').drawImage(im,0,0,1024,1024);   // power of two for mipmaps
   gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
   if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));wake()};
  if(im.complete&&im.naturalWidth)up();else im.addEventListener('load',up);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);return t};
 mk(0,meadowImage,[97,115,79,255]);mk(1,asphaltImage,[84,95,92,255]);
 gTab=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,gTab);
 for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
 gl.uniform1i(gU.meadow,0);gl.uniform1i(gU.asphalt,1);gl.uniform1i(gU.tab,2);GL=true;
})();
meadowImage.src=BASE+'/assets/meadow.webp';asphaltImage.src=BASE+'/assets/asphalt.webp';
function drawGround(){
 const R=rowsN;if(!tabBytes||tabBytes.length!==R*8)tabBytes=new Uint8Array(R*8);
 for(let r=0;r<R;r++){const z=Math.round(zRow[r]*4096),bb=Math.round((clamp(bRow[r],-511,511)+512)*16000),o=r*8;
  tabBytes[o]=z>>16&255;tabBytes[o+1]=z>>8&255;tabBytes[o+2]=z&255;tabBytes[o+3]=255;tabBytes[o+4]=bb>>16&255;tabBytes[o+5]=bb>>8&255;tabBytes[o+6]=bb&255;tabBytes[o+7]=255}
 gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,gTab);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,2,R,0,gl.RGBA,gl.UNSIGNED_BYTE,tabBytes);
 gl.uniform2f(gU.res,W,H);gl.uniform1f(gU.dpr,dpr);gl.uniform1f(gU.hz,HZ+camP);gl.uniform1f(gU.F,FF);gl.uniform1f(gU.vc,VC);
 gl.uniform1f(gU.pos,mod(position,LOOP));gl.uniform1f(gU.rows,R);gl.uniform1f(gU.loop,LOOP);gl.uniform1f(gU.r0,RIVER0);gl.uniform1f(gU.r1,RIVER1);
 gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3);
}
// Stylized trees, painted once at load: storybook shapes with leaf/needle texture.
// Light comes from the upper right to match the low sun in the sky.
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function paintConifer(seed,o){
 const r=rng(seed),w=o.w,h=o.h,cx=w/2,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
 const ground=h*.97;
 let tg=g.createLinearGradient(cx-w*.04,0,cx+w*.04,0);tg.addColorStop(0,'#3b2a1e');tg.addColorStop(1,'#7a5536');g.fillStyle=tg;g.fillRect(cx-w*.035,h*.78,w*.07,ground-h*.78);
 const n=o.tiers,paths=[];
 for(let i=0;i<n;i++){const f=(i+1)/n,yb=h*.1+f*h*.72,yt=i?yb-h*(.2+.1*(1-f)):h*.015,hw=w*.5*o.spread*(.18+.82*Math.pow(f,o.taper));
  const pth=new Path2D();pth.moveTo(cx+(r()-.5)*4,yt);pth.quadraticCurveTo(cx+hw*.35,yt+(yb-yt)*.55,cx+hw,yb);
  const z=6+Math.round(hw/14);for(let k=1;k<=z;k++){const x=cx+hw-2*hw*k/z;pth.lineTo(x,yb+(k%2?-(h*.018+r()*h*.012):r()*h*.008))}
  pth.quadraticCurveTo(cx-hw*.35,yt+(yb-yt)*.55,cx+(r()-.5)*4,yt);paths.push({pth,yt,yb,hw})}
 for(let i=n-1;i>=0;i--){const {pth,yt,yb,hw}=paths[i];
  g.save();g.globalCompositeOperation='source-atop';g.translate(0,h*.018);g.fillStyle='rgba(10,24,16,.32)';g.fill(pth);g.restore();          // tier shadow on the one below
  const gr=g.createLinearGradient(cx-hw,0,cx+hw,0);gr.addColorStop(0,o.c[0]);gr.addColorStop(.55,o.c[1]);gr.addColorStop(1,o.c[2]);g.fillStyle=gr;g.fill(pth);
  g.save();g.clip(pth);g.lineCap='round';                                                            // needle strokes
  const cnt=Math.round(hw*(yb-yt)/38);for(let k=0;k<cnt;k++){const x=cx-hw+r()*2*hw,y=yt+r()*(yb-yt),side=x>cx?1:-1,lit=(x-cx)/hw;
   g.strokeStyle=lit>.25&&r()<.7?o.c[3]:lit<-.2&&r()<.7?o.c[4]:(r()<.5?o.c[1]:o.c[0]);g.globalAlpha=.55+r()*.4;g.lineWidth=1.4+r()*1.4;
   const l=5+r()*9;g.beginPath();g.moveTo(x,y);g.lineTo(x+side*l*.8,y+l*.55);g.stroke()}
  g.restore();g.globalAlpha=1}
 c.rootY=.97;c.hScale=o.hs;return c;
}
function paintBroadleaf(seed,o){
 const r=rng(seed),w=o.w,h=o.h,cx=w/2,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
 const ground=h*.97,top=o.trunkTop*h;
 // trunk and a few limbs
 const tg=g.createLinearGradient(cx-w*.05,0,cx+w*.05,0);tg.addColorStop(0,o.bark[0]);tg.addColorStop(1,o.bark[1]);g.fillStyle=tg;
 g.beginPath();g.moveTo(cx-w*o.tw,ground);g.quadraticCurveTo(cx-w*o.tw*.5,(ground+top)/2,cx-w*o.tw*.45,top);g.lineTo(cx+w*o.tw*.45,top);g.quadraticCurveTo(cx+w*o.tw*.5,(ground+top)/2,cx+w*o.tw,ground);g.closePath();g.fill();
 if(o.birch){g.fillStyle='#2b2620';for(let k=0;k<14;k++){const y=top+r()*(ground-top),x=cx+(r()-.5)*w*o.tw*1.4;g.fillRect(x-w*.02,y,w*.02+r()*w*.02,2+r()*3)}}
 g.strokeStyle=o.bark[0];g.lineCap='round';
 for(let k=0;k<o.limbs;k++){const a=(k/(o.limbs-1||1)-.5)*1.1,len=h*(.12+r()*.08);g.lineWidth=w*o.tw*.45;g.beginPath();g.moveTo(cx,top+h*.06);g.quadraticCurveTo(cx+Math.sin(a)*len*.5,top,cx+Math.sin(a)*len,top-Math.cos(a)*len*.7);g.stroke()}
 // canopy clusters
 const cl=[];for(let k=0;k<o.clusters;k++){const a=r()*Math.PI*2,d=Math.sqrt(r());cl.push({x:cx+Math.cos(a)*d*o.rx*w,y:o.cy*h+Math.sin(a)*d*o.ry*h,rad:w*o.rad*(.7+r()*.5)})}
 const L={x:.62,y:-.78};
 cl.sort((a,b)=>(a.x*L.x+a.y*L.y)-(b.x*L.x+b.y*L.y));
 g.fillStyle=o.c[0];cl.forEach(k=>{g.beginPath();g.arc(k.x-k.rad*.12,k.y+k.rad*.14,k.rad,0,7);g.fill()});  // shadow mass
 cl.forEach(k=>{const gr=g.createRadialGradient(k.x+k.rad*.35,k.y-k.rad*.45,k.rad*.1,k.x,k.y,k.rad*1.05);
  gr.addColorStop(0,o.c[3]);gr.addColorStop(.45,o.c[2]);gr.addColorStop(1,o.c[1]);g.fillStyle=gr;g.beginPath();g.arc(k.x,k.y,k.rad,0,7);g.fill();
  const dabs=Math.round(k.rad*k.rad/22);for(let m=0;m<dabs;m++){const a=r()*Math.PI*2,d=Math.sqrt(r())*k.rad*1.06,dx=Math.cos(a)*d,dy=Math.sin(a)*d,lit=(dx*L.x+dy*L.y)/k.rad;
   g.fillStyle=lit>.35?(r()<.5?o.c[4]:o.c[3]):lit<-.25?(r()<.6?o.c[0]:o.c[1]):(r()<.5?o.c[2]:o.c[1]);g.globalAlpha=.75+r()*.25;
   g.beginPath();g.ellipse(k.x+dx,k.y+dy,2.2+r()*3.2,1.4+r()*2,r()*3.14,0,7);g.fill()}
  g.globalAlpha=1});
 c.rootY=.97;c.hScale=o.hs;return c;
}
const SPRUCE=['#1f3d2e','#2f5a3c','#4f7d4a','#93a85a','#16302a'],FIR=['#223f33','#335f45','#557f52','#a3ae66','#183229'];
const TREES={conifer:[],broad:[]};
function buildTrees(){
 TREES.conifer=[paintConifer(11,{w:300,h:620,tiers:8,spread:.95,taper:.9,c:SPRUCE,hs:1}),
                paintConifer(29,{w:240,h:640,tiers:10,spread:.85,taper:1.25,c:FIR,hs:1.12})];
 TREES.broad=[paintBroadleaf(7,{w:520,h:560,trunkTop:.55,tw:.05,limbs:3,clusters:26,cy:.38,rx:.27,ry:.19,rad:.17,bark:['#3d2b1f','#6e4d33'],c:['#203a26','#2e5233','#4c7a3f','#8aa34f','#c9c16a'],hs:.95}),
              paintBroadleaf(41,{w:300,h:640,trunkTop:.7,tw:.06,limbs:0,clusters:22,cy:.42,rx:.15,ry:.3,rad:.2,bark:['#3d2b1f','#6e4d33'],c:['#22402a','#335a37','#527f42','#93aa55','#cfc670'],hs:1.2}),
              paintBroadleaf(73,{w:440,h:600,trunkTop:.6,tw:.035,limbs:3,clusters:20,cy:.36,rx:.25,ry:.2,rad:.15,birch:true,bark:['#bdb6a6','#efeadc'],c:['#3c5a2a','#55772f','#7f9b3c','#b4b851','#e1d47a'],hs:1}),
              // Ozark autumn: an oak in rust and gold
              paintBroadleaf(97,{w:500,h:560,trunkTop:.56,tw:.05,limbs:3,clusters:24,cy:.38,rx:.26,ry:.19,rad:.17,bark:['#3d2b1f','#6e4d33'],c:['#5a2f17','#8a4520','#b8652a','#d99a3e','#f0c96a'],hs:.95})];
}
buildTrees();
// Pre-shrunk copies (full, 1/2, 1/4, 1/8) as ImageBitmaps: far trees sample a small copy,
// and bitmaps stay resident on the GPU instead of being re-uploaded from a canvas.
async function bakeTrees(){for(const set of[TREES.conifer,TREES.broad])for(const c of set){const lv=[];let src=c;
 for(let k=0;k<4;k++){if(k){const n=document.createElement('canvas');n.width=Math.max(1,src.width>>1);n.height=Math.max(1,src.height>>1);const g=n.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(src,0,0,n.width,n.height);src=n}
  lv.push(window.createImageBitmap?await createImageBitmap(src):src)}c.levels=lv}}
bakeTrees();
function tree(x,z,height,broadleaf=false,variant=0){
 if(z<7)return;   // close trees fill the screen as you pass; they are off to the side by then anyway
 const set=broadleaf?TREES.broad:TREES.conifer,sprite=set[variant%set.length];
 const p=project(x,0,z),h=height*sprite.hScale*p.s,w=h*sprite.width/sprite.height*(.92+(variant%3)*.08);
 if(p.x+w/2<0||p.x-w/2>W||p.y-h>H)return;
 ctx.save();clipCrest(z,p.y);ctx.fillStyle='#17312038';ctx.beginPath();
 ctx.ellipse(p.x,p.y,Math.max(.35,p.s*(broadleaf?.55:.32)),Math.max(.18,p.s*.09),0,0,Math.PI*2);ctx.fill();
 let im=sprite;if(sprite.levels){const need=h*dpr;for(let k=3;k>=0;k--){if(sprite.levels[k].height>=need||k===0){im=sprite.levels[k];break}}}
 ctx.drawImage(im,p.x-w/2,p.y-h*sprite.rootY,w,h);ctx.restore();   // no mirroring: keeps the light on the sun side
}
// A painted building (Gemini illustration, keyed out of green) standing at the roadside, facing the road.
function sprite(im,x,z,height,fadeFar=900){
 if(z<2.5||z>fadeFar||!im.complete||!im.naturalWidth)return;
 const p=project(x,0,z),h=height*p.s,w=h*im.naturalWidth/im.naturalHeight;
 if(p.x+w/2<0||p.x-w/2>W)return;
 ctx.save();clipCrest(z,p.y);ctx.globalAlpha=Math.min(1,(fadeFar-z)/150);
 // Contact shadow (soft, wider than the footprint), then the building sunk a little so its feathered base sits IN the grass.
 ctx.fillStyle='#1c2b1426';ctx.beginPath();ctx.ellipse(p.x+w*.03,p.y-h*.01,w*.6,Math.max(1.5,h*.1),0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#1a26124d';ctx.beginPath();ctx.ellipse(p.x+w*.02,p.y-h*.015,w*.49,Math.max(1,h*.055),0,0,Math.PI*2);ctx.fill();
 ctx.drawImage(im,p.x-w/2,p.y-h*.955,w,h);ctx.restore();
}
// Ground-level patch (parking lot, driveway) as a projected quad.
function patch(x1,x2,z1,z2,color){if(z2<2.5)return;z1=Math.max(2.5,z1);const p=project(x1,0,z1);ctx.save();clipCrest(z1,p.y);quad(x1,x2,z1,z2,color);ctx.restore()}

// ---- 2D ground (no GPU): the same rows, painted as strips. Used by software renderers (and ?gl=0).
function ground2D(){
 const step=Math.max(1,Math.round(2*dpr)),rows=rowsN;ctx.save();ctx.setTransform(1,0,0,1,0,0);
 const vc=VC*dpr,R0=RIVER0,R1=RIVER1,Wd=W*dpr,L=[];
 for(let r=0;r<rows;r+=step){const z=zRow[r];if(!z)continue;const sc=FF/z*dpr;
  L.push({r,h:Math.min(step,rows-r),sc,o:vc+(bRow[r]-1.8)*sc,wz:mod(position+z,LOOP),t:clamp(1.65*FF/z/(H-HZ),0,1)})}
 // Each band is a trapezoid from this row's edges to the next row's, so its sides are smooth antialiased lines;
 // a quarter-pixel of overlap hides the seams between rows.
 const band=(e,n,x0,x1,minW=0)=>{const a0=e.o+x0*e.sc,b0=Math.max(e.o+x1*e.sc,a0+minW),a1=n.o+x0*n.sc,b1=Math.max(n.o+x1*n.sc,a1+minW),y0=e.r-.25,y1=e.r+e.h+.25;
  ctx.moveTo(a0,y0);ctx.lineTo(b0,y0);ctx.lineTo(b1,y1);ctx.lineTo(a1,y1);ctx.closePath()};
 for(let i=0;i<L.length;i++){const e=L[i],t=e.t;ctx.fillStyle=`rgb(${97-30*t|0},${115-34*t|0},${79-24*t|0})`;ctx.fillRect(0,e.r,Wd,e.h+.5)}
 for(let i=0;i<L.length;i++){const e=L[i],n=L[i+1]&&L[i+1].r===e.r+e.h?L[i+1]:e;
  if(e.wz>R0-5&&e.wz<R1+5){const inRiver=e.wz>R0&&e.wz<R1,t=e.t;ctx.fillStyle=inRiver?`rgb(${64+70*(1-t)|0},${120+50*(1-t)|0},${128+40*(1-t)|0})`:'#73664c';
   ctx.beginPath();band(e,n,-1e4,-5);band(e,n,5,1e4);ctx.fill()}}
 const pass=(color,spans,minW)=>{ctx.fillStyle=color;ctx.beginPath();for(let i=0;i<L.length;i++){const e=L[i];if(typeof color==='function')continue;
  const n=L[i+1]&&L[i+1].r===e.r+e.h?L[i+1]:e;for(const [x0,x1] of spans)band(e,n,x0,x1,minW)}ctx.fill()};
 pass('#8f8b77',[[-5.2,5.2]],0);
 ctx.beginPath();ctx.fillStyle='#6f7572';for(let i=0;i<L.length;i++){const e=L[i];if(e.t>=.3)continue;const n=L[i+1]&&L[i+1].r===e.r+e.h?L[i+1]:e;band(e,n,-4.4,4.4)}ctx.fill();
 ctx.beginPath();ctx.fillStyle='#3d4547';for(let i=0;i<L.length;i++){const e=L[i];if(e.t<.3)continue;const n=L[i+1]&&L[i+1].r===e.r+e.h?L[i+1]:e;band(e,n,-4.4,4.4)}ctx.fill();
 pass('#d8d5bb',[[-3.62,-3.5],[3.5,3.62]],1);
 pass('#d9b462',[[-.19,-.07],[.07,.19]],1);
 ctx.restore();
 if(meadowPattern&&asphaltPattern){   // texture on the near rows only (cheap enough without a GPU)
  ctx.save();ctx.setTransform(1,0,0,1,0,0);
  for(let r=0;r<rows;r+=step){const z=zRow[r];if(!z||z>60)continue;const sc=FF/z*dpr,o=vc+(bRow[r]-1.8)*sc,wz=position+z;
   ctx.globalAlpha=.35;ctx.fillStyle=asphaltPattern;const a=sc*3/asphaltImage.naturalWidth;
   asphaltPattern.setTransform({a,b:0,c:0,d:a,e:o,f:r-(wz/3%1)*asphaltImage.naturalHeight*a});
   const r2=r+step,z2=zRow[Math.min(rows-1,r2)]||z,sc2=FF/z2*dpr,o2=vc+(bRow[Math.min(rows-1,r2)]-1.8)*sc2,h=Math.min(step,rows-r);
   ctx.beginPath();ctx.moveTo(o-4.4*sc,r-.25);ctx.lineTo(o+4.4*sc,r-.25);ctx.lineTo(o2+4.4*sc2,r+h+.25);ctx.lineTo(o2-4.4*sc2,r+h+.25);ctx.closePath();ctx.fill()}
  ctx.restore()}
}

// ---- Sky: Ozark ridges in layers of haze, a hilltop town far off, painted once per resize on a wider canvas
// so it can pan as the road bends (and lift a little on the hills).
let skylineCanvas=null;const SKY_PAD=260,SKY_VPAD=60;
function buildSkyline(){
 const c=skylineCanvas||document.createElement('canvas');skylineCanvas=c;const w=W+SKY_PAD*2,h=H+SKY_VPAD*2;
 c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);const g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
 const base=horizon()+SKY_VPAD+2,u=Math.min(H,W*1.2)/100,r=rng(479);
 let sky=g.createLinearGradient(0,0,0,base);sky.addColorStop(0,'#3d6a86');sky.addColorStop(.45,'#93b3bd');sky.addColorStop(.8,'#efcf9c');sky.addColorStop(1,'#f6dca8');
 g.fillStyle=sky;g.fillRect(0,0,w,h);
 const sx=w*.66,sy=base-H*.27;let glow=g.createRadialGradient(sx,sy,1,sx,sy,H*.3);glow.addColorStop(0,'#fff2c47a');glow.addColorStop(1,'#ffe3ad00');g.fillStyle=glow;g.fillRect(0,0,w,base);
 g.fillStyle='#fbe2a8';g.beginPath();g.arc(sx,sy,H*.03,0,TAU);g.fill();
 // a few soft clouds
 for(let k=0;k<7;k++){const cx=r()*w,cy=base-H*(.28+r()*.22),cw=(9+r()*16)*u;g.fillStyle='#fff7e840';for(let j=0;j<5;j++){g.beginPath();g.ellipse(cx+(j-2)*cw*.22,cy+Math.sin(j)*u*.4,cw*.3,cw*.09,0,0,TAU);g.fill()}}
 // ridges, far to near: rounded Ozark (Boston Mountains) tops with tree-fuzz on the crest
 const ridge=(lift,amp,col,seed,fuzz)=>{const q=rng(seed),ph=q()*10;g.fillStyle=col;g.beginPath();g.moveTo(0,h);
  for(let x=0;x<=w+8;x+=6){const n=Math.sin(x/w*7+ph)*.45+Math.sin(x/w*15+ph*1.7)*.22+Math.sin(x/w*3+ph*.3)*.5;g.lineTo(x,base-lift*u-n*amp*u)}
  g.lineTo(w,h);g.closePath();g.fill();
  if(fuzz)for(let x=0;x<w;x+=fuzz*u*.9){const n=Math.sin(x/w*7+ph)*.45+Math.sin(x/w*15+ph*1.7)*.22+Math.sin(x/w*3+ph*.3)*.5,y=base-lift*u-n*amp*u;g.beginPath();g.arc(x,y+fuzz*u*.35,fuzz*u*(.5+q()*.5),0,TAU);g.fill()}};
 ridge(9,4.5,'#a9b9b6',11,0);ridge(6.5,4,'#8ea6a0',12,.5);
 // the town on the far hill: two towers of the old university hall, a steeple, a water tower
 const tx=w*.34,ty=base-6.4*u;g.fillStyle='#8aa29d';
 const tw=(x,bw,bh)=>{g.fillRect(x,ty-bh,bw,bh+4*u);g.beginPath();g.moveTo(x-bw*.1,ty-bh);g.lineTo(x+bw/2,ty-bh-bw*1.3);g.lineTo(x+bw*1.1,ty-bh);g.fill()};
 g.fillRect(tx,ty-2.2*u,7*u,3*u);tw(tx-.4*u,1.3*u,3.6*u);tw(tx+6.1*u,1.3*u,3*u);
 tw(tx+12*u,.7*u,2.6*u);g.fillRect(tx+16*u,ty-3.8*u,.25*u,3.8*u);g.fillRect(tx+17.6*u,ty-3.8*u,.25*u,3.8*u);g.beginPath();g.ellipse(tx+16.9*u,ty-4.2*u,1.5*u,.9*u,0,0,TAU);g.fill();
 for(let k=0;k<26;k++){const bx=tx-14*u+r()*40*u,bw=(.8+r()*1.6)*u,bh=(.6+r()*1.2)*u;g.fillRect(bx,ty-bh+u*.6,bw,bh+3*u)}
 ridge(3.6,3.2,'#6f8d7d',13,.7);ridge(1.3,2.2,'#56775f',14,.9);
 g.fillStyle='#56775f';g.fillRect(0,base-1,w,h);
}
function paintSkyTo(target){const ox=-SKY_PAD-(reduced?0:camC1*FF),oy=-SKY_VPAD+camP;
 if(skylineCanvas)target.drawImage(skylineCanvas,ox,oy,W+SKY_PAD*2,H+SKY_VPAD*2)}
let skyShown='';
function paintSky(){const key=Math.round(camC1*FF*2)+','+Math.round(camP*2);if(key===skyShown)return;skyShown=key;
 skyCtx.setTransform(dpr,0,0,dpr,0,0);skyCtx.clearRect(0,0,W,H);paintSkyTo(skyCtx)}

// A red-tailed hawk circling far off over the valley: a small soaring silhouette, slow and lazy, in the sky band
// between the site header and the ridgeline (never under the header).
function drawHawk(t){t=t||0;
 const hdr=document.querySelector('.site-header'),top=(hdr?hdr.getBoundingClientRect().bottom:0)+H*.04,band=Math.max(30,HZ*.62-top);
 const a=(reduced?1.1:t/1000*TAU/26),cx=W*(.3+.08*Math.sin((reduced?0:t)/1000/97))-(reduced?0:camC1*FF*.35),cy=top+band*.45+camP*.4;
 const r=Math.min(W*.045,70),x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r*.32,span=Math.max(9,Math.min(W,H)*.017);
 const bank=Math.cos(a)*.35,flap=reduced?0:Math.max(0,Math.sin(t/1000*7.5))**8*.18*(Math.sin(t/1000/5.3)>.6?1:0);   // mostly gliding, the odd few wingbeats
 ctx.save();ctx.translate(x,y);ctx.rotate(bank);ctx.globalAlpha=.78;ctx.fillStyle='#2e2a26';ctx.beginPath();
 const w=span/2,lift=-w*(.16+flap);
 ctx.moveTo(-w,lift+w*.06);ctx.quadraticCurveTo(-w*.55,lift-w*.06,-w*.12,-w*.02);ctx.lineTo(0,w*.05);ctx.lineTo(w*.12,-w*.02);
 ctx.quadraticCurveTo(w*.55,lift-w*.06,w,lift+w*.06);ctx.quadraticCurveTo(w*.5,lift+w*.12,w*.1,w*.1);ctx.lineTo(w*.07,w*.24);ctx.lineTo(-w*.07,w*.24);ctx.lineTo(-w*.1,w*.1);
 ctx.quadraticCurveTo(-w*.5,lift+w*.12,-w,lift+w*.06);ctx.fill();ctx.restore();
}

// ---- The bridge: a green steel truss over the river, drawn panel by panel among the other objects.
const TRUSS='#2f5b3f',TRUSS_HI='#4b7d5a',DECK0=RIVER0-6,DECK1=RIVER1+6,PANEL=6.4,TRUSS_H=6.2,TRUSS_X=5.25;
function bridgePanel(za,zb){   // za<zb, distances from the car
 // A panel that starts beside or just ahead of the car is skipped: its members would sweep across the whole view.
 if(za<8||zb<2)return;const z1=za;ctx.save();clipCrest(z1,project(0,0,z1).y);
 for(const side of[-1,1]){const x=side*TRUSS_X;
  polygon([project(x,0,z1),project(x,0,zb),project(x,1,zb),project(x,1,z1)],'#a8a89c');   // parapet
  ctx.strokeStyle=side>0?TRUSS:TRUSS_HI;ctx.lineCap='round';
  const a=project(x,0,z1),b=project(x,0,zb),c=project(x,TRUSS_H,zb),d=project(x,TRUSS_H,z1);
  ctx.lineWidth=Math.max(1,a.s*.32);ctx.beginPath();ctx.moveTo(d.x,d.y);ctx.lineTo(c.x,c.y);ctx.stroke();         // top chord
  ctx.lineWidth=Math.max(1,b.s*.26);ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.stroke();         // vertical (far end)
  ctx.lineWidth=Math.max(.8,a.s*.2);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(c.x,c.y);ctx.stroke()}        // diagonal
 const l=project(-TRUSS_X,TRUSS_H,zb),r=project(TRUSS_X,TRUSS_H,zb);ctx.strokeStyle=TRUSS;ctx.lineWidth=Math.max(1,l.s*.3);
 ctx.beginPath();ctx.moveTo(l.x,l.y);ctx.lineTo(r.x,r.y);ctx.stroke();ctx.restore()   // overhead strut
}
function bridgePortal(z){   // entrance frame + the river's name plate
 if(z<2.5)return;const l=project(-TRUSS_X,TRUSS_H,z),r=project(TRUSS_X,TRUSS_H,z),lb=project(-TRUSS_X,0,z),rb=project(TRUSS_X,0,z);
 ctx.save();clipCrest(z,lb.y);ctx.strokeStyle=TRUSS;ctx.lineWidth=Math.max(1.2,l.s*.4);ctx.lineCap='round';
 ctx.beginPath();ctx.moveTo(lb.x,lb.y);ctx.lineTo(l.x,l.y);ctx.lineTo(r.x,r.y);ctx.lineTo(rb.x,rb.y);ctx.stroke();
 const pw=(r.x-l.x)*.42,ph=l.s*.9,px=(l.x+r.x)/2;if(pw>18){ctx.fillStyle='#006b3f';ctx.strokeStyle='#e9efe8';ctx.lineWidth=Math.max(1,ph*.06);
  ctx.fillRect(px-pw/2,l.y+l.s*.15,pw,ph);ctx.strokeRect(px-pw/2+ph*.08,l.y+l.s*.15+ph*.08,pw-ph*.16,ph*.84);
  ctx.fillStyle='#f1f5f0';ctx.font=`800 ${Math.round(ph*.48)}px Overpass,'DM Sans',sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('WHITE RIVER',px,l.y+l.s*.15+ph*.53)}
 ctx.restore();
}
function posts(){   // white delineator posts on the right shoulder, between the bridge ends
 const out=[];for(let n=0;n<34;n++){const abs=Math.floor(position/22)*22+n*22,z=abs-position+4,rz=mod(abs+4,LOOP);if(z<2||(rz>DECK0-4&&rz<DECK1+4))continue;out.push({key:z,draw:()=>{const p=project(5.6,0,z),s=p.s;if(p.x>W+5)return;ctx.save();clipCrest(z,p.y);ctx.fillStyle='#c3c6b0';ctx.fillRect(p.x,p.y-s*.85,s*.10,s*.85);ctx.fillStyle='#ece5c5';ctx.fillRect(p.x,p.y-s*.85,s*.11,s*.2);ctx.restore()}})}return out}

// ---- What stands beside the road (world metres along the loop; x: + right, - left of the centre line).
const SCENE=[
 {k:'house1',x:24,z:96,h:8},{k:'barn',x:-40,z:205,h:9},
 {k:'dollar',x:-23,z:360,h:6.4,lot:[-31,-11,352,374]},{k:'house2',x:22,z:470,h:6.5},{k:'house1',x:-27,z:545,h:8},
 {k:'barn',x:36,z:805,h:9},{k:'house2',x:-21,z:905,h:6.5},{k:'house1',x:27,z:1012,h:8},
 {k:'house2',x:23,z:1185,h:6.5},{k:'house1',x:-25,z:1262,h:8},{k:'shop',x:-22,z:1452,h:7.5,lot:[-31,-10,1440,1466]},
];
// Cars parked at the shop and at the store (static traffic).
const PARKED=[{x:-12.6,z:1446,c:['#2d4b6b','#20364d']},{x:-12.6,z:1456,c:['#d9dcd6','#aeb2ad']},{x:-12.4,z:362,c:['#86302b','#5e211e']}];
const rel=abs=>mod(abs-position+60,LOOP)-60;   // distance ahead of the car to a world spot, wrapping round the loop
function landscape(t){
 VC=viewCenter();HZ=horizon();FF=F();roadAtCar();buildRows();
 if(GL){ctx.clearRect(0,0,W,H);paintSky();drawGround()}else{ctx.clearRect(0,0,W,H);paintSkyTo(ctx);ground2D()}
 drawHawk(t);
 const objs=[];
 // Trees every 20 m on each side, hashed by their spot on the loop so the loop repeats exactly.
 const SP=20,KN=LOOP/SP;
 for(let n=0;n<60;n++){const abs=Math.floor(position/SP)*SP+n*SP,z=abs-position+14,k=mod(Math.floor(abs/SP),KN),rz=mod(abs+14,LOOP);
  if(z<2)continue;const river=rz>DECK0-14&&rz<DECK1+10;
  const hl=hash(k*3.1),hr=hash(k*5.7+1);
  if(!river||hl>.7)objs.push({key:z,draw:()=>tree(-14-hl*22,z,6+hash(k*1.7)*7,k%5!==4,k)});
  if(!river||hr>.7)objs.push({key:z+8,draw:()=>tree(13+hr*24,z+8,5+hash(k*2.3)*7,k%4!==1,k+1)});
  if(hash(k*9.1)>.55)objs.push({key:z+3,draw:()=>tree(-58-hash(k*4.4)*30,z+3,7+hash(k*6.6)*6,true,k+2)})}
 for(const s of SCENE){const z=rel(s.z);if(z<2.5||z>1100)continue;
  if(s.lot)objs.push({key:z+30,draw:()=>patch(s.lot[0],s.lot[1],s.lot[2]-s.z+z,s.lot[3]-s.z+z,'#7d7f78')});
  objs.push({key:z,draw:()=>sprite(SPR[s.k],s.x,z,s.h)})}
 for(const p of PARKED){const z=rel(p.z);if(z>2.5&&z<500)objs.push({key:z,draw:()=>{ctx.save();clipCrest(z,project(p.x,0,z).y);vehicle({x:p.x,dir:1,c:p.c},z);ctx.restore()}})}
 // the bridge
 const d0=rel(DECK0);if(d0>-60&&d0<1100){for(let a=0;a<DECK1-DECK0;a+=PANEL){const za=d0+a,zb=Math.min(d0+DECK1-DECK0,za+PANEL);if(zb>2)objs.push({key:za+PANEL*.5,draw:()=>bridgePanel(za,zb)})}
  objs.push({key:d0+.01,draw:()=>bridgePortal(d0)});objs.push({key:d0+DECK1-DECK0+.02,draw:()=>bridgePortal(d0+DECK1-DECK0)})}
 objs.push(...posts());
 // the raccoon, between the first two signs
 const rz=rel(140+depth());if(rz>2&&rz<260)objs.push({key:rz,draw:()=>drawRaccoon(t,rz)});
 // traffic: oncoming in the left lane, one car well ahead in ours
 for(const v of TRAFFIC){const z=wrapZ(v.base+v.rel*position);if(z>2.5&&z<600)objs.push({key:z,draw:()=>{ctx.save();clipCrest(z,project(v.x,0,z).y);vehicle(v,z);ctx.restore()}})}
 objs.sort((a,b)=>b.key-a.key).forEach(o=>o.draw());
}
const hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const depth=()=>FF*SIGN_WIDTH/signWidth();
const CAR_COLS=[['#d9dcd6','#aeb2ad'],['#9aa1a3','#767c7e'],['#262b2e','#171b1d'],['#86302b','#5e211e'],['#2d4b6b','#20364d'],['#5a6164','#41474a'],['#c9c2ae','#9f9988'],['#3d5a45','#2b4031']];
const TRAFFIC=[];
(function(){const q=rng(5150);
 for(let i=0;i<9;i++)TRAFFIC.push({x:-1.8,dir:-1,base:i*71+q()*30,rel:-1.6-q()*.4,c:CAR_COLS[(i*5+1)%8],truck:i%4===2});
 TRAFFIC.push({x:1.8,dir:1,base:90,rel:.12,c:CAR_COLS[4],truck:false});
})();
const lighten=hex=>{const n=parseInt(hex.slice(1),16),f=c=>Math.min(255,Math.round(c+(255-c)*.14));return'#'+[n>>16,n>>8&255,n&255].map(c=>f(c).toString(16).padStart(2,'0')).join('')};
const wrapZ=v=>((v%640)+640)%640-40;
function vehicle(v,z){
 if(z<2.5||z>600)return;
 const T=v.truck,w=T?2.5:1.8,L=T?11:3.8,hb=T?4:1,x1=v.x-w/2,x2=v.x+w/2,far=z+L;
 // Flat one-point perspective keeps the face square to the road parallel to the screen, so off-axis
 // vehicles looked turned toward the viewer. Each vehicle turns about its own centre by its viewing
 // angle (zero at the vanishing point, growing toward the edges): fronts foreshorten and bodies run
 // along their lane, the way the eye sees them. It stays in its lane.
 const ax=v.x,az=z+L/2,yaw=Math.atan2(ax+bend(az)-1.8,az),yc=Math.cos(yaw),ys=Math.sin(yaw);
 const P=(x,y,zz)=>{const dx=x-ax,dz=zz-az;return project(ax+dx*yc-dz*ys,y,az+dx*ys+dz*yc)};
 const body=T&&v.dir>0?['#e2e2da','#b9b9b1']:v.c;
 ctx.save();ctx.globalAlpha=Math.min(1,(600-z)/140);
 polygon([P(x1-.1,0,z),P(x2+.25,0,z),P(x2+.25,0,far),P(x1-.1,0,far)],'#10161a44');
 // Right side: every vehicle is left of the camera.
 polygon([P(x2,.32,z),P(x2,.32,far),P(x2,hb,far),P(x2,hb,z)],body[1]);
 const R=(u1,u2,y1,y2,col)=>polygon([P(u1,y1,z),P(u2,y1,z),P(u2,y2,z),P(u1,y2,z)],col);
 const wheels=()=>{for(const wz of T?[z+1.2,far-3,far-1.5]:[z+.75,far-.75]){const a=P(x2,0,wz),b=P(x2,.62,wz);ctx.fillStyle='#121517';ctx.beginPath();ctx.ellipse(a.x,(a.y+b.y)/2,Math.max(.5,a.s*.2),Math.max(.5,(a.y-b.y)/2),0,0,7);ctx.fill()}};
 if(T){
  wheels();R(x1,x2,.32,hb,body[0]);
  if(v.dir>0){R(x1+.08,x1+.42,hb-.32,hb-.12,'#d8322a');R(x2-.42,x2-.08,hb-.32,hb-.12,'#d8322a');R(x1+.08,x2-.08,.32,.5,'#3a3d3f')}
  else R(x1+.15,x2-.15,2.2,3.2,'#2a363c');
 }else{
  // The cabin sits back from the end we see: the hood comes first on oncoming cars, the trunk deck on ours.
  const glass=v.dir>0?'#1d2529':'#2a363c',top=1.45,i1=.2,i2=.36;
  const c1=z+(v.dir<0?1:.8),c2=c1+.6,c4=far-(v.dir<0?.7:1),c3=c4-.45;
  wheels();
  polygon([P(x2-i1,hb,c1),P(x2-i2,top,c2),P(x2-i2,top,c3),P(x2-i1,hb,c4)],'#20292d');          // side windows
  polygon([P(x1+i2,top,c2),P(x2-i2,top,c2),P(x2-i2,top,c3),P(x1+i2,top,c3)],lighten(body[0])); // roof
  polygon([P(x1+i1,hb,c1),P(x2-i1,hb,c1),P(x2-i2,top,c2),P(x1+i2,top,c2)],glass);             // windshield / rear window, sloped
  polygon([P(x1,hb,z),P(x2,hb,z),P(x2,hb,c1),P(x1,hb,c1)],lighten(body[0]));                 // hood / trunk deck
  
  R(x1,x2,.32,hb,body[0]);
  if(v.dir>0){R(x1+.08,x1+.42,hb-.3,hb-.12,'#d8322a');R(x2-.42,x2-.08,hb-.3,hb-.12,'#d8322a');R(x1+.6,x2-.6,.42,.62,'#e9e6da')}
  else R(x1+.55,x2-.55,.5,.78,'#1a2023');
 }
 if(v.dir<0)for(const hx of[x1+.3,x2-.3]){const c=P(hx,T?.62:.72,z),rad=Math.max(1.2,c.s*.32),gl2=ctx.createRadialGradient(c.x,c.y,0,c.x,c.y,rad*2.4);gl2.addColorStop(0,'#fff8e6');gl2.addColorStop(.3,'#fff1c899');gl2.addColorStop(1,'#fff1c800');ctx.fillStyle=gl2;ctx.fillRect(c.x-rad*2.4,c.y-rad*2.4,rad*4.8,rad*4.8)}
 ctx.restore();
}
function drawFallbackCockpit(){dc.clearRect(0,0,W,H);const mobile=W<700;dc.save();let grad=dc.createLinearGradient(0,H*.70,0,H);grad.addColorStop(0,'#3b4849');grad.addColorStop(.07,'#202d30');grad.addColorStop(.3,'#142126');grad.addColorStop(1,'#081217');dc.fillStyle=grad;dc.beginPath();dc.moveTo(0,H*.755);dc.quadraticCurveTo(W*.48,H*.685,W,H*.755);dc.lineTo(W,H);dc.lineTo(0,H);dc.closePath();dc.fill();dc.strokeStyle='#87958c55';dc.lineWidth=2;dc.beginPath();dc.moveTo(0,H*.759);dc.quadraticCurveTo(W*.48,H*.689,W,H*.759);dc.stroke();
 // Instrument binnacle and passenger air vent, part of the fixed cockpit.
 const cx=W*(mobile?.38:.29),cy=H*1.012,r=Math.min(H*.235,W*(mobile?.43:.22));dc.fillStyle='#0c171b';dc.beginPath();dc.ellipse(cx,H*.862,r*.92,H*.084,0,Math.PI,Math.PI*2);dc.lineTo(cx+r*.92,H*.943);dc.lineTo(cx-r*.92,H*.943);dc.fill();dc.strokeStyle='#43524f';dc.lineWidth=1;dc.stroke();
 dc.fillStyle='#080f14';dc.fillRect(W*.58,H*.786,W*.29,H*.022);for(let i=0;i<4;i++){dc.fillStyle='#3d4848';dc.fillRect(W*.59,H*(.789+i*.004),W*.27,1)}dc.strokeStyle='#b1a89077';dc.beginPath();dc.moveTo(W*.49,H*.86);dc.lineTo(W*.93,H*.86);dc.stroke();
 // Steering-wheel rim: lit leather, inset stitching, and metal spokes.
 dc.shadowColor='#0008';dc.shadowBlur=18;dc.shadowOffsetY=7;dc.strokeStyle='#080e12';dc.lineWidth=r*.20;dc.beginPath();dc.arc(cx,cy,r,0,Math.PI*2);dc.stroke();dc.shadowBlur=0;dc.shadowOffsetY=0;let rim=dc.createLinearGradient(cx-r,cy-r,cx+r,cy+r);rim.addColorStop(0,'#4e5858');rim.addColorStop(.16,'#202d30');rim.addColorStop(.55,'#0e191f');rim.addColorStop(1,'#17272d');dc.strokeStyle=rim;dc.lineWidth=r*.15;dc.beginPath();dc.arc(cx,cy,r,0,Math.PI*2);dc.stroke();dc.strokeStyle='#9c9e8966';dc.lineWidth=1;dc.setLineDash([2,5]);dc.beginPath();dc.arc(cx,cy,r*.953,Math.PI,Math.PI*2);dc.stroke();dc.setLineDash([]);dc.strokeStyle='#8a948a';dc.lineWidth=r*.10;dc.beginPath();dc.moveTo(cx-r*.87,cy-r*.19);dc.lineTo(cx,cy+r*.07);dc.lineTo(cx+r*.87,cy-r*.19);dc.stroke();dc.strokeStyle='#28373d';dc.lineWidth=r*.065;dc.stroke();dc.fillStyle='#18262d';dc.beginPath();dc.ellipse(cx,cy,r*.40,r*.29,0,0,Math.PI*2);dc.fill();dc.strokeStyle='#57635e';dc.lineWidth=1;dc.stroke();dc.restore()}
// Calibrated instruments drawn inside the photograph's original metal bezels.
const REDLINE=6800,MAX_RPM=8000,MAX_MPH=120;
function gaugeAngle(value,max){return (135+270*Math.max(0,Math.min(1,value/max)))*Math.PI/180}
function tachTarget(mph,acceleration,t){
 const idle=reduced?900:900+28*Math.sin(t*.0017)+12*Math.sin(t*.0031);
 if(mph<.5)return idle;
 return Math.min(REDLINE-200,Math.max(idle,1000+mph*48+Math.max(0,acceleration)*16));
}
function dial(cx,cy,rx,ry,value,max,tach){
 gc.save();gc.translate(cx,cy);gc.scale(rx,ry);
 gc.beginPath();gc.arc(0,0,1,0,Math.PI*2);gc.clip();
 const face=gc.createRadialGradient(-.3,-.4,.1,0,0,1);face.addColorStop(0,'#182024');face.addColorStop(.8,'#090e12');face.addColorStop(1,'#05090b');
 gc.fillStyle=face;gc.fillRect(-1,-1,2,2);
 if(tach){gc.strokeStyle='#e95b3d';gc.lineWidth=.047;gc.beginPath();gc.arc(0,0,.94,gaugeAngle(REDLINE,max),gaugeAngle(max,max));gc.stroke()}
 const divisions=tach?40:60;
 for(let i=0;i<=divisions;i++){
  const major=i%5===0,a=gaugeAngle(i/divisions*max,max),inner=major?.79:.855;
  gc.strokeStyle=tach&&i/divisions*max>=REDLINE?'#f16c49':'#e9d5b2';gc.lineWidth=major?.022:.011;
  gc.beginPath();gc.moveTo(Math.cos(a)*inner,Math.sin(a)*inner);gc.lineTo(Math.cos(a)*.925,Math.sin(a)*.925);gc.stroke();
  if(major&&(tach||i%10===0)){
   gc.save();gc.translate(Math.cos(a)*.655,Math.sin(a)*.655);gc.scale(1/rx,1/ry);
   gc.font='500 10px Arial';gc.textAlign='center';gc.textBaseline='middle';gc.fillStyle='#eddbb8';
   gc.fillText(String(Math.round(i/divisions*max/(tach?1000:1))),0,0);gc.restore();
  }
 }
 gc.save();gc.scale(1/rx,1/ry);gc.fillStyle='#c9b38e';gc.textAlign='center';gc.font='7px Arial';
 gc.fillText(tach?'RPM ×1000':'MPH',0,-22);gc.restore();
 const a=gaugeAngle(value,max);gc.rotate(a);
 gc.shadowColor='#ffb27077';gc.shadowBlur=3;gc.fillStyle='#f0c28a';
 gc.beginPath();gc.moveTo(.82,0);gc.lineTo(-.14,-.023);gc.lineTo(-.14,.023);gc.closePath();gc.fill();gc.shadowBlur=0;
 gc.fillStyle='#141c20';gc.beginPath();gc.arc(0,0,.10,0,Math.PI*2);gc.fill();gc.strokeStyle='#a88b5f';gc.lineWidth=.01;gc.stroke();gc.restore();
}
function drawInstruments(){
 gc.clearRect(0,0,W,H);if(!cockpitLayout)return;
 const {x,y,scale}=cockpitLayout;gc.save();gc.translate(x,y);gc.scale(scale,scale);
 dial(451,667,81,83,rpm,MAX_RPM,true);
 dial(752,666,76,82,speed,MAX_MPH,false);
 // Leave the photographed steering-wheel hub in front of the dial faces.
 gc.globalCompositeOperation='destination-out';gc.beginPath();gc.moveTo(397,1024);gc.lineTo(397,886);
 gc.bezierCurveTo(398,780,455,714,557,708);gc.bezierCurveTo(657,695,758,751,785,861);
 gc.lineTo(800,1024);gc.closePath();gc.fill();gc.restore();
}
// The raccoon from the October concept, waving from the right shoulder between the first two signs.
function drawRaccoon(t,z){
 if(!raccoonImage.complete||!raccoonImage.naturalWidth)return;
 const ground=project(7.9,0,z),height=2.25*ground.s,width=height*raccoonImage.naturalWidth/raccoonImage.naturalHeight;
 if(ground.x+width/2<0||ground.x-width/2>W)return;
 ctx.save();clipCrest(z,ground.y);ctx.globalAlpha=Math.min(1,(260-z)/100);
 ctx.fillStyle='#10271a40';ctx.beginPath();ctx.ellipse(ground.x,ground.y,width*.30,height*.035,0,0,TAU);ctx.fill();
 const sway=reduced?0:Math.sin(t*.0018)*.018;   // alive, feet on the ground
 ctx.translate(ground.x,ground.y);ctx.rotate(sway);ctx.drawImage(raccoonImage,-width/2,-height*.965,width,height);ctx.restore();
}
// The cockpit photo. The head unit's screen (right of the wheel) is where AutoHouse Radio lives: its HTML
// controls are laid over the screen through the --screen-* variables.
function drawCockpit(){
 if(!cockpitImage.complete||!cockpitImage.naturalWidth){drawFallbackCockpit();document.documentElement.classList.add('hu-free');return}
 document.documentElement.classList.remove('hu-free');
 dc.clearRect(0,0,W,H);
 const mobile=W<700,width=mobile?W*1.45:Math.max(W,H*1.05),height=width*cockpitImage.naturalHeight/cockpitImage.naturalWidth,s=width/1536;
 // Phones: shifted left so the radio screen is on screen (the tach slides off the left edge).
 // Desktop: the viewport cuts the gauges' lower third; a little higher than Chicago's so the radio clears the chat corner.
 const x=mobile?-W*.42:(W-width)/2,y=mobile?H-height*.98:H-(667+83/3+30)*s;
 dc.drawImage(cockpitImage,x,y,width,height);cockpitLayout={x,y,scale:s};
 const st=document.documentElement.style;
 st.setProperty('--cluster-x',`${x+width*.39}px`);st.setProperty('--cluster-y',`${y+height*.638}px`);st.setProperty('--gauge-size',`${Math.max(17,s*26)}px`);
 st.setProperty('--screen-x',`${x+1065*s}px`);st.setProperty('--screen-y',`${y+588*s}px`);st.setProperty('--screen-w',`${380*s}px`);st.setProperty('--screen-h',`${125*s}px`);
 fitHeadUnit(x,y,s);
 // The instrument cluster's centre display (between the gauges, above the wheel hub), for lyric captions.
 const cl=document.getElementById('cluster-cc');
 if(cl){cl.style.transform=quadMatrix(CL_W,CL_H,CL_Q.map(([px,py])=>[x+px*s,y+py*s]));st.setProperty('--cluster-low-y',`${y+690*s}px`);st.setProperty('--cl-left',`${x+543*s}px`)}
}
const CL_Q=[[543,574],[669,574],[669,700],[543,700]],CL_W=126,CL_H=126;
// The radio IS the dash screen: a 482x158 box (cockpit.webp pixels) warped onto the bezel's keystoned quad with
// matrix3d, so text and keys take the photo's perspective. Measured from the image: TL 1006,568  TR 1488,588
// BR 1488,726  BL 1006,721 (the top edge falls toward the passenger side).
const HU_W=482,HU_H=158,HU_Q=[[1006,568],[1488,588],[1488,726],[1006,721]];
function quadMatrix(w,h,q){
 const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=q,dx1=x1-x2,dx2=x3-x2,dx3=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,dy3=y0-y1+y2-y3;
 let g=0,hh=0;const den=dx1*dy2-dx2*dy1;if(Math.abs(dx3)>1e-9||Math.abs(dy3)>1e-9){g=(dx3*dy2-dx2*dy3)/den;hh=(dx1*dy3-dx3*dy1)/den}
 const a=x1-x0+g*x1,b=x3-x0+hh*x3,d=y1-y0+g*y1,e=y3-y0+hh*y3;
 return `matrix3d(${[a/w,d/w,0,g/w,b/h,e/h,0,hh/h,0,0,1,0,x0,y0,0,1].map(v=>+v.toFixed(8)).join(',')})`;
}
let huGeom=null;
function fitHeadUnit(x,y,s){
 const hu=document.getElementById('head-unit');if(!hu)return;huGeom={x,y,s};
 hu.style.transform=quadMatrix(HU_W,HU_H,HU_Q.map(([px,py])=>[x+px*s,y+py*s]));
 document.documentElement.classList.add('hu-ready');
 // Keep the lit part of the display clear of RO Engine's chat button (bottom-right). Where the button would
 // cover the screen, the text area ends short of it.
 const chat=document.querySelector('.roe-chat-btn,[class*="roe-chat-button"],[class*="roe-chat"]');
 const r=chat&&chat.offsetWidth?chat.getBoundingClientRect():{left:W-172,top:H-56};
 const topNat=(r.top-8-y)/s-HU_Q[0][1],leftNat=(r.left-8-x)/s-HU_Q[0][0];   // the chat corner in display units
 const textBottom=W<700?100:96;
 let limit=HU_W;if(topNat<textBottom)limit=Math.max(150,Math.min(HU_W,leftNat));
 hu.style.setProperty('--hu-limit',`${limit}px`);hu.classList.toggle('hu-tight',topNat<60&&leftNat<HU_W);fitTitle();
}
addEventListener('load',()=>setTimeout(()=>{if(huGeom)fitHeadUnit(huGeom.x,huGeom.y,huGeom.s)},1500));

// ---- Driving
const VMAX=150,ACC=110,DEC=85;   // metres/s, m/s²: about two and a half seconds from one sign to the next
let sleeping=false,idleSince=0,frameReq=0;
function wake(){if(sleeping){sleeping=false;idleSince=0;last=performance.now();frameReq=requestAnimationFrame(frame)}}
const buttons=[],nav=document.getElementById('stops');
signs.forEach((s,i)=>{const b=document.createElement('button');b.type='button';
 b.innerHTML=`<span class="dot" aria-hidden="true"></span><span class="stop-name">${s.dataset.name}</span>`;
 b.setAttribute('aria-label',`Drive to stop ${i+1}: ${s.dataset.name}`);b.onclick=()=>goStop(i);nav.append(b);buttons.push(b)});
function go(t){target=t;goal=target*STEP;if(reduced){position=goal}wake()}
function goStop(j){let d=mod(j-target,N);if(d>N/2)d-=N;go(target+d)}
function setActive(i){active=i;buttons.forEach((b,j)=>j===i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
 document.getElementById('count').textContent=`0${i+1} / 0${N}`;
 document.getElementById('announcement').textContent=`Stop ${i+1} of ${N}: ${signs[i].dataset.name}`}
document.getElementById('prev').onclick=()=>go(target-1);document.getElementById('next').onclick=()=>go(target+1);
const modalOpen=()=>flyOpen||radioOpen||document.querySelector('#sms-consent-modal.active')||document.querySelector('.site-nav.open');
const inDialog=el=>el&&el.closest&&el.closest('.flyout,.radio-modal,#sms-consent-modal,.sms-modal-box,iframe,.site-header');
// One wheel gesture (or a trackpad's whole fling) = one stop.
let wheelAcc=0,wheelLock=0,wheelLast=0;
addEventListener('wheel',e=>{if(reduced||modalOpen()||inDialog(e.target))return;const now=performance.now();
 const dy=(e.deltaMode===1?e.deltaY*32:e.deltaY)+(e.deltaMode===1?e.deltaX*32:e.deltaX);
 if(now-wheelLast>260)wheelAcc=0;wheelLast=now;if(now<wheelLock){wheelLock=Math.max(wheelLock,now+180);return}
 wheelAcc+=dy;if(Math.abs(wheelAcc)>40){go(target+Math.sign(wheelAcc));wheelAcc=0;wheelLock=now+650}},{passive:true});
let tStart=null;
addEventListener('touchstart',e=>{if(reduced||modalOpen()||inDialog(e.target)||e.touches.length>1){tStart=null;return}const p=e.touches[0];tStart={x:p.clientX,y:p.clientY,t:performance.now()}},{passive:true});
addEventListener('touchend',e=>{if(!tStart)return;const p=e.changedTouches[0],dx=tStart.x-p.clientX,dy=tStart.y-p.clientY;tStart=null;
 const m=Math.abs(dy)>Math.abs(dx)?dy:dx;if(Math.abs(m)>36)go(target+Math.sign(m))},{passive:true});
addEventListener('keydown',e=>{if(reduced||modalOpen()||e.defaultPrevented)return;const el=e.target;
 if(el.closest&&el.closest('input,select,textarea,.radio-modal,.flyout'))return;
 const fwd=['ArrowDown','ArrowRight','PageDown'],back=['ArrowUp','ArrowLeft','PageUp'];
 if(e.key===' '&&el.closest&&el.closest('a,button'))return;
 if(fwd.includes(e.key)||e.key===' '){e.preventDefault();go(target+1)}else if(back.includes(e.key)){e.preventDefault();go(target-1)}
 else if(e.key==='Home'){e.preventDefault();goStop(0)}else if(e.key==='End'){e.preventDefault();goStop(N-1)}});

let headerBottom=0;
function placeSigns(){
 const dep=depth();{const hd=document.querySelector('.site-header');headerBottom=hd?Math.max(0,hd.getBoundingClientRect().bottom):0}
 signs.forEach((s,i)=>{
  const z=rel(i*STEP)+dep;
  if(z<3||z>1100){s.style.display='none';s.inert=true;s.setAttribute('aria-hidden','true');return}
  s.style.display='block';
  const scale=FF/z*SIGN_WIDTH/480,faceHeight=s.offsetHeight;
  // Passing (z below the stopping distance): the sign is going by on the right shoulder. It swings out to the
  // right as it gets close (extra metres of offset, like a roadside sign seen at speed) and fades out well before
  // it would reach the windscreen, so it never sweeps across the view or through the camera. pass: 0 at the
  // stopping distance (the framing you read it in is unchanged), 1 once it is about half as close again.
  const pass=z<dep?clamp((dep-z)/(dep*.5),0,1):0,ease=pass*pass*(3-2*pass);
  const left=SIGN_LEFT+ease*SIGN_WIDTH*.9;
  const corner=project(left,SIGN_BASE+faceHeight*SIGN_WIDTH/480,z),base=project(left,0,z).y;
  let opacity=Math.min(1,Math.max(0,(1100-z)/550))*(1-ease);
  const crest=crestY(z);if(base>crest+2)opacity*=clamp(1-(base-crest)/(faceHeight*scale*.6+1),0,1);   // behind a hill
  let cx=corner.x;const sw=480*scale;   // on a bend, keep the sign you are reading on screen (let go as it passes)
  if(z<dep*2.5&&sw<W-16){const held=clamp(cx,8,W-8-sw);cx=held+(Math.max(cx,held)-held)*Math.min(1,pass*4)}
  let cy=corner.y;if(z<dep*2.5){const held=Math.max(cy,headerBottom+10);cy=held+(cy-held)*Math.min(1,pass*4)}   // over a crest the view pitches down; keep the sign below the header
  s.style.transform=`translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px) scale(${scale.toFixed(4)})`;
  if(opacity<.01){s.style.display='none';s.inert=true;s.setAttribute('aria-hidden','true');return}
  s.style.opacity=opacity.toFixed(3);s.style.zIndex=String(100-Math.round(z));
  const near=i===active&&z<dep*2&&z>dep*.5;s.inert=!near;s.setAttribute('aria-hidden',String(i!==active))});
}
function frame(t){
 frameReq=0;let dt=Math.min((t-last)/1000||.016,.05);last=t;const before=speed;
 if(reduced){position=0;vel=0}else{
  const d=goal-position,want=clamp(Math.sign(d)*Math.sqrt(2*DEC*Math.abs(d)),-VMAX,VMAX);
  vel+=clamp(want-vel,-ACC*dt,ACC*dt);position+=vel*dt;
  if(Math.abs(goal-position)<.05&&Math.abs(vel)<1.5){position=goal;vel=0}}
 speed+=(Math.abs(vel)*.4-speed)*(1-Math.exp(-dt*6));
 const targetRPM=tachTarget(speed,(speed-before)/dt,t);rpm=speed<.5?targetRPM:rpm+(targetRPM-rpm)*(1-Math.exp(-dt*5));
 landscape(t);
 if(!reduced){drawInstruments();const nearest=mod(Math.round(position/STEP),N);if(nearest!==active)setActive(nearest);placeSigns();
  document.getElementById('speed').textContent=String(Math.round(speed))}
 // Parked and settled for 1.5 s (or a still picture): stop drawing until something moves.
 if(reduced||(position===goal&&speed<.05)){if(!idleSince)idleSince=t;if(reduced||t-idleSince>1500){sleeping=true;return}}else idleSince=0;
 frameReq=requestAnimationFrame(frame)}

// ---- Reduced motion: the signs become ordinary sections over a still picture of the valley.
function setMode(still){reduced=still;document.documentElement.classList.toggle('still',still);
 const m=document.getElementById('motion');m.setAttribute('aria-pressed',String(still));m.textContent=still?'Drive mode':'Reduce motion';
 if(still){signs.forEach(s=>{s.style.transform='';s.style.opacity='';s.style.display='';s.style.zIndex='';s.inert=false;s.removeAttribute('aria-hidden')});position=goal=target=0;vel=0;billboardStop()}
 else{billboardStart();scrollTo(0,0)}
 skyShown='';resize()}
document.getElementById('motion').onclick=()=>setMode(!reduced);
motionQuery.addEventListener&&motionQuery.addEventListener('change',e=>setMode(e.matches));

function resize(){W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio||1,2);
 for(const c of[canvas,dash,gaugeCanvas,skyCanvas,groundCanvas]){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);c.style.width=W+'px';c.style.height=H+'px'}
 ctx.setTransform(dpr,0,0,dpr,0,0);dc.setTransform(dpr,0,0,dpr,0,0);gc.setTransform(dpr,0,0,dpr,0,0);
 VC=viewCenter();HZ=horizon();FF=F();buildSkyline();skyShown='';if(GL)gl.viewport(0,0,groundCanvas.width,groundCanvas.height);drawCockpit();
 if(sleeping)wake();else if(!frameReq){last=performance.now();frameReq=requestAnimationFrame(frame)}}
addEventListener('resize',resize);
addEventListener('resize',()=>{if(ccEl){ccEl.dataset.t='\u0000';caption()}});   // re-place / re-fit the caption

// ---- Service flyout (from the tiles on the first sign). A plain click opens it; modified clicks keep the link.
const SERVICES=D.services||{};
const fly=document.getElementById('flyout'),flyBack=document.getElementById('fly-backdrop');let flyReturn=null,flyOpen=false;
function trapTab(box,e){const f=[...box.querySelectorAll('button,a[href],input')].filter(x=>!x.hidden&&x.offsetParent);if(!f.length)return;const first=f[0],lastEl=f[f.length-1];
 if(e.shiftKey&&document.activeElement===first){e.preventDefault();lastEl.focus()}else if(!e.shiftKey&&document.activeElement===lastEl){e.preventDefault();first.focus()}}
function openFlyout(id){const d=SERVICES[id];if(!d)return;
 document.getElementById('fly-title').textContent=d.name;document.getElementById('fly-intro').textContent=d.intro;
 document.getElementById('fly-list').innerHTML=d.list.map(x=>`<li>${x.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</li>`).join('');
 document.getElementById('fly-price').textContent=d.price;document.getElementById('fly-time').textContent=d.time;
 const ph=document.getElementById('fly-photo');ph.src=`${BASE}/assets/services/${d.image}.webp`;
 document.getElementById('fly-more').href=`${BASE}/service_details.php?id=${id}`;
 flyReturn=document.activeElement;flyOpen=true;document.documentElement.classList.add('fly-locked');
 fly.hidden=false;flyBack.hidden=false;fly.querySelector('.fly-scroll').scrollTop=0;
 requestAnimationFrame(()=>{fly.classList.add('open');flyBack.classList.add('open')});
 document.getElementById('fly-close').focus({preventScroll:true});document.getElementById('announcement').textContent=d.name}
function closeFlyout(){if(!flyOpen)return;flyOpen=false;fly.classList.remove('open');flyBack.classList.remove('open');document.documentElement.classList.remove('fly-locked');
 setTimeout(()=>{if(!flyOpen){fly.hidden=true;flyBack.hidden=true}},reduced?0:300);if(flyReturn&&flyReturn.focus)flyReturn.focus({preventScroll:true})}
signLayer.addEventListener('click',e=>{const a=e.target.closest('a.svc[data-svc]');if(!a||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();openFlyout(+a.dataset.svc)});
document.getElementById('fly-close').onclick=closeFlyout;flyBack.onclick=closeFlyout;
document.getElementById('fly-book').onclick=e=>{e.preventDefault();closeFlyout();if(window.showScheduler)showScheduler()};
document.addEventListener('keydown',e=>{if(!flyOpen)return;if(e.key==='Escape'){e.preventDefault();closeFlyout();return}if(e.key==='Tab')trapTab(fly,e)},true);

// ---- AutoHouse Radio on the dash. Songs from the shop (the /music lyric videos' soundtracks, stream-copied AAC).
// Never plays on its own; nothing is remembered between visits.
const RADIO=D.radio||[];
const audio=document.getElementById('radio-audio'),radio=document.getElementById('radio'),radioBack=document.getElementById('radio-backdrop');
const huTitle=document.getElementById('hu-title'),huStatus=document.getElementById('hu-status'),huPlay=document.getElementById('hu-play');
const seek=document.getElementById('radio-seek'),playBtn=document.getElementById('radio-play'),nowEl=document.getElementById('radio-now'),list=document.getElementById('radio-list');
let track=-1,radioOpen=false,radioReturn=null;
const mmss=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
RADIO.forEach((t,i)=>{const li=document.createElement('li');li.innerHTML=`<button class="rm-track" type="button"><span class="n">${i+1}</span><span class="t"></span><span class="d">${mmss(t.dur)}</span></button>`;
 li.querySelector('.t').textContent=t.title;li.firstChild.onclick=()=>playTrack(i);list.append(li)});
const mark=i=>[...list.querySelectorAll('.rm-track')].forEach((b,j)=>b.setAttribute('aria-current',String(j===i)));
function playTrack(i){track=mod(i,RADIO.length);const t=RADIO[track];audio.src=`${BASE}/assets/radio/${t.slug}.m4a`;audio.play().catch(()=>{});
 mark(track);nowEl.innerHTML='<small>Now playing</small>';nowEl.append(t.title);document.getElementById('radio-dur').textContent=mmss(t.dur);syncState()}
function togglePlay(){if(track<0)return playTrack(0);audio.paused?audio.play().catch(()=>{}):audio.pause()}
function setTitle(text){if(huTitle.dataset.t===text)return;huTitle.dataset.t=text;huTitle.innerHTML='';const sp=document.createElement('span');sp.textContent=text;huTitle.append(sp);fitTitle()}
// A title wider than the screen scrolls; measured again when the dash is resized (the idle title too).
function fitTitle(){requestAnimationFrame(()=>{const t=document.getElementById('hu-title');let sp=t.querySelector('span');
 if(!sp){sp=document.createElement('span');sp.textContent=t.textContent;t.replaceChildren(sp)}
 const over=sp.offsetWidth-t.clientWidth;t.classList.toggle('scroll',over>4);sp.style.setProperty('--over',`${-over-12}px`)})}
const ICON_PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',
 ICON_PAUSE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5.5h3.6v13H7zM13.4 5.5H17v13h-3.6z" fill="currentColor"/></svg>';
const huProg=document.getElementById('hu-prog');
function syncState(){const on=track>=0&&!audio.paused;
 huPlay.innerHTML=on?ICON_PAUSE:ICON_PLAY;playBtn.textContent=on?'❚❚':'▶';
 for(const b of[huPlay,playBtn])b.setAttribute('aria-label',on?'Pause AutoHouse Radio':'Play AutoHouse Radio');
 setTitle(track<0?'AUTOHOUSE RADIO':RADIO[track].title.toUpperCase());
 huStatus.textContent=track<0?'PRESS PLAY':on?mmss(audio.currentTime||0):'PAUSED';if(track<0&&huProg)huProg.style.transform='scaleX(0)';
 document.getElementById('head-unit').classList.toggle('playing',on);
 clearInterval(ccTimer);ccTimer=null;if(on)ccTimer=setInterval(caption,120);caption()}

// ---- Captions: the song's current lyric line in a strip above the dash. Timings are the ones the lyric videos were
// rendered from (assets/radio/captions.json); the audio starts LEAD seconds before the song's own zero. On by
// default; the CC key and the song list's checkbox turn them off (for this visit only).
const LEAD=+D.lead||0,ccEl=document.getElementById('radio-cc'),huCc=document.getElementById('hu-cc'),ccBox=document.getElementById('radio-captions');
let ccOn=true,ccTimer=null;
function capLine(){const t=RADIO[track];if(!t||!t.lines||!t.lines.length)return '';const now=audio.currentTime-LEAD;
 const l=t.lines.find(k=>now>=k[0]-.05&&now<k[1]+.35);if(l)return l[2];return now<t.lines[0][0]?'♪ '+t.title:''}
// Where the caption goes. Desktop: on the instrument cluster, part of the dash (never moves with the scenery).
// Phones and narrow windows (the cluster is too small to read there): a band fixed just above the dash's top edge.
// Still mode / no dash photo: above the stereo at the bottom.
function clusterMode(){const cl=cockpitLayout,h=document.documentElement.classList;
 return !!cl&&W>=700&&cl.scale>=.75&&!h.contains('still')&&!h.contains('hu-free')}
function placeCC(){
 const cl=cockpitLayout,h=document.documentElement.classList,still=h.contains('still')||h.contains('hu-free');
 let bottom,left=10,right=W-10;
 if(still||!cl)bottom=H-212;
 else if(W<700)bottom=cl.y+588*cl.scale-72;            // phones: above the stop dots, on the dash's top edge
 else{bottom=cl.y+400*cl.scale-10;left=Math.min(260,W*.2);right=W-16}
 ccEl.style.left=`${left}px`;ccEl.style.width=`${right-left}px`;ccEl.style.top=`${bottom}px`}
// Shrink the line until it fits the cluster display: 22 px down to 12 css px (never truncated). Returns false if even
// the smallest size won't fit, and that line goes in the band instead.
const clEl=document.getElementById('cluster-cc'),clText=clEl&&clEl.querySelector('.cl-text');
function fitCluster(txt){
 clText.textContent=txt;const minNat=Math.max(12,12/cockpitLayout.scale);
 for(let f=22;f>=minNat-.01;f-=.5){clText.style.fontSize=`${f}px`;if(clText.scrollHeight<=clText.clientHeight+1&&clText.scrollWidth<=clText.clientWidth+1)return true}
 clText.style.fontSize=`${minNat}px`;return clText.scrollHeight<=clText.clientHeight+1&&clText.scrollWidth<=clText.clientWidth+1}
function caption(){const txt=ccOn&&track>=0&&!audio.paused?capLine():'';
 if(ccEl.dataset.t===txt&&clEl.dataset.mode===String(clusterMode()))return;
 ccEl.dataset.t=txt;clEl.dataset.mode=String(clusterMode());
 let onCluster=false;
 if(txt&&clusterMode()&&clText)onCluster=fitCluster(txt);
 clEl.classList.toggle('on',onCluster);clEl.classList.toggle('intro',txt.startsWith('♪'));
 document.documentElement.classList.toggle('cc-cluster',onCluster);
 ccEl.replaceChildren();
 if(txt&&!onCluster){const sp=document.createElement('span');sp.textContent=txt;ccEl.append(sp);placeCC()}
 ccEl.classList.toggle('intro',txt.startsWith('♪'));ccEl.classList.toggle('on',!!txt&&!onCluster)}
function setCC(v){ccOn=v;huCc.setAttribute('aria-pressed',String(v));ccBox.checked=v;document.getElementById('head-unit').classList.toggle('cc-off',!v);caption()}
huCc.onclick=()=>setCC(!ccOn);ccBox.onchange=()=>setCC(ccBox.checked);
audio.addEventListener('play',syncState);audio.addEventListener('pause',syncState);audio.addEventListener('ended',()=>playTrack(track+1));
audio.addEventListener('timeupdate',()=>{const t=RADIO[track];if(!t)return;if(!seek.matches(':active'))seek.value=audio.currentTime/(audio.duration||t.dur)*100;
 document.getElementById('radio-cur').textContent=mmss(audio.currentTime);if(!audio.paused)huStatus.textContent=mmss(audio.currentTime);if(huProg)huProg.style.transform=`scaleX(${Math.min(1,audio.currentTime/(audio.duration||t.dur)).toFixed(4)})`});
seek.addEventListener('input',()=>{const t=RADIO[track];if(t)audio.currentTime=seek.value/100*(audio.duration||t.dur)});
huPlay.onclick=togglePlay;playBtn.onclick=togglePlay;
const prevSong=()=>playTrack(track<0?0:audio.currentTime>3?track:track-1),nextSong=()=>playTrack(track+1);
document.getElementById('hu-prev').onclick=prevSong;document.getElementById('hu-next').onclick=nextSong;
document.getElementById('radio-prev').onclick=prevSong;document.getElementById('radio-next').onclick=nextSong;
function openRadio(){closeFlyout();radioReturn=document.activeElement;radioOpen=true;document.documentElement.classList.add('fly-locked');
 radio.hidden=false;radioBack.hidden=false;requestAnimationFrame(()=>{radio.classList.add('open');radioBack.classList.add('open')});
 (list.querySelector('[aria-current=true]')||list.querySelector('.rm-track')).focus({preventScroll:true})}
function closeRadio(){if(!radioOpen)return;radioOpen=false;radio.classList.remove('open');radioBack.classList.remove('open');document.documentElement.classList.remove('fly-locked');
 setTimeout(()=>{if(!radioOpen){radio.hidden=true;radioBack.hidden=true}},reduced?0:300);if(radioReturn&&radioReturn.focus)radioReturn.focus({preventScroll:true})}
document.getElementById('hu-screen').onclick=openRadio;document.getElementById('hu-list').onclick=openRadio;
document.getElementById('radio-close').onclick=closeRadio;radioBack.onclick=closeRadio;
document.addEventListener('keydown',e=>{if(!radioOpen)return;if(e.key==='Escape'){e.preventDefault();closeRadio();return}if(e.key==='Tab')trapTab(radio,e)},true);
syncState();

// ---- The billboard: one customer benefit at a time, like a tri-vision sign. Pause and step buttons;
// no turning at all with reduced motion (all of them are listed instead).
const bb=document.querySelector('.billboard'),bbItems=bb?[...bb.querySelectorAll('.bb-item')]:[];let bbI=0,bbTimer=null,bbPaused=false;
function bbShow(i){bbI=mod(i,bbItems.length);bbItems.forEach((li,j)=>li.classList.toggle('current',j===bbI))}
function billboardStart(){clearInterval(bbTimer);if(!bb||reduced||bbPaused)return;bbTimer=setInterval(()=>{if(active===signs.indexOf(bb))bbShow(bbI+1)},4200)}
function billboardStop(){clearInterval(bbTimer);bbTimer=null}
if(bb){bbShow(0);const pb=bb.querySelector('.bb-pause');
 bb.querySelector('.bb-prev').onclick=()=>{bbShow(bbI-1);billboardStart()};bb.querySelector('.bb-next').onclick=()=>{bbShow(bbI+1);billboardStart()};
 pb.onclick=()=>{bbPaused=!bbPaused;pb.setAttribute('aria-pressed',String(bbPaused));pb.setAttribute('aria-label',bbPaused?'Resume turning':'Pause turning');pb.textContent=bbPaused?'▶':'❚❚';bbPaused?billboardStop():billboardStart()};
 bb.addEventListener('focusin',billboardStop);bb.addEventListener('focusout',billboardStart);bb.addEventListener('mouseenter',billboardStop);bb.addEventListener('mouseleave',billboardStart)}

cockpitImage.src=BASE+'/assets/cockpit.webp';
document.documentElement.classList.add('drive-ready');
setMode(reduced);setActive(0);
})();
