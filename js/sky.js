// Égbolt és napszak: a Nap valódi pályán jár (47,74° É, május eleje).
import * as THREE from 'three';
import {SKY,SKYFN} from './land.js';
import {U} from './materials.js';
import {clamp,lerp,smooth} from './util.js';
const C=h=>new THREE.Color(h);
// kulcsképek a napmagasság (fok) szerint
const KEY=[
 {a:-18,zen:C('#050a16'),hor:C('#101a2a'),sun:C('#000000'),hs:C('#33486e'),hg:C('#141512'),hi:.62,glow:0,cl:C('#1a2436'),cd:C('#0b111d')},
 {a:-7,zen:C('#13213f'),hor:C('#5a4a5c'),sun:C('#5a2a18'),hs:C('#51618c'),hg:C('#2a2520'),hi:.8,glow:.9,cl:C('#7a5660'),cd:C('#262b40')},
 {a:0,zen:C('#33548a'),hor:C('#e39a62'),sun:C('#ff7a35'),hs:C('#93a0bd'),hg:C('#5a4a38'),hi:1.15,glow:1.5,cl:C('#ffb685'),cd:C('#7a6c80')},
 {a:9,zen:C('#3c70b4'),hor:C('#ecc79c'),sun:C('#ffb066'),hs:C('#b5c4dc'),hg:C('#7c6c50'),hi:1.5,glow:1.1,cl:C('#ffe2bd'),cd:C('#a7a3ab')},
 {a:26,zen:C('#2f70bd'),hor:C('#bdd4e6'),sun:C('#ffdca8'),hs:C('#c6d9ee'),hg:C('#86795c'),hi:1.65,glow:.55,cl:C('#fffaf0'),cd:C('#b3bcc8')},
 {a:62,zen:C('#2a69b8'),hor:C('#b7d1e4'),sun:C('#fff3dc'),hs:C('#cfe0f2'),hg:C('#8c8164'),hi:1.75,glow:.35,cl:C('#ffffff'),cd:C('#b9c4d1')}];
export function sunDir(h){const p=47.74*Math.PI/180,d=16*Math.PI/180,H=(h-12)*15*Math.PI/180,sa=Math.sin(p)*Math.sin(d)+Math.cos(p)*Math.cos(d)*Math.cos(H),al=Math.asin(sa);
  const s=Math.cos(d)*Math.sin(H),c=Math.cos(d)*Math.cos(H)*Math.sin(p)-Math.sin(d)*Math.cos(p);return{alt:al*180/Math.PI,v:new THREE.Vector3(-s,sa,c).normalize()}}
export class Sky{constructor(scene,shadow){this.dome=new THREE.Mesh(new THREE.SphereGeometry(4200,40,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{...SKY,uTime:U.uTime,tN:U.uNoise},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}',
    fragmentShader:`${SKYFN}uniform vec3 cloud,cloudD;uniform float uTime,stars;uniform sampler2D tN;varying vec3 d;
    float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
    void main(){vec3 D=normalize(d);vec3 c=skyc(D);float s=max(dot(D,sunD),0.);
      if(stars>.01&&D.y>0.){vec2 g=vec2(atan(D.z,D.x)*110.,D.y*150.);vec2 i=floor(g);float h=hs(i);vec2 f=fract(g)-.5;c+=stars*step(.985,h)*smoothstep(.22,.0,length(f))*(.4+.6*fract(h*91.))*smoothstep(0.,.25,D.y);vec3 mo=normalize(vec3(.55,.62,.56));float m=dot(D,mo);c+=stars*(vec3(.95,.97,1.)*smoothstep(.99955,.9997,m)+vec3(.12,.16,.24)*pow(max(m,0.),60.));}
      c+=sunC*smoothstep(.99985,.99992,s)*6.;
      if(D.y>.015){vec2 q=D.xz/(D.y+.12);float t=uTime*.0016;float a=texture2D(tN,q*.085+vec2(t,t*.3)).r,b=texture2D(tN,q*.24+vec2(t*1.8,.2)).g,e=texture2D(tN,q*.71+vec2(t*2.4,.6)).g;float n=a*.58+b*.28+e*.14;float k=smoothstep(.47,.66,n)*smoothstep(.012,.12,D.y);
        float n2=texture2D(tN,(q+sunD.xz*.35)*.085+vec2(t,t*.3)).r;float lit=clamp(.62+(a-n2)*2.2+pow(s,6.)*.5,0.,1.);c=mix(c,mix(cloudD,cloud,lit),k*.86);}
      if(D.y<0.)c=mix(c,hor*.82,smoothstep(0.,-.12,D.y));
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}));this.dome.frustumCulled=false;this.dome.renderOrder=-1;scene.add(this.dome);
    this.sun=new THREE.DirectionalLight('#fff',3);this.sun.castShadow=true;const S=this.sun.shadow;S.mapSize.set(shadow,shadow);S.bias=-.0006;S.normalBias=.09;S.radius=1.6;const c=S.camera;c.left=c.bottom=-135;c.right=c.top=135;c.near=50;c.far=620;c.updateProjectionMatrix();scene.add(this.sun,this.sun.target);
    this.hemi=new THREE.HemisphereLight('#fff','#887',1.5);scene.add(this.hemi);scene.fog=this.fog=new THREE.FogExp2('#fff',.00058);this.haze=1}
  set(h,smoke=0){const{alt,v}=sunDir(h);let i=0;while(i<KEY.length-2&&alt>KEY[i+1].a)i++;const a=KEY[i],b=KEY[i+1],t=clamp((alt-a.a)/(b.a-a.a)),m=(k,o)=>o.copy(a[k]).lerp(b[k],t);
    m('zen',SKY.zen.value);m('hor',SKY.hor.value);m('sun',SKY.sunC.value);m('cl',SKY.cloud.value);m('cd',SKY.cloudD.value);SKY.glow.value=lerp(a.glow,b.glow,t);SKY.stars.value=smooth(-3,-11,alt);SKY.sunD.value.copy(v);
    if(smoke){const q=C('#4a2113');SKY.hor.value.lerp(C('#33190f'),.9*smoke);SKY.zen.value.lerp(C('#0c0808'),.93*smoke);SKY.cloudD.value.lerp(q,.5*smoke);SKY.cloud.value.lerp(C('#6b2f18'),.7*smoke)}
    const night=smooth(3,-7,alt);U.uNight.value=night;U.uSunD.value.copy(v);U.uSunC.value.copy(SKY.sunC.value);U.uGlow.value=SKY.glow.value;U.uHor.value.copy(SKY.hor.value);this.night=night;const day=alt>-2.5;this.sun.position.copy(day?v:new THREE.Vector3(.55,.62,.56)).setLength(330);if(day&&v.y<.06)this.sun.position.y=Math.max(this.sun.position.y,20);
    if(day){this.sun.color.copy(SKY.sunC.value).lerp(C('#ffffff'),.25);this.sun.intensity=lerp(.0,4.3,smooth(-2.5,16,alt))}else{this.sun.color.set('#8fa9d8');this.sun.intensity=.62*smooth(-2.5,-8,alt)}
    m('hs',this.hemi.color);m('hg',this.hemi.groundColor);this.hemi.intensity=lerp(a.hi,b.hi,t);this.fog.color.copy(SKY.hor.value);U.uShD.value.copy(this.sun.position).normalize();U.uShA.value=day?.52*smooth(-2,10,alt):.3*smooth(-2.5,-8,alt);this.alt=alt;this.sun.updateMatrixWorld();return alt}}
