// Minden textúra kódból készül: nincs külső kép, így bárhol (offline is) működik.
import * as THREE from 'three';
import {rng,fbm,clamp} from './util.js';
const cv=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
export function paint(size,metres,draw,{seed=1,grain=.1,gh=.1,bump=3,normal=true}={}){
  const C=cv(size),H=cv(size),c=C.getContext('2d',{willReadFrequently:true}),h=H.getContext('2d',{willReadFrequently:true});
  h.fillStyle='#808080';h.fillRect(0,0,size,size);draw(c,h,rng(seed),size);
  const ci=c.getImageData(0,0,size,size),hd=h.getImageData(0,0,size,size).data,n=fbm(size,16,4,seed+7),m=fbm(size,3,3,seed+9);
  const hh=new Float32Array(size*size),D=ci.data;
  for(let i=0;i<hh.length;i++){const f=1+(n[i]-.5)*2.4*grain+(m[i]-.5)*2*grain;D[i*4]*=f;D[i*4+1]*=f;D[i*4+2]*=f;hh[i]=hd[i*4]/255+(n[i]-.5)*gh}
  c.putImageData(ci,0,0);
  const o={map:tex(C,metres,true)};
  if(normal){const N=cv(size),nc=N.getContext('2d'),ni=nc.createImageData(size,size),nd=ni.data,s=size;
    for(let y=0;y<s;y++)for(let x=0;x<s;x++){const i=y*s+x,dx=(hh[y*s+(x+1)%s]-hh[y*s+(x+s-1)%s])*bump,dy=(hh[((y+1)%s)*s+x]-hh[((y+s-1)%s)*s+x])*bump,l=1/Math.hypot(dx,dy,1);
      nd[i*4]=(-dx*l*.5+.5)*255;nd[i*4+1]=(dy*l*.5+.5)*255;nd[i*4+2]=(l*.5+.5)*255;nd[i*4+3]=255}
    nc.putImageData(ni,0,0);o.normalMap=tex(N,metres,false)}
  return o}
export function tex(c,metres=1,srgb=true,wrap=true){const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;
  if(wrap){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/metres,1/metres)}t.anisotropy=8;return t}
// átlátszó pixelek színének kitöltése, hogy a lombnak ne legyen fekete szegélye
export function bleed(c,rgb){const w=c.width,h=c.height,s=c.getContext('2d').getImageData(0,0,w,h).data,d=new Uint8Array(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,j=((h-1-y)*w+x)*4,a=s[i+3];if(a<20){d[j]=rgb[0];d[j+1]=rgb[1];d[j+2]=rgb[2];d[j+3]=0}else{d[j]=s[i];d[j+1]=s[i+1];d[j+2]=s[i+2];d[j+3]=Math.min(255,a*1.4)}}
  const t=new THREE.DataTexture(d,w,h,THREE.RGBAFormat);t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=4;t.needsUpdate=true;return t}
const hsl=(h,s,l,a=1)=>`hsla(${h},${s}%,${l}%,${a})`;
const wrapDraw=(S,x,y,r,f)=>{for(const ox of[0,-S,S])for(const oy of[0,-S,S])if(x+ox>-r&&x+ox<S+r&&y+oy>-r&&y+oy<S+r)f(x+ox,y+oy)};

function stones(c,h,r,S,{rows,mortar,hue,sat,l0,l1,wmin,wmax,gap,round}){
  c.fillStyle=mortar;c.fillRect(0,0,S,S);h.fillStyle='#383838';h.fillRect(0,0,S,S);
  let y=0;const hs=[];let sum=0;for(let i=0;i<rows;i++){const v=.75+r()*.5;hs.push(v);sum+=v}
  for(let i=0;i<rows;i++){const rh=hs[i]/sum*S;let x=-r()*S*.12;const x0=x;
    while(x<x0+S-1){let w=S*(wmin+r()*(wmax-wmin));if(x0+S-(x+w)<S*wmin)w=x0+S-x;
      const hu=hue+(r()-.5)*14,sa=sat*(.6+r()*.7),li=l0+r()*(l1-l0),g=gap*(.7+r()*.7),hi=130+r()*110;
      for(const o of[0,S]){const X=x+o+g/2,Y=y+g/2,W=w-g,HH=rh-g;if(X>S||X+W<0)continue;
        c.fillStyle=hsl(hu,sa,li);c.beginPath();c.roundRect(X,Y,W,HH,round);c.fill();
        c.fillStyle=hsl(hu,sa,li+7,.5);c.beginPath();c.roundRect(X+1,Y+1,W-3,HH*.35,round);c.fill();
        c.fillStyle=hsl(hu-8,sa,li-14,.35);c.fillRect(X+2,Y+HH*.8,W-4,HH*.2);
        h.fillStyle=`rgb(${hi*.72},0,0)`;h.beginPath();h.roundRect(X,Y,W,HH,round);h.fill();
        h.fillStyle=`rgb(${hi},0,0)`;h.beginPath();h.roundRect(X+3,Y+3,W-6,HH-6,round);h.fill()}
      x+=w}
    y+=rh}}

export function makeTextures(){
  const T={};
  T.masonry=paint(1024,3.6,(c,h,r,S)=>stones(c,h,r,S,{rows:15,mortar:'#b9ae98',hue:41,sat:20,l0:58,l1:76,wmin:.055,wmax:.13,gap:6,round:7}),{seed:3,grain:.13,gh:.22,bump:3.2});
  T.ashlar=paint(512,2.4,(c,h,r,S)=>stones(c,h,r,S,{rows:5,mortar:'#a69b86',hue:42,sat:20,l0:68,l1:80,wmin:.22,wmax:.42,gap:5,round:4}),{seed:5,grain:.1,gh:.12,bump:2.5});
  T.plaster=paint(512,4,(c,h,r,S)=>{c.fillStyle='#e9e2d2';c.fillRect(0,0,S,S);
    for(let i=0;i<60;i++)wrapDraw(S,r()*S,r()*S,90,(x,y)=>{const g=c.createRadialGradient(x,y,0,x,y,80);const d=i%2;g.addColorStop(0,d?'rgba(180,160,128,.10)':'rgba(255,252,244,.16)');g.addColorStop(1,'rgba(200,180,150,0)');c.fillStyle=g;c.fillRect(x-80,y-80,160,160)});
    c.strokeStyle='rgba(120,100,75,.22)';for(let i=0;i<9;i++){let x=r()*S,y=r()*S;c.beginPath();c.moveTo(x,y);for(let k=0;k<7;k++){x+=(r()-.5)*40;y+=r()*24;c.lineTo(x,y)}c.stroke()}},{seed:11,grain:.055,gh:.2,bump:1.6});
  // tegula: 5 lap x 5 sor, egy lap ~42 cm
  {const C=cv(512,256),c=C.getContext('2d'),r=rng(3);c.fillStyle='#d8cfbb';c.fillRect(0,0,512,256);for(let i=0;i<900;i++){c.fillStyle=`rgba(${r()<.5?'120,108,86':'250,244,230'},${r()*.14})`;c.fillRect(r()*512,r()*256,2+r()*14,1+r()*5)}c.strokeStyle='rgba(90,78,58,.6)';c.lineWidth=4;c.strokeRect(16,16,480,224);c.textAlign='center';c.textBaseline='middle';c.font='104px Marcellus,Georgia,serif';const w='LEG I AD';c.fillStyle='rgba(255,250,238,.7)';c.fillText(w,258,136,440);c.fillStyle='#8c2a1c';c.fillText(w,256,133,440);T.sign=tex(C,1,true,false)}
  T.tile=paint(512,2.1,(c,h,r,S)=>{const n=5,q=S/n;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const X=i*q,Y=j*q,L=41+r()*14,H0=16+(r()-.5)*9;
      c.fillStyle=hsl(H0,36+r()*13,L);c.fillRect(X,Y,q,q);
      let g=c.createLinearGradient(0,Y,0,Y+q);g.addColorStop(0,'rgba(20,6,2,.62)');g.addColorStop(.14,'rgba(40,12,5,.12)');g.addColorStop(.8,'rgba(255,190,140,.05)');g.addColorStop(1,'rgba(255,205,160,.20)');c.fillStyle=g;c.fillRect(X,Y,q,q);
      if(r()<.3){c.fillStyle=`rgba(70,72,48,${.12+r()*.18})`;c.beginPath();c.ellipse(X+r()*q,Y+r()*q,q*.3,q*.18,0,0,7);c.fill()}
      g=h.createLinearGradient(0,Y,0,Y+q);g.addColorStop(0,'#303030');g.addColorStop(.12,'#606060');g.addColorStop(1,'#c8c8c8');h.fillStyle=g;h.fillRect(X,Y,q,q)}},{seed:21,grain:.13,gh:.08,bump:3});
  T.wood=paint(512,1.6,(c,h,r,S)=>{const n=8,q=S/n;for(let i=0;i<n;i++){c.fillStyle=hsl(28+r()*7,17+r()*9,34+r()*10);c.fillRect(i*q,0,q,S);h.fillStyle='#a0a0a0';h.fillRect(i*q+2,0,q-4,S);h.fillStyle='#202020';h.fillRect(i*q-1,0,3,S);
      for(let k=0;k<26;k++){const x=i*q+4+r()*(q-8);c.strokeStyle=`rgba(${r()<.5?'25,14,6':'190,150,105'},${.1+r()*.2})`;c.lineWidth=.6+r()*1.4;c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+(r()-.5)*7,S*.3,x+(r()-.5)*7,S*.7,x,S);c.stroke();h.strokeStyle='rgba(40,40,40,.35)';h.beginPath();h.moveTo(x,0);h.lineTo(x,S);h.stroke()}
      c.fillStyle='rgba(12,7,3,.75)';c.fillRect(i*q-1,0,2.5,S)}},{seed:31,grain:.1,gh:.08,bump:2.4});
  T.thatch=paint(512,2.4,(c,h,r,S)=>{c.fillStyle='#a19272';c.fillRect(0,0,S,S);for(let i=0;i<9000;i++){const x=r()*S,y=r()*S,l=14+r()*34,L=r();const f=(X,Y)=>{c.strokeStyle=hsl(35+r()*9,15+r()*14,40+L*34,.5);c.lineWidth=1+r();c.beginPath();c.moveTo(X,Y);c.lineTo(X+(r()-.5)*13,Y+l);c.stroke();h.strokeStyle=`rgba(${60+L*190|0},0,0,.55)`;h.lineWidth=1.4;h.beginPath();h.moveTo(X,Y);h.lineTo(X,Y+l);h.stroke()};f(x,y);if(y+l>S)f(x,y-S)}
    for(let k=0;k<3;k++){const Y=k*S/3,g=c.createLinearGradient(0,Y,0,Y+34);g.addColorStop(0,'rgba(30,20,6,.2)');g.addColorStop(1,'rgba(30,20,6,0)');c.fillStyle=g;c.fillRect(0,Y,S,34)}},{seed:41,grain:.1,gh:.1,bump:2.6});
  T.mud=paint(512,2.6,(c,h,r,S)=>{stones(c,h,r,S,{rows:16,mortar:'#b39a76',hue:33,sat:27,l0:55,l1:65,wmin:.15,wmax:.17,gap:5,round:3});for(let i=0;i<46;i++)wrapDraw(S,r()*S,r()*S,80,(x,y)=>{c.fillStyle='rgba(190,164,126,.55)';c.beginPath();c.ellipse(x,y,30+r()*40,20+r()*26,r()*3,0,7);c.fill();h.fillStyle='rgba(150,0,0,.6)';h.beginPath();h.ellipse(x,y,34,24,0,0,7);h.fill()})},{seed:51,grain:.12,gh:.2,bump:2.2});
  T.grass=paint(1024,5,(c,h,r,S)=>{c.fillStyle='#636b3a';c.fillRect(0,0,S,S);for(let i=0;i<26000;i++){const x=r()*S,y=r()*S,a=r()*6.3,l=5+r()*11,L=r();const dx=Math.cos(a)*l,dy=Math.sin(a)*l;wrapDraw(S,x,y,14,(X,Y)=>{c.strokeStyle=hsl(L>.8?46:64+r()*24,L>.8?32:27,25+L*29,.6);c.lineWidth=1+r()*1.2;c.beginPath();c.moveTo(X,Y);c.lineTo(X+dx,Y+dy);c.stroke();})}},{seed:61,grain:.16,normal:false});
  T.dirt=paint(512,3.4,(c,h,r,S)=>{c.fillStyle='#a08a66';c.fillRect(0,0,S,S);for(let i=0;i<2600;i++)wrapDraw(S,r()*S,r()*S,8,(x,y)=>{c.fillStyle=hsl(36+r()*8,16+r()*14,36+r()*34,.5);c.beginPath();c.ellipse(x,y,.8+r()*3.4,.8+r()*2.4,r()*3,0,7);c.fill()})},{seed:71,grain:.16,normal:false});
  T.pave=paint(1024,4.4,(c,h,r,S)=>{c.fillStyle='#7f715a';c.fillRect(0,0,S,S);const n=22,q=S/n;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=(i+.5+(j%2)*.5+(r()-.5)*.35)*q,y=(j+.5+(r()-.5)*.35)*q,a=q*(.42+r()*.14),b=q*(.36+r()*.12),t=r()*3,L=52+r()*24,H=38+r()*8,s=8+r()*10;wrapDraw(S,x,y,q,(X,Y)=>{c.fillStyle='rgba(40,32,20,.45)';c.beginPath();c.ellipse(X+1.5,Y+2.5,a+1.5,b+1.5,t,0,7);c.fill();c.fillStyle=hsl(H,s,L);c.beginPath();c.ellipse(X,Y,a,b,t,0,7);c.fill();c.fillStyle=hsl(H,s,L+9,.5);c.beginPath();c.ellipse(X-a*.15,Y-b*.2,a*.6,b*.5,t,0,7);c.fill()})}},{seed:81,grain:.12,normal:false});
  {const S=256,n=fbm(S,4,5,5),m=fbm(S,8,4,55),C=cv(S),c=C.getContext('2d'),I=c.createImageData(S,S);
    for(let i=0;i<S*S;i++){I.data[i*4]=clamp((n[i]-.5)*2.2+.5)*255;I.data[i*4+1]=clamp((m[i]-.5)*2.2+.5)*255;I.data[i*4+2]=0;I.data[i*4+3]=255}
    c.putImageData(I,0,0);T.noise=tex(C,1,false)}
  {const S=512,n=fbm(S,10,4,91),C=cv(S),c=C.getContext('2d'),I=c.createImageData(S,S),b=9;
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,dx=(n[y*S+(x+1)%S]-n[y*S+(x+S-1)%S])*b,dy=(n[((y+1)%S)*S+x]-n[((y+S-1)%S)*S+x])*b;I.data[i*4]=clamp(dx*.5+.5)*255;I.data[i*4+1]=clamp(dy*.5+.5)*255;I.data[i*4+2]=n[i]*255;I.data[i*4+3]=255}
    c.putImageData(I,0,0);T.wave=tex(C,1,false)}
  // lombcsomó
  {const S=256,C=cv(S),c=C.getContext('2d'),r=rng(8);for(let i=0;i<420;i++){const a=r()*6.3,d=Math.sqrt(r())*104,x=128+Math.cos(a)*d,y=128+Math.sin(a)*d*.92,L=33+r()*25+(128-y)*.1;c.fillStyle=hsl(66+r()*26,27+r()*14,L);c.save();c.translate(x,y);c.rotate(r()*6.3);c.beginPath();c.ellipse(0,0,10+r()*7,4+r()*3,0,0,7);c.fill();c.restore()}T.leaf=bleed(C,[108,122,66])}
  {const S=256,C=cv(S,128),c=C.getContext('2d'),r=rng(9);for(let i=0;i<150;i++){const x=14+r()*228,h=40+r()*82,b=(r()-.5)*34,L=r();c.strokeStyle=hsl(L>.8?50:66+r()*22,L>.8?30:27,30+L*26);c.lineWidth=1.6+r()*2;c.beginPath();c.moveTo(x,128);c.quadraticCurveTo(x+b*.2,128-h*.6,x+b,128-h);c.stroke()}T.tuft=bleed(C,[104,112,58])}
  {const S=128,C=cv(S),c=C.getContext('2d'),r=rng(10);for(let i=0;i<26;i++){const x=40+r()*48,y=40+r()*48,R=20+r()*22,g=c.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,'rgba(255,255,255,.17)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,S,S)}T.puff=tex(C,1,false,false)}
  // távoli erdősáv
  {const C=cv(2048,128),c=C.getContext('2d'),r=rng(12),hf=x=>.5+.1*Math.sin(x*.00614*3)*Math.sin(x*.00307*7+2)+.09*Math.sin(x*.00307*17);for(let i=0;i<5200;i++){const x=r()*2048,H=26+82*Math.max(.05,hf(x)),u=r(),y=128-u*H,R=3+r()*7,L=17+u*15+r()*7;for(const o of[0,-2048,2048]){c.fillStyle=hsl(74+r()*22,20+r()*8,L);c.beginPath();c.ellipse(x+o,y,R*1.15,R,0,0,7);c.fill()}}c.fillStyle=hsl(80,20,17);c.fillRect(0,112,2048,16);T.treeline=bleed(C,[62,70,42]);T.treeline.wrapS=THREE.RepeatWrapping;T.treeline.wrapT=THREE.ClampToEdgeWrapping}
  return T}
