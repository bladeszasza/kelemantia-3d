// Geometria-gyűjtő: minden elem anyagonként egyetlen hálóba kerül (kevés rajzolási hívás).
// 1 egység = 1 méter, y felfelé, -z észak, +x kelet. Ez közvetlenül exportálható glTF-be is (AR).
import * as THREE from 'three';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),t1=V(),t2=V(),t3=V();
const TH=m=>/thatch/.test(m)?.3:.12;
export class Builder{
  constructor(){this.b={};this.ev=1;this.tint=[1,1,1];this.M=null;this.col=[];this.torch=[]}
  bk(m){return this.b[m]??={pl:m.includes('plaster'),p:[],n:[],u:[],c:[],e:[],i:[]}}
  with(o,f){const s={};for(const k in o){s[k]=this[k];this[k]=o[k]}f();for(const k in s)this[k]=s[k]}
  vtx(B,x,y,z,nx,ny,nz,u,v){if(this.M){t1.set(x,y,z).applyMatrix4(this.M);t2.set(nx,ny,nz).transformDirection(this.M);B.p.push(t1.x,t1.y,t1.z);B.n.push(t2.x,t2.y,t2.z)}else{B.p.push(x,y,z);B.n.push(nx,ny,nz)}
    B.u.push(u,v);const w=B.pl&&this.wall,t=this.tint;w?B.c.push(t[0]*w[0],t[1]*w[1],t[2]*w[2]):B.c.push(t[0],t[1],t[2]);B.e.push(this.ev);return B.p.length/3-1}
  // a,b,c,d óramutatóval ellentétes sorrend, kívülről nézve
  quad(m,a,b,c,d,uv,n){const B=this.bk(m);if(!n){t2.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);t3.set(d[0]-a[0],d[1]-a[1],d[2]-a[2]);if(t3.lengthSq()<1e-9)t3.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]);t2.cross(t3).normalize();n=[t2.x,t2.y,t2.z]}
    const P=[a,b,c,d],i=P.map((p,k)=>this.vtx(B,...p,...n,uv[k][0],uv[k][1]));B.i.push(i[0],i[1],i[2],i[0],i[2],i[3])}
  tri(m,a,b,c,uv){const B=this.bk(m);t2.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);t3.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]);t2.cross(t3).normalize();const n=[t2.x,t2.y,t2.z];const i=[a,b,c].map((p,k)=>this.vtx(B,...p,...n,uv[k][0],uv[k][1]));B.i.push(...i)}
  box(m,x0,y0,z0,x1,y1,z1,{bottom=false,uv=null,col=false}={}){const q=(a,b,c,d,w)=>this.quad(m,a,b,c,d,w);
    q([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]);
    q([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[[-x1,y0],[-x0,y0],[-x0,y1],[-x1,y1]]);
    q([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[[-z1,y0],[-z0,y0],[-z0,y1],[-z1,y1]]);
    q([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[[z0,y0],[z1,y0],[z1,y1],[z0,y1]]);
    q([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[[x0,-z1],[x1,-z1],[x1,-z0],[x0,-z0]]);
    if(bottom)q([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[[x0,z0],[x1,z0],[x1,z1],[x0,z1]]);
    if(col)this.block(x0,z0,x1,z1,y0,y1)}
  block(x0,z0,x1,z1,y0=0,y1=9){if(this.nocol)return;if(this.M){const a=[[x0,z0],[x1,z0],[x0,z1],[x1,z1]].map(p=>t1.set(p[0],0,p[1]).applyMatrix4(this.M).toArray());x0=Math.min(...a.map(p=>p[0]));x1=Math.max(...a.map(p=>p[0]));z0=Math.min(...a.map(p=>p[2]));z1=Math.max(...a.map(p=>p[2]))}
    this.col.push([Math.min(x0,x1),Math.min(z0,z1),Math.max(x0,x1),Math.max(z0,z1),y0,y1])}
  // Fal nyílásokkal. ax='x': x mentén fut, z=f középvonallal. ops: {at,w,y0,y1}
  run(m,ax,f,a,b,y0,y1,th,ops=[],{wood=true}={}){const h=th/2;const bx=(s,e,ya,yb,mm=m,g=0)=>{if(e-s<.01||yb-ya<.01)return;ax==='x'?this.box(mm,s,ya,f-h-g,e,yb,f+h+g):this.box(mm,f-h-g,ya,s,f+h+g,yb,e)};
    ops=ops.filter(o=>o.at-o.w/2>a+.15&&o.at+o.w/2<b-.15).sort((p,q)=>p.at-q.at);let c=a,cs=a;
    const cb=(s,e)=>{if(e-s>.02)ax==='x'?this.block(s,f-h,e,f+h,y0,y1):this.block(f-h,s,f+h,e,y0,y1)};
    for(const o of ops){const s=o.at-o.w/2,e=o.at+o.w/2;if(s<c)continue;bx(c,s,y0,y1);bx(s,e,y0,o.y0);bx(s,e,o.y1,y1);
      if(wood&&!o.arch){const sv=this.tint;this.tint=[.8,.75,.7];bx(s-.14,e+.14,o.y1,o.y1+.16,'wood',.035);if(o.y0>y0+.1)bx(s-.08,e+.08,o.y0-.08,o.y0,'wood',.05);this.tint=sv}
      if(this.mid&&!o.door&&o.y0>y0+.1){const v=this.tint;this.tint=[1,1,1];const g=f>this.mid[ax==='x'?1:0],[p,q]=(ax==='x')===g?[s,e]:[e,s],P=(t,y)=>ax==='x'?[t,y,f]:[f,y,t];this.quad('dark',P(p,o.y0),P(q,o.y0),P(q,o.y1),P(p,o.y1),[[0,0],[1,0],[1,1],[0,1]]);this.tint=v}
      if(o.arch)this.arch(m,ax,f,o.at,o.w,o.y1-o.w/2,th);if(o.door||o.y0<=y0+.1){cb(cs,s);cs=e;if(o.y0>y0+.1)ax==='x'?this.block(s,f-h,e,f+h,y0,o.y0):this.block(f-h,s,f+h,e,y0,o.y0)}c=e}
    bx(c,b,y0,y1);cb(cs,b)}
  // félköríves lezárás kőkerettel
  arch(m,ax,f,at,w,ys,th,{ring=.2,rm='ashlar',seg=8}={}){const R=w/2,s=new THREE.Shape();s.moveTo(-R,0);s.lineTo(-R,R);s.lineTo(R,R);s.lineTo(R,0);s.absarc(0,0,R,0,Math.PI,false);const M=d=>ax==='x'?new THREE.Matrix4().makeTranslation(at,ys,f-d/2):new THREE.Matrix4().makeRotationY(-Math.PI/2).setPosition(f+d/2,ys,at);
    this.extrude(m,s,th,M(th),seg);if(ring){const q=new THREE.Shape();q.absarc(0,0,R+ring,0,Math.PI,false);q.absarc(0,0,R,Math.PI,0,true);this.extrude(rm,q,th+.12,M(th+.12),seg)}}
  // oromfal
  gable(m,ax,f,a,b,y0,yr,th){const h=th/2,c=(a+b)/2,p=(s,y,o)=>ax==='x'?[s,y,f+o]:[f+o,y,s],uv=[[a,y0],[b,y0],[c,yr]];
    if(ax==='x'){this.tri(m,p(a,y0,h),p(b,y0,h),p(c,yr,h),uv);this.tri(m,p(b,y0,-h),p(a,y0,-h),p(c,yr,-h),uv)}else{this.tri(m,p(b,y0,h),p(a,y0,h),p(c,yr,h),uv);this.tri(m,p(a,y0,-h),p(b,y0,-h),p(c,yr,-h),uv)}}
  cyl(m,x,y0,z,r0,r1,h,n=10,{top=true,uvs=1}={}){const B=this.bk(m),L=2*Math.PI*r0,s=(r0-r1)/h,b=[];for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,c=Math.cos(a),d=Math.sin(a),l=1/Math.hypot(1,s);b.push(this.vtx(B,x+c*r0,y0,z+d*r0,c*l,s*l,d*l,i/n*L*uvs,y0),this.vtx(B,x+c*r1,y0+h,z+d*r1,c*l,s*l,d*l,i/n*L*uvs,y0+h))}
    for(let i=0;i<n;i++){const k=b[i*2],l=b[i*2+1],p=b[i*2+2],q=b[i*2+3];B.i.push(k,l,p,l,q,p)}
    if(top&&r1>.01){const c=this.vtx(B,x,y0+h,z,0,1,0,0,0);let f=null;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,k=this.vtx(B,x+Math.cos(a)*r1,y0+h,z+Math.sin(a)*r1,0,1,0,Math.cos(a)*r1,Math.sin(a)*r1);if(f!==null)B.i.push(c,k,f);f=k}}}
  // gerenda két pont között
  beam(m,a,b,w,h=w){const A=V(...a),D=V(...b).sub(A),l=D.length(),M=new THREE.Matrix4(),q=new THREE.Quaternion().setFromUnitVectors(V(0,0,1),D.normalize());M.compose(A,q,V(1,1,1));if(this.M)M.premultiply(this.M);this.with({M},()=>this.box(m,-w/2,-h/2,0,w/2,h/2,l,{bottom:true}))}
  geom(m,g,{M=null,uv=1}={}){const B=this.bk(m),G=g.index?g:g,p=G.attributes.position,n=G.attributes.normal,u=G.attributes.uv,o=B.p.length/3,sv=this.M;if(M){this.M=sv?sv.clone().multiply(M):M}
    for(let i=0;i<p.count;i++)this.vtx(B,p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i),u?u.getX(i)*uv:0,u?u.getY(i)*uv:0);
    if(G.index)for(let i=0;i<G.index.count;i++)B.i.push(o+G.index.getX(i));else for(let i=0;i<p.count;i++)B.i.push(o+i);this.M=sv}
  // Kihúzott alakzat: a rajz síkja (u,v) -> helyi x,y; mélység helyi z
  extrude(m,shape,depth,M,seg=10,swap=true){const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:seg});if(swap){const u=g.attributes.uv,n=g.attributes.normal,p=g.attributes.position;for(let i=0;i<u.count;i++)if(Math.abs(n.getZ(i))<.5){const a=Math.abs(n.getX(i))>.7?p.getY(i):p.getX(i)*1.2;u.setXY(i,p.getZ(i),a)}}this.geom(m,g,{M});g.dispose()}
  prism(m,pts,y0,y1){const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],-p[1])));this.extrude(m,s,y1-y0,new THREE.Matrix4().makeRotationX(-Math.PI/2).setPosition(0,y0,0),10,false)}
  // Cserepezett tetősík: e0->e1 eresz, r0,r1 gerinc (r0 az e0 fölött). Tegula + imbrex.
  slope(e0,e1,r1,r0,{ribs=true,mat='tile',th=.12}={}){const E0=V(...e0),E1=V(...e1),R0=V(...r0),R1=V(...r1),eu=E1.clone().sub(E0),L=eu.length();eu.divideScalar(L);
    const ta=R0.clone().sub(E0).dot(eu)/L,tb=R1.clone().sub(E0).dot(eu)/L,up=R0.clone().sub(E0).addScaledVector(eu,-ta*L),H=up.length();up.divideScalar(H);const N=eu.clone().cross(up).normalize();
    this.quad(mat,e0,e1,r1,r0,[[0,0],[L,0],[tb*L,H],[ta*L,H]],[N.x,N.y,N.z]);
    const a=E0.clone().addScaledVector(N,-th),b=E1.clone().addScaledVector(N,-th);this.quad(mat,a.toArray(),b.toArray(),e1,e0,[[0,0],[L,0],[L,.1],[0,.1]]);
    if(!ribs)return;if(mat.includes('tile')){const wm=mat.startsWith('roof_')?'roof_wood':'wood',m=Math.max(2,Math.round(L/1.05)),sv=this.tint;this.tint=[.62,.5,.4];const P=(s,q)=>E0.clone().addScaledVector(eu,s).addScaledVector(up,q).addScaledVector(N,-th-.06).toArray();for(let i=0;i<m;i++){const t=(i+.5)/m;let f=1;if(ta>.001&&t<ta)f=t/ta;if(tb<.999&&t>tb)f=(1-t)/(1-tb);if(f*H<1)continue;this.beam(wm,P(t*L,.05),P(t*L,.95),.09,.12)}this.tint=sv}
    const n=Math.max(2,Math.round(L/.42)),B=this.bk(mat+'~'),rr=.095,K=4;
    for(let i=0;i<=n;i++){const t=i/n;let f=1;if(ta>.001&&t<ta)f=t/ta;if(tb<.999&&t>tb)f=(1-t)/(1-tb);if(f*H<.25)continue;{const p=E0.clone().addScaledVector(eu,t*L).addScaledVector(up,-.062),q=a=>p.clone().addScaledVector(eu,Math.cos(a)*.112).addScaledVector(N,Math.sin(a)*.125-.012).toArray(),sv=this.tint;this.tint=sv.map(v=>v*.92);const A=q(0),B=q(Math.PI*.28),C=q(Math.PI*.5),D=q(Math.PI*.72),F=q(Math.PI);this.tri(mat+'~',F,A,B,[[.1,.1],[.3,.1],[.28,.2]]);this.tri(mat+'~',F,B,C,[[.1,.1],[.28,.2],[.2,.22]]);this.tri(mat+'~',F,C,D,[[.1,.1],[.2,.22],[.12,.2]]);this.tint=sv}const x=E0.clone().addScaledVector(eu,t*L),y=x.clone().addScaledVector(up,f*H),id=[];
      x.addScaledVector(up,-.05);
      for(let k=0;k<=K;k++){const g=k/K*Math.PI,c=Math.cos(g),s=Math.sin(g),nx=eu.x*c+N.x*s,ny=eu.y*c+N.y*s,nz=eu.z*c+N.z*s,u=.21+i*.42+c*.07;
        id.push(this.vtx(B,x.x+nx*rr*1.1,x.y+ny*rr*1.1,x.z+nz*rr*1.1,nx,ny,nz,u,0),this.vtx(B,y.x+nx*rr,y.y+ny*rr,y.z+nz*rr,nx,ny,nz,u,f*H))}
      for(let k=0;k<K;k++){const p=id[k*2],q=id[k*2+1],r=id[k*2+2],s=id[k*2+3];B.i.push(p,q,r,q,s,r)}}}
  ridge(a,b,r=.15,mat='tile'){const A=V(...a),D=V(...b).sub(A),L=D.length();D.divideScalar(L);const s=V(-D.z,0,D.x).normalize(),B=this.bk(mat),id=[],K=5;const u=D.clone().cross(s).multiplyScalar(-1);if(u.y<0)u.negate();
    for(let k=0;k<=K;k++){const g=k/K*Math.PI,c=Math.cos(g),q=Math.sin(g),n=s.clone().multiplyScalar(c).addScaledVector(u,q);for(const e of[0,L]){const p=A.clone().addScaledVector(D,e).addScaledVector(n,r);id.push(this.vtx(B,p.x,p.y,p.z,n.x,n.y,n.z,.2+c*.05,e))}}
    for(let k=0;k<K;k++){const p=id[k*2],q=id[k*2+1],t=id[k*2+2],v=id[k*2+3];B.i.push(p,q,t,q,v,t)}}
  // nyeregtető. ax: a gerinc iránya
  shadeTile(x,z,f){const s=this.tint,a=Math.sin(x*12.9+z*7.3)*.5+.5,g=Math.sin(x*3.1-z*5.7)*.5+.5;this.tint=[.8+a*.24,.78+a*.2+g*.08,.76+a*.16+g*.14];const r=f();this.tint=s;return r}
  roof(...a){const m=a[7]?.mat||'tile';return m==='tile'?this.shadeTile(a[1],a[2],()=>this.gableRoof(...a)):this.gableRoof(...a)}
  gableRoof(ax,x0,z0,x1,z1,ye,pitch,{ov=.5,og=.45,mat='tile',ribs=true}={}){const t=Math.tan(pitch);
    if(ax==='x'){const c=(z0+z1)/2,w=(z1-z0)/2,yr=ye+w*t,y=ye-ov*t,a=x0-og,b=x1+og;this.slope([a,y,z1+ov],[b,y,z1+ov],[b,yr,c],[a,yr,c],{ribs,mat,th:TH(mat)});this.slope([b,y,z0-ov],[a,y,z0-ov],[a,yr,c],[b,yr,c],{ribs,mat,th:TH(mat)});if(ribs||TH(mat)>.2)this.ridge([a,yr,c],[b,yr,c],ribs?.15:.27,mat);return yr}
    const c=(x0+x1)/2,w=(x1-x0)/2,yr=ye+w*t,y=ye-ov*t,a=z0-og,b=z1+og;this.slope([x1+ov,y,b],[x1+ov,y,a],[c,yr,a],[c,yr,b],{ribs,mat,th:TH(mat)});this.slope([x0-ov,y,a],[x0-ov,y,b],[c,yr,b],[c,yr,a],{ribs,mat,th:TH(mat)});if(ribs||TH(mat)>.2)this.ridge([c,yr,a],[c,yr,b],ribs?.15:.27,mat);return yr}
  pyramid(...a){return this.shadeTile(a[0],a[1],()=>this.hipRoof(...a))}
  hipRoof(x0,z0,x1,z1,ye,h,ov=.45,mat='tile'){const X0=x0-ov,X1=x1+ov,Z0=z0-ov,Z1=z1+ov,c=[(x0+x1)/2,ye+h,(z0+z1)/2];this.slope([X0,ye,Z1],[X1,ye,Z1],c,c,{mat});this.slope([X1,ye,Z1],[X1,ye,Z0],c,c,{mat});this.slope([X1,ye,Z0],[X0,ye,Z0],c,c,{mat});this.slope([X0,ye,Z0],[X0,ye,Z1],c,c,{mat});
    for(const p of[[X0,ye,Z0],[X1,ye,Z0],[X0,ye,Z1],[X1,ye,Z1]])this.ridge(p,c,.12,mat)}
  build(set,group,{cast=true}={}){const out={};for(const m in this.b){const B=this.b[m];if(!B.i.length)continue;const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(B.p),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(B.n),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(B.u),2));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(B.c),3));g.setAttribute('aEv',new THREE.BufferAttribute(new Float32Array(B.e),1));
      g.setIndex(new THREE.BufferAttribute(B.p.length/3>65535?new Uint32Array(B.i):new Uint16Array(B.i),1));const k=m.replace(/^roof_|~$/g,''),M=new THREE.Mesh(g,set[k]);M.name=m;M.castShadow=cast&&k!=='dark'&&!m.endsWith('~');M.receiveShadow=k!=='dark';M.matrixAutoUpdate=false;group.add(M);out[m]=M}
    return out}
}
