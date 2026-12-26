// Mozgáskövetés olyan telefonra, amelynek böngészője nem tud WebXR-t (minden iPhone).
// XR Engine (8th Wall), zárt forrású csomag, változatlan formában, a CDN-ről töltve, csak koppintásra.
// This product includes the XR Engine software developed by Niantic Spatial, Inc. Copyright © 2026 Niantic Spatial, Inc.
// All rights reserved. Provided "as is", without warranties. License: https://github.com/8thwall/engine/blob/main/LICENSE
const SRC='https://cdn.jsdelivr.net/npm/@8thwall/engine-binary@1.0.0/dist/xr.js',SRI='sha384-sH8AXfEATN+EQxSgGL852nRJGeh567wcA55RkkDGgi0cWoE5Zh0Mi8c2bxsLZuya';
let ready=null,set=false;
export const load=()=>ready||=new Promise((ok,no)=>{if(window.XR8)return ok();const s=document.createElement('script');s.src=SRC;s.integrity=SRI;s.crossOrigin='anonymous';s.async=true;
  addEventListener('xrloaded',()=>ok(),{once:true});s.onerror=()=>{s.remove();no(new Error('XR Engine: letöltés'))};document.head.append(s)}).then(async()=>{const X=window.XR8;await X.loadChunk('slam');await X.initialize?.();return X}).catch(e=>{ready=null;throw e});
// A motor a mi vásznunkra és WebGL-környezetünkbe rajzolja a kameraképet, utána fut a mi képkockánk.
export async function start({canvas,R,frame,pose,status,lost}){const X=await load(),dev={allowedDevices:X.XrConfig.device().MOBILE};if(!X.XrDevice.isDeviceBrowserCompatible(dev))throw new Error('XR Engine: nem támogatott eszköz');
  return new Promise((ok,no)=>{let up=false,dead=false,t=0;const h={X,stop(){if(dead)return;dead=true;clearTimeout(t);try{X.stop()}catch(e){console.warn(e)}try{X.clearCameraPipelineModules()}catch{}R.resetState();R.autoClear=true},
      // legközelebbi felismert pont a képernyő adott helyén (0–1), a motor saját terében, méterben; a kamera saját helye (0 távolság) nem találat
      hit(x,y){try{return X.XrController.hitTest(x,y,['FEATURE_POINT']).filter(p=>p.distance>.2&&p.distance<8).sort((a,b)=>a.distance-b.distance)[0]?.position||null}catch{return null}},
      pause(v){try{v?X.pause():X.resume()}catch(e){console.warn(e)}},
      resize(){X.XrController.updateCameraProjectionMatrix({cam:{pixelRectWidth:canvas.width,pixelRectHeight:canvas.height,nearClipPlane:.1,farClipPlane:2500}})}};
    const fail=e=>{if(dead)return;h.stop();up?lost(e):no(e)};
    /* egyszer: sikertelen indítás után a motor már nem engedi */if(!set){X.XrController.configure({scale:'absolute',enableLighting:false,disableWorldTracking:false});set=true}X.clearCameraPipelineModules();
    X.addCameraPipelineModules([X.GlTextureRenderer.pipelineModule(),X.XrController.pipelineModule(),{name:'kelemantia',
      onStart(){R.autoClear=false;X.XrController.updateCameraProjectionMatrix({cam:{pixelRectWidth:canvas.width,pixelRectHeight:canvas.height,nearClipPlane:.1,farClipPlane:2500},origin:{x:0,y:1.5,z:0},facing:{w:1,x:0,y:0,z:0}});up=true;clearTimeout(t);ok(h)},
      onCameraStatusChange({status:s}){if(s==='failed')setTimeout(fail,0,new Error('XR Engine: kamera'));/* csak az engedély megadása után mérjük az időt */else if(s==='hasStream'&&!up)t=setTimeout(()=>up||fail(new Error('XR Engine: időtúllépés')),20000)},
      onUpdate({processCpuResult:c}){const r=c?.reality;if(!r?.position)return;pose(r);status(r.trackingStatus,r.trackingReason)},
      onRender(){if(dead)return;R.resetState();R.clear(false,true,true);frame(performance.now());R.resetState()},
      onException(e){console.error(e);fail(e instanceof Error?e:new Error(String(e?.message||e)))}}]);
    try{X.run({canvas,webgl2:true,...dev})}catch(e){fail(e)}})}
