import * as THREE from 'three';
// Közös egyenletes változók: idő, korszakváltó „hullám”, régészeti bizonyosság, éjszakai fáklyák
export const U={uTime:{value:0},uAR:{value:0},uEv:{value:0},uNight:{value:0},uNoise:{value:null},uCut:{value:99},
  uSunD:{value:new THREE.Vector3(0,1,0)},uSunC:{value:new THREE.Color(0)},uGlow:{value:0},uShD:{value:new THREE.Vector3(0,1,0)},uShA:{value:.4},uFire:{value:0},uHor:{value:new THREE.Color(0)},uFog:{value:.00058},
  uTorch:{value:Array.from({length:10},()=>new THREE.Vector4(0,-99,0,0))}};
const EVC=['#2374b8','#e2a62b','#d9d4ca'].map(c=>{const k=new THREE.Color(c);return`vec3(${k.r.toFixed(3)},${k.g.toFixed(3)},${k.b.toFixed(3)})`});
export function patch(m,{wipe,ao=true,dado=false,vert='',vpars='',frag='',fpars='',key='',leaf=false}={}){
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,m.userData.u||{});s.uniforms.uWipe=wipe||{value:new THREE.Vector2(0,0)};
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
      attribute float aEv;varying float vEv;varying vec3 vWp;varying vec3 vWn;uniform float uTime;${vpars}`)
      .replace('#include <begin_vertex>',`#include <begin_vertex>\n vEv=aEv;${vert}`)
      .replace('#include <project_vertex>',`#include <project_vertex>
      vec4 wp_=vec4(transformed,1.);vec3 wn_=normal;
      #ifdef USE_INSTANCING
      wp_=instanceMatrix*wp_;wn_=mat3(instanceMatrix)*wn_;
      #endif
      vWp=(modelMatrix*wp_).xyz;vWn=mat3(modelMatrix)*wn_;`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      varying float vEv;varying vec3 vWp;varying vec3 vWn;uniform vec2 uWipe;uniform float uTime,uEv,uNight,uCut,uAR;uniform sampler2D uNoise;uniform vec4 uTorch[10];uniform vec3 uSunD,uSunC;uniform vec3 uHor;uniform float uGlow,uFog,uFire;${fpars}`)
      .replace('#include <fog_fragment>','').replace('#include <opaque_fragment>',`#include <opaque_fragment>
      {vec3 fv=vWp-cameraPosition;float fd=length(fv);float fs=pow(max(dot(fv/fd,uSunD),0.),5.);float ff=1.-exp(-uFog*uFog*fd*fd);ff=max(ff,(1.-exp(-fd*.0005))*.6);ff*=1.-step(.5,uAR);gl_FragColor.rgb=mix(gl_FragColor.rgb,uHor*1.04+uSunC*fs*.2*uGlow,ff);}`)
      .replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
      if(uAR>.5&&(length(vWp.xz)>132.||uAR<1.5&&vWp.y<-.03))discard;
      float wEdge=1e3;
      if(uWipe.y!=0.){float wr=length(vWp.xz)+vWp.y*1.4+texture2D(uNoise,vWp.xz*.03).r*9.;wEdge=(uWipe.x-wr)*uWipe.y;if(wEdge<0.)discard;}`)
      .replace('#include <color_fragment>',`#include <color_fragment>
      ${dado?`{float nd=texture2D(uNoise,vWp.xz*.11+vWp.y*.07).r;float k=1.-smoothstep(.93,.96,vWp.y);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.60,.17,.12)*(.8+.4*nd),k*step(-.2,vWp.y));
        diffuseColor.rgb*=mix(.86+.28*nd,1.,.4);
        float al=dot(vWp.xz,abs(vWn.x)>.5?vec2(.13,.61):vec2(.61,.13)),sk=texture2D(uNoise,vec2(al,vWp.y*.035)).g;diffuseColor.rgb*=mix(1.,.74+.5*sk,.55*smoothstep(.9,2.4,vWp.y));
        diffuseColor.rgb*=1.-.5*(1.-smoothstep(.0,.022,abs(vWp.y-1.03)))*step(abs(vWn.y),.5);
        float mud=(1.-smoothstep(.0,.55+.5*sk,vWp.y))*step(-.2,vWp.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.235,.16),mud*.55);}`:''}
      ${frag}
      ${ao?`diffuseColor.rgb*=mix(.58,1.,smoothstep(-.25,1.5,vWp.y));`:''}
      {float l=dot(diffuseColor.rgb,vec3(.35,.5,.15));vec3 ec=vEv<.5?${EVC[0]}:vEv<1.5?${EVC[1]}:${EVC[2]};if(vEv<2.5)diffuseColor.rgb=mix(diffuseColor.rgb,ec*(.35+l*1.25),uEv*.86);}`)
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      if(uNight>.01){vec3 N_=normalize(vWn);float w=0.;for(int i=0;i<10;i++){vec3 L=uTorch[i].xyz-vWp;float d2=dot(L,L);w+=uTorch[i].w*max(.25,dot(N_,L)/sqrt(d2)*.8+.2)/(1.+d2*.11);}
        totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.47,.15)*w*uNight;}
      totalEmissiveRadiance+=vec3(1.,.55,.22)*(1.-smoothstep(0.,3.5,wEdge))*1.6;`)};
  if(leaf){const f=m.onBeforeCompile;m.onBeforeCompile=s=>{f(s);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);')}}
  m.customProgramCacheKey=()=>'k'+key+ao+dado;return m}
export function makeSet(T,wipe){
  const L=(o,p={})=>patch(new THREE.MeshLambertMaterial({vertexColors:true,...o}),{wipe,...p});
  const ns=v=>new THREE.Vector2(v,v);
  return{
    masonry:L({...T.masonry,normalScale:ns(1)}),
    ashlar:L({...T.ashlar,normalScale:ns(.8)}),
    plaster:L({...T.plaster,normalScale:ns(.7)},{dado:true}),
    sign:L({map:T.sign},{key:'sg'}),
    render:L({...T.plaster,normalScale:ns(.7)}),
    tile:L({...T.tile,normalScale:ns(.9),side:THREE.DoubleSide}),
    wood:L({...T.wood,normalScale:ns(.9),side:THREE.DoubleSide}),
    thatch:L({...T.thatch,normalScale:ns(1),side:THREE.DoubleSide},{key:'th',frag:`if(uFire>.5){vec2 w=vWp.xz+vWp.y*vec2(.3,.17);float n=texture2D(uNoise,w*.061+uTime*.0015).r*.66+texture2D(uNoise,w*.21+.37).g*.34,m=texture2D(uNoise,w*.47+vec2(.1,uTime*.012)).g*.6+texture2D(uNoise,w.yx*1.13-uTime*.02).r*.4;
      float b=smoothstep(.43,.55,n),e=exp(-abs(n-.445)*34.),v=pow(max(0.,1.-abs(m-.5)*2.4),7.),h=.35+.65*smoothstep(.72,.47,n),fl=.75+.35*sin(uTime*3.+w.x*.7+w.y*.4);
      diffuseColor.rgb*=1.-.9*b;diffuseColor.rgb*=1.-.45*smoothstep(.34,.44,n);totalEmissiveRadiance+=mix(vec3(.75,.07,.005),vec3(1.,.34,.05),clamp(v*.8+e*.5,0.,1.))*(b*v*h*fl*.95+e*(.25+m*.9)*fl);}`}),
    mud:L({...T.mud,normalScale:ns(.8)}),
    plain:L({}),
    dark:patch(new THREE.MeshBasicMaterial({vertexColors:true,color:'#17120d'}),{wipe,ao:false,key:'d',frag:'diffuseColor.rgb+=vec3(1.,.5,.16)*uNight*.8*step(2.,vWp.y)*step(.35,fract(floor(vWp.x*.21)*.37+floor(vWp.z*.19)*.61));'}),
    cloth:L({side:THREE.DoubleSide},{ao:false,key:'c',vert:'float cw=uv.x;transformed+=normal*sin(cw*3.2-uTime*4.5+position.x*.4)*.16*cw;transformed.y-=cw*cw*.1;'}),
  }}
