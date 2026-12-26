// Helyszíni AR. Két út: (1) kamera + iránytű + GPS minden telefonon, (2) WebXR mozgáskövetéssel (Android Chrome), két ismert ponthoz igazítva.
import * as THREE from 'three';
import {SITE,fromLL,dist} from './site.js';
import {UI} from './content.js';
import {U} from './materials.js';
import {clamp} from './util.js';
const $=i=>document.getElementById(i),D=Math.PI/180,wrap=a=>((a+180)%360+360)%360-180,Y=new THREE.Vector3(0,1,0);
// irány a modellben; a két kapu egymáshoz mért iránya adja az igazítást, így mindkettő a helyére kerül
const bear=(a,b)=>Math.atan2(b[0]-a[0],a[1]-b[1])/D;
const PS=[2.3,89.6],PN=[0,-89.6];
// p: hol állsz (modell x, z), a: merre nézel (0 = a modell északa, óramutató szerint)
export const PLACES=[{id:'s',p:[2.3,118],a:0},{id:'via',p:[-3.2,60],a:-4},{id:'p',p:[16,22],a:-68},{id:'n',p:[4,-118],a:182}];
const PINS={s:{p:PS,a:bear(PS,PN)},n:{p:PN,a:bear(PN,PS)}};
export class AR{
  constructor(o){Object.assign(this,o);this.on=false;this.kind=null;this.rig=new THREE.Group();this.scene.add(this.rig);
    const m=new THREE.ShadowMaterial({opacity:.34,depthWrite:false});m.fog=false;this.floor=new THREE.Mesh(new THREE.PlaneGeometry(260,260).rotateX(-Math.PI/2),m);this.floor.position.y=.015;this.floor.receiveShadow=true;this.floor.visible=false;this.floor.renderOrder=-1;this.scene.add(this.floor);
    this.ring=new THREE.Mesh(new THREE.RingGeometry(.09,.115,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#fff',depthTest:false}));this.ring.visible=false;this.rig.add(this.ring);
    this.ori=e=>this.onOri(e);let F=null;try{F=+localStorage.getItem('kelemantia-latoszog')}catch{}this.F=F>30&&F<100?F:64;
    const c=this.dom,P=new Map();let pd=0;c.addEventListener('pointerdown',e=>{if(this.kind!=='cam')return;P.set(e.pointerId,[e.clientX,e.clientY]);pd=0});
    c.addEventListener('pointermove',e=>{const q=P.get(e.pointerId);if(!q||this.kind!=='cam')return;const dx=e.clientX-q[0],dy=e.clientY-q[1];P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size===1){const k=this.cam.fov/innerHeight;this.user-=dx*k;this.set=true;if(!this.sens)this.tilt=clamp(this.tilt+dy*k,-70,70)}else{const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd){this.F=clamp(this.F*pd/d,38,95);try{localStorage.setItem('kelemantia-latoszog',this.F.toFixed(1))}catch{}}pd=d}});
    const up=e=>{P.delete(e.pointerId);pd=0};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
    $('ar-x').onclick=()=>this.leave();$('ar-here').onclick=()=>this.pin();$('ar-real').onclick=()=>{this.real=!this.real;this.paint()};$('ar-pan').addEventListener('beforexrselect',e=>e.preventDefault())}
  // ---- közös
  reset(kind){this.kind=kind;this.on=true;this.real=false;this.user=0;this.corr=null;this.set=false;this.sens=false;this.tilt=0;this.q=null;this.raw=null;this.at=null;this.fix=null;this.site=null;this.rec={};this.first=true;this.anch=0;this.pos=new THREE.Vector3(2.3,1.62,118);document.body.dataset.ar=kind}
  paint(){const E=$('ar-eras'),A=$('ar-at');E.textContent=A.textContent='';for(const[id,n]of this.eras()){const b=document.createElement('button');b.textContent=n;b.setAttribute('aria-pressed',this.S.era===id);b.onclick=async()=>{await this.setEra(id,{hour:this.S.hour});this.dress();this.paint()};E.append(b)}
    const t=this.kind==='table',L=t?[]:this.kind==='walk'?PLACES.filter(p=>PINS[p.id]):PLACES;const add=(id,n)=>{const b=document.createElement('button');b.textContent=n;b.setAttribute('aria-pressed',this.at===id);b.onclick=()=>this.stand(id,true);A.append(b)};if(this.kind==='cam'&&this.site)add('gps','GPS');for(const p of L)add(p.id,UI['ar_'+p.id]);A.hidden=t;
    $('ar-here').hidden=this.kind!=='walk';$('ar-real').setAttribute('aria-pressed',this.real);const g=this.group();if(g)g.visible=!this.real;this.floor.visible=!this.real&&U.uAR.value===1;
    let h=UI.ar_h;if(this.kind==='walk')h=this.anch===2?UI.ar_two:this.anch===1?UI.ar_one:UI['ar_h'+(this.at||'s')];if(t)h=UI.ar_ht;if(this.nocam)h=UI.ar_nocam;$('ar-hint').textContent=h;this.status()}
  status(){let s='';if(this.kind==='cam'){if(this.site)s=UI.ar_on.replace('{n}',Math.round(this.fix.acc));else if(this.fix){const k=this.fix.d/1000;s=UI.ar_off.replace('{n}',k<10?k.toFixed(1):Math.round(k))}else s=this.gpsErr?UI.ar_nogps:UI.ar_wait}$('ar-st').textContent=s;$('ar-st').hidden=!s}
  // ---- 1. kamera, iránytű, GPS. A koppintás kezelőjéből hívandó: iOS-en az engedélykérés nem jöhet await után.
  async camera(){const ask=window.DeviceOrientationEvent?.requestPermission?.().catch(()=>'denied'),got=navigator.mediaDevices?.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}}}).catch(()=>null);
    this.reset('cam');this.gpsErr=!navigator.geolocation;if(navigator.geolocation)this.watch=navigator.geolocation.watchPosition(p=>this.onPos(p.coords),()=>{this.gpsErr=true;this.status()},{enableHighAccuracy:true,maximumAge:2000,timeout:20000});
    const stream=await got;await ask;if(!this.on)return stream?.getTracks().forEach(t=>t.stop());this.nocam=!stream;
    if(stream){this.stream=stream;const v=this.video=document.createElement('video');v.playsInline=v.muted=true;v.setAttribute('playsinline','');v.srcObject=stream;await v.play().catch(()=>{});this.tex=new THREE.VideoTexture(v);this.tex.colorSpace=THREE.SRGBColorSpace}
    this.ev='ondeviceorientationabsolute'in window?'deviceorientationabsolute':'deviceorientation';addEventListener(this.ev,this.ori);navigator.wakeLock?.request('screen').then(w=>this.lock=w).catch(()=>{});
    this.world(this.nocam?0:1);this.scene.background=this.tex||null;if(!this.at)this.stand('s');this.paint()}
  onOri(e){if(e.alpha==null)return;const s=(screen.orientation?.angle??window.orientation??0)*D,q=new THREE.Quaternion().setFromEuler(new THREE.Euler(e.beta*D,e.alpha*D,-e.gamma*D,'YXZ')).multiply(new THREE.Quaternion(-Math.SQRT1_2,0,0,Math.SQRT1_2)).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),-s));
    const d=new THREE.Vector3(0,0,-1).applyQuaternion(q),was=this.sens;this.raw=q;this.sens=true;if(Math.abs(d.y)<.85){this.head=Math.atan2(d.x,-d.z)/D;const c=e.webkitCompassHeading;
      if(this.ev==='deviceorientation'&&c!=null&&c>=0&&!(e.webkitCompassAccuracy<0)){const t=wrap(c+s/D-this.head); /* iOS: a készülék tetejének iránya, fekvő tartásban a képernyő szögével tolva */this.corr=this.corr==null?t:this.set?this.corr:this.corr+wrap(t-this.corr)*.03}else if(this.corr==null)this.corr=0}
    if(!was&&this.at&&this.at!=='gps')this.stand(this.at)}
  // a kamera iránya a modellben: műszer + iránytű-javítás + mágneses elhajlás + az erőd elfordulása + kézi igazítás
  turn(){return(this.corr||0)+SITE.decl+SITE.rot+this.user}
  onPos(c){const[x,z]=fromLL(c.latitude,c.longitude),acc=c.accuracy||99,now=performance.now();if(this.fix&&acc>35&&acc>this.fix.acc*1.5&&now-this.fix.t<12000)return;const near=Math.hypot(x,z)<260&&acc<60,was=this.site;this.fix={x,z,acc,t:now,d:dist(c.latitude,c.longitude)};this.site=near;if(near&&!was){this.stand('gps');this.paint()}else if(was&&!near){this.stand('s');this.paint()}else this.status()}
  stand(id,tap){this.at=id;const p=PLACES.find(p=>p.id===id);if(this.kind==='walk'){this.anch=Object.keys(this.rec).length>1?2:this.rec[id]?1:0;if(tap)this.paint();return}
    if(p){this.pos.set(p.p[0],1.62,p.p[1]);if(!this.site){this.user=0;this.tilt=0;if(this.sens&&this.head!=null)this.user=wrap(p.a-this.head-this.turn());else this.user=p.a-SITE.decl-SITE.rot}}else if(this.fix)this.pos.set(this.fix.x,1.62,this.fix.z);if(!p)this.user=this.set?this.user:0;if(tap)this.paint()}
  // ---- 2. WebXR
  async xr(kind){const s=await navigator.xr.requestSession('immersive-ar',{requiredFeatures:['local-floor'],optionalFeatures:['dom-overlay','hit-test'],domOverlay:{root:$('ar')}});this.reset(kind);this.ses=s;this.nocam=false;this.at=kind==='walk'?'s':null;this.R.xr.enabled=true;this.R.xr.setReferenceSpaceType('local-floor');this.world(kind==='table'?2:1);
    this.home=this.cam.parent;this.rig.add(this.cam);this.cam.near=.1;this.cam.far=2500;s.addEventListener('end',()=>{this.ses=null;this.leave()});await this.R.xr.setSession(s);
    if(kind==='table'){this.k=220;this.rig.scale.setScalar(this.k);this.group().visible=false;s.addEventListener('select',()=>this.put());try{const v=await s.requestReferenceSpace('viewer');this.hits=await s.requestHitTestSource({space:v})}catch{this.hits=null}}this.paint();if(kind==='table'&&this.hits)this.group().visible=false}
  pose(f){const p=f?.getViewerPose(this.R.xr.getReferenceSpace());if(!p)return null;const o=p.transform.orientation,d=new THREE.Vector3(0,0,-1).applyQuaternion(new THREE.Quaternion(o.x,o.y,o.z,o.w)),t=p.transform.position;return{x:t.x,y:t.y,z:t.z,a:Math.atan2(d.x,-d.z)/D}}
  // az XR-tér illesztése: forgatás a függőleges körül, aztán eltolás, hogy a mért pont a modell pontjára essen
  fit(turn,q,m,y=0){this.rig.rotation.set(0,-turn*D,0);const v=new THREE.Vector3(q.x,y,q.z).multiplyScalar(this.rig.scale.x).applyAxisAngle(Y,-turn*D);this.rig.position.set(m[0]-v.x,-v.y,m[1]-v.z);this.rig.updateMatrixWorld(true)}
  pin(){const q=this.v;if(!q)return;const id=this.at||'s',m=PINS[id],o=id==='s'?'n':'s',r=this.rec[o];this.rec[id]={x:q.x,z:q.z};let turn=m.a-q.a;this.anch=1;if(r){const L=Math.hypot(q.x-r.x,q.z-r.z),A=PINS[o].p,M=Math.hypot(m.p[0]-A[0],m.p[1]-A[1]);if(Math.abs(L-M)<M*.12){turn=bear(A,m.p)-Math.atan2(q.x-r.x,-(q.z-r.z))/D;this.anch=2}else delete this.rec[o]}this.fit(turn,q,m.p);this.paint()}
  put(){const h=this.hit||(!this.hits&&this.v&&{x:this.v.x+Math.sin(this.v.a*D)*.9,y:this.v.y-.55,z:this.v.z-Math.cos(this.v.a*D)*.9});if(!h)return;this.fit(-this.v.a,h,[0,0],h.y);this.group().visible=!this.real;this.ring.visible=false;this.done=true}
  // ---- képkocka
  update(dt,f){if(!this.on)return;if(this.ses){this.v=this.pose(f);if(!this.v)return;if(this.kind==='walk'&&this.first){this.first=false;const p=PINS.s;this.fit(p.a-this.v.a,this.v,[p.p[0],p.p[1]+10])}
      if(this.kind==='table'){this.hit=null;const h=this.hits&&f.getHitTestResults(this.hits)[0]?.getPose(this.R.xr.getReferenceSpace());if(h){const t=h.transform.position;this.hit={x:t.x,y:t.y,z:t.z};this.ring.position.set(t.x,t.y,t.z)}this.ring.visible=!!h&&!this.done;if(!this.hits&&!this.done)this.put()}return}
    const v=this.video,W=innerWidth,H=innerHeight;let foc=Math.max(W,H)/2/Math.tan(this.F*D/2);if(v?.videoWidth){const s=Math.max(W/v.videoWidth,H/v.videoHeight),a=W/(v.videoWidth*s),b=H/(v.videoHeight*s);foc=Math.max(v.videoWidth,v.videoHeight)*s/2/Math.tan(this.F*D/2);this.tex.repeat.set(a,b);this.tex.offset.set((1-a)/2,(1-b)/2)}
    const fov=2*Math.atan(H/2/foc)/D;if(Math.abs(fov-this.cam.fov)>.01){this.cam.fov=fov;this.cam.updateProjectionMatrix()}
    if(this.at==='gps'&&this.fix){const k=1-Math.exp(-dt*1.1);this.pos.x+=(this.fix.x-this.pos.x)*k;this.pos.z+=(this.fix.z-this.pos.z)*k}
    const q=(this.raw?this.raw.clone():new THREE.Quaternion().setFromEuler(new THREE.Euler(this.tilt*D,0,0))).premultiply(new THREE.Quaternion().setFromAxisAngle(Y,-this.turn()*D));if(!this.q)this.q=q.clone();else this.q.slerp(q,1-Math.exp(-dt*16));this.cam.quaternion.copy(this.q);this.cam.position.copy(this.pos)}
  leave(){if(!this.on)return;const s=this.ses;this.on=false;this.ses=null;if(this.watch!=null)navigator.geolocation.clearWatch(this.watch);this.watch=null;if(this.ev)removeEventListener(this.ev,this.ori);this.stream?.getTracks().forEach(t=>t.stop());this.lock?.release?.().catch(()=>{});this.tex?.dispose();this.video=this.tex=this.stream=this.lock=null;this.scene.background=null;this.hits=null;this.done=false;this.ring.visible=false;this.nocam=false;
    if(this.home){this.home.add(this.cam);this.home=null}this.cam.scale.setScalar(1);this.cam.far=9000;this.rig.scale.setScalar(1);this.rig.position.set(0,0,0);this.rig.rotation.set(0,0,0);const g=this.group();if(g)g.visible=true;this.world(0);this.kind=null;delete document.body.dataset.ar;s?.end().catch(()=>{});this.R.xr.enabled=false;this.bye()}
  // 0: teljes világ, 1: csak épületek és emberek, 2: asztali makett a talajjal
  world(n){U.uAR.value=n;this.dress();this.floor.visible=n===1}
}
