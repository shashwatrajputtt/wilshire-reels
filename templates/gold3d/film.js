import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const W=1080,H=1920,PI=Math.PI;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,p)=>a+(b-a)*p;
const eo=x=>1-Math.pow(1-cl(x),4),eio=x=>{x=cl(x);return x*x*(3-2*x)};
const spr=(x,f=2.4,d=6)=>x<=0?0:1-Math.exp(-d*x)*Math.cos(2*PI*f*x); // overshoot spring
const mk=(w=W,h=H)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const out=document.getElementById('c');out.width=W;out.height=H;const O=out.getContext('2d');
// ---------- backdrop
const BG=mk(1500,2300);{const g=BG.getContext('2d');
 for(let x=0;x<1500;x++){const f=.5+.28*Math.sin(x*.052+1.6*Math.sin(x*.011))+.16*Math.sin(x*.131+2)+.06*Math.sin(x*.31);const e=1-Math.pow(Math.abs(x-700)/950,2)*.55;const v=(.45+.6*f)*e;g.fillStyle=`rgb(${112*v|0},${88*v|0},${70*v|0})`;g.fillRect(x,0,1,2300)}
 let q=g.createLinearGradient(0,0,0,2300);q.addColorStop(0,'rgba(10,4,2,.62)');q.addColorStop(.35,'rgba(10,4,2,.05)');q.addColorStop(.62,'rgba(20,4,4,.35)');q.addColorStop(1,'rgba(12,2,3,.95)');g.fillStyle=q;g.fillRect(0,0,1500,2300);
 q=g.createRadialGradient(560,820,40,560,820,800);q.addColorStop(0,'rgba(255,190,110,.30)');q.addColorStop(1,'rgba(255,170,90,0)');g.fillStyle=q;g.fillRect(0,0,1500,2300)}
// ---------- 3D
const R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setSize(W,H,false);R.setClearColor(0,0);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
const S=new THREE.Scene();S.environment=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.55;
const K=new THREE.DirectionalLight(0xffe2b8,3.2);K.position.set(4,8,6);K.castShadow=true;K.shadow.mapSize.set(1024,1024);Object.assign(K.shadow.camera,{left:-5,right:5,top:6,bottom:-4});K.shadow.radius=5;K.shadow.bias=-.0006;S.add(K);
const rim=new THREE.DirectionalLight(0xff9a3c,2.4);rim.position.set(-5,4,-5);S.add(rim);
const cam=new THREE.PerspectiveCamera(30,W/H,.1,100);
const M=(c,r=.6,m=0,x={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,...x});
const add=(p,g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const bx=(p,w,h,d,m,x,y,z,r=.02)=>add(p,new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.1,h/2.1,d/2.1)),m,x,y,z);
const mat={wall:M('#f6ead6',.75),dark:M('#3a2a22',.55),wood:M('#a9622c',.5),gold:M('#ffb31a',.25,.85),glass:M('#ffab3d',.12,.1,{emissive:'#ff8a1c',emissiveIntensity:.75}),grass:M('#6f9a3c',.95),soil:M('#6b3d22',.95),road:M('#4a4340',.9),leaf:M('#4f7f34',.9),white:M('#fffaf0',.5),mar:M('#6e1420',.8),cash:M('#8fae72',.8),band:M('#fff3d6',.7)};
const tex=(w,h,f)=>{const c=mk(w,h);f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const G={};const grp=n=>{const g=G[n]=new THREE.Group();S.add(g);return g};
function podium(){const g=grp('podium');add(g,new THREE.CylinderGeometry(2.15,2.25,.3,96),mat.mar,0,-.15,0);const r=add(g,new THREE.TorusGeometry(2.17,.03,12,96),mat.gold,0,0,0);r.rotation.x=PI/2}
function tree(p,x,z,s=1){const t=new THREE.Group();add(t,new THREE.CylinderGeometry(.04,.06,.4,10),mat.wood,0,.2,0);add(t,new THREE.IcosahedronGeometry(.27,2),mat.leaf,0,.58,0);add(t,new THREE.IcosahedronGeometry(.2,2),mat.leaf,.12,.8,.04);t.position.set(x,0,z);t.scale.setScalar(s);p.add(t);return t}
function plot(p){bx(p,2.9,.16,2.5,mat.soil,0,.08,0,.04);bx(p,2.86,.08,2.46,mat.grass,0,.2,0,.03);
 for(const[x,z]of[[-1.25,-1.05],[1.25,-1.05],[-1.25,1.05],[1.25,1.05]])bx(p,.13,.34,.13,mat.white,x,.4,z);
 for(let i=0;i<9;i++){const u=-1.05+i*.262;for(const z of[-1.05,1.05])bx(p,.15,.025,.05,mat.gold,u,.255,z,.01);if(i<8)for(const x of[-1.25,1.25])bx(p,.05,.025,.15,mat.gold,x,.255,-.85+i*.243,.01)}}
function house(p){const h=new THREE.Group();p.add(h);
 bx(h,1.7,.8,1.3,mat.wall,0,.4,0);bx(h,1.95,.08,1.55,mat.dark,0,.84,0);bx(h,1.25,.72,1.1,mat.wall,-.22,1.24,-.06);bx(h,1.55,.08,1.4,mat.dark,-.2,1.64,-.02);
 bx(h,.42,1.75,.5,mat.wood,.66,.9,-.12);bx(h,.34,.6,.04,mat.wood,.3,.32,.66);bx(h,.03,.12,.03,mat.gold,.42,.32,.69,.01);
 bx(h,.72,.42,.03,mat.glass,-.4,.45,.66);bx(h,.84,.42,.03,mat.glass,-.3,1.26,.505);bx(h,.025,.42,.045,mat.dark,-.3,1.26,.51,.005);bx(h,.025,.42,.045,mat.dark,-.4,.45,.665,.005);bx(h,.16,.5,.03,mat.glass,.66,1.2,.14);
 bx(h,1.4,.025,.03,mat.gold,-.15,1.08,.74,.01);for(let i=0;i<8;i++)bx(h,.02,.2,.02,mat.gold,-.83+i*.195,.98,.74,.005);
 bx(h,.03,.42,.7,mat.glass,-.86,.45,0);bx(h,.03,.4,.6,mat.glass,-.85,1.26,-.05);return h}
podium();
{const g=grp('plot');plot(g);G.ghost=house(g);G.ghost.position.set(0,.24,-.1);G.trees=[tree(g,-1.05,.75,.8),tree(g,1.08,-.7,.9),tree(g,1.05,.72,.65)];g.position.y=.02;}
const doc=(title,rows,hi)=>tex(900,1200,(g,w,h)=>{g.fillStyle='#fff6e2';g.fillRect(0,0,w,h);g.strokeStyle='#d9862a';g.lineWidth=10;g.strokeRect(34,34,w-68,h-68);g.lineWidth=3;g.strokeRect(52,52,w-104,h-104);
 g.fillStyle='#2a1710';g.textAlign='center';g.font='128px Anton';g.fillText(title,w/2,230);g.font='700 34px InterD';g.fillStyle='#b0611c';g.fillText('NAMOONA  (SAMPLE)',w/2,294);
 g.textAlign='left';rows.forEach((r,i)=>{const y=420+i*124;if(i===hi){g.fillStyle='#ffc02e';g.fillRect(84,y-66,w-168,96)}g.fillStyle='#3a2318';g.font='700 46px InterD';g.fillText(r[0],106,y);if(r[1]){g.font='700 46px InterD';g.fillText(r[1],520,y)}else{g.fillStyle='#d8c6a6';g.fillRect(470,y-28,300,20)}});
 g.strokeStyle='#c2202e';g.lineWidth=9;g.save();g.translate(690,1050);g.rotate(-.2);g.beginPath();g.arc(0,0,84,0,7);g.stroke();g.beginPath();g.arc(0,0,66,0,7);g.lineWidth=4;g.stroke();g.restore();g.fillStyle='#d8c6a6';g.fillRect(106,1040,280,16)});
function paper(n,t){const g=grp(n);const ge=new THREE.PlaneGeometry(1.95,2.6,24,30);const p=ge.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,.09*Math.sin(x*1.5+y*.8)+.05*y*y*.5)}ge.computeVertexNormals();
 const m=add(g,ge,new THREE.MeshStandardMaterial({map:t,roughness:.75,side:THREE.DoubleSide}),0,1.55,0);g.userData.m=m;return g}
let coinT;
function init(){
 paper('reg',doc('REGISTRY',[['Kharidar'],['Bechne wala'],['Plot size'],['Rakam'],['Tareekh']],-1));
 paper('kha',doc('KHASRA',[['Khasra no.'],['Malik ka naam','?'],['Rakba'],['Gaon'],['Tehsil']],1));
 coinT=tex(256,256,(g)=>{g.fillStyle='#ffb31a';g.fillRect(0,0,256,256);g.strokeStyle='#c87400';g.lineWidth=12;g.beginPath();g.arc(128,128,100,0,7);g.stroke();g.fillStyle='#a85c00';g.font='700 150px InterD';g.textAlign='center';g.fillText('₹',128,182)});
 const g=grp('cash');G.coins=[];const cm=[mat.gold,new THREE.MeshStandardMaterial({map:coinT,metalness:.55,roughness:.3}),new THREE.MeshStandardMaterial({map:coinT,metalness:.55,roughness:.3})];
 for(let i=0;i<9;i++){const c=add(g,new THREE.CylinderGeometry(.2,.2,.05,40),cm);G.coins.push(c)}
 for(const[x,z,n,r]of[[-1.15,.75,4,.3],[1.2,.8,3,-.35],[1.35,.2,5,.1]])for(let i=0;i<n;i++){const b=new THREE.Group();bx(b,.66,.11,.32,mat.cash,0,0,0,.02);bx(b,.14,.115,.33,mat.band,0,0,0,.01);b.position.set(x,.07+i*.115,z);b.rotation.y=r+i*.07;g.add(b)}
 const b=grp('bank');bx(b,2.5,.12,1.5,mat.white,0,.06,0);bx(b,2.3,.12,1.35,mat.white,0,.18,0);bx(b,1.9,1.15,.9,mat.wall,0,.82,-.1);for(let i=0;i<5;i++){add(b,new THREE.CylinderGeometry(.1,.115,1.1,24),mat.white,-.9+i*.45,.8,.48);bx(b,.28,.06,.28,mat.gold,-.9+i*.45,1.36,.48)}
 bx(b,2.3,.26,1.25,mat.white,0,1.52,.05);const sh=new THREE.Shape([new THREE.Vector2(-1.2,0),new THREE.Vector2(1.2,0),new THREE.Vector2(0,.55)]);add(b,new THREE.ExtrudeGeometry(sh,{depth:1.2,bevelEnabled:false}),mat.white,0,1.65,-.55);
 const s=add(b,new THREE.PlaneGeometry(.95,.22),new THREE.MeshStandardMaterial({map:tex(760,176,(g,w,h)=>{g.fillStyle='#fffaf0';g.fillRect(0,0,w,h);g.fillStyle='#8a1a22';g.font='150px Anton';g.textAlign='center';g.fillText('BANK',w/2,152)})}),0,1.52,.69);s.castShadow=false;bx(b,.4,.75,.04,mat.wood,0,.6,.37);
 // chain + lock
 const c=G.chain=new THREE.Group();b.add(c);const st=M('#c9c2b8',.25,.9);for(let i=0;i<19;i++){const a=PI*(.0+i/18),l=add(c,new THREE.TorusGeometry(.1,.027,8,20),st,Math.cos(a)*1.42,.95-.42*Math.sin(a),.72+.28*Math.sin(a));l.rotation.set(i%2?PI/2:0,0,Math.atan2(-Math.cos(a)*.42,-Math.sin(a)*1.42));l.scale.x=1.45}
 bx(c,.5,.42,.2,mat.gold,0,.33,1.06,.06);const sk=add(c,new THREE.TorusGeometry(.16,.04,10,24,PI),st,0,.54,1.06);bx(c,.07,.14,.03,mat.dark,0,.32,1.17,.02);
 const k=grp('col');bx(k,3.1,.14,3.1,mat.road,0,.07,0,.05);G.lots=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++){const q=new THREE.Group();q.position.set(-1.02+i*1.02,.14,-1.02+j*1.02);bx(q,.84,.06,.84,mat.grass,0,.03,0,.02);const h=house(q);h.scale.setScalar(.36);h.position.set(-.04,.06,-.04);tree(q,.3,.3,.38);k.add(q);G.lots.push([q,h,i+j])}
 // key
 const y=grp('key');const r=add(y,new THREE.TorusGeometry(.3,.085,16,40),mat.gold,0,1.0,0);add(y,new THREE.CylinderGeometry(.07,.07,1,20),mat.gold,0,.22,0);bx(y,.26,.1,.1,mat.gold,.15,-.18,0);bx(y,.2,.1,.1,mat.gold,.12,.0,0);
}
// ---------- type
const HI='#ffb11c';
function wrap(g,o,fn){g.save();fn();g.restore()}
function big(g,txt,cx,cy,w,h,t,t0,o={}){const a=t-t0;if(a<0)return;g.save();g.font='400px Anton';const m=[...txt];const tw=g.measureText(txt).width,bb=g.measureText('H'),ch=bb.actualBoundingBoxAscent;const sx=w/tw,sy=h/ch;
 g.translate(cx,cy+h/2);g.rotate(o.rot||0);if(o.box){const p=eo((a-.1)/.35);if(p>0){g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=3;g.setLineDash([13,9]);g.strokeRect(-w/2-22,18-(h+36)*p,w+44,(h+36)*p);g.setLineDash([])}}
 let x=-tw/2;m.forEach((c,i)=>{const cw=g.measureText(c).width,p=spr(a-i*.035,1.7,8),q=cl((a-i*.035)/.06);if(p>0){g.save();g.translate((x+cw/2)*sx,0);g.scale(sx,sy*Math.max(.01,p));g.globalAlpha=q;
  g.shadowColor='rgba(255,140,0,.55)';g.shadowBlur=36;g.fillStyle='#8a3d00';g.fillText(c,-cw/2+9/sx,7/sy);g.shadowBlur=0;for(let k=8;k>0;k-=2)g.fillText(c,-cw/2+k/sx,k*.8/sy);
  g.strokeStyle='#fff';g.lineJoin='round';g.lineWidth=(o.white||5)/Math.max(sx,sy)*1.6;g.strokeText(c,-cw/2,0);
  const s=((t*.55+.1*i)%1.6)-.3,L=g.createLinearGradient(-cw*.7,-ch,cw*.7,0);const st=[[0,'#ffd92b'],[.45,'#ffa40e'],[1,'#ff8a00']];st.forEach(z=>L.addColorStop(...z));if(s>.02&&s<.98){L.addColorStop(cl(s-.12),'#ffa814');L.addColorStop(s,'#fff36b');L.addColorStop(cl(s+.12),'#ff9a08')}
  g.fillStyle=L;g.fillText(c,-cw/2,0);g.restore()}x+=cw});g.restore()}
function word(g,txt,x,y,size,t,t0,o={}){const a=t-t0;if(a<0)return;const p=eo(a/.26);g.save();g.translate(x+(o.dx||0)*(1-p),y+(o.dy??90)*(1-p));g.rotate((o.rot||0));const s=o.z?lerp(o.z,1,p):1;g.scale(s,s);g.globalAlpha=cl(a/.07)*(o.a??1);const b=(1-p)*18;if(b>.6)g.filter=`blur(${b}px)`;g.font=(o.font==='A'?`${size}px Anton`:`700 ${size}px InterD`);g.letterSpacing=o.font==='A'?'0px':(-size*.055)+'px';g.textAlign=o.al||'center';
 if(o.glow!==0){g.shadowColor=o.color===HI?'rgba(255,150,0,.6)':'rgba(0,0,0,.6)';g.shadowBlur=26;g.shadowOffsetY=6}
 g.lineJoin='round';g.lineWidth=size*.13;g.strokeStyle='rgba(38,14,6,.9)';g.strokeText(txt,0,0);g.shadowBlur=0;g.shadowOffsetY=0;g.fillStyle=o.color||'#fff';g.fillText(txt,0,0);g.restore()}
function arc(g,parts,cx,cy,rx,ry,ac,size,t,t0,o={}){const a=t-t0;if(a<0)return;const p=eo(a/.55),bot=o.bot;const txt=parts.map(z=>z[0]).join('');const cols=parts.flatMap(z=>[...z[0]].map(()=>z[1]||'#fff'));g.save();g.font=`700 ${size}px InterD`;const ws=[...txt].map(c=>g.measureText(c).width*.95);const tot=ws.reduce((x,y)=>x+y,0);const r=(rx+ry)/2;const drift=(o.drift||.05)*a;let u=-tot/2;const sp=Math.hypot(rx*Math.sin(ac),ry*Math.cos(ac));const b=(1-p)*12;if(b>.6)g.filter=`blur(${b}px)`;g.textAlign='center';g.shadowColor='rgba(0,0,0,.65)';g.shadowBlur=18;
 [...txt].forEach((c,i)=>{const m=(u+ws[i]/2)/sp;u+=ws[i];const sh=(1-p)*(o.from||-1.5)+drift;const th=bot?ac-m-sh:ac+m+sh;const x=cx+rx*Math.cos(th),y=cy+ry*Math.sin(th);const tx=bot?rx*Math.sin(th):-rx*Math.sin(th),ty=bot?-ry*Math.cos(th):ry*Math.cos(th);g.save();g.translate(x,y);g.rotate(Math.atan2(ty,tx));g.globalAlpha=cl(a/.1);g.lineJoin='round';g.lineWidth=size*.17;g.strokeStyle='rgba(38,14,6,.92)';g.strokeText(c,0,0);g.restore()});u=-tot/2;g.shadowBlur=0;[...txt].forEach((c,i)=>{const m=(u+ws[i]/2)/sp;u+=ws[i];const sh=(1-p)*(o.from||-1.5)+drift;const th=bot?ac-m-sh:ac+m+sh;const x=cx+rx*Math.cos(th),y=cy+ry*Math.sin(th);const tx=bot?rx*Math.sin(th):-rx*Math.sin(th),ty=bot?-ry*Math.cos(th):ry*Math.cos(th);g.save();g.translate(x,y);g.rotate(Math.atan2(ty,tx));g.globalAlpha=cl(a/.1);g.fillStyle=cols[i];g.fillText(c,0,0);g.restore()});g.restore()}
function swoosh(g,cx,cy,rx,ry,a0,a1,t,t0,w=16){const p=eo((t-t0)/.55),q=eio((t-t0-.45)/.6);if(t<t0||q>=1)return;g.save();g.lineCap='round';const n=40;for(let i=0;i<n;i++){const u=i/n;if(u<q||u>p)continue;const A=lerp(a0,a1,u),B=lerp(a0,a1,u+1.3/n);g.strokeStyle='#ff9410';g.shadowColor='rgba(255,130,0,.9)';g.shadowBlur=22;g.lineWidth=w*Math.sin(PI*cl((u-q)/(p-q+.001),.04,.96));g.beginPath();g.ellipse(cx,cy,rx,ry,0,Math.min(A,B),Math.max(A,B));g.stroke()}g.restore()}
function tile(g,x,y,w,h,t,t0,o={}){const a=t-t0;if(a<0)return;const p=spr(a,1.8,7);g.save();g.translate(x,y);g.rotate((o.rot||0)+(1-p)*-.5);g.scale(Math.max(.01,p),Math.max(.01,p));g.shadowColor='rgba(255,150,0,.6)';g.shadowBlur=50;const L=g.createLinearGradient(-w/2,-h/2,w/2,h/2);L.addColorStop(0,'#ffc02a');L.addColorStop(1,'#ff9205');g.fillStyle=o.fill||L;g.beginPath();g.roundRect(-w/2,-h/2,w,h,o.r??0);g.fill();g.shadowBlur=0;o.draw&&o.draw(g,a);g.restore()}
const tick=(g,a,s,c='#fff')=>{const p=cl(a/.22);g.strokeStyle=c;g.lineWidth=s*.2;g.lineCap=g.lineJoin='round';const P=[[-.45,.02],[-.12,.36],[.5,-.36]].map(z=>z.map(k=>k*s));g.beginPath();g.moveTo(...P[0]);const p1=cl(p/.35),p2=cl((p-.35)/.65);if(p>0){g.lineTo(lerp(P[0][0],P[1][0],p1),lerp(P[0][1],P[1][1],p1));if(p2>0)g.lineTo(lerp(P[1][0],P[2][0],p2),lerp(P[1][1],P[2][1],p2));g.stroke()}};
// ---------- shots: cam3(yaw,pitch,dist,ty), 2d cam {x,y,z,r}, back(), front(), pose()
const show=(...n)=>{for(const k of['podium','plot','reg','kha','cash','bank','col','key'])G[k].visible=n.includes(k)};
const mv=(t,...ks)=>{let v=ks[0][1];for(let i=1;i<ks.length;i++)v+=(ks[i][1]-ks[i-1][1])*eo((t-ks[i][0])/.55);return v};
const SH=[
{a:0,b:1.36,pose(t){show('podium','plot');G.ghost.visible=true;const p=spr(t-.05,1.6,6);G.ghost.scale.setScalar(Math.max(.01,.35+.65*p));G.ghost.position.y=.24+(1-eo(t/.4))*1.6;G.trees.forEach((o,i)=>o.scale.setScalar(Math.max(.01,[.8,.9,.65][i]*spr(t-.12-i*.07,2,7))));return{yaw:-.75+t*.42,pit:.3,d:lerp(9.6,8.6,eo(t/.5)),ty:1.05}},c(t){return{z:1+.05*t,x:0,y:0,r:0}},
 back(g,t){big(g,'PLOT',0,-430,900,560,t+.25,0,{box:1})},
 front(g,t){arc(g,[['lene ja '],['rahe ho?',HI]],0,170,560,370,PI/2,124,t,.3,{bot:1,from:1.3,drift:.06});swoosh(g,0,210,560,410,PI*.95,PI*.1,t,.42)}},
{a:1.36,b:2.1,pose(t){show('podium','plot');G.ghost.position.y=.24;G.ghost.scale.setScalar(1);return{yaw:-.15+(t-1.36)*.1,pit:.3,d:lerp(8.6,5.4,eo((t-1.36)/.4)),ty:1.2}},heroBlur:16,bgBlur:18,c(t){return{z:1+.08*(t-1.36),x:0,y:0,r:-.05}},back(){},
 front(g,t){const s=cl(1-(t-1.42)/.3);const k=s*22;g.translate(k*Math.sin(t*90),k*Math.cos(t*77));big(g,'RUKO!',0,-40,980,620,t,1.38,{white:9})}},
{a:2.1,b:4.62,pose(t){show('podium','reg','cash');const u=t-2.1,m=G.reg.userData.m;m.position.set(-.05,1.5+(1-eo(u/.5))*2.2,0);m.rotation.set(-.08,.22*Math.sin(u*1.2)-.12+(1-eo(u/.5))*2.4,.05);G.coins.forEach((c,i)=>{const a=u-1.22-i*.05,x=-1.35+((i*.77)%2.7),z=.75+((i*.37)%.7);const y=Math.max(.05+.05*(i%2),3.6-9*Math.max(0,a)*Math.max(0,a));c.position.set(x,y,z);c.visible=a>0;const f=y>.12;c.rotation.set(f?a*9+i:.0,i,f?a*6:0)});return{yaw:mv(t,[0,-.35],[2.9,.2],[3.4,-.1])+u*.04,pit:.2,d:mv(t,[0,7.4],[2.95,8.7]),ty:mv(t,[0,1.6],[3.4,1.2])}},
 c(t){return{z:mv(t,[0,1.05],[3.4,.97]),x:0,y:mv(t,[0,20],[3.4,-30]),r:0}},
 back(g,t){big(g,'REGISTRY',0,-505,960,420,t,2.42)},
 front(g,t){word(g,'sirf',-330,-775,110,t,2.14,{dx:-120,dy:0});word(g,'dekhkar',330,-280,92,t,2.96,{dx:160,dy:0,rot:-.08});
  word(g,'PAISA',-270,430,205,t,3.42,{font:'A'});word(g,'MAT',130,510,270,t,3.74,{font:'A',color:HI,z:2.2,dy:0});word(g,'dena',330,640,140,t,3.92,{dx:150,dy:0});swoosh(g,0,380,520,250,PI*.9,PI*.1,t,3.92,18)}},
{a:4.62,b:8.1,pose(t){show('podium','kha');const u=t-4.62,m=G.kha.userData.m;const f=eo((t-5.42)/.5);m.position.set(mv(t,[0,.35],[6.45,-.12]),1.55+(1-f)*-3,0);m.rotation.set(-.06,mv(t,[0,-.3],[6.5,.12])+(1-f)*-2.6+.05*Math.sin(u*2),-.03);return{yaw:mv(t,[0,.35],[6.5,-.12]),pit:.17,d:mv(t,[0,8.6],[5.4,7.9],[6.55,6.4]),ty:mv(t,[0,1.3],[6.55,1.55])}},
 c(t){return{z:mv(t,[0,1],[6.55,1.06]),x:0,y:0,r:mv(t,[0,0],[6.55,.02])}},
 back(g,t){big(g,'KHASRA',0,-560,930,460,t,5.42,{box:1});},
 front(g,t){if(t<5.55)tile(g,0,-190+mv(t,[0,0],[5.36,-1300]),660,660,t,4.66,{rot:-.06,draw(g){g.fillStyle='#fff';g.font='600px Anton';g.textAlign='center';g.fillText('1',0,258)}});if(t<5.55)word(g,'pehla',0,400+mv(t,[0,0],[5.36,-1400]),210,t,4.76);
  if(t<6.6)word(g,'nikalo',-300,520,150,t,5.78,{dx:-200,dy:0,rot:-.1});
  arc(g,[['aur malik ka naam '],['milao',HI]],0,130,800,440,PI/2,92,t,6.5,{bot:1,from:1.4,drift:.03});
  tile(g,330,-10,190,190,t,7.42,{r:95,fill:'#2fae4e',draw(g,a){tick(g,a-.1,100)}})}},
{a:8.1,b:11.28,pose(t){show('podium','bank');const u=t-8.1,p=spr(t-8.92,1.5,6);G.bank.scale.set(1.12,1.12*Math.max(.01,p),1.12);G.bank.visible=t>8.92;const q=eo((t-10.2)/.35);G.chain.visible=t>10.15;G.chain.position.y=(1-q)*2.2;return{yaw:mv(t,[0,-.55],[10.2,.12])+u*.05,pit:.2,d:mv(t,[0,9.4],[10.2,8.4]),ty:1.15}},
 c(t){return{z:mv(t,[0,1],[10.2,1.05]),x:0,y:0,r:0}},
 back(g,t){big(g,'LOAN?',0,-520,920,560,t,10.18,{box:1});},
 front(g,t){if(t<9.05)tile(g,0,-190+mv(t,[0,0],[8.86,-1300]),660,660,t,8.14,{rot:.06,draw(g){g.fillStyle='#fff';g.font='600px Anton';g.textAlign='center';g.fillText('2',0,258)}});if(t<9.05)word(g,'doosra',0,400+mv(t,[0,0],[8.86,-1400]),210,t,8.3);
  if(t<10.2){word(g,'dekho',-260,-640,130,t,8.98,{dx:-160,dy:0});word(g,'zameen',120,-520,190,t,9.28,{color:HI,z:1.8,dy:0});word(g,'par koi',250,-390,120,t,9.7,{dx:160,dy:0})}
  arc(g,[['toh '],['nahi?',HI]],0,240,560,330,PI/2,170,t,10.5,{bot:1,from:1.2,drift:.05});swoosh(g,0,290,560,370,PI*.95,PI*.1,t,10.6)}},
{a:11.28,b:14.88,pose(t){show('podium','col');G.podium.visible=false;const u=t-11.28;G.col.visible=t>12.05;G.lots.forEach(([q,h,i])=>{const p=spr(t-12.12-i*.09,1.8,7);h.scale.set(.36,.36*Math.max(.01,p),.36);q.position.y=.14+(1-eo((t-12.05-i*.05)/.3))*-.6});return{yaw:mv(t,[0,-.9],[12.7,-.45],[13.9,-.7])+u*.07,pit:.52,d:mv(t,[0,11.5],[12.6,10.4]),ty:.5}},
 c(t){return{z:mv(t,[0,1],[13.9,1.04]),x:0,y:0,r:0}},
 back(g,t){big(g,'PERMISSION',0,-470,980,520,t,12.68)},
 front(g,t){if(t<12.2)tile(g,0,-190+mv(t,[0,0],[12.02,-1300]),660,660,t,11.32,{rot:-.06,draw(g){g.fillStyle='#fff';g.font='600px Anton';g.textAlign='center';g.fillText('3',0,258)}});if(t<12.2)word(g,'teesra',0,400+mv(t,[0,0],[12.02,-1400]),210,t,11.5);
  word(g,'colony ki',-200,-770,120,t,12.16,{dx:-160,dy:0});word(g,'woh bhi',-300,400,110,t,13.44,{dx:-160,dy:0});tile(g,70,560,760,230,t,13.88,{rot:-.07,draw(g){g.fillStyle='#fff';g.font='150px Anton';g.textAlign='center';g.fillText('KAAGAZ PAR!',0,57)}})}},
{a:14.88,b:17.1,pose(t){show('podium','plot','cash','key');G.coins.forEach(c=>c.visible=false);G.cash.visible=t>16.1;G.ghost.scale.setScalar(1);G.ghost.position.y=.24;G.cash.position.y=(1-eo((t-16.1)/.3))*2;const k=eo((t-15.95)/.4);G.key.visible=t>15.95;G.key.position.set(.2,.95+.06*Math.sin(t*4),2.1);G.key.scale.setScalar(.95*Math.max(.01,k));G.key.rotation.set(0,(t-15.9)*2.6,.35);return{yaw:mv(t,[0,.45],[15.95,-.25])+(t-14.88)*.05,pit:.24,d:mv(t,[0,8.9],[15.95,8.3]),ty:mv(t,[0,1.5],[15.95,1.2])}},
 c(t){return{z:mv(t,[0,1.02],[15.95,1]),x:0,y:0,r:0}},
 back(g,t){const o=mv(t,[0,0],[15.88,-1500]);[['KHASRA',-330],['LOAN NAHI',0],['PERMISSION',330]].forEach(([n,x],i)=>tile(g,x,-520+o,300,360,t,14.92+i*.13,{r:34,rot:(i-1)*.05,draw(g,a){g.translate(0,-40);tick(g,a-.18,130);g.translate(0,40);g.fillStyle='#fff';g.font='62px Anton';g.textAlign='center';g.fillText(n,0,140)}}));big(g,'BAYANA',0,-440,970,560,t,16.12,{box:1})},
 front(g,t){if(t<15.95)arc(g,[['teeno '],['sahi?',HI]],0,200,560,380,PI/2,165,t,14.95,{bot:1,from:1.2});word(g,'tabhi',-290,-790,130,t,15.9,{dx:-150,dy:0});word(g,'dena!',200,560,210,t,16.46,{dy:0,z:1.9})}},
{a:17.1,b:19.72,pose(t){show('podium','plot');G.ghost.visible=true;G.ghost.scale.setScalar(1);G.ghost.position.y=.24;const u=t-17.1;return{yaw:-.7+u*.28,pit:.28,d:mv(t,[0,8.2],[18.1,9.4]),ty:mv(t,[0,1.1],[18.1,.55])}},
 c(t){return{z:1+.015*(t-17.1),x:0,y:0,r:0}},
 back(g,t){if(t<18.12)big(g,'PLOT',0,-440,920,560,t,17.12);else big(g,'COMMENT',0,-540,930,460,t,18.12,{box:1})},
 front(g,t){if(t<18.12)word(g,'chahiye?',60,520,220,t,17.4,{dy:0,z:1.8});else{word(g,'karo',330,-230,130,t,18.48,{dx:150,dy:0});
  tile(g,0,470,900,190,t,18.3,{r:95,fill:'#fff',draw(g){const n=cl(Math.floor((t-18.95)/.09)+1,0,4);g.fillStyle='#e9ddcc';g.beginPath();g.arc(-355,0,60,0,7);g.fill();g.fillStyle='#8a5a2c';g.beginPath();g.arc(-355,-16,22,0,7);g.arc(-355,46,38,PI,0);g.fill();g.textAlign='left';if(n){g.fillStyle='#22140d';g.font='122px Anton';g.fillText('PLOT'.slice(0,n),-265,48)}else{g.fillStyle='#b3a596';g.font='700 56px InterD';g.fillText('comment likho...',-265,20)}
   if(Math.floor(t*4)%2===0&&n){g.font='122px Anton';g.fillStyle='#ff9205';g.fillRect(-255+g.measureText('PLOT'.slice(0,n)).width,-52,8,104)}const s=t>19.34?1+.35*Math.exp(-(t-19.34)*9):1;g.fillStyle='#ff9205';g.beginPath();g.arc(350,0,66*s,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(326,-30);g.lineTo(384,0);g.lineTo(326,30);g.lineTo(337,0);g.fill()}})}}},
];
const END=19.72,DUR=22.2;let logo;
const A=mk(),AG=A.getContext('2d'),B=mk(),BGc=B.getContext('2d');
function compose(g,s,t){const c=s.c(t),yaw=0;const P=s.pose(t);
 cam.position.set(Math.sin(P.yaw)*Math.cos(P.pit)*P.d,P.ty+Math.sin(P.pit)*P.d,Math.cos(P.yaw)*Math.cos(P.pit)*P.d);cam.lookAt(0,P.ty,0);
 // hero sits a little below centre
 cam.setViewOffset(W,H,0,-190,W,H);R.render(S,cam);
 g.setTransform(1,0,0,1,0,0);g.filter=`blur(${s.bgBlur||5}px)`;const bz=1+(c.z-1)*.5;g.drawImage(BG,W/2-750*bz-P.yaw*150+20,H/2-1150*bz+c.y*.4,1500*bz,2300*bz);g.filter='none';
 const tf=k=>{g.setTransform(1,0,0,1,0,0);g.translate(W/2+c.x*k,H/2+c.y*k);g.rotate(c.r);g.scale(1+(c.z-1)*k,1+(c.z-1)*k)};
 g.save();tf(1);s.back(g,t);g.restore();
 g.setTransform(1,0,0,1,0,0);if(s.heroBlur)g.filter=`blur(${s.heroBlur}px)`;g.drawImage(R.domElement,0,0);g.filter='none';
 g.save();tf(1.4);s.front(g,t);g.restore();g.setTransform(1,0,0,1,0,0)}
const V=mk();{const g=V.getContext('2d');const q=g.createRadialGradient(540,900,500,540,960,1250);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(8,2,0,.5)');g.fillStyle=q;g.fillRect(0,0,W,H)}
function endCard(g,t){const a=t-END;g.setTransform(1,0,0,1,0,0);g.fillStyle='#fefefe';g.fillRect(0,0,W,H);
 const p=eo(a/.5),s=lerp(1.5,1,p)*(1+.012*a);g.save();g.translate(540,800);g.scale(s,s);if(p<.97)g.filter=`blur(${(1-p)*24}px)`;g.drawImage(logo,-450,-360,900,719);g.restore();
 g.save();g.globalCompositeOperation='multiply';g.restore();
 if(a>.35){const q=eo((a-.35)/.4);g.save();g.globalAlpha=q;g.translate(540,1390+(1-q)*80);g.fillStyle='#0d1f4f';g.beginPath();g.roundRect(-400,-78,800,156,78);g.fill();g.fillStyle='#fff';g.font='700 62px InterD';g.textAlign='center';g.fillText('WhatsApp 62612 27048',0,22);g.restore()}
 if(a>.55){const q=eo((a-.55)/.4);g.save();g.globalAlpha=q;g.fillStyle='#a96f10';g.font='700 50px InterD';g.textAlign='center';g.fillText('@wilshirebuildcon',540,1560+(1-q)*50);g.restore()}
}
window.seek=t=>{O.shadowBlur=0;O.shadowColor='transparent';let i=SH.findIndex(s=>t>=s.a&&t<s.b);O.setTransform(1,0,0,1,0,0);O.filter='none';O.globalAlpha=1;
 if(i<0){endCard(O,t)}else{const s=SH[i];compose(AG,s,t);
 // whip at the cut: slide + blur in, blur out
 const ain=t-s.a,ao=s.b-t;const k=i===0?0:Math.pow(1-cl(ain/.17),2),q=(i===SH.length-1||i===0)?0:Math.pow(1-cl(ao/.1),2);const dir=i%2?1:-1;O.fillStyle='#120605';O.fillRect(0,0,W,H);const z=1+k*.35+q*.25;const b=k*20+q*16;if(b>.5)O.filter=`blur(${b}px)`;O.translate(540+dir*k*260-dir*q*160,960);O.scale(z,z);O.drawImage(A,-540,-960);O.setTransform(1,0,0,1,0,0);O.filter='none';O.drawImage(V,0,0);
 O.shadowColor='rgba(0,0,0,.9)';O.shadowBlur=12;O.fillStyle='rgba(255,255,255,.95)';O.font='700 30px InterD';O.textAlign='center';O.fillText('@wilshirebuildcon',540,1752);
 O.font='700 24px InterD';O.shadowColor='rgba(0,0,0,.9)';O.shadowBlur=10;O.fillStyle='rgba(255,255,255,.85)';O.textAlign='center';O.fillText('Aam jaankari. Faisle se pehle vakil se poochein.',540,1800)}
 return 1};
await Promise.all([new FontFace('Anton','url(anton.ttf)').load(),new FontFace('InterD','url(inter.otf)',{weight:'700'}).load()].map(p=>p.then(f=>document.fonts.add(f))));
logo=new Image();logo.src='logo.png';await logo.decode();init();window.seek(0);window.DUR=DUR;window.ready=1;
