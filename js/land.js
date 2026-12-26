// Terep: az árkok, a sánc és a part matematikai függvény; a háló és a járás ugyanazt használja.
import * as THREE from 'three';
import {FORT,GATES,DITCH,DITCH_LATE,CAMP,BLD,shoreZ,RIVER,mx,mz} from './plan.js';
import {clamp,lerp,smooth,noise2,rng} from './util.js';
import {patch,U} from './materials.js';
export class Ring{constructor(o){Object.assign(this,{cx:0,cz:0,shear:0},o)}
  local(x,z){return[x-this.cx,z-this.cz+this.shear*(x-this.cx)]}
  info(x,z){const[X,Z]=this.local(x,z),a=this.ax-this.r,b=this.az-this.r,qx=Math.abs(X)-a,qz=Math.abs(Z)-b;let d,nx=0,nz=0;
    if(qx>0&&qz>0){const l=Math.hypot(qx,qz);d=l-this.r;nx=qx/l;nz=qz/l}else if(qx>qz){d=qx-this.r;nx=1}else{d=qz-this.r;nz=1}
    return{d,X,Z,nx:nx*Math.sign(X||1),nz:nz*Math.sign(Z||1)}}
  path(step,dense=[]){const a=this.ax-this.r,b=this.az-this.r,P=[],S=(L)=>{const o=[];let s=-L;while(s<L){o.push(s);let st=step;for(const[c,w,q]of dense)if(s>c-w&&s<c+w)st=q;s+=st}return o};
    const add=(X,Z,nx,nz)=>P.push({X,Z,nx,nz}),arc=(cx,cz,a0)=>{for(let i=0;i<20;i++){const t=a0+i/20*Math.PI/2;add(cx+Math.cos(t)*this.r,cz+Math.sin(t)*this.r,Math.cos(t),Math.sin(t))}};
    for(const s of S(a))add(s,-this.az,0,-1);arc(a,-b,-Math.PI/2);for(const s of S(b))add(this.ax,s,1,0);arc(a,b,0);for(const s of S(a))add(-s,this.az,0,1);arc(-a,b,Math.PI/2);for(const s of S(b))add(-this.ax,-s,-1,0);arc(-a,-b,Math.PI);return P}
  world(p,d){const X=p.X+p.nx*d,Z=p.Z+p.nz*d;return[X+this.cx,Z+this.cz-this.shear*X]}}
export const RS=new Ring({ax:FORT.W,az:FORT.W,r:FORT.r}),RC=new Ring(CAMP);
const V=(d,o,w)=>Math.max(0,1-Math.abs(d-o)/w);
const lateArc=(x,z)=>{const D=Math.hypot(x-2.3,z-71.7)-29.3;return V(D,0,2.9)*(1-smooth(16,20,Math.abs(x-2.3)))};
export function base(x,z,era){const R=Math.hypot(x,z);let h=smooth(150,420,R)*(noise2(x*.009+9,z*.009+4)-.5)*2.2;
  const s=z-shoreZ(x);h-=smooth(-15,5,s)*3.4+smooth(3,60,s)*3;h+=(smooth(RIVER-30,RIVER+14,s))*7.2;
  if(era==='ma'){const q=s+27;h+=3.1*(1-smooth(1.6,8,Math.abs(q)))}
  return h}
export function height(x,z,era){let h=base(x,z,era);
  if(era==='fa'){const{d,X,Z,nz}=RC.info(x,z);if(d<-7||d>21)return h;
    if(d<4)h+=(d>.6?lerp(2.5,0,clamp((d-.6)/3)):d>-2.6?2.5:lerp(2.5,0,clamp((-2.6-d)/3.6)))*(Math.abs(nz)>.9?smooth(2.4,3.6,Math.abs(X)):smooth(2.4,3.6,Math.abs(Z)));
    const m=nz>0?1-smooth(.5,.72,nz):1;for(const o of CAMP.ditch)h-=2.3*V(d,o,2.6)*m;return h}
  const{d,X,Z,nx,nz}=RS.info(x,z);
  if(era==='ma'){h+=.9*(1-smooth(-6,20,d))-.9*0;if(d>-3&&d<3)h-=0;for(const o of DITCH)h-=.38*Math.max(0,1-Math.abs(d-o)/4)*(nz>.5?0:1);return h}
  if(d>-7.2&&d<.35){const g=nx?(nz?1:smooth(GATES[2].pw/2+GATES[2].tw-1,GATES[2].pw/2+GATES[2].tw+1.6,Math.abs(Z))):nz>0?smooth(11.8,14.4,Math.abs(X-2.3)):smooth(8.4,11,Math.abs(X));
    h+=(d>-2.4?3.5:lerp(3.5,0,clamp((-2.4-d)/4.2)))*g}
  if(d>3){const late=era==='keso',L=late?DITCH_LATE:DITCH,al=nz&&!nx?X:Z,corner=nx&&nz;
    let m=nz>0?1-smooth(.5,.72,nz):1;if(!corner)m*=smooth(late&&nz<0?6.2:6.2,8.4,Math.abs(al));
    L.forEach((o,i)=>{let k=m;if(late&&i===0&&nz<0&&!nx)k*=smooth(12,15,Math.abs(X));if(late&&i===0&&corner&&(nz<0||nx<0))k*=smooth(.22,.34,Math.abs(Math.abs(nx)-.7071));h-=2.35*V(d,o,2.35)*k;if(i)h+=.4*V(d,o-4.6,2.2)*k});
    if(late&&nz>0)h-=2*lateArc(x,z)}
  return h}
// Felszín-térkép: R föld, G kavics/kőburkolat, B árnyék az épületek tövében
export function splat(era){const S=2048,E=130,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),k=S/(2*E),p=v=>(v+E)*k,r=rng(5);
  g.fillStyle='#0000ff';g.fillRect(0,0,S,S);g.globalCompositeOperation='lighter';
  const soft=(col,x0,z0,x1,z1,b=1.5)=>{g.save();g.shadowColor=col;g.shadowBlur=b*k;g.shadowOffsetX=S*2;g.fillStyle=col;g.fillRect(p(x0)-S*2,p(z0),(x1-x0)*k,(z1-z0)*k);g.restore()};
  const line=(col,w,pts,b=1)=>{g.save();g.strokeStyle=col;g.lineWidth=w*k;g.lineJoin=g.lineCap='round';g.shadowColor=col;g.shadowBlur=b*k;g.shadowOffsetX=S*2;g.beginPath();pts.forEach((q,i)=>g[i?'lineTo':'moveTo'](p(q[0])-S*2,p(q[1])));g.stroke();g.restore()};
  const shade=(x0,z0,x1,z1,b=1.4,a=.5)=>{g.save();g.globalCompositeOperation='multiply';const q=`rgba(255,255,60,${a})`;g.shadowColor=q;g.shadowBlur=b*k;g.shadowOffsetX=S*2;g.fillStyle='#ffff3c';g.fillRect(p(x0-.4)-S*2,p(z0-.4),(x1-x0+.8)*k,(z1-z0+.8)*k);g.restore()};
  if(era==='ko'||era==='keso'){soft('#a00000',-80,-80,80,82,4);
    line('#d00000',4.5,[[-78.5,-68],[-68,-78.5],[68,-78.5],[78.5,-68],[78.5,68],[68,78.5],[-68,78.5],[-78.5,68],[-78.5,-68]],1.5);
    line('#00f000',6.4,[[-3.7,-76],[-3.4,-60],[-3.4,64],[1,78],[2.3,96]]);line('#00f000',5.2,[[0,-130],[0,-84],[-3.2,-74]]);line('#00f000',6.6,[[-3,-4],[130,-2]]);line('#00f000',5,[[-130,0],[-79,0]]);line('#c80000',5,[[-79,0],[-78,14],[-20,13.5],[-6,13.5]]);
    line('#00e000',5,[[2.3,92],[2.3,122],[-30,131]],2);if(era==='ko')line('#d00000',4,[[2.3,108],[-60,116],[-97,128]],2);else line('#00c000',4,[[2.3,108],[-60,116],[-97,128]],2);
    for(let i=0;i<70;i++){const x=(r()-.5)*150,z=(r()-.5)*150;g.save();g.globalCompositeOperation='multiply';g.fillStyle=`rgba(80,255,255,${.3+r()*.4})`;g.beginPath();g.ellipse(p(x),p(z),(2+r()*7)*k,(2+r()*5)*k,r()*3,0,7);g.fill();g.restore()}
    for(const b of BLD)shade(b.x0,b.z0,b.x1,b.z1)}
  if(era==='fa'){g.save();g.translate(p(0),p(0));g.transform(1,-CAMP.shear,0,1,0,0);g.translate(-p(0),-p(0));soft('#a80000',-96,-56,99,126,5);for(let i=0;i<12;i++)soft('#50a000',-78-7.8+15.6*i+2-1.9,70,-78-7.8+15.6*i+2+1.9,124,.8);line('#e00000',5,[[-90,68],[94,68]]);line('#e00000',6,[[2,-60],[2,64]],2);for(let i=0;i<11;i++){const x=-78+15.6*i+2;shade(x-5.8,76,x+5.8,122)}g.restore();
    for(let i=0;i<60;i++){const x=(r()-.5)*190,z=-50+r()*110;g.save();g.globalCompositeOperation='multiply';g.fillStyle=`rgba(70,255,255,${.3+r()*.5})`;g.beginPath();g.ellipse(p(x),p(z),(3+r()*9)*k,(3+r()*6)*k,r()*3,0,7);g.fill();g.restore()}line('#c00000',4,[[2,-130],[2,-60]],2)}
  if(era==='ma'){line('#009000',2,[[2.3,100],[2.3,84],[1,2],[0,-84]],.6);line('#009000',1.6,[[-80,0],[80,0]],.8);g.save();g.fillStyle='#00a000';g.beginPath();g.arc(p(0),p(0),6*k,0,7);g.fill();g.restore();soft('#900000',-62,43,-29,58,1);
    g.save();g.globalCompositeOperation='multiply';g.strokeStyle='#ffffb4';g.lineWidth=1.1*k;for(const b of BLD)if(b.id!=='barakk4')g.strokeRect(p(b.x0),p(b.z0),(b.x1-b.x0)*k,(b.z1-b.z0)*k);g.restore()}
  splatPx[era]=g.getImageData(0,0,S,S).data;const t=new THREE.CanvasTexture(c);t.flipY=false;t.anisotropy=8;return t}
const splatPx={};const bare=(era,x,z)=>{const d=splatPx[era];if(!d||Math.abs(x)>129||Math.abs(z)>129)return 0;const i=((z+130)/260*2048|0)*2048+((x+130)/260*2048|0);return Math.max(d[i*4],d[i*4+1])}
export function groundMat(T,era,wipe){const m=new THREE.MeshLambertMaterial({});m.userData.u={uSplat:{value:splat(era)},tG:{value:T.grass.map},tD:{value:T.dirt.map},tP:{value:T.pave.map},uLush:{value:era==='ma'?1:0}};
  return patch(m,{wipe,ao:false,key:'g',fpars:'uniform sampler2D uSplat,tG,tD,tP;uniform float uLush;',frag:`
    if(uAR>.5&&uAR<1.5&&vWp.y<(max(abs(vWp.x),abs(vWp.z))>97.?.5:.05+.14*texture2D(uNoise,vWp.xz*.4).r))discard;
    vec2 q=vWp.xz;vec3 sp=texture2D(uSplat,(q+130.)/260.).rgb;float st=smoothstep(.95,.76,normalize(vWn).y);float far=smoothstep(120.,190.,length(q));
    q-=normalize(vWn.xz+1e-4)*vWp.y*st*1.1;float n1=texture2D(uNoise,q*.013).r,n2=texture2D(uNoise,q*.11).g,n3=texture2D(uNoise,q*.0031+.3).r;
    vec3 gr=texture2D(tG,q*.2).rgb;gr=mix(gr,texture2D(tG,q*.037+.4).rgb,.35);float vd=distance(vWp,cameraPosition);gr=mix(gr,textureLod(tG,q,9.).rgb*(.8+.4*n1),smoothstep(90.,420.,vd)*.9);
    gr*=mix(vec3(1.18,1.05,.72),vec3(.82,1.02,.78),n1);gr=mix(gr,gr*vec3(1.42,1.22,.8),smoothstep(.5,.85,n3)*.7);gr=mix(vec3(dot(gr,vec3(.34,.56,.1))),gr,.6);gr=mix(gr,gr*vec3(1.5,1.28,.92),smoothstep(.45,.8,n1*.55+n2*.45)*.55);gr*=mix(vec3(1.),vec3(.94,1.08,.84),uLush);
    vec3 di=texture2D(tD,q*.29).rgb;di*=mix(vec3(.82,.78,.72),vec3(1.12,1.06,.98),n1);vec3 pa=texture2D(tP,q*.227).rgb;
    float kd=smoothstep(.34,.62,sp.r*(1.-far)+(n2-.5)*.55),kp=smoothstep(.36,.6,sp.g+(n2-.5)*.4)*(1.-far*.4);
    kd=max(kd,st*.3*smoothstep(.45,.8,n2)*(1.-uLush*.8));gr*=1.22;gr=mix(gr,texture2D(tG,q*.63).rgb*gr*3.4,.45*(1.-smoothstep(12.,60.,distance(vWp,cameraPosition))));
    vec3 col=mix(gr,di,kd);col=mix(col,mix(pa,di,.25),kp);
    float sh=smoothstep(-1.1,-2.5,vWp.y)*step(110.,vWp.z);col=mix(col,mix(vec3(dot(di,vec3(.33))),di,.55)*vec3(.86,.83,.74),sh*.85);col*=1.-.45*smoothstep(-2.5,-3.4,vWp.y)*sh;
    float fld=smoothstep(330.,430.,length(q));if(fld>0.&&vWp.z<110.){vec2 c=floor(q/vec2(190.,140.)+n3*.2);float hh=fract(sin(dot(c,vec2(12.98,78.23)))*43758.5);col=mix(col,col*mix(vec3(1.5,1.24,.74),vec3(.72,.9,.66),hh),fld*.8);}
    col*=mix(.42,1.,sp.b);col*=mix(1.,.74,st*.5);diffuseColor.rgb=col;`})}
function grow(from,to,st,g){const o=[];let v=from;while(v<to){o.push(v);v+=st;st*=g}o.push(to);return o}
export function buildGround(era,mat){const G=new THREE.Group(),R=era==='fa'?RC:RS,dMax=era==='keso'?52:24,dMin=-9;
  const xs=[...grow(140,2600,7,1.23).map(v=>-v).reverse().slice(0,-1),...grow(-140,140,5,1),...grow(140,2600,7,1.23).slice(1)];
  const zs=[...grow(140,2600,7,1.23).map(v=>-v).reverse().slice(0,-1),...grow(-140,110,5,1).slice(0,-1),...grow(110,172,2,1).slice(0,-1),...grow(172,555,9,1.12).slice(0,-1),...grow(555,610,4,1).slice(0,-1),...grow(610,2600,12,1.25)];
  const nx=xs.length,nz=zs.length,P=new Float32Array(nx*nz*3),I=[],inside=new Uint8Array(nx*nz);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=xs[i],z=zs[j],d=R.info(x,z).d,k=j*nx+i,ins=d>dMin&&d<dMax;inside[k]=ins;let y=ins?base(x,z,era)-.15:height(x,z,era);if(era==='ma')y=height(x,z,era);P.set([x,y,z],k*3)}
  for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i,b=a+1,c=a+nx,d=c+1;if(era!=='ma'&&inside[a]&&inside[b]&&inside[c]&&inside[d])continue;I.push(a,c,b,b,c,d)}
  const mk=(P,I)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setIndex(new THREE.BufferAttribute(new Uint32Array(I),1));g.computeVertexNormals();g.setAttribute('aEv',new THREE.BufferAttribute(new Float32Array(P.length/3).fill(9),1));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(P.length/3*2),2));const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.frustumCulled=false;G.add(m);return m};mk(P,I);
  if(era!=='ma'){let D=[-9];if(era==='fa')D.push(-6.2,-4.4,-2.6,-1,.6,1.6,2.6,3.6,4.4,5.7,7,8.3,9.6,11.5,13.4,14.7,16,17.3,18.6,21,24);
    else{D.push(-7.5,-6.6,-5.2,-3.8,-2.4,-1.4,-.9,.2,.5,3);for(const o of era==='keso'?DITCH_LATE:DITCH)D.push(o-3.4,o-2.35,o-1.2,o,o+1.2,o+2.35,o+3.4);D.push(dMax)}
    D=[...new Set(D)].sort((a,b)=>a-b);const ps=R.path(3,era==='fa'?[[0,6,.6]]:[[0,24,.7]]),n=ps.length,m=D.length,Q=new Float32Array((n+1)*m*3),J=[];
    for(let i=0;i<=n;i++)for(let j=0;j<m;j++){const[x,z]=R.world(ps[i%n],D[j]);Q.set([x,height(x,z,era)+.02,z],(i*m+j)*3)}
    for(let i=0;i<n;i++)for(let j=0;j<m-1;j++){const a=i*m+j,b=a+1,c=a+m,d=c+1;if(era==='keso'){const p=ps[i];if(p.nz===1&&Math.abs(p.X-2.3)<21&&D[j]>2.9&&D[j+1]<21)continue}J.push(a,b,c,b,d,c)}
    mk(Q,J.reverse());
    if(era==='keso'){const w=88,h=40,Z=new Float32Array((w+1)*(h+1)*3),L=[];for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){const x=-20.5+i*.52,z=89.6+j*.47;Z.set([x,height(x,z,era)+.035,z],(j*(w+1)+i)*3)}for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=j*(w+1)+i;L.push(a,a+w+1,a+1,a+1,a+w+1,a+w+2)}mk(Z,L)}}
  return G}
// ---- Duna
export const SKY={zen:{value:new THREE.Color()},hor:{value:new THREE.Color()},sunC:{value:new THREE.Color()},sunD:{value:new THREE.Vector3(0,1,0)},glow:{value:0},cloud:{value:new THREE.Color()},cloudD:{value:new THREE.Color()},stars:{value:0}};
export const SKYFN=`uniform vec3 zen,hor,sunC,sunD;uniform float glow;
vec3 skyc(vec3 d){float h=max(d.y,0.);vec3 c=mix(hor,zen,1.-pow(1.-h,3.2));float s=max(dot(d,sunD),0.);c+=sunC*(pow(s,7.)*.16*glow+pow(s,48.)*.22);c=mix(c,hor*1.06+sunC*.1*glow*pow(s,3.),pow(1.-h,14.)*.75);return c;}`;
export function buildRiver(T){const g=new THREE.PlaneGeometry(5200,RIVER+90,130,1).rotateX(-Math.PI/2);g.translate(0,-2.35,143+RIVER/2);
  const m=new THREE.ShaderMaterial({uniforms:{...SKY,uTime:U.uTime,tW:{value:T.wave},fogC:SKY.hor,uNight:U.uNight},transparent:true,vertexShader:`varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader:`${SKYFN}uniform float uTime,uNight;uniform sampler2D tW;varying vec3 w;
    void main(){vec3 V=cameraPosition-w;float D=length(V);V/=D;vec2 q=w.xz;float t=uTime;vec2 fl=vec2(-1.,.04);
      vec2 a=texture2D(tW,q*.021-fl*t*.012).rg-.5,b=texture2D(tW,q*.067+vec2(.3,.1)-fl*t*.035+vec2(0.,t*.008)).rg-.5,c=texture2D(tW,q*.006-fl*t*.004).rg-.5;
      float k=mix(.52,.13,smoothstep(30.,700.,D));vec3 N=normalize(vec3((a.x*.5+b.x*.45+c.x*.35)*k,1.,(a.y*.5+b.y*.45+c.y*.35)*k));
      float F=.03+.97*pow(1.-max(dot(N,V),0.),5.);vec3 R=reflect(-V,N);R.y=abs(R.y)+.02;vec3 sk=skyc(normalize(R));
      float sh=143.+7.*sin(q.x*.0042+.6)+3.*sin(q.x*.017),s=min(q.y-sh,sh+${RIVER}.-q.y);
      vec3 deep=vec3(.050,.098,.078),shal=vec3(.17,.165,.115);float L=dot(hor,vec3(.33))*1.25;vec3 body=mix(shal,deep,smoothstep(2.,42.,s+c.x*30.))*L;
      vec3 col=mix(body,sk,clamp(F*1.05,0.,1.));
      vec3 H=normalize(sunD+V);float sp=pow(max(dot(N,H),0.),520.)*step(0.,sunD.y);col+=sunC*sp*2.2;col+=sunC*pow(max(dot(normalize(R),sunD),0.),60.)*.25;
      float foam=smoothstep(3.4,.4,s+a.x*5.+sin(t*.7+q.x*.12)*.5);col+=foam*.10*L;
      col=mix(col,hor,1.-exp(-D*D*1.1e-7));gl_FragColor=vec4(col,smoothstep(-1.,2.6,s+a.y*2.));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  const r=new THREE.Mesh(g,m);r.renderOrder=1;r.frustumCulled=false;return r}
// ---- növényzet
function treeGeo(kind,r){const p=[],n=[],u=[],c=[],e=[],I=[],q=new THREE.Quaternion(),v=new THREE.Vector3(),o=new THREE.Vector3(),k=kind?{h:15,rx:2.1,ry:6.6,cy:8.8,N:34,s:3.3}:{h:10,rx:4.1,ry:3.7,cy:6.6,N:42,s:4.1};
  for(let i=0;i<k.N;i++){const a=r()*6.28,b=Math.acos(2*r()-1),R=.62+r()*.4;o.set(Math.sin(b)*Math.cos(a)*k.rx*R,Math.cos(b)*k.ry*R+k.cy,Math.sin(b)*Math.sin(a)*k.rx*R);const nn=new THREE.Vector3(o.x/k.rx,(o.y-k.cy)/k.ry+.35,o.z/k.rx).normalize();q.setFromEuler(new THREE.Euler(r()*3,r()*6,r()*3));const L=.7+.42*clamp((o.y-k.cy)/k.ry*.5+.5)+r()*.1,B=p.length/3;
    for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,1]]){v.set(x*k.s/2,y*k.s/2,0).applyQuaternion(q).add(o);p.push(v.x,v.y,v.z);n.push(nn.x,nn.y,nn.z);u.push((x+1)/2,(y+1)/2);c.push(L,L,L*.96);e.push(9)}I.push(B,B+1,B+2,B,B+2,B+3)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('aEv',new THREE.Float32BufferAttribute(e,1));g.setIndex(I);return g}
export function buildTrees(T,low){const G=new THREE.Group(),r=rng(33),M=new THREE.Matrix4(),q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),C=new THREE.Color();
  const lm=patch(new THREE.MeshLambertMaterial({map:T.leaf,alphaTest:.35,side:THREE.DoubleSide,vertexColors:true}),{ao:false,leaf:true,key:'t',vert:'transformed.xz+=sin(uTime*1.3+instanceMatrix[3].x*.3+position.y*.35)*.012*position.y;'});
  const tm=patch(new THREE.MeshLambertMaterial({color:'#5b4a36'}),{ao:false,key:'tr'});const spots=[[],[]];
  const put=(x,z,k,s)=>{const y=base(x,z);if(y<-2)return;spots[k].push([x,y-.2,z,s])};
  for(let i=0;i<(low?130:330);i++){const sd=r()<.5?-1:1,x=sd*(150+Math.pow(r(),1.4)*900),z=shoreZ(x)-6-r()*r()*70;if(sd<0&&x>-165&&z>100)continue;put(x,z,r()<.45?1:0,.7+r()*.6)}
  for(let i=0;i<(low?500:1700);i++){const a=Math.PI+r()*Math.PI,R=300+Math.pow(r(),.8)*800,x=Math.cos(a)*R*1.3,z=Math.sin(a)*R;const cl=noise2(x*.0052+3,z*.0052);if(cl<.66)continue;put(x,z,r()<.2?1:0,.8+r()*.8)}
  for(let i=0;i<(low?100:300);i++){const x=(r()-.5)*1900,z=shoreZ(x)+RIVER+22+r()*60;if(x>-190&&x<20)continue;put(x,z,r()<.4?1:0,.8+r()*.7)}
  spots.forEach((S,k)=>{const g=treeGeo(k,r),m=new THREE.InstancedMesh(g,lm,S.length),tg=new THREE.CylinderGeometry(.16,.32,k?6:5,5).translate(0,k?3:2.5,0);tg.setAttribute('aEv',new THREE.BufferAttribute(new Float32Array(tg.attributes.position.count).fill(9),1));const t=new THREE.InstancedMesh(tg,tm,S.length);
    S.forEach((s,i)=>{q.setFromAxisAngle(Y,r()*6.28);M.compose(new THREE.Vector3(s[0],s[1],s[2]),q,new THREE.Vector3(s[3],s[3]*(.9+r()*.25),s[3]));m.setMatrixAt(i,M);t.setMatrixAt(i,M);m.setColorAt(i,C.setHSL(.22+r()*.05,.25+r()*.16,.62+r()*.2))});m.frustumCulled=t.frustumCulled=false;m.castShadow=false;G.add(m,t)});
  {const S=[];for(let i=0;i<(low?80:260);i++){const sd=r()<.5?-1:1,x=sd*(12+r()*330),z=shoreZ(x)-4-r()*r()*34;if(Math.abs(x+36)<22||x>-115&&x<-80||Math.abs(x)<16||z<112)continue;S.push([x,base(x,z)-1.35*.4,z,.13+r()*.2])}const g=treeGeo(0,r),m=new THREE.InstancedMesh(g,lm,S.length);S.forEach((s,i)=>{q.setFromAxisAngle(Y,r()*6.28);M.compose(new THREE.Vector3(s[0],s[1]-s[3]*2.4,s[2]),q,new THREE.Vector3(s[3]*1.1,s[3],s[3]*1.1));m.setMatrixAt(i,M);m.setColorAt(i,C.setHSL(.21+r()*.06,.16+r()*.12,.5+r()*.18))});m.frustumCulled=false;G.add(m)}
  // távoli erdősávok
  for(const[R,H,o]of[[1150,30,0],[1750,46,.37]]){const g=new THREE.CylinderGeometry(R,R,H,96,1,true);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*Math.round(R/120)+o);g.setAttribute('aEv',new THREE.BufferAttribute(new Float32Array(uv.count).fill(9),1));const m=new THREE.Mesh(g,patch(new THREE.MeshLambertMaterial({map:T.treeline,transparent:true,depthWrite:false,side:THREE.BackSide,color:'#e6e6d2'}),{ao:false,key:'tl'}));m.position.y=H/2-3;m.frustumCulled=false;G.add(m)}
  return G}
export function buildTufts(T,era,n,wipe){const r=rng(era.length*7+3),p=[],nn=[],u=[],I=[],e=[],w=.62,h=.42;for(const a of[.3,1.87]){const c=Math.cos(a)*w,s=Math.sin(a)*w,b=p.length/3;p.push(-c,0,-s,c,0,s,c,h,s,-c,h,-s);u.push(0,0,1,0,1,1,0,1);for(let i=0;i<4;i++){nn.push(0,1,0);e.push(9)}I.push(b,b+1,b+2,b,b+2,b+3)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('aEv',new THREE.Float32BufferAttribute(e,1));g.setIndex(I);
  const m=patch(new THREE.MeshLambertMaterial({map:T.tuft,alphaTest:.32,side:THREE.DoubleSide}),{wipe,ao:false,leaf:true,key:'tu',vert:'transformed.xz+=uv.y*uv.y*vec2(sin(uTime*1.9+instanceMatrix[3].x*.4+instanceMatrix[3].z*.23),cos(uTime*1.4+instanceMatrix[3].x*.31))*.11;'});
  const M=new THREE.InstancedMesh(g,m,n),X=new THREE.Matrix4(),q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),C=new THREE.Color();let i=0,gd=0;const R=era==='fa'?RC:RS;
  while(i<n&&gd++<n*8){const x=(r()-.5)*300,z=-150+r()*290,d=R.info(x,z).d;if(era!=='ma'&&d<1.6)continue;if(Math.abs(x)<4&&z<0)continue;if(Math.abs(z)<4&&era!=='fa'&&Math.abs(x)>80)continue;if(z>90&&Math.abs(x-2)<6)continue;if(era==='ma'&&(Math.abs(x-1)<1.6||Math.abs(z)<1.4||Math.hypot(x,z)<7))continue;if(bare(era,x,z)>70)continue;const y=height(x,z,era);if(y<-2.1)continue;
    const s=.6+r()*.9;q.setFromAxisAngle(Y,r()*6.28);X.compose(new THREE.Vector3(x,y-.03,z),q,new THREE.Vector3(s,s*(era==='ma'?.75:1),s));M.setMatrixAt(i,X);M.setColorAt(i,C.setHSL(.19+r()*.06,.14+r()*.14,.7+r()*.2));i++}
  M.count=i;M.frustumCulled=false;M.receiveShadow=true;return M}
