import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {makeTextures} from './textures.js';
import {makeSet,U} from './materials.js';
import {stoneFort,timberCamp,ruins} from './fort.js';
import {buildGround,groundMat,buildRiver,buildTrees,buildTufts,height} from './land.js';
import {Sky} from './sky.js';
import {buildLife,puffs,buildFlames,buildShips,buildBirds} from './life.js';
import {BLD,FORT,GATES,CAMP,shoreZ} from './plan.js';
import {ERAS,SPOTS,TOUR,FINDS,QUIZ,SOURCES,FACTS,KNOW,UI,LANG} from './content.js';
import {ready,pickLang} from './i18n.js';
import {Walker} from './walk.js';
import {findMesh} from './finds.js';
import {Sound} from './audio.js';
import {clamp,lerp,ease,smooth} from './util.js';

const $=i=>document.getElementById(i),V=a=>new THREE.Vector3(...a),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(pointer:coarse)').matches,low=touch||innerWidth<760||(navigator.hardwareConcurrency||8)<4;
const pause=()=>new Promise(r=>setTimeout(r,16)),bar=(f,t)=>{$('bar').style.width=f*100+'%';$('loadtext').textContent=t;return pause()};
await ready;const canvas=$('view');let R;
try{R=new THREE.WebGLRenderer({canvas,antialias:true,stencil:true,powerPreference:'high-performance'})}catch(e){delete $('loadtext').dataset.t;$('loadtext').textContent=UI.nogl;throw e}
R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.06;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.shadowMap.autoUpdate=false;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(46,1,.25,9000);scene.add(cam);
const maxPR=Math.min(devicePixelRatio||1,low?1.35:1.5);let pr=Math.min(maxPR,low?1.1:1.25);
let held8=false;const size=()=>{if(R.xr.isPresenting)return;R.setPixelRatio(held8?Math.min(pr,1.5):pr);R.setSize(innerWidth,innerHeight,false);if(held8){ar?.eng?.resize();return}cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<.8?62:cam.aspect<1.2?54:46;cam.updateProjectionMatrix()};size();addEventListener('resize',size);
const ctl=new OrbitControls(cam,canvas);ctl.enableDamping=true;ctl.dampingFactor=.07;ctl.maxPolarAngle=1.53;ctl.minDistance=5;ctl.maxDistance=560;ctl.zoomSpeed=.8;ctl.panSpeed=.7;ctl.screenSpacePanning=false;

const S={era:null,mode:'intro',roofs:false,ev:0,evT:0,pins:true,hour:16.6,fire:false,spot:null};
const eras={};let T,sky,river,ships,birds;const snd=new Sound();buildLife.cam={position:new THREE.Vector3()};
const shadow=()=>{R.shadowMap.needsUpdate=true};

// ---- korszakok felépítése (igény szerint, egyszer)
function make(id){if(eras[id])return eras[id];const wipe={value:new THREE.Vector2(0,0)},set=makeSet(T,wipe),g=new THREE.Group(),ground=buildGround(id,groundMat(T,id,wipe));g.add(ground);
  const b=id==='fa'?timberCamp():id==='ma'?ruins():stoneFort(id),stat=new THREE.Group(),out=b.build(set,stat);g.add(stat);
  const roofs=Object.keys(out).filter(k=>k.startsWith('roof_')).map(k=>out[k]);for(const m of roofs)m.matrixAutoUpdate=true;
  const tufts=buildTufts(T,id,low?3500:id==='ma'?15000:10000,wipe),life=buildLife(id,wipe);g.add(tufts,life.group);if(S.mode==='ar')tufts.visible=false;
  const e=eras[id]={id,g,tufts,wipe,roofs,stat,life,b,cast:stat.children.filter(m=>m.castShadow)};
  if(b.smoke.length){e.smoke=puffs(T,b.smoke,{n:9});g.add(e.smoke)}
  if(b.fire.length){e.flames=buildFlames(T,b.fire);e.flames.visible=false;e.big=puffs(T,b.fire.filter((_,i)=>i%2===0).map(p=>[p.x,p.y+1,p.z,2.4]),{n:4});e.big.material.uniforms.uC.value.set('#8a5a40');e.big.material.uniforms.uBig.value=1.7;e.big.visible=false;g.add(e.flames,e.big)}
  g.visible=false;scene.add(g);return e}
let wipeA=null;
async function setEra(id,{hour,quick}={}){if(S.era===id){if(hour!=null)setHour(hour,1);return}
  const btn=document.querySelector(`#eras [data-id="${id}"]`);if(!eras[id]){btn?.setAttribute('aria-busy','true');await pause();await pause();make(id);btn?.removeAttribute('aria-busy')}
  if(wipeA){wipeA.old.g.visible=false;wipeA.now.wipe.value.set(0,0);wipeA=null}
  const old=eras[S.era],now=eras[id];S.era=id;closeCard();if(id!=='fa')setFire(false);
  now.g.visible=true;now.life.hide(true);applyRoofs(true);document.querySelectorAll('#eras button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===id));
  $('t-fire').hidden=id!=='fa';$('t-roof').hidden=id==='ma';buildPins();setHour(hour??ERAS.find(e=>e.id===id).hour,quick?0:1);
  if(old){for(const m of old.cast)m.castShadow=false}for(const m of now.cast)m.castShadow=true;shadow();
  if(old&&!quick&&!calm){old.wipe.value.set(0,-1);now.wipe.value.set(0,1);wipeA={old,now,t:0}}else if(old)old.g.visible=false;
  if(W.on)W.world(id,now.b.col);tidyFinds()}
function setHour(h,smoothly){hourA=smoothly&&!calm?{a:S.hour,b:h,t:0}:null;if(!hourA){S.hour=h;light()}}
let hourA=null;function light(){sky.set(S.hour,S.fire?1:0);shadow();$('hour').value=S.hour;const m=Math.round(S.hour*60);$('hourtext').value=`${m/60|0}:${String(m%60).padStart(2,'0')}`}
function setFire(v){if(S.fire===v)return;S.fire=v;U.uFire.value=v?1:0;const e=eras.fa;if(e){e.flames.visible=e.big.visible=v;e.life.group.visible=!v}$('t-fire').setAttribute('aria-pressed',v);if(v&&S.era==='fa')setHour(20.7,1);else if(S.era==='fa')setHour(ERAS[0].hour,1);else light()}
let roofA=0,roofG=0;function applyRoofs(now){roofG=S.roofs?1:0;if(now)roofA=roofG;$('t-roof').setAttribute('aria-pressed',S.roofs);$('t-roof').textContent=S.roofs?UI.roofs_on:UI.roofs_off;moveRoofs();shadow()}
function moveRoofs(){const e=eras[S.era];if(!e)return;const k=ease(roofA);for(const m of e.roofs){m.position.y=k*16;m.visible=roofA<.995}}
const setRoofs=v=>{if(S.roofs===v)return;S.roofs=v;applyRoofs(calm)};

// ---- kamera
let fly=null;function flyTo(p,t,d=2.6,done){const P=V(p),Q=V(t);if(calm)d=.01;fly={p0:cam.position.clone(),t0:ctl.target.clone(),P,Q,d,t:0,lift:Math.min(34,cam.position.distanceTo(P)*.13),done};ctl.enabled=false}
const HOME=[[-86,47,206],[4,0,34]];

// ---- infópontok
let pins=[];function buildPins(){const h=$('pins');h.textContent='';pins=SPOTS.filter(s=>s.e.includes(S.era)).map(s=>{const b=el('button','',s.t);b.onclick=()=>openSpot(s);h.append(b);return{s,b,v:V(s.p),w:0}});pins.forEach(p=>p.w=p.b.offsetWidth||120)}
const pv=new THREE.Vector3();function drawPins(){if(!(S.mode==='free'||S.mode==='ar'&&ar.kind==='cam'&&!ar.real)||!S.pins){$('pins').hidden=true;return}$('pins').hidden=false;const used=[];const L=pins.map(p=>{pv.copy(p.v).project(cam);return{p,x:(pv.x+1)/2*innerWidth,y:(1-pv.y)/2*innerHeight,z:pv.z,d:p.v.distanceTo(cam.position)}}).sort((a,b)=>(b.p.s===S.spot)-(a.p.s===S.spot)||a.d-b.d);
  for(const q of L){const b=q.p.b,off=q.z>1||q.x<-20||q.x>innerWidth+20||q.y<50||q.y>innerHeight+20;b.style.display=off?'none':'';if(off)continue;const w=q.p.w||(q.p.w=b.offsetWidth),r=[q.x-14,q.y-50,q.x-14+w,q.y-14];const hit=used.some(u=>r[0]<u[2]+6&&r[2]>u[0]-6&&r[1]<u[3]+4&&r[3]>u[1]-4);b.classList.toggle('dot',hit);b.classList.toggle('on',q.p.s===S.spot);if(!hit)used.push(r);else used.push([q.x-14,q.y-46,q.x+14,q.y-18]);b.style.transform=`translate(${Math.round(q.x-14)}px,${Math.round(q.y-48)}px)`}}
function openSpot(s,go=true){const get=typeof s==='function'?s:()=>s;S.card=get;S.spot=typeof s==='function'?null:s;s=get();$('c-sub').textContent=s.s;$('c-title').textContent=s.t;$('c-body').textContent=s.b;$('c-know').textContent=s.k;const f=$('c-facts');f.hidden=!s.f;f.textContent='';for(const[a,b]of s.f||[]){const d=el('div');d.append(el('dt','',a),el('dd','',b));f.append(d)}
  const A=$('c-act');A.hidden=true;if(s.fire){A.hidden=false;const n=()=>A.textContent=S.fire?UI.c_morning:UI.c_fire;n();A.onclick=()=>{setFire(!S.fire);n()}}else if(s.id==='barakkok'||s.id==='principia'||s.id==='valyog'){A.hidden=false;const n=()=>A.textContent=S.roofs?UI.roofs_on:UI.c_roofs;n();A.onclick=()=>{setRoofs(!S.roofs);n()}}else if(s.id==='sziluett'){A.hidden=false;A.textContent=UI.c_ko;A.onclick=()=>setEra('ko')}else if(s.id==='fal'){A.hidden=false;A.textContent=UI.c_wall;A.onclick=()=>startWalk([86.6,-30,Math.PI,3.6])}
  $('card').hidden=false;$('card').scrollTop=0;if(go&&S.mode==='free'&&s.cam)flyTo(...s.cam)}
function closeCard(){$('card').hidden=true;S.spot=S.card=null;if(held){cam.remove(held);held=null}}
$('card-x').onclick=closeCard;

// ---- túra
const tour={i:0,t:0,play:!calm,on:false,say:false};const voice=()=>window.speechSynthesis?.getVoices().find(v=>v.lang.toLowerCase().startsWith(LANG));
const tourText=()=>{const s=TOUR[tour.i];$('tour-t').textContent=s.t;$('tour-b').textContent=s.b;$('tour-next').textContent=tour.i===TOUR.length-1?UI.go_walk:UI.next;$('tour-say').hidden=!voice()};window.speechSynthesis?.addEventListener?.('voiceschanged',()=>{$('tour-say').hidden=!voice()});
async function tourGo(i){tour.i=i=clamp(i,0,TOUR.length-1);const s=TOUR[i];tour.t=0;tour.d=Math.max(11,s.b.length*.068+3);$('tour-prev').disabled=i===0;tourText();
  if(tour.say)speak(s.b);tour.busy=true;if(!s.fire)setFire(false);S.roofs=!!s.roofs;await setEra(s.e,{hour:s.hour});applyRoofs(calm);if(s.hour&&!s.fire)setHour(s.hour,1);if(s.fire)setFire(true);if(!tour.on)return;fly=null;const far=cam.position.distanceTo(V(s.cam[0]));flyTo(s.cam[0],s.cam[1],i?clamp(far/50,1.6,3.4):2.6,()=>{tour.busy=false})}
const speak=t=>{const s=window.speechSynthesis;if(!s)return;s.cancel();const u=new SpeechSynthesisUtterance(t);const v=voice();u.lang=v?.lang||LANG;if(v)u.voice=v;u.rate=.98;s.speak(u)};
function tourStep(dt){if(!tour.on||tour.busy)return;const s=TOUR[tour.i];if(tour.play)tour.t+=dt;const k=calm?0:smooth(0,1,clamp(tour.t/tour.d));if(s.to){cam.position.copy(V(s.cam[0])).lerp(V(s.to[0]),k);ctl.target.copy(V(s.cam[1])).lerp(V(s.to[1]),k)}$('tour-bar').style.transform=`scaleX(${clamp(tour.t/tour.d)})`;if(tour.t>=tour.d+.8&&tour.play&&!(tour.say&&speechSynthesis.speaking)&&tour.i<TOUR.length-1)tourGo(tour.i+1)}
$('tour-next').onclick=()=>tour.i===TOUR.length-1?startWalk():tourGo(tour.i+1);$('tour-prev').onclick=()=>tourGo(tour.i-1);$('tour-end').onclick=()=>free();
const playUI=()=>$('tour-play').textContent=tour.play?UI.pause:UI.play;$('tour-play').onclick=()=>{tour.play=!tour.play;playUI()};playUI();
$('tour-say').onclick=()=>{tour.say=!tour.say;$('tour-say').setAttribute('aria-pressed',tour.say);tour.say?speak(TOUR[tour.i].b):speechSynthesis.cancel()};

// ---- módok
function mode(m){S.mode=m;document.body.className={intro:'intro',tour:'touring',walk:'walking',limes:'mapping',ar:'aring',free:''}[m];$('intro').hidden=m!=='intro';$('tour').hidden=m!=='tour';$('walk').hidden=m!=='walk';$('limes').hidden=m!=='limes';$('ar').hidden=m!=='ar';if(m!=='limes')limes?.close();for(const k of['free','tour','walk','limes'])$('m-'+k).setAttribute('aria-pressed',k===m);tour.on=m==='tour';if(m!=='tour')window.speechSynthesis?.cancel();if(m!=='walk'&&W.on){W.leave()}ctl.enabled=m==='free';ctl.autoRotate=false;fly=null;$('evkey').hidden=!S.ev;cam.near=m==='walk'?.12:m==='ar'?.1:.25;cam.updateProjectionMatrix()}
function free(go=true){closeCard();const w=W.on;mode('free');if(w){const d=new THREE.Vector3();cam.getWorldDirection(d);ctl.target.copy(cam.position).addScaledVector(d,30);ctl.target.y=2}if(go)flyTo(...HOME,2.8);pins.forEach(p=>p.w=0)}
function startTour(){closeCard();mode('tour');tour.play=!calm;playUI();tourGo(0)}
async function startWalk(at){closeCard();S.roofs=false;const e=Array.isArray(at)?S.era:(S.era==='ma'||!S.era)&&S.mode==='tour'?'ko':S.era;mode('walk');if(S.era!==e)await setEra(e);if(S.fire)setFire(false);applyRoofs(true);W.world(S.era,eras[S.era].b.col);if(Array.isArray(at))W.enter(at[0],at[1],at[2],at[3]);else if(S.era==='fa')W.enter(3,-92,Math.PI);else W.enter(S.era==='ma'?-1:-.7,112,0);
  tidyFinds();hint(touch?UI.h_touch:UI.h_keys);canvas.focus?.()}
let limes=null;async function startLimes(){closeCard();const b=$('m-limes');b.setAttribute('aria-busy','true');try{if(!limes){const{Limes}=await import('./limes.js');limes=new Limes();limes.enter=()=>free()}mode('limes');limes.open()}catch(e){console.error(e);if(S.mode==='limes')free()}finally{b.removeAttribute('aria-busy')}}
// ---- AR
let ar=null,trees=null;const framed=self!==top;
// AR-ben csak az épületek, a sánc és az emberek látszanak
function dress(){const on=S.mode==='ar'&&U.uAR.value>0;sky.dome.visible=river.visible=trees.visible=ships.group.visible=birds.group.visible=!on;for(const i in eras)eras[i].tufts.visible=!on;spots.visible=false}
async function getAR(){if(!ar){const{AR}=await import('./ar.js');ar=new AR({R,scene,cam,dom:canvas,S,setEra,dress,group:()=>eras[S.era]?.g,eras:()=>ERAS.filter(e=>e.id!=='ma').map(e=>[e.id,e.year]),frame,hold(v){held8=v;R.setAnimationLoop(v?null:frame);size()},fail:arFail,bye(){setTimeout(size,60);dress();cam.position.set(...HOME[0]);free()}})}return ar}
function askAR(){const phone=!framed&&touch&&isSecureContext&&!!navigator.mediaDevices;$('ar-go').hidden=!phone;$('ar-qr').hidden=phone;$('ar-msg').hidden=true;$('ardlg').showModal();for(const i of['ar-cam','ar-walk','ar-table'])$(i).disabled=!ar;getAR().then(()=>{for(const i of['ar-cam','ar-walk','ar-table'])$(i).disabled=false});if(phone)(navigator.xr?.isSessionSupported?.('immersive-ar')??Promise.resolve(false)).catch(()=>false).then(v=>{webxr=v;$('ar-walk').hidden=$('ar-table').hidden=false})}
let webxr=false;function arFail(e){console.warn(e);$('ar-msg').textContent=e?.message==='motion'?UI.ar_motion:UI.ar_err+(/ardebug/.test(location.search)?' '+(e?.message||e):'');$('ar-msg').hidden=false;if(!$('ardlg').open)$('ardlg').showModal()}
function runAR(kind){const go=()=>{closeCard();setRoofs(false);setFire(false);const h=new Date().getHours()+new Date().getMinutes()/60;setHour(h>8&&h<18?h:15,0)};
  if(!ar)return getAR().then(()=>runAR(kind));$('ar-msg').hidden=true;const b=$('ar-'+kind),busy=v=>{b.setAttribute('aria-busy',v);b.textContent=v?UI.ar_load:UI['ar_'+kind];for(const i of['ar-cam','ar-walk','ar-table'])$(i).disabled=v};const p=kind==='cam'?ar.camera():webxr?ar.xr(kind):ar.engine(kind);busy(true);p.finally(()=>busy(false)).then(async()=>{if(!ar.on)return;$('ardlg').close();mode('ar');go();if(S.era==='ma')await setEra('ko',{quick:1});ar.world(U.uAR.value);ar.paint()},e=>{if(ar.on)ar.leave();arFail(e)})}
$('m-ar').onclick=$('go-ar').onclick=askAR;$('ardlg-x').onclick=()=>$('ardlg').close();$('ardlg').onclick=e=>{if(e.target===$('ardlg'))$('ardlg').close()};$('ar-cam').onclick=()=>runAR('cam');$('ar-walk').onclick=()=>runAR('walk');$('ar-table').onclick=()=>runAR('table');
let hintT=0;function hint(t){$('hint').textContent=t;$('hint').style.opacity=1;hintT=9}
let toastT=0;function toast(t){$('toast').textContent=t;$('toast').hidden=false;toastT=3.2}
const W=new Walker(cam,canvas);W.step=()=>snd.step();

// ---- leletvadászat
let got=new Set();try{got=new Set(JSON.parse(localStorage.getItem('kelemantia-leletek')||'[]').filter(i=>FINDS.some(f=>f.id===i)))}catch{}
let held=null;const spots=new THREE.Group();scene.add(spots);const beam=(()=>{const c=document.createElement('canvas');c.width=4;c.height=64;const g=c.getContext('2d'),q=g.createLinearGradient(0,64,0,0);q.addColorStop(0,'rgba(255,214,140,.75)');q.addColorStop(1,'rgba(255,214,140,0)');g.fillStyle=q;g.fillRect(0,0,4,64);return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false})})();
function tidyFinds(){const on=S.mode==='walk'&&S.era==='ko';spots.visible=on;$('finds').hidden=!on;if(!on)return;if(!spots.children.length)for(const f of FINDS){const g=new THREE.Group(),m=findMesh(f.id);m.scale.setScalar(1.25);m.position.y=.12;const b=new THREE.Mesh(new THREE.CylinderGeometry(.16,.22,2.6,12,1,true),beam);b.position.y=1.3;g.add(m,b);g.position.set(...f.p);g.userData=f;g.m=m;spots.add(g)}
  for(const g of spots.children)g.visible=!got.has(g.userData.id);const n=FINDS.find(f=>!got.has(f.id));const F=$('finds');F.textContent='';F.append(el('b','',`${UI.finds}: ${got.size} / ${FINDS.length}`),el('p','',n?n.h:UI.finds_done))}
function findStep(t){if(!spots.visible)return;for(const g of spots.children){if(!g.visible)continue;g.m.rotation.y=t*.8;g.m.position.y=.14+Math.sin(t*2)*.03;const d=Math.hypot(g.position.x-W.p.x,g.position.z-W.p.z);if(d<1.7&&Math.abs(g.position.y-W.p.y)<1.6){const f=g.userData;got.add(f.id);try{localStorage.setItem('kelemantia-leletek',JSON.stringify([...got]))}catch{}openSpot(()=>({t:f.t,s:f.s,b:f.b,k:UI.find_note}));held=findMesh(f.id);held.position.set(innerWidth>760?-.12:0,innerWidth>760?-.09:.02,-.72);held.scale.setScalar(.62);cam.add(held);tidyFinds();toast(got.size===FINDS.length?UI.finds_all:`${UI.found} ${f.t}`)}}}

// ---- térkép
const map=$('map').getContext('2d');function drawMap(){const c=map,k=360/214,p=v=>180+v*k;c.clearRect(0,0,360,360);c.lineJoin='round';c.fillStyle='#24443b';c.fillRect(0,0,360,360);c.fillStyle='#3d6f7c';c.fillRect(0,p(103),360,60);
  if(S.era==='fa'){c.save();c.transform(1,-CAMP.shear,0,1,180,180);c.strokeStyle='#d9c9a4';c.lineWidth=5;c.beginPath();c.roundRect((CAMP.cx-CAMP.ax)*k,(CAMP.cz-CAMP.az)*k,CAMP.ax*2*k,Math.min(CAMP.az*2,140)*k,24*k);c.stroke();c.fillStyle='#d9c9a4';for(let i=0;i<11;i++)c.fillRect((-78+15.6*i-5.8+2)*k,54*k,11.6*k,46*k);c.restore()}
  else{c.strokeStyle='#fff';c.lineWidth=5;const h=FORT.W;c.beginPath();c.roundRect(p(-h),p(-h),2*h*k,2*h*k,FORT.r*k);c.stroke();c.strokeStyle='#24443b';c.lineWidth=7;for(const g of GATES){const a=g.pw/2;c.beginPath();if(g.side==='S'||g.side==='N'){const y=p(g.side==='S'?h:-h);c.moveTo(p(g.c-a),y);c.lineTo(p(g.c+a),y)}else{const x=p(g.side==='E'?h:-h);c.moveTo(x,p(-a));c.lineTo(x,p(a))}c.stroke()}c.fillStyle=S.era==='ma'?'rgba(255,255,255,.28)':'#d98a6e';for(const b of BLD)c.fillRect(p(b.x0),p(b.z0),(b.x1-b.x0)*k,(b.z1-b.z0)*k)}
  const x=clamp(p(W.p.x),14,346),y=clamp(p(W.p.z),14,346);c.save();c.translate(x,y);c.rotate(-W.yaw);c.fillStyle='#fff';c.strokeStyle='#c93a27';c.lineWidth=4;c.beginPath();c.moveTo(0,-15);c.lineTo(10,12);c.lineTo(0,6);c.lineTo(-10,12);c.closePath();c.stroke();c.fill();c.restore();c.fillStyle='#fff';c.font='26px Marcellus,serif';c.fillText(UI.north,12,32)}

// ---- fáklyák: mindig a tíz legközelebbi világít
let torchT=0;const tv=new THREE.Vector3();function torches(dt,t){torchT-=dt;const e=eras[S.era],u=U.uTorch.value;if(U.uNight.value<.02)return;if(torchT<0){torchT=.4;const c=S.mode==='walk'?cam.position:tv.copy(ctl.target).lerp(cam.position,.25);const L=S.fire?e.b.fire:[...e.b.torch,...e.b.glow];torches.l=L.map(p=>[p,p.distanceToSquared(c)]).sort((a,b)=>a[1]-b[1]).slice(0,S.fire?44:10).filter((_,i)=>!S.fire||i%4===0).slice(0,10).map(a=>a[0])}
  for(let i=0;i<10;i++){const p=torches.l?.[i];p?u[i].set(p.x,p.y+(S.fire?1:0),p.z,(S.fire?9.5:3.1)*(.86+.14*Math.sin(t*(9+i)+i*7)*Math.sin(t*5.3+i))):u[i].set(0,-99,0,0)}}
const flameM=[];function torchSprites(e){if(e.tf||!e.b.torch.length)return;e.tf=puffs(T,e.b.torch.map(p=>[p.x,p.y-.35,p.z,1]),{n:1,fire:true});const a=e.tf.geometry.attributes.aO;for(let i=0;i<e.b.torch.length;i++){const p=e.b.torch[i];a.setXYZ(i,p.x,p.y-.3,p.z)}e.tf.material.vertexShader=e.tf.material.vertexShader.replace('c.y+=l*l*4.6+.6;c.x+=l*1.5;float s=(4.2+aS.y*2.6)*(1.-l*.5)','c.y+=l*.22+.12;float s=(.42+aS.y*.12)*(1.-l*.4)');e.g.add(e.tf)}

// ---- fő ciklus
// Csak akkor vesz vissza a felbontásból, ha az tényleg gyorsít (nem a böngésző fogja vissza a képkockákat)
let probe=null,lock=3;let last=performance.now(),acc=0,fr=0,slow=0,T0=0;
function frame(now,xf){const raw=now-last;last=now;const dt=Math.min(.05,raw/1000);if(S.mode==='limes'){T0+=dt;limes.frame(dt,T0,calm);acc=fr=0;return}T0+=dt;U.uTime.value=T0;cam.getWorldPosition(buildLife.cam.position);const e=eras[S.era];
  if(raw<250&&!document.hidden&&!held8&&!R.xr.isPresenting){acc+=raw;fr++;if(fr>=45){const m=acc/fr;acc=fr=0;if(probe){const p=probe;probe=null;if(m>p.m*.93){pr=p.pr;lock=T0+40;size()}}else if(m>23&&pr>.8&&T0>lock){probe={pr,m};pr=Math.max(.8,pr*.84);size()}else if(m<13.5&&pr<maxPR&&++slow>5){slow=0;pr=Math.min(maxPR,pr*1.08);size()}}}
  if(hourA){hourA.t+=dt/1.8;const k=ease(clamp(hourA.t));S.hour=lerp(hourA.a,hourA.b,k);light();if(hourA.t>=1)hourA=null}
  if(wipeA){wipeA.t+=dt/3;const r=Math.pow(clamp(wipeA.t),2.1)*2700*Math.pow(clamp(wipeA.t),1.2)+wipeA.t*60;wipeA.old.wipe.value.x=wipeA.now.wipe.value.x=r;if(r>115){wipeA.old.life.hide(false);if(wipeA.old.smoke)wipeA.old.smoke.visible=false}if(wipeA.t>=1){wipeA.old.g.visible=false;wipeA.old.life.hide(true);if(wipeA.old.smoke)wipeA.old.smoke.visible=true;wipeA.now.wipe.value.set(0,0);wipeA=null}}
  if(roofA!==roofG){roofA=Math.abs(roofG-roofA)<dt/1.1?roofG:roofA+Math.sign(roofG-roofA)*dt/1.1;moveRoofs();if(roofA===roofG)shadow()}
  if(S.evT!==S.ev){S.evT=Math.abs(S.ev-S.evT)<dt*2?S.ev:S.evT+Math.sign(S.ev-S.evT)*dt*2;U.uEv.value=S.evT}
  if(fly){fly.t+=dt/fly.d;const k=ease(clamp(fly.t));cam.position.lerpVectors(fly.p0,fly.P,k);cam.position.y+=Math.sin(k*Math.PI)*fly.lift;ctl.target.lerpVectors(fly.t0,fly.Q,k);cam.lookAt(ctl.target);if(fly.t>=1){const d=fly.done;fly=null;ctl.enabled=S.mode==='free';d?.()}}
  else if(S.mode==='walk'){if(W.on)W.update(dt);drawMap();if(hintT>0&&(hintT-=dt)<=0)$('hint').style.opacity=0}
  else if(S.mode==='ar')ar.update(dt,xf);
  else if(S.mode==='tour'){tourStep(dt);cam.lookAt(ctl.target)}
  else{if(S.mode==='intro'&&!calm){cam.position.set(-50+Math.sin(T0*.035)*34,19+Math.sin(T0*.05)*3,190+Math.sin(T0*.021)*7);ctl.target.set(15,8,40);cam.lookAt(ctl.target)}else ctl.update();const g=e?height(cam.position.x,cam.position.z,S.era)+1.5:2;if(cam.position.y<g){cam.position.y=g}}
  e?.life.step(dt);ships?.step(T0);birds?.step(T0);if(e){torches(dt,T0);if(U.uNight.value>.05)torchSprites(e);if(e.tf)e.tf.visible=U.uNight.value>.05&&!S.fire}
  findStep(T0);if(held){held.rotation.set(.35,T0*.9,0)}if(toastT>0&&(toastT-=dt)<=0)$('toast').hidden=true;
  if(snd.on)snd.tick(dt,{river:clamp(1.15-Math.abs(cam.position.z-shoreZ(cam.position.x))/130),night:U.uNight.value,fire:S.fire});
  R.render(scene,cam);drawPins()}

// ---- felület
for(const e of ERAS){const b=el('button');b.dataset.id=e.id;b.setAttribute('aria-pressed','false');b.append(el('b'),el('span'));b.onclick=async()=>{if(S.mode==='intro')return;await setEra(e.id);openSpot(()=>({t:e.name,s:e.year,b:e.lead+' '+e.text,k:UI.era_note}))};$('eras').append(b)}
$('go-tour').onclick=()=>{startTour()};$('go-free').onclick=()=>{mode('free');flyTo(...HOME,2.6);pins.forEach(p=>p.w=0)};$('go-walk').onclick=()=>startWalk();$('go-limes').onclick=startLimes;
$('home').onclick=()=>{closeCard();setFire(false);setRoofs(false);setEra('ko');mode('intro')};
$('m-free').onclick=()=>S.mode!=='free'&&free();$('m-tour').onclick=()=>S.mode!=='tour'&&startTour();$('m-walk').onclick=()=>S.mode!=='walk'&&startWalk();$('m-limes').onclick=()=>S.mode!=='limes'&&startLimes();$('walk-x').onclick=()=>free();
$('t-open').onclick=()=>{const o=$('tools').classList.toggle('open');$('t-open').setAttribute('aria-expanded',o)};
$('t-roof').onclick=()=>setRoofs(!S.roofs);$('t-ev').onclick=()=>{S.ev=S.ev?0:1;$('t-ev').setAttribute('aria-pressed',!!S.ev);$('evkey').hidden=!S.ev};$('t-pins').onclick=()=>{S.pins=!S.pins;$('t-pins').setAttribute('aria-pressed',S.pins)};$('t-fire').onclick=()=>setFire(!S.fire);
$('t-snd').onclick=()=>{snd.on?snd.stop():snd.start();$('t-snd').setAttribute('aria-pressed',snd.on)};$('hour').oninput=e=>{hourA=null;S.hour=+e.target.value;light()};
$('look').onclick=()=>{try{const p=canvas.requestPointerLock();p?.catch?.(()=>hint(UI.h_lock))}catch{hint(UI.h_lock)}};document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement)hint(UI.h_esc)});
{const k=$('stick'),b=k.firstElementChild;let id=null;const mv=e=>{const r=k.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/46,y=(e.clientY-r.top-r.height/2)/46;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}W.stick=[x,y];b.style.transform=`translate(${x*40}px,${y*40}px)`};k.onpointerdown=e=>{id=e.pointerId;k.setPointerCapture(id);mv(e)};k.onpointermove=e=>{if(e.pointerId===id)mv(e)};k.onpointerup=k.onpointercancel=()=>{id=null;W.stick=[0,0];b.style.transform=''}}
$('m-book').onclick=()=>$('book').showModal();$('book-x').onclick=()=>$('book').close();$('book').onclick=e=>{if(e.target===$('book'))$('book').close()};
// minden, ami nyelvfüggő és nem data-t: nyelvváltáskor újraíródik
function paintText(){ERAS.forEach((e,i)=>{const b=$('eras').children[i];b.children[0].textContent=e.year;b.children[1].textContent=e.name;b.children[1].dataset.b=UI.building});for(const i of['facts','know','sources','quiz'])$(i).textContent='';
  for(const[a,b]of FACTS){const d=el('div');d.append(el('b','',a),el('span','',b));$('facts').append(d)}
  $('know0').textContent=KNOW[0];for(const k of KNOW.slice(1))$('know').append(el('li','',k));
  for(const s of SOURCES){const l=el('li'),k=el('a','',s.t);k.href=s.u;k.target='_blank';k.rel='noopener';l.append(k,el('span','',': '+s.n));$('sources').append(l)}
  QUIZ.forEach(q=>{const f=el('fieldset'),o=el('div','o'),w=el('p');w.hidden=true;f.append(el('legend','',q.q),o,w);q.a.forEach((a,i)=>{const b=el('button','',a);b.type='button';b.onclick=()=>{[...o.children].forEach((c,j)=>{c.disabled=true;if(j===q.c)c.className='ok';else if(j===i)c.className='no'});w.textContent=(i===q.c?UI.ok:UI.no)+' '+q.w;w.hidden=false};o.append(b)});$('quiz').append(f)})}
paintText();
$('lang').onchange=async e=>{await pickLang(e.target.value);paintText();$('t-roof').textContent=S.roofs?UI.roofs_on:UI.roofs_off;playUI();if(!S.era)return;buildPins();tidyFinds();if(ar?.on)ar.paint();if(limes?.on){limes.text();limes.go(limes.i)}if(S.card)openSpot(S.spot||S.card,false);if(tour.on){tourText();tour.d=Math.max(11,TOUR[tour.i].b.length*.068+3);if(tour.say)speak(TOUR[tour.i].b)}if(S.mode==='walk')hint(touch?UI.h_touch:UI.h_keys)};
addEventListener('keydown',e=>{if($('book').open||$('ardlg').open)return;if(e.key==='Escape'){if(!$('card').hidden)closeCard();else if(S.mode==='walk'&&!document.pointerLockElement)free();else if(S.mode==='tour'||S.mode==='limes')free();else if(S.mode==='ar')ar.leave()}if(S.mode==='limes'&&!e.target.closest?.('select')){if(e.key==='ArrowRight'&&limes.i<4)limes.go(limes.i+1);if(e.key==='ArrowLeft'&&limes.i)limes.go(limes.i-1)}if(S.mode==='tour'){if(e.key==='ArrowRight')$('tour-next').click();if(e.key==='ArrowLeft'&&tour.i)$('tour-prev').click()}});

// ---- indulás
await bar(.06,UI.l1);await Promise.race([document.fonts?.load('64px Marcellus').catch(()=>{}),new Promise(r=>setTimeout(r,1500))]);T=makeTextures();U.uNoise.value=T.noise;
await bar(.32,UI.l2);sky=new Sky(scene,low?2048:4096);river=buildRiver(T);scene.add(river,trees=buildTrees(T,low));
await bar(.48,UI.l3);make('ko');await bar(.82,UI.l4);ships=buildShips(makeSet(T));birds=buildBirds();scene.add(ships.group,birds.group);
cam.position.set(...HOME[0]);ctl.target.set(...HOME[1]);await setEra('ko',{quick:1});R.compile(scene,cam);await bar(1,UI.l5);
R.setAnimationLoop(frame);$('load').hidden=true;$('start').hidden=false;$('go-tour').focus({preventScroll:true});
window.kelemantia={S,eras,cam,ctl,scene,R,W,setEra,setHour,setRoofs,setFire,free,startWalk,startTour,startLimes,get limes(){return limes},get ar(){return ar},getAR,runAR,tourGo,mode,frame,flyTo,get pr(){return pr}};
if(new URLSearchParams(location.search).has('ar'))askAR();
// a többi korszak a háttérben készül el, hogy a váltás azonnali legyen
const idle=window.requestIdleCallback||(f=>setTimeout(f,900));const rest=low?[]:['keso','fa','ma'];const next=()=>{const i=rest.shift();if(!i)return;if(wipeA||fly){rest.unshift(i);setTimeout(next,1200);return}make(i);setTimeout(()=>idle(next),1500)};setTimeout(()=>idle(next),2500);
