// Séta első személyben: ütközés, sánc- és kapumagasság, billentyűzet, egér, érintés.
import * as THREE from 'three';
import {RS,RC,height} from './land.js';
import {GATES,TOWERS,FORT,shoreZ,RIVER} from './plan.js';
import {BRIDGE} from './fort.js';
import {clamp,lerp} from './util.js';
const loc=(side,c,x,z)=>side==='S'?[x-c,z-FORT.W]:side==='N'?[-(x-c),-z-FORT.W]:side==='E'?[-(z-c),x-FORT.W]:[z-c,-x-FORT.W];
export class Walker{
  constructor(cam,dom){this.cam=cam;this.dom=dom;this.k={};this.stick=[0,0];this.on=false;this.p=new THREE.Vector3();this.yaw=0;this.pitch=0;this.vy=0;this.bob=0;this.step=()=>{};
    addEventListener('keydown',e=>{if(!this.on||e.target.closest?.('dialog,input'))return;const c=e.code;if(/^(Arrow|Key[WASD]|Shift|Space)/.test(c)){this.k[c]=1;if(!(e.target.tagName==='BUTTON'&&c==='Space'))e.preventDefault()}});addEventListener('keyup',e=>{this.k[e.code]=0});addEventListener('blur',()=>this.k={});
    let id=null,lx,ly;dom.addEventListener('pointerdown',e=>{if(!this.on)return;id=e.pointerId;lx=e.clientX;ly=e.clientY;try{dom.setPointerCapture(id)}catch{}});
    dom.addEventListener('pointermove',e=>{if(!this.on)return;if(document.pointerLockElement===dom)this.turn(e.movementX,e.movementY,.0021);else if(e.pointerId===id){this.turn(e.clientX-lx,e.clientY-ly,-.0042);lx=e.clientX;ly=e.clientY}});
    const up=e=>{if(e.pointerId===id)id=null};dom.addEventListener('pointerup',up);dom.addEventListener('pointercancel',up)}
  turn(x,y,s){x=clamp(x,-160,160);y=clamp(y,-160,160);this.yaw-=x*s;this.pitch=clamp(this.pitch-y*s,-1.35,1.35)}
  world(era,col){this.era=era;this.grid=new Map();for(const c of col){for(let i=Math.floor((c[0]-1)/4);i<=Math.floor((c[2]+1)/4);i++)for(let j=Math.floor((c[1]-1)/4);j<=Math.floor((c[3]+1)/4);j++){const k=i*4096+j;(this.grid.get(k)||this.grid.set(k,[]).get(k)).push(c)}}}
  floor(x,z,y){const E=this.era;let h=height(x,z,E);if(E==='ma')return h;
    const bl=this.bridge(x,z);if(bl)h=Math.max(h,-.38);if(Math.abs(x-24)<3&&z>shoreZ(24)-8&&z<shoreZ(24)+15)h=Math.max(h,-.88);
    if(E==='fa'){const i=RC.info(x,z);if(i.nz<-.9&&Math.abs(i.X)<2&&i.d>2.5&&i.d<21)h=Math.max(h,.12);return h}
    for(const g of GATES){const[u,v]=loc(g.side,g.c,x,z),p=g.pw/2,a=Math.abs(u);if(a<p+g.tw&&v>-6.4&&v<1.7){if(y>3)return a>p?lerp(5.05,3.6,clamp((a-p-.95)/2)):v>-5?5.05:h;return Math.max(h,.06)}}
    const i=RS.info(x,z);if(i.d>-2.6&&i.d<.9&&y>2.3)h=Math.max(h,3.6);
    if(y>3){for(const[s,c]of TOWERS){const[u,v]=loc(s,c,x,z);if(Math.abs(u)<2.3&&v>-4.4&&v<.9)return 3.6}if(i.nx&&i.nz&&i.d>-5&&i.d<.9&&Math.abs(Math.abs(i.nx)-.707)<.16)return 3.6}
    return h}
  bridge(x,z){if(this.era==='fa'||this.era==='ma')return false;const{x0,z0,x1,z1}=BRIDGE,L=Math.hypot(x1-x0,z1-z0),dx=(x1-x0)/L,dz=(z1-z0)/L,s=(x-x0)*dx+(z-z0)*dz,o=Math.abs((x-x0)*dz-(z-z0)*dx);return s>-9&&s<L+8&&o<1.7}
  free(x,z){const y=this.p.y,R=.3;for(const c of this.grid.get(Math.floor(x/4)*4096+Math.floor(z/4))||[])if(x>c[0]-R&&x<c[2]+R&&z>c[1]-R&&z<c[3]+R&&y+.35<c[5]&&y+1.6>c[4])return false;
    if(Math.hypot(x,z)>300&&!this.bridge(x,z))return false;if(height(x,z,this.era)<-2.15&&!this.bridge(x,z)&&!(Math.abs(x-24)<2.9&&z<shoreZ(24)+14.6))return false;
    if(this.bridge(this.p.x,this.p.z)&&height(x,z,this.era)<-1.6&&!this.bridge(x,z))return false;
    const E=this.era;if(E==='ma')return true;const S=E==='fa'?RC:RS,i=S.info(x,z);
    if(E==='fa'){if(Math.abs(i.d)<.55){const al=Math.abs(i.nz)>.9?i.X:i.Z;return (!i.nx||!i.nz)&&Math.abs(al)<2.1}return this.floor(x,z,y)<y+1.1}
    const g=GATES.some(g=>{const[u,v]=loc(g.side,g.c,x,z);return Math.abs(u)<g.pw/2+g.tw&&v>-7&&v<2.4});
    if(!g){if(y>3){if(i.d>.02&&i.d<.95)return false}else if(i.d>-1.2&&i.d<1.2)return false}
    return this.floor(x,z,y)<y+1.1}
  enter(x,z,yaw,y){this.p.set(x,y??0,z);this.p.y=y??this.floor(x,z,0);this.yaw=yaw;this.pitch=0;this.vy=0;this.on=true;this.k={};this.apply()}
  leave(){this.on=false;if(document.pointerLockElement)document.exitPointerLock()}
  apply(){this.cam.position.set(this.p.x,this.p.y+1.66+Math.sin(this.bob)*.035,this.p.z);this.cam.rotation.set(this.pitch,this.yaw,0,'YXZ')}
  update(dt){const k=this.k;let f=(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0)-this.stick[1],s=(k.KeyD?1:0)-(k.KeyA?1:0)+this.stick[0];if(k.ArrowLeft)this.yaw+=dt*1.7;if(k.ArrowRight)this.yaw-=dt*1.7;
    const l=Math.hypot(f,s);if(l>1){f/=l;s/=l}const v=(k.ShiftLeft||k.ShiftRight?8.5:3.7)*dt,S=Math.sin(this.yaw),C=Math.cos(this.yaw),dx=(-S*f+C*s)*v,dz=(-C*f-S*s)*v,P=this.p;
    if(l>.05){const n=Math.ceil(Math.hypot(dx,dz)/.2);for(let i=0;i<n;i++){const X=P.x+dx/n,Z=P.z+dz/n;if(this.free(X,Z)){P.x=X;P.z=Z}else if(this.free(X,P.z))P.x=X;else if(this.free(P.x,Z))P.z=Z;const h=this.floor(P.x,P.z,P.y);if(h>P.y)P.y=Math.min(h,P.y+.16)}
      const b=this.bob;this.bob+=dt*(k.ShiftLeft?13:8.6);if(Math.floor(b/Math.PI/2+.25)!==Math.floor(this.bob/Math.PI/2+.25))this.step()}
    const h=this.floor(P.x,P.z,P.y);if(P.y>h+.02){this.vy-=11*dt;P.y=Math.max(h,P.y+this.vy*dt);if(h>P.y-.5&&this.vy>-3)P.y=Math.max(h,P.y-dt*3)}else{this.vy=0;P.y+=(h-P.y)*Math.min(1,dt*14)}this.apply()}
}
