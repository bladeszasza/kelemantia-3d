// Az építmények: kőkastélum (200 körül), késő római erőd (375 körül), föld-fa tábor (175–179) és a mai rom.
import * as THREE from 'three';
import {Builder} from './builder.js';
import {FORT,GATES,TOWERS,BLD,CAMP,mx,mz,shoreZ,RIVER} from './plan.js';
import {RS,RC,height,base} from './land.js';
import {rng,lerp,clamp} from './util.js';
const M4=()=>new THREE.Matrix4(),D2R=Math.PI/180;
const W=FORT.W,A=W-FORT.r,WK=FORT.walk;
const ROT={S:0,E:Math.PI/2,N:Math.PI,W:-Math.PI/2};
// oldal menti helyi rendszer: x a fal mentén, +z kifelé, origó a fal középvonala
export function sideM(side,c=0){const m=M4().makeRotationY(ROT[side]);const p={S:[c,0,W],N:[c,0,-W],E:[W,0,c],W:[-W,0,c]}[side];return m.setPosition(...p)}
const WHITE=[1,1,1],STONE=[1,.985,.95],WOOD=[1,.95,.9],DARKW=[.62,.55,.5],CLAY=[1.02,.9,.74],RED=[.62,.13,.08],IRON=[.3,.31,.33],BRONZE=[.86,.6,.26];

// ---------- falak
function curtain(b,{ruin=false}={}){
  const seg=(side,s0,s1)=>{b.M=sideM(side);b.ev=side==='S'?0:1;const flip=side==='N'||side==='E'?-1:1;let a=s0*flip,c=s1*flip;if(a>c)[a,c]=[c,a];
    b.box('masonry',a,-1,-.9,c,WK,.9);b.ev=2;b.tint=STONE;b.box('ashlar',a,WK-.22,.9,c,WK-.02,.99,{bottom:true});b.box('masonry',a,WK,.3,c,WK+1.05,.9);
    const n=Math.max(1,Math.round((c-a)/2.15)),p=(c-a)/n;for(let i=0;i<n;i++){const x=a+(i+.5)*p;b.box('masonry',x-.6,WK+1.05,.3,x+.6,WK+1.72,.9);b.box('ashlar',x-.68,WK+1.72,.24,x+.68,WK+1.86,.96,{bottom:true})}b.tint=WHITE;b.M=null};
  for(const g of GATES){const h=g.pw/2+g.tw-.1;seg(g.side,-A,g.c-h);seg(g.side,g.c+h,A)}
  // ívelt sarkok
  for(const[sx,sz]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const cx=sx*A,cz=sz*A,N=16,a0=Math.atan2(sz,sx)-Math.PI/4;b.ev=sx>0&&sz>0?0:0;
    const P=(d,y,i)=>{const t=a0+i/N*Math.PI/2,R=FORT.r+d;return[cx+Math.cos(t)*R,y,cz+Math.sin(t)*R]};
    const strip=(m,d0,d1,y0,y1,i0=0,i1=N)=>{for(let i=i0;i<i1;i++){const u=[i*1.28*1.02,(i+1)*1.28*1.02],q=[[u[1],y0],[u[0],y0],[u[0],y1],[u[1],y1]];b.quad(m,P(d1,y0,i+1),P(d1,y0,i),P(d1,y1,i),P(d1,y1,i+1),q);b.quad(m,P(d0,y0,i),P(d0,y0,i+1),P(d0,y1,i+1),P(d0,y1,i),[[u[0],y0],[u[1],y0],[u[1],y1],[u[0],y1]]);b.quad(m,P(d1,y1,i+1),P(d1,y1,i),P(d0,y1,i),P(d0,y1,i+1),[[u[1],0],[u[0],0],[u[0],d1-d0],[u[1],d1-d0]])}};
    strip('masonry',-.9,.9,-1,WK);b.ev=2;b.tint=STONE;strip('masonry',.3,.9,WK,WK+1.05);strip('ashlar',.85,.99,WK-.22,WK-.02);
    for(let k=0;k<10;k++){const t=a0+(k+.5)/10*Math.PI/2;b.M=M4().makeRotationY(Math.PI/2-t).setPosition(cx+Math.cos(t)*(FORT.r+.6),0,cz+Math.sin(t)*(FORT.r+.6));b.box('masonry',-.6,WK+1.05,-.3,.6,WK+1.72,.3);b.box('ashlar',-.68,WK+1.72,-.36,.68,WK+1.86,.36,{bottom:true});b.M=null}b.tint=WHITE}}
const win=(at,y=5.7,h=1.35,w=.85)=>({at,w,y0:y,y1:y+h,arch:1});
function shutter(b,ax,f,at,w,y0,y1,out){b.tint=[.78,.42,.3];const t=.05,o=out*.09;for(const s of[-1,1]){const a=at+s*(w/2+w*.27);ax==='x'?b.box('wood',a-w*.24,y0,f+o-t,a+w*.24,y1-w*.3,f+o+t,{bottom:true}):b.box('wood',f+o-t,y0,a-w*.24,f+o+t,y1-w*.3,a+w*.24,{bottom:true})}b.tint=WHITE}
// torony: alul tömör, felül szoba a gyilokjáró szintjén
function tower(b,x0,x1,z0,z1,ye,{doors=[-.3],fw=2,bw=1,ev=1,roof='gable',mat='masonry',pitch=26*D2R,sideWin=true,dy=[WK,WK]}={}){
  b.mid=[(x0+x1)/2,(z0+z1)/2];b.ev=ev;b.box(mat,x0,-1,z0,x1,WK,z1,{col:true});b.ev=2;const th=.55,h=th/2,cx=(x0+x1)/2,w=x1-x0;
  const wx=n=>Array.from({length:n},(_,i)=>cx+(i-(n-1)/2)*w/(n+.35));
  const f=wx(fw).map(a=>win(a,WK+1.9)),k=wx(bw).map(a=>win(a,WK+1.9));
  b.run(mat,'x',z1-h,x0,x1,WK,ye,th,f);b.run(mat,'x',z0+h,x0,x1,WK,ye,th,k);for(const o of f)shutter(b,'x',z1,o.at,o.w,o.y0,o.y1,1);for(const o of k)shutter(b,'x',z0,o.at,o.w,o.y0,o.y1,-1);
  const sd=y=>doors.map(a=>({at:a,w:1.05,y0:y,y1:y+2.05,arch:1,door:1})).concat(sideWin&&z1-z0>6?[win((z0+z1)/2-1.6,WK+1.9)]:[]);
  b.run(mat,'z',x0+h,z0+th,z1-th,WK,ye,th,sd(dy[0]));b.run(mat,'z',x1-h,z0+th,z1-th,WK,ye,th,sd(dy[1]));
  b.mid=null;b.tint=STONE;b.box('ashlar',x0-.07,WK+1.45,z0-.07,x1+.07,WK+1.62,z1+.07,{bottom:true});b.tint=WHITE;
  if(roof==='gable'){const yr=b.roof('z',x0,z0,x1,z1,ye,pitch,{mat:'tile'});b.gable(mat,'x',z1-h,x0,x1,ye,yr-.05,th);b.gable(mat,'x',z0+h,x0,x1,ye,yr-.05,th)}
  else if(roof==='pyr')b.pyramid(x0,z0,x1,z1,ye,(x1-x0)*.34);
  else if(roof==='open')battlement(b,x0,x1,z0,z1,ye)}
function battlement(b,x0,x1,z0,z1,y){b.tint=STONE;b.box('masonry',x0,y,z0,x1,y+.2,z1);const e=(ax,f,a,c)=>{ax==='x'?b.box('masonry',a,y,f-.25,c,y+.75,f+.25):b.box('masonry',f-.25,y,a,f+.25,y+.75,c);const n=Math.round((c-a)/1.7),p=(c-a)/n;for(let i=0;i<n;i++){const s=a+(i+.5)*p;ax==='x'?b.box('masonry',s-.48,y+.75,f-.25,s+.48,y+1.4,f+.25):b.box('masonry',f-.25,y+.75,s-.48,f+.25,y+1.4,s+.48)}};e('x',z1-.25,x0,x1);e('x',z0+.25,x0,x1);e('z',x0+.25,z0,z1);e('z',x1-.25,z0,z1);b.tint=WHITE}

function gate(b,g,{late=false}={}){const p=g.pw/2,F=1.75,B=-6.45,deck=5.05,ye=8.7;b.M=sideM(g.side,g.side==='N'||g.side==='E'?g.c:g.c);
  for(const s of[-1,1]){const x0=s<0?-p-g.tw:p,x1=x0+g.tw;tower(b,x0,x1,B,F,ye,{doors:[-.6],ev:g.ev,dy:s<0?[WK,deck]:[deck,WK]});
    b.ev=2;b.tint=WOOD;for(let i=0;i<6;i++){const xi=s<0?-p-.55-i*.4:p+.55+i*.4;b.box('wood',Math.min(xi,xi-s*.4*-1),WK,-1.5,Math.max(xi,xi+s*.4),deck-(i+.5)*.24,.3)}b.tint=WHITE;b.box('wood',x0+.5,WK,B+.5,x1-.5,WK+.05,F-.5)}
  // kapuház: donga-boltozatos átjáró(k)
  b.ev=g.ev===0?0:1;const sh=new THREE.Shape(),R=g.lw/2,ys=g.lw>3.7?2.35:2.3;sh.moveTo(-p,-.6);let xs=g.lanes;for(const l of xs){sh.lineTo(l-R,-.6);sh.lineTo(l-R,ys);sh.absarc(l,ys,R,Math.PI,0,true);sh.lineTo(l+R,-.6)}sh.lineTo(p,-.6);sh.lineTo(p,deck);sh.lineTo(-p,deck);sh.closePath();
  b.extrude('masonry',sh,5.9,M4().makeTranslation(0,0,-5),14);b.ev=2;b.tint=STONE;
  for(const l of xs){for(const z of[.86,-5.1]){const q=new THREE.Shape();q.absarc(l,ys,R+.45,0,Math.PI,false);q.absarc(l,ys,R,Math.PI,0,true);b.extrude('ashlar',q,.14,M4().makeTranslation(0,0,z),18);for(const s of[-1,1]){const x=l+s*(R+.22);b.box('ashlar',x-.22,0,z,x+.22,ys,z+.14);b.box('ashlar',x-.3,ys-.18,z-.02,x+.3,ys,z+.2,{bottom:true})}}
    if(!(late&&g.id==='N')){b.tint=[.72,.5,.36];for(const s of[-1,1]){const x=l+s*(R-.09);b.box('wood',x-.06,.08,-2.6-R*.98,x+.06,ys+.75,-2.6,{bottom:true});for(const y of[.6,1.7,2.7]){b.tint=IRON;b.box('plain',x-.085,y,-2.6-R*.95,x+.085,y+.09,-2.64);b.tint=[.72,.5,.36]}}b.tint=STONE}}
  // gyilokjáró a kapu fölött
  const edge=[-p,...xs.flatMap(l=>[l-R,l+R]),p];for(let i=0;i<edge.length;i+=2)b.block(edge[i],-5,edge[i+1],.9,-1,4.9);
  for(const[z0,z1]of[[.35,.9],[-5,-4.55]]){b.box('masonry',-p,deck,z0,p,deck+.95,z1,{col:true});const n=Math.max(2,Math.round(g.pw/2.1)),w=g.pw/n;for(let i=0;i<n;i++){const x=-p+(i+.5)*w;b.box('masonry',x-.55,deck+.95,z0,x+.55,deck+1.6,z1);b.box('ashlar',x-.62,deck+1.6,z0-.05,x+.62,deck+1.73,z1+.05,{bottom:true})}}
  b.box('ashlar',-p,deck-.28,.9,p,deck-.08,1.0,{bottom:true});
  if(xs.length>1&&g.id==='S'){b.tint=[1.05,1.02,.96];b.box('render',-1.0,3.55,.9,1.0,4.55,1.02,{bottom:true});{const v=b.tint;b.tint=[1,1,1];b.quad('sign',[-.98,3.57,1.03],[.98,3.57,1.03],[.98,4.53,1.03],[-.98,4.53,1.03],[[0,0],[1,0],[1,1],[0,1]]);b.tint=v}b.tint=[.8,.72,.58];b.box('ashlar',-1.12,3.45,.88,1.12,3.55,1.08,{bottom:true});b.box('ashlar',-1.12,4.55,.88,1.12,4.65,1.08,{bottom:true})}
  b.tint=WHITE;b.ev=g.ev;b.tint=[.8,.77,.7];b.box('ashlar',-p,-.3,-5.2,p,.05,F+.4);b.tint=WHITE;b.ev=2;
  for(const s of[-1,1]){torch(b,s*(p+.55),2.7,F+.12);torch(b,s*(p+.55),2.7,B-.12)}
  for(const s of[-1,1])banner(b,s*(p+g.tw/2),F+.1,WK+1.35);b.M=null}
function torch(b,x,y,z){b.tint=IRON;b.box('plain',x-.05,y-.5,z-.05,x+.05,y,z+.05,{bottom:true});b.tint=[.5,.3,.15];b.cyl('plain',x,y,z,.07,.11,.25,6);b.tint=WHITE;const p=new THREE.Vector3(x,y+.45,z);if(b.M)p.applyMatrix4(b.M);b.torch.push(p)}
function brazier(b,x,z,y=0){b.tint=IRON;for(let i=0;i<3;i++){const a=i*2.09;b.beam('plain',[x+Math.cos(a)*.32,y,z+Math.sin(a)*.32],[x-Math.cos(a)*.08,y+.95,z-Math.sin(a)*.08],.05)}b.cyl('plain',x,y+.85,z,.2,.34,.25,8);b.tint=[.12,.08,.06];b.cyl('plain',x,y+1.02,z,.28,.2,.12,8);b.tint=WHITE;const p=new THREE.Vector3(x,y+1.35,z);if(b.M)p.applyMatrix4(b.M);b.torch.push(p)}
function banner(b,x,z,y){b.tint=DARKW;b.box('wood',x-.75,y+.95,z,x+.75,y+1.03,z+.08,{bottom:true});b.tint=RED;for(let i=0;i<4;i++){const y0=y+.98-i*.36,y1=y+.98-(i+1)*.36,s=.62;b.quad('cloth',[x-s,y1,z+.1],[x+s,y1,z+.1],[x+s,y0,z+.1],[x-s,y0,z+.1],[[(i+1)*.12,0],[(i+1)*.12,1],[i*.12,1],[i*.12,0]])}b.tint=[.95,.72,.25];b.box('plain',x-.62,y-.5,z+.12,x+.62,y-.42,z+.14,{bottom:true});b.tint=WHITE}
function standard(b,x,z,h=3){b.tint=DARKW;b.cyl('wood',x,0,z,.035,.03,h,6);b.tint=BRONZE;for(let i=0;i<4;i++)b.cyl('plain',x,h-1.1-i*.32,z,.13,.13,.05,10);b.box('plain',x-.35,h-.55,z-.03,x+.35,h-.49,z+.03,{bottom:true});b.cyl('plain',x,h,z,.05,.001,.3,6);b.tint=RED;b.quad('cloth',[x-.3,h-1.05,z+.04],[x+.3,h-1.05,z+.04],[x+.3,h-.55,z+.04],[x-.3,h-.55,z+.04],[[.3,0],[.3,1],[0,1],[0,0]]);b.tint=WHITE}

// ---------- belső épületek
const floor=(b,x0,z0,x1,z1,y=.07,m='mud',t=[.9,.84,.76])=>{b.tint=t;b.box(m,x0,-.05,z0,x1,y,z1);b.tint=WHITE};
function frame(b,x0,x1,z,s,h){b.tint=[.5,.4,.33];const n=Math.round((x1-x0)/2.3);for(let i=0;i<=n;i++){const x=lerp(x0+.09,x1-.09,i/n);b.box('wood',x-.09,.0,Math.min(z,z+s*.05),x+.09,h,Math.max(z,z+s*.05))}for(const y of[1.32,h-.16])b.box('wood',x0,y,Math.min(z,z+s*.045),x1,y+.15,Math.max(z,z+s*.045),{bottom:true});b.tint=WHITE}
function bunk(b,x,z,ax='x'){b.tint=[.75,.62,.5];const w=ax==='x'?1.9:.8,d=ax==='x'?.8:1.9;for(const y of[.35,1.25]){b.box('wood',x,y,z,x+w,y+.08,z+d,{bottom:true});const s=b.tint;b.tint=[.86,.78,.6];b.box('plain',x+.05,y+.08,z+.05,x+w-.05,y+.18,z+d-.05);b.tint=RED;b.box('plain',x+w*.4,y+.09,z+.04,x+w-.05,y+.2,z+d-.04);b.tint=s}for(const[a,c]of[[0,0],[w-.07,0],[0,d-.07],[w-.07,d-.07]])b.box('wood',x+a,.0,z+c,x+a+.07,1.7,z+c+.07);b.tint=WHITE}
function row(b,o,r){const{x0,z0,x1,z1}=o,two=o.kind==='row2',h=2.9,th=.45,E=o.ev;b.ev=E;floor(b,x0,z0,x1,z1);
  const cut=o.cuts.map(mx),ed=[x0+th,...cut,x1-th],mid=two?mz(o.mid):null,N=[],S=[];const rooms=ed.slice(0,-1).map((a,i)=>[a,ed[i+1]]);
  for(const[a,c]of rooms){const m=(a+c)/2,w=c-a,D={at:m-(w>4?.7:0),w:1,y0:0,y1:2.05},V=[{at:m+(w>4?.95:.0),w:.7,y0:1.5,y1:2.2}];if(two){N.push(D);S.push({...D});if(w>4){N.push(V[0]);S.push({...V[0]})}}else{const d=o.door==='n'?N:S,q=o.door==='n'?S:N;d.push(D);if(w>4)d.push(V[0]);q.push({at:m,w:.7,y0:1.5,y1:2.2})}}
  const m='plaster';b.run(m,'x',z0+th/2,x0,x1,0,h,th,N);b.run(m,'x',z1-th/2,x0,x1,0,h,th,S);b.run(m,'z',x0+th/2,z0+th,z1-th,0,h,th);b.run(m,'z',x1-th/2,z0+th,z1-th,0,h,th);
  for(const c of cut)b.run(m,'z',c,z0+th,z1-th,0,h-.15,.28);if(two)b.run(m,'x',mid,x0+th,x1-th,0,h,.3);
  if(o.kind!=='hut'&&o.id.startsWith('barakk')){const f=b.ev;b.ev=2;rooms.forEach(([a,c],i)=>{if(c-a<3)return;const put=(z,back)=>{bunk(b,a+.25,z);if(c-a>4.6)bunk(b,c-2.15,z);b.tint=[.42,.34,.28];if(i%2)b.cyl('plain',(a+c)/2+.7,.05,z+(back?1.6:-1),.38,.34,.12,9);b.tint=WHITE};if(two){put(mid-1.1,0);put(mid+.25,1)}else put(o.door==='n'?z1-th-.95:z0+th+.1,o.door!=='n')});b.ev=f}
  if(o.id.startsWith('barakk')&&(o.frame||o.porch)){b.ev=2;frame(b,x0,x1,z0,-1,h);frame(b,x0,x1,z1,1,h)}
  b.ev=2;const pt=(two?25:27)*D2R,yr=b.roof('x',x0,z0,x1,z1,h,pt,{mat:'roof_tile'});b.gable('roof_plaster','z',x0+th/2,z0,z1,h,yr-.06,th);b.gable('roof_plaster','z',x1-th/2,z0,z1,h,yr-.06,th);
  if(o.porch){const n=o.door==='n',zf=n?z0-1.75:z1+1.75,zi=n?z0-.5:z1+.5,y=h-.5*Math.tan(pt)-.06,yo=y-.42;b.tint=[.62,.5,.4];const k=Math.round((x1-x0)/2.9);for(let i=0;i<=k;i++){const x=lerp(x0+.15,x1-.15,i/k);b.box('wood',x-.08,0,zf-.08,x+.08,yo-.02,zf+.08);b.block(x-.08,zf-.08,x+.08,zf+.08,0,2)}b.box('roof_wood',x0,yo-.12,zf-.07,x1,yo+.03,zf+.07,{bottom:true});b.tint=WHITE;
    n?b.slope([x1+.3,yo,zf-.25],[x0-.3,yo,zf-.25],[x0-.3,y,zi],[x1+.3,y,zi],{mat:'roof_tile'}):b.slope([x0-.3,yo,zf+.25],[x1+.3,yo,zf+.25],[x1+.3,y,zi],[x0-.3,y,zi],{mat:'roof_tile'})}}
function hall(b,o,r){const{x0,z0,x1,z1}=o,H=o.kind==='horreum',hut=o.kind==='hut',h=hut?2.7:H?5:o.h,th=hut?.45:.75,m=hut?'plaster':'masonry';b.ev=o.ev;floor(b,x0,z0,x1,z1,H?.35:.08,H?'wood':'mud',H?[.8,.75,.68]:[.9,.84,.76]);
  const n=Math.max(2,Math.round((x1-x0)/4.6)),W1=[];for(let i=0;i<n;i++)W1.push(hut?{at:lerp(x0,x1,(i+.5)/n),w:.8,y0:1.4,y1:2.1}:{at:lerp(x0,x1,(i+.5)/n),w:.42,y0:h-1.6,y1:h-.65});
  const z=(z0+z1)/2;const dW=[{at:hut?z:z-(H?3:0),w:hut?1.1:2.1,y0:0,y1:hut?2.05:3,arch:!hut}];if(H)dW.push({at:z+3,w:2.1,y0:0,y1:3,arch:1});
  b.run(m,'x',z0+th/2,x0,x1,0,h,th,W1);b.run(m,'x',z1-th/2,x0,x1,0,h,th,hut?W1.concat():W1);b.run(m,'z',x0+th/2,z0+th,z1-th,0,h,th,dW.map(q=>({...q})));b.run(m,'z',x1-th/2,z0+th,z1-th,0,h,th,hut?[]:dW);
  if(!hut){b.ev=2;b.tint=STONE;for(let i=0;i<=n;i++){const x=lerp(x0+.4,x1-.4,i/n);b.box('masonry',x-.4,-.2,z0-.55,x+.4,h-1,z0);b.box('masonry',x-.4,-.2,z1,x+.4,h-1,z1+.55)}b.tint=WHITE}
  if(o.posts){b.ev=o.ev;for(const p of o.posts){const x=mx(p);b.tint=[.95,.92,.85];b.box('ashlar',x-.42,0,z-.42,x+.42,.75,z+.42,{col:true});b.tint=[.62,.5,.4];b.box('wood',x-.16,.75,z-.16,x+.16,h+1.7,z+.16)}b.tint=WHITE}
  b.ev=2;if(!hut)for(let i=0;i<n*3;i++){const s=r()<.5?-1:1,x=lerp(x0+2.2,x1-2.2,r()),zz=z+s*(z1-z0)/2-s*(1.5+r()*1.2);r()<.6?sacks(b,x,zz,r):amphora(b,x,zz,r,.35)}
  const yr=b.roof('x',x0,z0,x1,z1,h,24*D2R,{mat:'roof_tile'});b.gable('roof_'+m,'z',x0+th/2,z0,z1,h,yr-.06,th);b.gable('roof_'+m,'z',x1-th/2,z0,z1,h,yr-.06,th)}
function longb(b,o,r){const{x0,z0,x1,z1}=o,h=3.5,th=.6,c=mx(430);b.ev=o.ev;floor(b,x0,z0,x1,z1);const n=Math.round((z1-z0)/5.2),ops=[],op2=[];for(let i=0;i<n;i++){const a=lerp(z0,z1,(i+.5)/n);if(i%3===1){ops.push({at:a,w:1.9,y0:0,y1:2.5});op2.push({at:a+1.2,w:1.7,y0:0,y1:2.4})}else{ops.push({at:a,w:.8,y0:1.9,y1:2.6});op2.push({at:a,w:.8,y0:1.9,y1:2.6})}}
  b.run('plaster','z',x0+th/2,z0,z1,0,h,th,ops);b.run('plaster','z',x1-th/2,z0,z1,0,h,th,op2);b.run('plaster','x',z0+th/2,x0+th,x1-th,0,h,th);b.run('plaster','x',z1-th/2,x0+th,x1-th,0,h,th);b.run('plaster','z',c,z0+th,z1-th,0,h+1.6,.4,[{at:(z0+z1)/2,w:1.4,y0:0,y1:2.2}]);
  b.ev=2;b.tint=[.66,.54,.42];for(let z=z0+3;z<z1-2;z+=2.6){b.box('wood',x0+th,.0,z,x0+2.6,1.35,z+.08);b.box('wood',x1-2.6,.0,z,x1-th,1.35,z+.08)}b.tint=[.86,.72,.4];for(let z=z0+2;z<z1-2;z+=3.4)b.box('thatch',c+.25,.05,z,c+.8,.45,z+2.2);b.tint=WHITE;
  const yr=b.roof('z',x0,z0,x1,z1,h,25*D2R,{mat:'roof_tile'});b.gable('roof_plaster','x',z0+th/2,x0,x1,h,yr-.06,th);b.gable('roof_plaster','x',z1-th/2,x0,x1,h,yr-.06,th)}
function column(b,x,z,h,r=.3){b.tint=[1.05,1.02,.96];b.box('ashlar',x-r*1.35,0,z-r*1.35,x+r*1.35,.22,z+r*1.35);b.cyl('render',x,.22,z,r*1.15,r*1.1,.12,14);b.cyl('render',x,.34,z,r,r*.84,h-.72,14,{top:false});b.cyl('render',x,h-.38,z,r*.9,r*1.25,.16,14);b.box('ashlar',x-r*1.35,h-.22,z-r*1.35,x+r*1.35,h,z+r*1.35,{bottom:true});b.tint=WHITE;b.block(x-r,z-r,x+r,z+r,0,h)}
function principia(b,o,r){const{x0,z0,x1,z1}=o,th=.75,za=mz(341.5),zb=mz(361.5),ha=4.3,hn=8.1,P='plaster';b.ev=o.ev;floor(b,x0,z0,x1,z1,.1,'render',[.86,.62,.5]);
  const xc=[186,250,314.5,334.5,354.5].map(mx),xs=[188,215.5,267].map(mx);const wv=(n,a,c,y,h,w=.8)=>Array.from({length:n},(_,i)=>({at:lerp(a,c,(i+.5)/n),w,y0:y,y1:y+h,arch:1}));
  b.run(P,'x',z0+th/2,x0,x1,0,ha,th,wv(12,x0,x1,1.7,1.4));b.run(P,'x',z1-th/2,x0,x1,0,ha,th,wv(12,x0,x1,1.7,1.4));
  const zin=[{at:mx(260),w:1.4,y0:0,y1:2.6,arch:1},{at:mx(325),w:1.2,y0:0,y1:2.5,arch:1},{at:mx(345),w:1.2,y0:0,y1:2.5,arch:1},{at:mx(364),w:1.2,y0:0,y1:2.5,arch:1},{at:mx(200),w:1.4,y0:0,y1:2.6,arch:1}];
  const up=wv(14,x0,x1,6,1.25);b.run(P,'x',za,x0,x1,0,5.6,.6,zin);b.run(P,'x',zb,x0,x1,0,5.6,.6,zin.map(q=>({...q})));b.ev=2;b.run(P,'x',za,x0,x1,5.6,hn,.6,up);b.run(P,'x',zb,x0,x1,5.6,hn,.6,up.map(q=>({...q})));b.ev=o.ev;
  const zm=(za+zb)/2;b.run(P,'z',x0+th/2,z0,z1,0,ha,th,[{at:zm,w:1.6,y0:0,y1:2.8,arch:1}]);b.run(P,'z',x1-th/2,z0,z1,0,ha,th,[{at:zm,w:2.6,y0:0,y1:3.7,arch:1},{at:(z0+za)/2,w:.9,y0:1.7,y1:3.1,arch:1},{at:(zb+z1)/2,w:.9,y0:1.7,y1:3.1,arch:1}]);
  for(const x of xc)b.run(P,'z',x,z0+th,za-.3,0,ha,.4);for(const x of xs)b.run(P,'z',x,zb+.3,z1-th,0,ha,.4);
  b.ev=2;b.run(P,'z',x0+th/2,za,zb,ha,hn,th,[win(zm,5.6,1.4,1)]);b.run(P,'z',x1-th/2,za,zb,ha,hn,th,[win(zm-1.5,5.7,1.4,.9),win(zm+1.5,5.7,1.4,.9)]);
  // tetők: kiemelt főhajó, félnyeregtetős mellékhajók
  const y=b.roof('x',x0,za-.3,x1,zb+.3,hn,24*D2R,{mat:'roof_tile',og:.5});for(const f of[x0+th/2,x1-th/2])b.gable('roof_plaster','z',f,za-.3,zb+.3,hn,y-.06,th);
  b.slope([x0-.4,ha-.2,z1+.5],[x1+.4,ha-.2,z1+.5],[x1+.4,5.75,zb+.3],[x0-.4,5.75,zb+.3],{mat:'roof_tile'});b.slope([x1+.4,ha-.2,z0-.5],[x0-.4,ha-.2,z0-.5],[x0-.4,5.75,za-.3],[x1+.4,5.75,za-.3],{mat:'roof_tile'});
  for(const f of[x0+.2,x1-.2])for(const[a,c]of[[z1,zb+.3],[z0,za-.3]]){b.quad('roof_plaster',[f,ha,a],[f,ha,c],[f,5.7,c],[f,ha+.02,a],[[a,ha],[c,ha],[c,5.7],[a,ha]],[f<0&&f===x0+.2?-1:1,0,0]);b.quad('roof_plaster',[f,ha,c],[f,ha,a],[f,ha+.02,a],[f,5.7,c],[[c,ha],[a,ha],[a,ha],[c,5.7]],[1,0,0])}
  // oszlopos előcsarnok a főút felé
  const px=x1+3;for(const dz of[-3.6,-1.35,1.35,3.6])column(b,px,zm+dz,4.4);b.tint=[1.02,1,.94];b.box('render',x1,4.4,zm-4.1,px+.45,4.9,zm+4.1,{bottom:true});b.tint=WHITE;const yp=b.roof('x',x1-.2,zm-4.1,px+.45,zm+4.1,4.9,22*D2R,{ov:.3,og:.25});b.gable('render','z',px+.2,zm-4.1,zm+4.1,4.9,yp-.05,.3);b.tint=[.92,.9,.84];b.box('ashlar',x1,-.1,zm-4.6,px+.9,.12,zm+4.6);b.box('ashlar',px+.9,-.1,zm-4.6,px+1.3,.03,zm+4.6);b.tint=WHITE;
  // szentély jelvényekkel
  b.tint=[.95,.9,.8];b.box('ashlar',mx(268),.1,zm-1.6,mx(268)+2.2,.7,zm+1.6,{col:true});b.tint=WHITE;b.with({M:M4().makeTranslation(0,.6,0)},()=>{for(let i=-1;i<=1;i++)standard(b,mx(268)+1,zm+i*1.05,3.1)});
  b.tint=[1,.96,.88];b.box('ashlar',mx(300),.1,zm-.35,mx(300)+.7,1.15,zm+.35,{col:true});b.box('ashlar',mx(300)-.08,1.15,zm-.43,mx(300)+.78,1.27,zm+.43,{bottom:true});b.tint=WHITE;
  // északi toldalék
  const ax0=mx(199),ax1=mx(222),az0=mz(307),az1=z0;b.ev=o.ev;floor(b,ax0,az0,ax1,az1);b.run(P,'x',az0+.25,ax0,ax1,0,2.8,.5,[{at:(ax0+ax1)/2,w:1,y0:0,y1:2.05}]);b.run(P,'z',ax0+.25,az0,az1,0,2.8,.5);b.run(P,'z',ax1-.25,az0,az1,0,2.8,.5);
  for(const dz of[-1,1])brazier(b,px+1.8,zm+dz*3.4);}
function baths(b,o,r){const{x0,z0,x1,z1}=o,th=.75,P='plaster';b.ev=o.ev;floor(b,x0,z0,x1,z1,.12,'render',[.82,.5,.4]);
  const zA=mz(518.5),zB=mz(554.5),xm=mx(615.5);const body=(X0,Z0,X1,Z1,h,ax,win,doors=[])=>{b.ev=o.ev;b.mid=[(X0+X1)/2,(Z0+Z1)/2];const n=Math.max(1,Math.round((X1-X0)/4)),w=k=>Array.from({length:n},(_,i)=>({at:lerp(X0,X1,(i+.5)/n),w:win,y0:h-2.1,y1:h-.7,arch:1}));
    b.run(P,'x',Z0+th/2,X0,X1,0,h,th,w().concat(doors.filter(d=>d[0]==='n').map(d=>({at:d[1],w:1.1,y0:0,y1:2.2,arch:1}))).filter((q,i,a)=>!a.some((s,j)=>j>i&&Math.abs(s.at-q.at)<1.2)));b.run(P,'x',Z1-th/2,X0,X1,0,h,th,w().concat(doors.filter(d=>d[0]==='s').map(d=>({at:d[1],w:1.1,y0:0,y1:2.2,arch:1}))).filter((q,i,a)=>!a.some((s,j)=>j>i&&Math.abs(s.at-q.at)<1.2)));
    b.run(P,'z',X0+th/2,Z0+th,Z1-th,0,h,th);b.run(P,'z',X1-th/2,Z0+th,Z1-th,0,h,th);b.ev=2;const yr=b.roof(ax,X0,Z0,X1,Z1,h,25*D2R,{mat:'roof_tile',ov:.35});if(ax==='x'){b.gable('roof_plaster','z',X0+th/2,Z0,Z1,h,yr-.06,th);b.gable('roof_plaster','z',X1-th/2,Z0,Z1,h,yr-.06,th)}else{b.gable('roof_plaster','x',Z0+th/2,X0,X1,h,yr-.06,th);b.gable('roof_plaster','x',Z1-th/2,X0,X1,h,yr-.06,th)}};
  body(x0,z0,x1,zA+.35,4.1,'x',.7,[['n',mx(606)],['s',mx(603)]]);body(x0,zA,x1,zB+.35,5.5,'x',.95,[['s',mx(603)]]);body(x0,zB,xm+1.6,z1,6.2,'z',1);body(xm+.8,zB+.4,x1,z1-.4,4.5,'z',.7);
  // apszis
  const ax=x0,az=(mz(557)+mz(578))/2,R=(mz(578)-mz(557))/2+.4;b.M=M4().makeTranslation(ax,0,az);b.ev=o.ev;const n=9;for(let i=0;i<n;i++){const a=Math.PI/2+i/n*Math.PI,c=Math.PI/2+(i+1)/n*Math.PI,p=(t,q)=>[Math.cos(t)*q,Math.sin(t)*q],A0=p(a,R),C=p(c,R);b.quad(P,[A0[0],0,A0[1]],[C[0],0,C[1]],[C[0],4.6,C[1]],[A0[0],4.6,A0[1]].map((v,k)=>v),[[i*1.1,0],[i*1.1+1.1,0],[i*1.1+1.1,4.6],[i*1.1,4.6]]);b.ev=2;const e0=p(a,R+.35),e1=p(c,R+.35);b.slope([e1[0],4.5,e1[1]],[e0[0],4.5,e0[1]],[0,6,0],[0,6,0],{ribs:false,mat:'roof_tile'});b.ev=o.ev}b.block(-R,-R*.8,0,R*.8,0,5);b.M=null;
  // medence, kazánkémény
  b.ev=2;b.tint=[.95,.9,.84];const bx=mx(594),bz=mz(563);b.box('render',bx,.1,bz,bx+4.6,.75,bz+7.2);b.tint=[.22,.42,.42];b.box('plain',bx+.35,.75,bz+.35,bx+4.25,.78,bz+6.85);b.tint=[.7,.4,.3];b.box('masonry',x1-1.6,0,z1-.2,x1-.2,7.4,z1+1.1,{col:true});b.tint=WHITE;b.smoke.push([x1-.9,7.6,z1+.45,1.1]);
  logs(b,x1-6,z1+1,r);logs(b,x1-9,z1+1.1,r)}

// ---------- apró tárgyak
function sacks(b,x,z,r){b.tint=[.8+r()*.1,.7+r()*.08,.5];for(const[a,c,y]of[[0,0,0],[.75,.1,0],[.35,.05,.42]]){b.cyl('plain',x+a,y+.08,z+c,.36,.3,.2,8,{top:false});b.cyl('plain',x+a,y+.28,z+c,.3,.13,.2,8)}b.tint=WHITE}
export function amphora(b,x,z,r,y=0,s=1){const t=.85+r()*.25;b.tint=[.78*t,.5*t,.33*t];let Y=y;const p=[[.03,0],[.1,.12],[.2,.4],[.22,.62],[.15,.8],[.065,.88],[.06,1.05],[.09,1.1]];for(let i=0;i<p.length-1;i++)b.cyl('plain',x,y+p[i][1]*s,z,p[i][0]*s,p[i+1][0]*s,(p[i+1][1]-p[i][1])*s,8,{top:i===p.length-2});for(const q of[-1,1])b.beam('plain',[x+q*.07*s,y+1.02*s,z],[x+q*.19*s,y+.78*s,z],.03);b.tint=WHITE}
function barrel(b,x,z,r,y=0){b.tint=[.78,.62,.46];b.cyl('wood',x,y,z,.3,.38,.45,10,{top:false});b.cyl('wood',x,y+.45,z,.38,.3,.45,10);b.tint=IRON;for(const h of[.14,.34,.56,.76])b.cyl('plain',x,y+h,z,.345+(h>.2&&h<.7?.03:0),.345+(h>.2&&h<.7?.03:0),.045,10,{top:false});b.tint=WHITE;b.block(x-.3,z-.3,x+.3,z+.3,y,y+.9)}
function crate(b,x,z,s=.8,y=0){b.tint=[.9,.8,.66];b.box('wood',x-s/2,y,z-s/2,x+s/2,y+s*.8,z+s/2,{col:true});b.tint=WHITE}
function logs(b,x,z,r){b.tint=[.72,.58,.44];for(let j=0;j<4;j++)for(let i=0;i<7-j;i++){const X=x+i*.32+j*.16;b.with({M:M4().makeRotationX(Math.PI/2).setPosition(X,.16+j*.28,z)},()=>b.cyl('wood',0,0,0,.15,.15,1.7,7))}b.tint=WHITE;b.block(x-.2,z,x+2.2,z+1.7,0,1)}
function cart(b,x,z,a){b.with({M:M4().makeRotationY(a).setPosition(x,0,z)},()=>{b.tint=[.8,.68,.54];b.box('wood',-1.3,.75,-.7,1.3,.85,.7,{bottom:true});for(const s of[-1,1])b.box('wood',-1.3,.85,s*.68-.04,1.3,1.3,s*.68+.04);b.box('wood',-1.3,.85,-.7,-1.22,1.3,.7);b.beam('wood',[1.3,.78,0],[3.2,.35,0],.1);for(const s of[-1,1]){b.with({M:b.M.clone().multiply(M4().makeRotationX(Math.PI/2).setPosition(0,.62,s*.86-.05))},()=>{b.cyl('wood',0,0,0,.62,.62,.09,16);b.tint=IRON;b.cyl('plain',0,-.005,0,.64,.64,.1,16,{top:false});b.cyl('plain',0,-.05,0,.1,.1,.2,8);b.tint=[.8,.68,.54]})}b.tint=[.85,.75,.55];b.cyl('plain',-.5,.85,.1,.4,.25,.5,8);b.cyl('plain',.4,.85,-.1,.42,.22,.5,8);b.tint=WHITE;b.block(-1.4,-1,1.4,1,0,1.4)})}
function oven(b,x,z,a){b.with({M:M4().makeRotationY(a).setPosition(x,0,z)},()=>{b.ev=0;b.tint=[.82,.5,.38];b.box('masonry',-1.5,-.1,-1.5,1.5,.5,1.6,{col:true});b.tint=[.98,.82,.64];const g=new THREE.SphereGeometry(1.35,18,9,0,Math.PI*2,0,Math.PI/2);b.geom('mud',g,{M:M4().makeTranslation(0,.5,0),uv:3});b.tint=[.09,.06,.05];const s=new THREE.Shape();s.moveTo(-.4,0);s.lineTo(-.4,.25);s.absarc(0,.25,.4,Math.PI,0,true);s.lineTo(.4,0);b.extrude('plain',s,.06,M4().makeTranslation(0,.5,1.32),8);b.tint=[.9,.62,.46];const q=new THREE.Shape();q.absarc(0,.25,.56,0,Math.PI,false);q.absarc(0,.25,.4,Math.PI,0,true);b.extrude('masonry',q,.3,M4().makeTranslation(0,.5,1.1),8);b.tint=WHITE;b.ev=2;
    b.tint=[.62,.5,.4];for(const[X,Z]of[[-2,-1.9],[2,-1.9],[-2,2.4],[2,2.4]]){b.box('wood',X-.08,0,Z-.08,X+.08,2.7,Z+.08)}b.tint=WHITE;b.slope([2.4,2.6,-2.3],[-2.4,2.6,-2.3],[-2.4,3.5,.25],[2.4,3.5,.25],{mat:'roof_tile'});b.slope([-2.4,2.6,2.8],[2.4,2.6,2.8],[2.4,3.5,.25],[-2.4,3.5,.25],{mat:'roof_tile'});
    const p=new THREE.Vector3(0,3.4,.6).applyMatrix4(b.M);b.smoke.push([p.x,p.y,p.z,.8]);const g2=new THREE.Vector3(0,.95,1.75).applyMatrix4(b.M);b.glow.push(g2)});b.ev=1}
function well(b,x,z,ev=0,roof=true){b.ev=ev;b.tint=[.98,.95,.88];const n=14,R=.95;for(let i=0;i<n;i++){const a=i/n*Math.PI*2;const Q=M4().makeRotationY(-a).setPosition(x+Math.cos(a)*R,0,z+Math.sin(a)*R);if(b.M)Q.premultiply(b.M);b.with({M:Q},()=>b.box('ashlar',-.16,-.2,-.24,.16,.8,.24))}b.tint=[.03,.04,.04];b.cyl('plain',x,.05,z,R-.12,R-.12,.12,n);b.tint=WHITE;b.block(x-1.1,z-1.1,x+1.1,z+1.1,0,1);b.ev=2;if(roof){b.tint=[.62,.5,.4];for(const s of[-1,1])b.box('wood',x+s*1.25-.08,0,z-.08,x+s*1.25+.08,2.4,z+.08);b.with({M:M4().makeRotationZ(-Math.PI/2).setPosition(x-1.25,1.75,z)},()=>b.cyl('wood',0,0,0,.11,.11,2.5,8));b.tint=[.85,.76,.6];b.box('plain',x-.02,.5,z-.02,x+.02,1.75,z+.02);b.tint=WHITE;b.roof('x',x-1.5,z-.7,x+1.5,z+.7,2.4,26*D2R,{ov:.25,og:.1})}b.ev=1}
function hay(b,x,z,r){b.tint=[1.05,.95,.62];b.cyl('thatch',x,0,z,1.5,1.7,1.2,12,{top:false});b.cyl('thatch',x,1.2,z,1.7,.2,1.6,12);b.tint=WHITE;b.block(x-1.4,z-1.4,x+1.4,z+1.4,0,2)}
function tent(b,x,z,a=0){b.with({M:M4().makeRotationY(a).setPosition(x,0,z)},()=>{b.tint=[.86,.66,.44];const L=1.75,w=1.55,h=1.75;for(const s of[-1,1])b.quad('render',s>0?[w,.35,L]:[-w,.35,-L],s>0?[w,.35,-L]:[-w,.35,L],s>0?[0,h,-L]:[0,h,L],s>0?[0,h,L]:[0,h,-L],[[0,0],[3.5,0],[3.5,2],[0,2]]);for(const s of[-1,1])b.quad('render',s>0?[w,0,L]:[-w,0,-L],s>0?[w,0,-L]:[-w,0,L],s>0?[w,.35,-L]:[-w,.35,L],s>0?[w,.35,L]:[-w,.35,-L],[[0,0],[3.5,0],[3.5,.4],[0,.4]]);b.tri('render',[w,0,-L],[-w,0,-L],[0,h,-L],[[0,0],[3,0],[1.5,2]]);b.tri('render',[-w,0,L],[-.3,0,L],[0,h,L],[[0,0],[1,0],[1.5,2]]);b.tri('render',[.3,0,L],[w,0,L],[0,h,L],[[2,0],[3,0],[1.5,2]]);b.tint=[.08,.06,.05];b.tri('plain',[-.32,0,L-.05],[.32,0,L-.05],[0,h-.1,L-.05],[[0,0],[1,0],[.5,1]]);b.tint=WHITE;b.block(-w,-L,w,L,0,1.6)})}
function boat(b,x,y,z,a,L=8,w=2.6,c=[.7,.56,.42]){const Q=M4().makeRotationY(a).setPosition(x,y,z);if(b.M)Q.premultiply(b.M);b.with({M:Q},()=>{b.tint=c;const n=10,S=[];for(let i=0;i<=n;i++){const t=i/n*2-1,f=Math.pow(1-Math.pow(Math.abs(t),2.6),.6);S.push({X:t*L/2,w:Math.max(.04,f*w/2),y0:.0+.55*Math.pow(Math.abs(t),3),y1:.95+.65*Math.pow(Math.abs(t),3)})}
    for(let i=0;i<n;i++){const p=S[i],q=S[i+1];for(const s of[-1,1]){const A0=[p.X,p.y1,s*p.w],B=[q.X,q.y1,s*q.w],C=[q.X,q.y0,s*q.w*.62],D=[p.X,p.y0,s*p.w*.62];const uv=[[p.y1,p.X],[q.y1,q.X],[q.y0,q.X],[p.y0,p.X]];s>0?b.quad('wood',D,C,B,A0,[uv[3],uv[2],uv[1],uv[0]]):b.quad('wood',A0,B,C,D,uv)}b.quad('wood',[p.X,.42,p.w*.8],[q.X,.42,q.w*.8],[q.X,.42,-q.w*.8],[p.X,.42,-p.w*.8],[[p.w,p.X],[q.w,q.X],[-q.w,q.X],[-p.w,p.X]])}b.tint=WHITE})}
// hajóhíd a délnyugati sarokhoz: feltevés (Gyulai R. 19. századi megfigyelése és a SAV rekonstrukciós rajza alapján)
export const BRIDGE={x0:-98.5,z0:136,x1:-128,z1:0};BRIDGE.z1=shoreZ(-128)+RIVER+4;
function bridge(b,r){b.ev=2;const{x0,z0,x1,z1}=BRIDGE,L=Math.hypot(x1-x0,z1-z0),a=Math.atan2(x1-x0,z1-z0),y=-.55;
  b.with({M:M4().makeRotationY(a).setPosition(x0,0,z0)},()=>{b.tint=[.86,.74,.6];for(let s=-6;s<L+6;s+=12){const e=Math.min(s+12,L+6);b.box('wood',-1.9,y,s,1.9,y+.16,e,{bottom:true})}b.tint=[.7,.58,.46];for(const s of[-1,1]){b.box('wood',s*1.85-.05,y+.95,-4,s*1.85+.05,y+1.05,L+4,{bottom:true});for(let q=-4;q<L+4;q+=3)b.box('wood',s*1.85-.05,y,q-.05,s*1.85+.05,y+1,q+.05)}
    for(let s=14;s<L-10;s+=9.6)boat(b,0,-2.75,s,0,9.5,3,[.62+r()*.12,.5+r()*.08,.38]);
    b.tint=WHITE;for(const s of[-7,L+7]){const g=base(s<0?x0:x1,s<0?z0-7:z1+7);b.with({M:b.M.clone().multiply(M4().makeTranslation(0,g+.2,s))},()=>{for(const q of[-1,1]){b.box('masonry',q*4-1.7,-1.5,-2,q*4+1.7,6,2);b.pyramid(q*4-1.7,-2,q*4+1.7,2,6,1.4)}b.box('masonry',-2.4,3.7,-1.2,2.4,5.2,1.2,{bottom:true})})}})}
// Brigetio legiotábora a túlparton: vázlatos háttér (430 x 540 m)
function brigetio(b,r){b.ev=2;b.tint=[.95,.92,.86];const X0=-215,X1=215,Z0=760,Z1=1300,y=4.2;for(const[a,c,d,e]of[[X0,Z0,X1,Z0+2],[X0,Z1,X1,Z1+2],[X0,Z0,X0+2,Z1],[X1-2,Z0,X1,Z1]])b.box('masonry',a,y-2,c,d,y+6,e);for(let i=0;i<9;i++){const x=lerp(X0,X1,i/8);b.box('masonry',x-3,y-2,Z0-1,x+3,y+9.5,Z0+5);b.pyramid(x-3,Z0-1,x+3,Z0+5,y+9.5,2)}
  b.tint=WHITE;for(let j=0;j<11;j++)for(let i=0;i<8;i++){if(j===5&&(i===3||i===4))continue;const x=X0+14+i*51,z=Z0+26+j*45;b.box('render',x,y,z,x+44,y+4,z+12);b.box('render',x,y,z+16,x+44,y+4,z+28);b.roof('x',x,z,x+44,z+12,y+4,.45,{ribs:false});b.roof('x',x,z+16,x+44,z+28,y+4,.45,{ribs:false})}
  b.box('render',-38,y,Z0+250,38,y+9,Z0+300);b.roof('x',-38,Z0+250,38,Z0+300,y+9,.4,{ribs:false});
  for(let i=0;i<46;i++){const x=(r()<.5?-1:1)*(235+r()*330),z=Z0-110+r()*430,w=9+r()*10,d=7+r()*6;b.box('render',x,y-2,z,x+w,y+3.4,z+d);b.roof('x',x,z,x+w,z+d,y+3.4,.45,{ribs:false})}}
function palisadeWall(b){ // zárófal a délnyugati saroktól a Dunáig (ásatással igazolt nyomvonal)
  b.ev=0;b.beamWall=1;const p=[[-83.5,84.5],[-98.5,131]],L=Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1]),a=Math.atan2(p[1][0]-p[0][0],p[1][1]-p[0][1]);b.with({M:M4().makeRotationY(a).setPosition(p[0][0],0,p[0][1])},()=>{b.box('masonry',-.6,-2,0,.6,2.9,L);b.ev=2;const n=22;for(let i=0;i<n;i++)b.box('masonry',-.6,2.9,(i+.2)*L/n,.6,3.5,(i+.75)*L/n)});for(let i=0;i<24;i++){const t=(i+.5)/24;b.block(p[0][0]+(p[1][0]-p[0][0])*t-.9,p[0][1]+(p[1][1]-p[0][1])*t-1.1,p[0][0]+(p[1][0]-p[0][0])*t+.9,p[0][1]+(p[1][1]-p[0][1])*t+1.1,-3,3)}}

// ---------- késő római átépítés
const cornerM=(sx,sz)=>{const s=Math.SQRT1_2,q=(FORT.r)*s;return M4().makeRotationY(Math.atan2(sx,sz)).setPosition(sx*(A+q),0,sz*(A+q))};
function fan(b,sx,sz){b.M=cornerM(sx,sz);b.ev=0;const P=[[-2.7,-1.2],[-4.1,2.6],[-5.6,5.6]];for(let i=0;i<=10;i++){const t=Math.PI-i/10*Math.PI;P.push([Math.cos(t)*5.7,6+Math.sin(t)*4.1])}P.push([5.6,5.6],[4.1,2.6],[2.7,-1.2]);const H=8.2;b.prism('masonry',P,-3,WK);b.ev=2;b.prism('masonry',P,WK,H);b.tint=STONE;crown(b,P.slice(1,-1),H);b.tint=WHITE;
  b.nocol=true;for(const[x,z]of[[0,9.9],[-4.6,8],[4.6,8]]){b.tint=[.07,.06,.05];b.box('plain',x-.25,5.6,z-.3,x+.25,6.8,z+.25)}b.tint=WHITE;b.nocol=false;b.block(-5.5,0,5.5,10,-4,9);b.M=null}
function crown(b,P,H){for(let i=0;i<P.length-1;i++){const[ax,az]=P[i],[cx,cz]=P[i+1],L=Math.hypot(cx-ax,cz-az),a=Math.atan2(cx-ax,cz-az);b.with({M:b.M.clone().multiply(M4().makeRotationY(a).setPosition(ax,0,az))},()=>{b.box('masonry',-.02,H,0,.5,H+.75,L);const n=Math.max(1,Math.round(L/1.75));for(let k=0;k<n;k++)b.box('masonry',-.02,H+.75,(k+.22)*L/n,.5,H+1.4,(k+.8)*L/n)})}}
function lateNorth(b){const g=GATES[1],p=g.pw/2;b.M=sideM('N');for(const s of[-1,1]){const c=s*(p+g.tw/2),R=g.tw/2,P=[[c-R,1.4],[c-R,9.15-R]];for(let i=1;i<10;i++){const t=Math.PI-i/10*Math.PI;P.push([c+Math.cos(t)*R,9.15-R+Math.sin(t)*R])}P.push([c+R,9.15-R],[c+R,1.4]);b.ev=0;b.prism('masonry',P,-3,WK);b.ev=2;b.prism('masonry',P,WK,8);b.tint=STONE;crown(b,P,8);b.tint=[.07,.06,.05];b.box('plain',c-.25,5.4,9,c+.25,6.6,9.22);b.tint=WHITE;b.block(c-R,1,c+R,9,-4,9)}
  // Valentinianus: elfalazott északi kapu
  b.ev=0;b.tint=[.9,.88,.86];b.box('masonry',-p-g.tw/2,-2,7.4,p+g.tw/2,5.2,8.9,{col:true});b.ev=2;for(let i=0;i<6;i++){const x=-5+i*2;b.box('masonry',x-.5,5.2,8.3,x+.5,5.9,8.9)}b.ev=0;b.box('masonry',-g.lw/2-.05,-.5,-1.6,g.lw/2+.05,4.3,-.4,{col:true});b.tint=WHITE;b.M=null}

const WALLS=[[1.04,1.01,.95],[1.04,.95,.82],[.98,.96,.92],[1.05,.90,.74],[1.03,.97,.88],[1.02,.93,.86],[.97,.97,.95]];
// ---------- teljes korszakok
function interior(b,era){const r=rng(17);for(const o of BLD){if(era==='keso'&&(o.id==='barakk4'))continue;b.mid=[(o.x0+o.x1)/2,(o.z0+o.z1)/2];b.wall=WALLS[BLD.indexOf(o)*5%WALLS.length];({row,row2:row,hall,horreum:hall,hut:hall,long:longb,principia,baths})[o.kind](b,o,r)}
  b.mid=null;b.wall=null;b.ev=2;oven(b,-66,65,-Math.PI/2);oven(b,-60.5,72.5,Math.PI);well(b,-78.5,46.8);well(b,30,28,1);
  for(let i=0;i<7;i++){barrel(b,-58+i*.85-(i%2)*.2,60+(i%3)*.5,r)}for(let i=0;i<10;i++)amphora(b,20.5+(i%5)*.42,-66+Math.floor(i/5)*.5+(r()-.5)*.1,r);for(let i=0;i<9;i++)crate(b,18.5+(i%3)*.95,-43.8+Math.floor(i/3)*.9-1.4,.8,i===4?.66:0);
  cart(b,8,-6.5,.2);cart(b,17.6,-52,1.4);cart(b,-14,8+6,3.3);cart(b,45,18,2.2);for(const[x,z]of[[22,20],[26,24],[22.5,44]])hay(b,x,z,r);logs(b,34,22,r);logs(b,44,-3.5+20,r);logs(b,-26,70,r);
  for(const[x,z]of[[-9.8,-13.3],[4.5,1.5],[-10,40],[17,38],[-10,-40],[55,-9],[-3.6,70]])brazier(b,x,z);
  for(let i=0;i<6;i++)barrel(b,58.5+(i%3)*.9,36+Math.floor(i/3)*.9,r);
  // lópányva, gyakorlócövekek
  b.tint=[.7,.56,.42];for(let i=0;i<7;i++)b.box('wood',27+i*3-.08,0,54-.08,27+i*3+.08,1.3,54+.08);b.box('wood',27,1.1,53.95,45,1.2,54.05,{bottom:true});for(let i=0;i<5;i++)b.cyl('wood',24+i*3.5,0,66,.13,.11,1.8,7);b.tint=WHITE}
function harbour(b,r){b.ev=2;const X=24,Z=shoreZ(24);b.tint=[.84,.72,.58];b.box('wood',X-3,-1.1,Z-8,X+3,-.9,Z+15,{bottom:true});for(let i=0;i<5;i++)for(const s of[-1,1])b.cyl('wood',X+s*2.8,-6,Z-4+i*4.5,.17,.15,6,7);b.tint=WHITE;for(let i=0;i<6;i++)barrel(b,X-1.8+(i%3)*.85,Z-1+Math.floor(i/3)*.85,r,-.9);crate(b,X+1.6,Z+3,.9,-.9);crate(b,X+1.7,Z+4.2,.8,-.9);for(let i=0;i<6;i++)amphora(b,X-2+(i%3)*.4,Z+6+Math.floor(i/3)*.4,r,-.9);boat(b,X+6.5,-2.75,Z+8,Math.PI/2+.05,13,3.4);boat(b,X-6,-2.75,Z+6,Math.PI/2-.1,9,2.6)}
const newB=()=>{const b=new Builder();b.smoke=[];b.glow=[];b.fire=[];return b};
export function stoneFort(era){const b=newB(),r=rng(4),late=era==='keso';curtain(b);
  for(const g of GATES)gate(b,g,{late});
  for(const[s,c]of TOWERS){b.M=sideM(s,c);tower(b,-2.3,2.3,-4.5,.9,7.5,{doors:[-.3],fw:1,bw:1,roof:'pyr',ev:s==='S'?0:1});b.M=null}
  for(const[sx,sz]of[[-1,-1],[1,-1],[1,1],[-1,1]]){b.M=cornerM(sx,sz);b.nocol=true;tower(b,-2.7,2.7,-4.9,.9,late?8.4:7.8,{doors:[-.55],fw:1,bw:1,roof:'pyr',ev:0});b.nocol=false;b.block(-1.8,-4.4,1.8,.4,-1,3.4);b.M=null}
  if(late){fan(b,-1,-1);fan(b,1,-1);fan(b,-1,1);lateNorth(b)}
  interior(b,era);bridge(b,r);palisadeWall(b);brigetio(b,r);harbour(b,r);b.ev=1;return b}

export function timberCamp(){const b=newB(),r=rng(6),R=RC,S=new THREE.Matrix4().set(1,0,0,CAMP.cx, 0,1,0,0, -CAMP.shear,0,1,CAMP.cz, 0,0,0,1);
  // cölöpfal
  b.ev=1;let s=0;const ps=R.path(.3);ps.forEach((p,i)=>{const along=Math.abs(p.nz)>.95?p.X:p.Z;if((p.nx===0||p.nz===0)&&Math.abs(along)<2.6)return;const[x,z]=R.world(p,-.1),t=.7+r()*.25;b.tint=[t,t*.9,t*.8];const c=(i%14)<8,h=c?2.05:1.25;b.cyl('wood',x,2.1,z,.15,.13,h-.18+r()*.06,5,{top:false});b.cyl('wood',x,2.1+h-.18,z,.13,.01,.26,5,{top:false})});
  b.tint=[.7,.58,.46];const pp=R.path(3);for(let i=0;i<pp.length;i++){const p=pp[i],q=pp[(i+1)%pp.length];const al=Math.abs(p.nz)>.95?p.X:p.Z,a2=Math.abs(p.nz)>.95?q.X:q.Z;if((p.nx===0||p.nz===0)&&(Math.abs(al)<3||Math.abs(a2)<3))continue;for(const y of[2.75,3.25]){const A0=R.world(p,-.3),B=R.world(q,-.3);b.beam('wood',[A0[0],y,A0[1]],[B[0],y,B[1]],.09,.14)}}
  // fakapuk toronnyal
  b.tint=[.78,.65,.52];b.ev=2;for(const[X,Z,a]of[[0,-CAMP.az,Math.PI],[0,CAMP.az,0],[CAMP.ax,0,Math.PI/2],[-CAMP.ax,0,-Math.PI/2]]){const x=X+CAMP.cx,z=Z+CAMP.cz-CAMP.shear*X;b.with({M:M4().makeRotationY(a).setPosition(x,0,z)},()=>{for(const q of[-1,1]){const x0=q<0?-6:2.4,x1=x0+3.6;for(const X of[x0+.15,x1-.15])for(const Z of[-3.3,.4])b.box('wood',X-.15,0,Z-.15,X+.15,7.4,Z+.15,{col:true});b.box('wood',x0,5,-3.5,x1,5.15,.6,{bottom:true});for(const y of[5.5,6.0])for(const Z of[-3.4,.5])b.box('wood',x0,y,Z-.05,x1,y+.28,Z+.05,{bottom:true});for(const y of[5.5,6])for(const X of[x0+.05,x1-.05])b.box('wood',X-.05,y,-3.4,X+.05,y+.28,.5,{bottom:true});for(const Z of[-3.3,.4]){b.beam('wood',[x0+.15,2.4,Z],[x1-.15,4.9,Z],.13);b.beam('wood',[x1-.15,2.4,Z],[x0+.15,4.9,Z],.13)}const yr=b.roof('z',x0,-3.4,x1,.5,7.4,.6,{mat:'roof_thatch',ribs:false,ov:.35})}
      b.box('wood',-2.5,3.7,-1.6,2.5,3.85,.5,{bottom:true});b.box('wood',-2.5,3.85,.35,2.5,4.8,.45);for(const q of[-1,1])b.with({M:b.M.clone().multiply(M4().makeRotationY(q*1.2).setPosition(q*2.35,0,-.4))},()=>b.box('wood',q<0?0:-2.2,.1,-.06,q<0?2.2:0,3.4,.06));torch(b,-2.45,2.6,.75);torch(b,2.45,2.6,.75);
      b.tint=[.86,.74,.6];if(a===Math.PI){b.ev=0;b.box('wood',-2,-.05,3.5,2,.12,20.5,{bottom:true});for(const Z of[7,16])for(const X of[-1.6,1.6])b.box('wood',X-.12,-2.6,Z-.12,X+.12,0,Z+.12);b.ev=2}b.tint=[.78,.65,.52]})}
  // 11 vályogtégla barakk, nádtetővel
  b.M=S;for(let i=0;i<11;i++){const x=-78+15.6*i-2,z0=54-22,z1=z0+46,x0=x-5.8,x1=x+5.8,h=2.7,th=.75;b.ev=0;b.mid=[x,(z0+z1)/2];const v=.94+r()*.1;b.tint=[.95*v,.87*v,.76*v];
    const W1=[],W2=[];for(let k=0;k<3;k++){const a=lerp(z0,z1,(k+.5)/3);W1.push({at:a,w:.95,y0:0,y1:2},{at:a+3.6,w:.6,y0:1.5,y1:2.05});W2.push({at:a,w:.95,y0:0,y1:2},{at:a-3.6,w:.6,y0:1.5,y1:2.05})}
    const T=b.tint;b.run('mud','z',x0+th/2,z0,z1,0,h,th,W1);b.run('mud','z',x1-th/2,z0,z1,0,h,th,W2);b.run('mud','x',z0+th/2,x0+th,x1-th,0,h,th);b.run('mud','x',z1-th/2,x0+th,x1-th,0,h,th);b.run('mud','z',x,z0+th,z1-th,0,h,.5);for(let k=1;k<3;k++)b.run('mud','x',lerp(z0,z1,k/3),x0+th,x1-th,0,h-.2,.3);
    floor(b,x0,z0,x1,z1,.07,'mud',[.85,.76,.64]);b.ev=2;for(let k=0;k<3;k++)for(const q of[-1,1])for(let j=0;j<3;j++)bunk(b,q<0?x-1.2:x+.4,lerp(z0,z1,k/3)+1.2+j*3.6,'z');b.tint=T;const yr=b.roof('z',x0,z0,x1,z1,h,34*D2R,{mat:'roof_thatch',ribs:false,ov:.7,og:.5});b.roof('z',x0+.2,z0+.2,x1-.2,z1-.2,h-.25,34*D2R,{mat:'roof_thatch',ribs:false,ov:.8,og:.55});b.gable('roof_mud','x',z0+th/2,x0,x1,h,yr-.2,th);b.gable('roof_mud','x',z1-th/2,x0,x1,h,yr-.2,th);b.tint=WHITE;
    for(let k=0;k<4;k++){const dx=(r()-.5)*7,p=new THREE.Vector3(x+dx,h+4.1-Math.abs(dx)*.67+r()*.4,lerp(z0+3,z1-3,(k+.5)/4)).applyMatrix4(S);b.fire.push(p)}}
  b.mid=null;b.ev=2;for(let i=0;i<5;i++)for(let j=0;j<4;j++)if(r()<.92)tent(b,-62+i*6,-58+j*8,(j%2)*Math.PI);b.M=null;
  b.tint=[.7,.56,.42];for(let i=0;i<9;i++)b.box('wood',30+i*4-.08,0,-8.08,30+i*4+.08,1.3,-7.92);b.box('wood',30,1.05,-8.05,62,1.17,-7.95,{bottom:true});b.tint=WHITE;for(const[x,z]of[[70,-10],[74,-6],[69,-4]])hay(b,x,z,r);cart(b,12,20,.5);cart(b,52,8,2);logs(b,24,26,r);logs(b,28,26.3,r);for(const[x,z]of[[-4,36],[8,36],[-40,38],[50,30],[-46,-8],[4,-46]])brazier(b,x,z);well(b,20,8,2);
  for(let i=0;i<6;i++)barrel(b,16+(i%3)*.9,34+Math.floor(i/3)*.9,r);harbour(b,r);brigetio(b,r);return b}

export function ruins(){const b=newB(),r=rng(8),Y=.88;const low=(side,a,c,h,ev=0,d0=-.9,d1=.9)=>{b.M=sideM(side).multiply(M4().makeTranslation(0,Y-.4,0));b.ev=ev;const n=Math.max(1,Math.round((c-a)/3));for(let i=0;i<n;i++){const y=h+(r()-.5)*.12;b.box('masonry',lerp(a,c,i/n),-.6,d0,lerp(a,c,(i+1)/n),y+.4,d1,{col:true})}b.M=null};
  b.tint=[1.06,1.05,1.02];low('S',-A,-10.4,.45);low('S',15,A,.45);
  for(const[sx,sz]of[[1,1],[-1,1]]){const N=14,a0=Math.atan2(sz,sx)-Math.PI/4;for(let i=0;i<N;i++){const t=a0+(i+.5)/N*Math.PI/2;b.M=M4().makeRotationY(Math.PI/2-t).setPosition(sx*A+Math.cos(t)*FORT.r,Y-.4,sz*A+Math.sin(t)*FORT.r);b.box('masonry',-.8,-.6,-.9,.8,.85+(r()-.5)*.1,.9,{col:true})}b.M=null}
  const foot=(M,x0,x1,z0,z1,h=.5,t=.8)=>{b.M=M.clone().multiply(M4().makeTranslation(0,Y-.4,0));for(const q of[[x0,z0,x1,z0+t],[x0,z1-t,x1,z1],[x0,z0+t,x0+t,z1-t],[x1-t,z0+t,x1,z1-t]])b.box('masonry',q[0],-.6,q[1],q[2],h+.4,q[3],{col:true});b.M=null};
  for(const[s,c]of TOWERS)if(s==='S')foot(sideM(s,c),-2.3,2.3,-4.5,-.9);for(const[sx,sz]of[[-1,-1],[1,-1],[1,1],[-1,1]])foot(cornerM(sx,sz),-2.7,2.7,-4.9,.9);
  const G=GATES[0],p=G.pw/2;foot(sideM('S',G.c),-p-G.tw,-p,-6.45,1.75,.75,1);foot(sideM('S',G.c),p,p+G.tw,-6.45,1.75,.75,1);b.M=sideM('S',G.c).multiply(M4().makeTranslation(0,Y-.4,0));b.box('masonry',-1,-.6,-5,1,1.1,.9,{col:true});
  // acélsziluett a déli kapunál (a mai helyszín jellegzetes eleme)
  b.ev=9;b.tint=[.17,.14,.12];const T=.11,bm=(a,c)=>b.beam('plain',a,c,T);for(const s of[-1,1]){const x0=s<0?-p-G.tw+.3:p+.3,x1=x0+G.tw-.6,z0=-6,z1=1.3,h=5.6,c=(x0+x1)/2;for(const x of[x0,x1])for(const z of[z0,z1])bm([x,.9,z],[x,h,z]);for(const y of[3.9,h]){bm([x0,y,z0],[x1,y,z0]);bm([x0,y,z1],[x1,y,z1]);bm([x0,y,z0],[x0,y,z1]);bm([x1,y,z0],[x1,y,z1])}for(const z of[z0,z1]){bm([x0,h,z],[c,h+1.5,z]);bm([x1,h,z],[c,h+1.5,z])}bm([c,h+1.5,z0],[c,h+1.5,z1]);const w0=s<0?x0-9:x1,w1=s<0?x0:x1+9;bm([w0,3.4,.6],[w1,3.4,.6]);bm([w0,4.2,.6],[w1,4.2,.6]);bm([s<0?w0:w1,.9,.6],[s<0?w0:w1,4.2,.6])}
  bm([-p,3.9,.6],[p,3.9,.6]);bm([-p,4.7,.6],[p,4.7,.6]);for(const l of G.lanes)for(let i=0;i<12;i++){const a=i/12*Math.PI,c=(i+1)/12*Math.PI,R=G.lw/2;bm([l+Math.cos(a)*R,2.1+Math.sin(a)*R*.8,.6],[l+Math.cos(c)*R,2.1+Math.sin(c)*R*.8,.6])}for(const l of G.lanes)for(const s of[-1,1])bm([l+s*G.lw/2,.6,.6],[l+s*G.lw/2,2.1,.6]);b.M=null;
  // északi kapu és sarkok késő római toldásai alapfalként
  b.tint=[1.06,1.05,1.02];b.ev=0;const N=GATES[1],q=N.pw/2;foot(sideM('N'),-q-N.tw,-q,-6.45,1.75,.5);foot(sideM('N'),q,q+N.tw,-6.45,1.75,.5);
  const chain=(M,P,h=.45)=>{b.M=M.clone().multiply(M4().makeTranslation(0,Y-.6,0));for(let i=0;i<P.length-1;i++){const[ax,az]=P[i],[cx,cz]=P[i+1],L=Math.hypot(cx-ax,cz-az);b.with({M:b.M.clone().multiply(M4().makeRotationY(Math.atan2(cx-ax,cz-az)).setPosition(ax,0,az))},()=>b.box('masonry',-.1,-.8,-.05,.9,h+.5+(r()-.5)*.08,L+.05,{col:true}))}b.M=null};
  for(const s of[-1,1]){const c=s*(q+N.tw/2),R=N.tw/2,P=[[c-R,1.4],[c-R,9.15-R]];for(let i=1;i<8;i++){const t=Math.PI-i/8*Math.PI;P.push([c+Math.cos(t)*R,9.15-R+Math.sin(t)*R])}P.push([c+R,9.15-R],[c+R,1.4]);chain(sideM('N'),P)}
  for(const[sx,sz]of[[-1,-1],[1,-1],[-1,1]]){const P=[[-2.7,.8],[-4.1,2.6],[-5.6,5.6]];for(let i=0;i<=8;i++){const t=Math.PI-i/8*Math.PI;P.push([Math.cos(t)*5.7,6+Math.sin(t)*4.1])}P.push([5.6,5.6],[4.1,2.6],[2.7,.8]);chain(cornerM(sx,sz),P)}
  // délnyugati barakk alapfalai
  const o=BLD.find(k=>k.id==='barakk4'),w=.5,wl=(x0,z0,x1,z1)=>b.box('masonry',x0,Y-1,z0,x1,Y+.28,z1,{col:true});wl(o.x0,o.z0,o.x1,o.z0+w);wl(o.x0,o.z1-w,o.x1,o.z1);wl(o.x0,o.z0+w,o.x0+w,o.z1-w);for(const c of o.cuts)wl(mx(c)-.2,o.z0+w,mx(c)+.2,o.z1-w);wl(o.x0+w,mz(o.mid)-.2,o.x1,mz(o.mid)+.2);
  b.with({M:M4().makeTranslation(0,Y,0)},()=>{well(b,-78.5,46.8,0,false)});
  b.ev=9;const board=(x,z,a)=>{b.with({M:M4().makeRotationY(a).setPosition(x,height(x,z,'ma'),z)},()=>{b.tint=[.95,.94,.9];b.box('plain',-.6,.9,-.05,.6,1.75,.05,{bottom:true});b.tint=[.09,.17,.15];b.box('plain',-.55,.95,.05,.55,1.7,.055);b.tint=[.62,.22,.15];b.box('plain',-.48,1.08,.055,-.04,1.56,.06);b.tint=[.85,.84,.78];b.box('plain',.04,1.5,.055,.48,1.58,.06);b.tint=[.6,.62,.57];for(let i=0;i<5;i++)b.box('plain',.04,1.4-i*.075,.055,.48-(i%3)*.05,1.425-i*.075,.06);b.tint=[.3,.32,.3];b.box('plain',-.5,0,-.04,-.42,.9,.04);b.box('plain',.42,0,-.04,.5,.9,.04);b.tint=WHITE;b.block(-.6,-.2,.6,.2,0,2)})};
  board(12,97,0);board(-8,-78,Math.PI);board(-46,60,0);board(-79,-70,2.2);board(5,8,.4);
  b.tint=[.9,.9,.9];b.cyl('plain',0,Y,0,.07,.05,9,8);b.tint=[.1,.25,.62];b.quad('cloth',[0,Y+7.3,0],[2.7,Y+7.3,0],[2.7,Y+9,0],[0,Y+9,0],[[0,0],[1,0],[1,1],[0,1]]);b.tint=WHITE;b.block(-.2,-.2,.2,.2,0,9);
  return b}
