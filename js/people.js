// Emberek és lovak: kódból formált, sima felületű figurák két részletességi szinten.
// Előre: +z, fel: +y, 1 egység = 1 m. A mozgást a csúcsponti árnyaló végzi (csípő, térd, váll, könyök, fej, köpeny).
import * as THREE from 'three';
const {sin,cos,abs,max,min,PI,hypot}=Math,clamp=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
// anyagok (aMat): 0 szövet, 1 bőr, 2 haj, 3 fém, 4 láncing, 5 bőráru/fa, 6 az egyed saját színe
export const MAT={cloth:0,skin:1,hair:2,metal:3,mail:4,leather:5,tint:6};
const cache={},rgb=h=>cache[h]||(cache[h]=(c=>[c.r,c.g,c.b])(new THREE.Color(h)));
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
class Sculpt{constructor(q){this.q=q;this.p=[];this.n=[];this.c=[];this.m=[];this.a=[];this.z=[];this.i=[];this.part=0;this.piv=0;this.M=null}
  seg(n){return max(4,Math.round(n*this.q))}
  // paraméteres felület: f(u,v)->[x,y,z], col: szín | f(u,v)->[szín, anyag?, árnyalat?]
  patch(f,nu,nv,col,mat,{wrap=false}={}){const o=this.p.length/3,W=wrap?nu:nu+1,P=[];for(let j=0;j<=nv;j++)for(let i=0;i<W;i++){const u=i/nu,v=j/nv;let q=f(u,v);if(this.M){const t=new THREE.Vector3(...q).applyMatrix4(this.M);q=[t.x,t.y,t.z]}P.push(q);let c=col,m=mat,s=1;if(typeof col==='function'){const r=col(u,v,q);if(Array.isArray(r)){c=r[0];if(r[1]!=null)m=r[1];if(r[2]!=null)s=r[2]}else c=r}const k=rgb(c);this.c.push(k[0]*s,k[1]*s,k[2]*s);this.m.push(m);this.a.push(this.part);this.z.push(this.piv);this.p.push(...q)}
    const N=P.map(()=>[0,0,0]),I=[];for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*W+i,b=j*W+(i+1)%(wrap?nu:1e9),c=a+W,d=b+W;for(const t of[[a,b,c],[b,d,c]]){const n=cross(sub(P[t[1]],P[t[0]]),sub(P[t[2]],P[t[0]]));if(hypot(...n)<1e-10)continue;I.push(...t);for(const k of t){N[k][0]+=n[0];N[k][1]+=n[1];N[k][2]+=n[2]}}}
    for(const n of N)this.n.push(...norm(n));for(const k of I)this.i.push(k+o)}
  // cső pontsoron: rad = [oldalirány, mélység] gyűrűnként
  tube(pts,rad,n,col,mat,{ref=[0,0,1],fold=null,sub:sb=1}={}){let P=pts,R=rad;const k=max(1,Math.round(sb*(this.q>.6?1:.5)));if(k>1){const A=[],B=[],cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);for(let i=0;i<P.length-1;i++)for(let j=0;j<k;j++){const t=j/k,g=(X,d)=>cr(X[max(0,i-1)][d],X[i][d],X[i+1][d],X[min(P.length-1,i+2)][d],t);A.push([g(P,0),g(P,1),g(P,2)]);B.push([max(.0005,g(R,0)),max(.0005,g(R,1))])}A.push(P[P.length-1]);B.push(R[R.length-1]);P=A;R=B}
    const L=P.length,F=P.map((_,i)=>{const t=norm(sub(P[min(L-1,i+1)],P[max(0,i-1)])),u=norm(cross(ref,t)),v=cross(t,u);return[u,v]});const s=this.seg(n);
    this.patch((u,v)=>{const i=Math.round(v*(L-1)),a=u*2*PI,[U,V]=F[i],f=fold?1+fold(a,v):1,x=cos(a)*R[i][0]*f,y=sin(a)*R[i][1]*f,p=P[i];return[p[0]+U[0]*x+V[0]*y,p[1]+U[1]*x+V[1]*y,p[2]+U[2]*x+V[2]*y]},s,L-1,typeof col==='function'?(u,v)=>col(u*2*PI,v):col,mat,{wrap:true})}
  ball(c,r,col,mat,n=10){const R=Array.isArray(r)?r:[r,r,r];this.patch((u,v)=>{const a=u*2*PI,b=v*PI;return[c[0]+R[0]*sin(b)*cos(a),c[1]-R[1]*cos(b),c[2]+R[2]*sin(b)*sin(a)]},this.seg(n),max(4,Math.round(n*.6*this.q)),col,mat,{wrap:true})}
  geo(){const g=new THREE.BufferGeometry(),A=(n,a,k)=>g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(a),k));A('position',this.p,3);A('normal',this.n,3);A('color',this.c,3);A('aMat',this.m,1);A('aPart',this.a,1);A('aPz',this.z,1);A('aEv',new Array(this.m.length).fill(9),1);g.setIndex(this.i);return g}}
// --- fej: [magasság, oldal, elöl, hátul]
const HEAD=[[1.452,.057,.050,.062],[1.492,.054,.052,.062],[1.503,.050,.076,.064],[1.518,.057,.094,.069],[1.532,.062,.096,.074],[1.548,.066,.095,.080],[1.562,.069,.093,.086],[1.577,.072,.092,.091],[1.592,.074,.090,.095],[1.607,.0755,.088,.098],[1.620,.076,.087,.100],[1.634,.0765,.092,.101],[1.648,.0765,.094,.101],[1.668,.0755,.091,.099],[1.688,.071,.083,.092],[1.706,.060,.069,.079],[1.720,.043,.049,.057],[1.730,.023,.026,.030],[1.733,.001,.001,.001]];
const headR=y=>{let i=0;while(i<HEAD.length-2&&HEAD[i+1][0]<y)i++;const a=HEAD[i],b=HEAD[i+1],t=clamp((y-a[0])/(b[0]-a[0]));return[mix(a[1],b[1],t),mix(a[2],b[2],t),mix(a[3],b[3],t)]};
const headP=(a,y,off=0)=>{const[rx,f,b]=headR(y),s=sin(a),z=s>0?f:b;return[cos(a)*(rx+off),y,s*(z+off)+.008]};
function head(S,{hair='#3b2a1c',beard=true,cap=true,skin='#c08d68'}){S.part=9;const n=S.q>.6?40:14,k=S.q>.6?HEAD:HEAD.filter((_,i)=>i%2===0||i===HEAD.length-1),L=k.length-1;
  const front=a=>{let d=abs(a-PI/2);return min(d,2*PI-d)};
  S.patch((u,v)=>{const a=u*2*PI,h=k[Math.round(v*L)],y=h[0];let r=0;const d=front(a);
      if(y>1.56&&y<1.63)r+=.027*max(0,1-d/.23)*(1-sm(1.58,1.632,y)*.8)*sm(1.562,1.574,y);           // orr
      if(y>1.605&&y<1.632)r-=.007*max(0,1-abs(d-.42)/.22);if(y>1.63&&y<1.65)r+=.004*max(0,1-abs(d-.38)/.4); // szemgödör, szemöldökív
      if(y>1.54&&y<1.556)r+=.005*max(0,1-d/.24);
      if(cap){const hl=y>1.662||(d>1.25&&y>1.535);if(hl)r+=.013+.0035*sin(a*17+y*160)}
      if(beard&&y<1.566&&y>1.49&&d<1.5)r+=.0085+.002*sin(a*23+y*210);return headP(a,y,r)},n,L,
    (u,v)=>{const a=u*2*PI,y=k[Math.round(v*L)][0],d=front(a);if(cap&&(y>1.662||(d>1.25&&y>1.535)))return[hair,MAT.hair];if(y>1.541&&y<1.556&&d<.27)return['#9c5747',MAT.skin];if(beard&&y<1.572&&y>1.5&&d<1.45)return[hair,MAT.hair,y>1.562?1.15:1];return[skin,MAT.skin,y<1.5?.8:d>.3&&d<.55&&y>1.605&&y<1.63?.82:1]},MAT.skin,{wrap:true});
  if(S.q>.6){for(const s of[-1,1]){S.ball([s*.0315,1.6195,.0835],[.0135,.0088,.009],'#e9e2d6',MAT.leather,8);S.ball([s*.0315,1.6195,.0902],[.0058,.0062,.0035],'#2c1c10',MAT.leather,8);S.tube([[s*.012,1.638,.103],[s*.03,1.643,.098],[s*.05,1.636,.081]],[[.002,.003],[.0045,.004],[.0015,.002]],6,hair,MAT.hair);S.ball([s*.079,1.603,-.004],[.008,.024,.016],'#b27e5a',MAT.skin,8)}}}
// --- sisakok
function helmet(S,kind,{crest=0,col='#a8a39a',trim='#b8893f'}={}){S.part=9;const hi=S.q>.6,n=hi?36:14;const low=a=>{const s=sin(a);return s>0?1.652:mix(1.652,1.572,sm(0,.75,-s))};const top=kind==='kup'?1.83:1.752;
  S.patch((u,v)=>{const a=u*2*PI,y0=low(a);if(v<1){const t=v/.96,y=mix(y0,1.70,min(1,t*1.0)),e=.016;if(t<.55)return headP(a,mix(y0,1.672,t/.55),e);const w=(t-.55)/.45,c=cos(w*PI/2),Q=headP(a,1.672,e);return[Q[0]*(kind==='kup'?1-w*.93:c),mix(1.672,top,kind==='kup'?w:sin(w*PI/2)),(Q[2]-.004)*(kind==='kup'?1-w*.93:c)+.004]}return[0,top,.004]},n,hi?14:6,(u,v)=>v<.09?[trim,MAT.metal]:[col,MAT.metal],MAT.metal,{wrap:true});
  // nyakvédő
  S.patch((u,v)=>{const a=PI+u*PI*.86+PI*.07,Q=headP(a,1.578,.016),k=v*.062*sin(clamp(u)*PI)**.5;return[Q[0]*(1+k*4.6),1.578-v*.034,Q[2]-k*1.05]},hi?16:7,hi?3:1,(u,v)=>v>.8?[trim,MAT.metal]:[col,MAT.metal],MAT.metal);
  // arcvédők
  for(const s of[-1,1])S.patch((u,v)=>{const w=1-v,d=mix(mix(.62,.50,v),mix(1.38,1.02,v),u)+(u<.5?.10*sin(v*PI*2)*(1-u):0),a=PI/2-s*d,y=mix(1.655,1.508,v)+(u-.5)*.012*v;return headP(a,y,.013+.004*sin(u*PI))},hi?8:3,hi?9:3,(u,v)=>u<.12||v>.9?[trim,MAT.metal]:[col,MAT.metal,.94],MAT.metal);
  if(kind==='kett'){const m=hi?16:7;for(const ax of[0,1])S.patch((u,v)=>{const t=mix(-1,1,u)*1.12,c=cos(t*PI/2*.92),sn=sin(t*PI/2*.92),w=(v-.5)*.017,z=.111*sn+.004,h=1.672+(top-1.672+.006)*max(0,c);return ax?[w,h,z]:[z*.86,h,w+.004]},m,1,trim,MAT.metal);S.ball([0,top+.008,.004],[.011,.013,.011],trim,MAT.metal,8)}
  if(kind==='gerinc'){S.patch((u,v)=>{const t=mix(-1,1,u)*PI/2*.96,z=.112*sin(t)+.004,h=1.672+(top-1.672)*cos(t);return[(v<.5?-1:1)*.005,h+(v>.2&&v<.8?.026*cos(t)**.6:0),z]},hi?18:8,3,trim,MAT.metal);S.patch((u,v)=>{const a=u*2*PI;return headP(a,mix(low(a)+.002,low(a)+.02,v),.019)},n,1,trim,MAT.metal,{wrap:true})}
  if(kind==='kup')S.tube([[0,1.81,.004],[0,1.86,.004],[0,1.9,.004]],[[.012,.012],[.006,.006],[.001,.001]],6,trim,MAT.metal);
  if(crest)S.patch((u,v)=>{const t=(u-.5)*PI*.94,r=.098+v*.095,k=1+.03*sin(u*90);return[sin(t)*r*k,1.668+cos(t)*r*k,.004+(crest===2?0:0)+.012*sin(u*70)]},hi?46:14,hi?3:1,(u,v)=>['#a3261b',MAT.cloth,.7+.45*v+.1*sin(u*140)],MAT.cloth)}
// --- pajzs a bal karon
function shield(S,{w=.3,h=.53,at=[.375,.98,.17],rot=.5,field='#a02a1a',ink='#d9a441',style=0}={}){S.M=new THREE.Matrix4().makeRotationY(rot).setPosition(...at);S.part=12;const hi=S.q>.6,n=hi?64:18,N=hi?18:6;const dome=r=>.055*(1-r*r);
  S.patch((u,v)=>{const a=u*2*PI,r=v;return[cos(a)*w*r,sin(a)*h*r,dome(r)+(r<.2?.055*Math.sqrt(max(0,1-(r/.2)**2)):0)]},n,N,(u,v)=>{const a=u*2*PI,r=v;if(r>.965)return['#b08a4a',MAT.metal];if(r<.19)return['#c49a52',MAT.metal];if(r<.25)return['#7d5a2c',MAT.metal];if(r>.86&&r<.93)return[ink,MAT.cloth];
      if(style===0){if(r<.29)return[field,MAT.cloth];const k=8,d=abs(((a/(2*PI)*k+.5)%1)-.5)*2;return d<.34*(1-r*.55)&&r<.82?[ink,MAT.cloth]:[field,MAT.cloth]}
      if(style===1){const d=abs(((a/(2*PI)*16+r*3)%1)-.5)*2;return r<.55?[r>.47?'#efe5cf':d<.5?ink:field,MAT.cloth]:[r<.62?ink:'#2e4a5c',MAT.cloth]}
      return[field,MAT.cloth]},MAT.cloth,{wrap:true});
  S.patch((u,v)=>{const a=-u*2*PI;return[cos(a)*w*v,sin(a)*h*v,dome(v)-.012]},hi?24:10,2,'#6d4e33',MAT.leather,{wrap:true});S.M=null}
/* kind: katona (200 körül) | keso (375) | tiszt | munkas | hordo (zsákot visz) | mai */
export function human(q,o={}){const S=new Sculpt(q),k=o.kind||'katona',mil=k==='katona'||k==='keso'||k==='tiszt',mai=k==='mai',late=k==='keso',hi=q>.6,sk=o.skin||'#c08d68',T='#ffffff',sit=!!o.sit;S.sit=sit;
  // lábak
  const pant=mai?'#33415a':late?'#6f6048':'#8b795a',long=mai||late,shoe=mai?'#cfcac0':'#5a3a22';
  for(const s of[-1,1]){const A=sit?[[s*.10,.94,0],[s*.24,.86,.13],[s*.30,.74,.23]]:[[s*.09,.95,0],[s*.1,.78,.008],[s*.102,.64,.01],[s*.1,.50,.006]];S.part=sit?0:s<0?1:2;S.tube(A,sit?[[.092,.098],[.085,.09],[.062,.066]]:[[.092,.1],[.082,.09],[.069,.076],[.058,.064]],14,mil||mai?pant:sk,mil||mai?MAT.cloth:MAT.skin,{sub:2});
    S.part=sit?0:s<0?5:6;const kn=sit?[s*.30,.76,.23]:[s*.1,.52,.006],f=sit?-.30:0,at=(y,z)=>[kn[0]+s*(sit?(.52-y)*.05:0),y+(sit?.24:0),kn[2]+z+(sit?(.52-y)*f:0)];
    S.tube([at(.53,0),at(.44,-.006),at(.34,-.016),at(.22,-.012),at(.1,-.004),at(.05,0)],long?[[.06,.066],[.057,.066],[.056,.066],[.05,.056],[.047,.05],[.046,.05]]:[[.058,.064],[.052,.058],[.053,.064],[.042,.048],[.034,.038],[.036,.042]],14,(a,v)=>long?[pant,MAT.cloth,late&&v>.35&&sin(v*60)>.2?.72:1]:v<.1&&mil?[pant,MAT.cloth]:v>.62&&!mai&&sin(v*74+a*0)>-.15?[shoe,MAT.leather]:[sk,MAT.skin],MAT.skin,{sub:hi?4:2});
    const F=(y,z)=>[kn[0]+s*.012*(z>.05?1:0)+s*(sit?.024:0),y+(sit?.24:0),kn[2]+z+(sit?.47*f:0)];S.tube([F(.04,-.075),F(.045,-.055),F(.05,-.01),F(.042,.06),F(.032,.13),F(.028,.17),F(.026,.182)],[[.008,.01],[.034,.042],[.04,.05],[.043,.04],[.045,.03],[.03,.022],[.004,.006]],12,(a,v)=>mai?[sin(a)<-.45?'#f1eee8':shoe,MAT.leather]:[sin(a)<-.5||v<.42||sin(v*44)>.1?shoe:sk,sin(a)<-.5||v<.42||sin(v*44)>.1?MAT.leather:MAT.skin],MAT.leather,{ref:[0,1,0],sub:hi?2:1})}
  // tunika alja, redőkkel
  if(!mai){S.part=sit?0:11;const hem=late?.52:mil?.60:.50,fd=(a,v)=>v*v*(.055*sin(a*9+1)+.035*sin(a*5+.4)+.02*sin(a*17));const band=late?'#4c3140':null;const zs=sit?.10:0;S.tube([[0,1.0,0],[0,.92,.0],[0,.8,zs*.5],[0,.68,zs],[0,sit?.72:hem,zs*(sit?1.5:1)]],[[.158,.118],[.182,.142],[.205,.165],[.228,.187],[.245,.2]],36,(a,v)=>band&&v>.9?[band,MAT.cloth]:[T,MAT.tint,.80+.26*(fd(a,v)*9+.4)*v+.1*(1-v)],MAT.tint,{fold:fd,sub:hi?4:1})}
  // törzs
  S.part=0;const tors=[[0,.98,0],[0,1.06,0],[0,1.18,.004],[0,1.30,.006],[0,1.375,-.002],[0,1.43,-.008],[0,1.462,-.010],[0,1.485,-.008]],tr=[[.160,.118],[.158,.116],[.176,.126],[.194,.134],[.202,.124],[.176,.104],[.105,.082],[.060,.060]];
  const mail=k==='katona'||k==='tiszt',fdt=(a,v)=>.012*sin(a*7+v*5)*(1-v)+.012*max(0,sin(a*3+2))*sin(v*9);
  S.tube(tors,tr,32,(a,v)=>[T,MAT.tint,.88+fdt(a,v)*7],MAT.tint,{fold:fdt,sub:hi?3:1});
  if(mail){S.tube([[0,.795,0],[0,.88,0],[0,.985,0],[0,1.08,0],[0,1.2,.004],[0,1.31,.006],[0,1.39,-.002],[0,1.44,-.008],[0,1.47,-.01]],[[.226,.186],[.206,.163],[.172,.130],[.172,.129],[.188,.138],[.206,.145],[.211,.132],[.17,.108],[.098,.083]],32,'#8c8d8c',MAT.mail,{sub:hi?2:1,fold:(a,v)=>v<.1?.02*sin(a*14):.006*sin(a*5+v*8)})}
  if(mai){S.tube([[0,.86,0],[0,.95,0],[0,1.0,0]],[[.178,.135],[.172,.128],[.165,.12]],24,pant,MAT.cloth);S.M=new THREE.Matrix4().makeTranslation(0,1.24,-.2);S.patch((u,v)=>{const a=u*2*PI,b=(v-.5)*PI,c=abs(cos(a))**.5*Math.sign(cos(a)),d=abs(sin(a))**.5*Math.sign(sin(a));return[c*.15*cos(b)**.4,sin(b)*.22,d*.09*cos(b)**.4]},hi?24:10,hi?12:6,'#34584a',MAT.cloth,{wrap:true});S.M=null}
  // öv, kardszíj, kard
  if(!mai){const W=mil?.18:.168,D=mil?.138:.126,h=mil?.020:.011;S.tube([[0,.985-h,0],[0,.985,0],[0,.985+h,0]],[[W,D],[W+.004,D+.004],[W,D]],28,mil?'#54331d':'#6b4a2c',MAT.leather)}
  if(mil){S.patch((u,v)=>{const a=u*2*PI,b=v*2*PI;return[(.026+.007*cos(b))*cos(a),.985+(.026+.007*cos(b))*sin(a),.146+.007*sin(b)]},S.seg(18),6,'#c79a4e',MAT.metal,{wrap:true});for(const x of[-.02,.018])S.tube([[x,.97,.148],[x*1.6,.86,.178],[x*2,.74,.19]],[[.009,.003],[.009,.003],[.011,.004]],6,'#54331d',MAT.leather);
    const B=[];for(let i=0;i<=20;i++){const a=i/20*2*PI,y=1.2+.235*cos(a-2.65),w=mix(1.03,1.09,clamp((y-1.0)/.4));B.push([cos(a)*(.2+(y>1.3?.004:0))*w,y,sin(a)*.142*w])}S.patch((u,v)=>{const x=u*20,i=min(19,x|0),t=x-i,a=B[i],b=B[i+1];return[mix(a[0],b[0],t),mix(a[1],b[1],t)+(v-.5)*.042,mix(a[2],b[2],t)]},hi?40:12,1,'#5e3a20',MAT.leather);
    S.tube([[.215,1.0,-.03],[.225,.8,-.07],[.24,.5,-.13],[.243,.44,-.142],[.244,.42,-.146]],[[.012,.03],[.012,.03],[.012,.027],[.014,.03],[.003,.006]],10,(a,v)=>v>.8?['#b8893f',MAT.metal]:['#6a2f20',MAT.leather],MAT.leather);S.tube([[.214,1.0,-.03],[.213,1.02,-.026]],[[.02,.05],[.02,.05]],8,'#d8c8a4',MAT.leather);S.tube([[.213,1.02,-.026],[.209,1.13,-.005]],[[.012,.014],[.011,.013]],8,(a,v)=>['#d8c8a4',MAT.leather,.8+.2*sin(v*50)],MAT.leather,{sub:6});S.ball([.208,1.15,0],[.021,.02,.024],'#d8c8a4',MAT.leather,8)}
  // karok
  const arm=(s,pose)=>{const P=pose||[[s*.185,1.405,-.006],[s*.235,1.27,-.012],[s*.255,1.135,-.018],[s*.27,1.0,.03],[s*.272,.885,.085]],p0=pose||sit?0:s<0?3:4,p1=pose||sit?0:s<0?7:8,bare=mai||!mil;
    S.part=p0;S.tube([[P[0][0]*.55,P[0][1]+.022,P[0][2]],[P[0][0]*.96,P[0][1]-.004,P[0][2]],P[1],P[2]],[[.034,.05],[.058,.064],[.053,.058],[.046,.05]],14,bare?(a,v)=>v<.72?[T,MAT.tint,.9]:[sk,MAT.skin]:T,MAT.tint,{sub:hi?3:1});if(mail)S.tube([[P[0][0]*.7,P[0][1]+.018,P[0][2]],P[0],[mix(P[0][0],P[1][0],.75),mix(P[0][1],P[1][1],.75),mix(P[0][2],P[1][2],.75)]],[[.058,.07],[.077,.08],[.070,.074]],16,'#8c8d8c',MAT.mail,{sub:hi?2:1});
    S.part=p1;S.tube([P[2],P[3],P[4]],bare?[[.044,.047],[.042,.044],[.028,.031]]:[[.05,.053],[.047,.049],[.036,.038]],12,bare?(a,v)=>[sk,MAT.skin]:(a,v)=>[T,MAT.tint,v>.86?.62:.9+.06*sin(v*30)],MAT.tint,{sub:hi?3:1});
    const d=norm(sub(P[4],P[3])),H=P[4],e=t=>[H[0]+d[0]*t,H[1]+d[1]*t,H[2]+d[2]*t];S.tube([e(-.005),e(.03),e(.07),e(.105),e(.125)],[[.024,.026],[.02,.038],[.018,.04],[.014,.03],[.003,.008]],10,sk,MAT.skin);if(hi)S.tube([e(.02).map((c,i)=>i===2?c+.03:c),e(.055).map((c,i)=>i===2?c+.05:c),e(.08).map((c,i)=>i===2?c+.05:c)],[[.011,.012],[.010,.011],[.004,.005]],7,sk,MAT.skin)};
  if(sit){arm(-1,[[-.185,1.405,0],[-.245,1.28,.05],[-.25,1.16,.12],[-.17,1.12,.24],[-.08,1.12,.32]]);arm(1,[[.185,1.405,0],[.27,1.29,.03],[.31,1.17,.07],[.32,1.12,.2],[.32,1.12,.3]])}
  else if(k==='katona'||late){arm(-1,[[-.185,1.405,-.006],[-.25,1.28,-.02],[-.275,1.155,-.02],[-.285,1.16,.12],[-.29,1.2,.225]]);arm(1,[[.185,1.405,-.006],[.25,1.28,-.03],[.285,1.15,-.04],[.31,1.06,.04],[.33,1.0,.13]])}
  else if(k==='hordo'){arm(-1,[[-.185,1.405,-.006],[-.29,1.36,.05],[-.33,1.33,.14],[-.27,1.45,.17],[-.2,1.56,.13]]);arm(1)}
  else{arm(-1);arm(1)}
  if(k==='hordo'){S.part=0;S.M=new THREE.Matrix4().makeRotationZ(.12).setPosition(-.2,1.6,-.05);S.patch((u,v)=>{const a=u*2*PI,b=(v-.5)*PI,c=cos(b)**.6,w=1+.05*sin(a*4+v*9);return[cos(a)*.13*c*w,sin(a)*.115*c*w,sin(b)*.34]},hi?22:10,hi?14:7,(u,v)=>['#b9a273',MAT.cloth,.86+.14*sin(u*25+v*9)],MAT.cloth,{wrap:true});S.M=null}
  // köpeny
  if((mil&&!sit)||o.cloak){S.part=10;const cc=o.cape||(late?'#7a5130':k==='tiszt'?'#8e1f18':'#6e3b22');S.patch((u,v)=>{const a=PI*1.0+u*PI,sh=sm(0,.18,v),R=mix(.10,.235,sh)+v*.05,f=1+v*.10*sin(u*PI*11)+.04*v*sin(u*PI*5+1);return[cos(a)*R*f*(1-.08*v),mix(1.485,1.425,sm(0,.16,v))-max(0,v-.12)*(late?.98:.9),sin(a)*(mix(.095,.155,sh)+v*.075)*f-.02]},hi?44:14,hi?14:5,(u,v)=>[cc,MAT.cloth,.82+.24*sin(u*PI*11)*v+.1*(1-v)],MAT.cloth);
    S.part=0;S.patch((u,v)=>{const a=u*2*PI;const y=mix(1.488,1.425,v),R=mix(.075,.213,v);return[cos(a)*R,y-.018*v*v+.012*sin(a*3)*v,sin(a)*mix(.075,.142,v)-.008]},hi?32:12,hi?5:2,(u,v)=>[cc,MAT.cloth,.86+.12*sin(u*50)*v],MAT.cloth,{wrap:true});S.ball([-.10,1.445,.105],[.017,.017,.009],'#c79a4e',MAT.metal,8)}
  if(mil&&!late&&!o.cloak){S.part=0;S.tube([[0,1.455,-.004],[0,1.482,-.002],[0,1.505,.002]],[[.083,.083],[.078,.08],[.062,.066]],18,'#c9b48c',MAT.cloth,{fold:(a,v)=>.05*sin(a*6+v*7)})}
  if(late){S.part=0;for(const s of[-1,1])S.ball([s*.225,1.345,.045],[.034,.042,.03],'#4c3140',MAT.cloth,10)}
  head(S,{hair:mil?'#3a2819':o.hair||'#3a2819',beard:o.beard??!mai,cap:!mil,skin:sk});
  if(mil)helmet(S,o.helm||(late?'gerinc':'kett'),{crest:k==='tiszt'?1:0,col:late?'#a9adb1':k==='tiszt'?'#b9b4a8':o.helm==='kup'?'#a49468':'#a7a297'});
  if(k==='katona'&&!sit)shield(S,{style:0});if(late&&!sit)shield(S,{w:.45,h:.45,at:[.40,.93,.17],style:1,field:'#9c2f1e',ink:'#e0b04a'});
  if((k==='katona'||late)&&!sit){S.part=0;S.tube([[-.29,.0,.262],[-.29,.03,.262],[-.29,1.2,.262],[-.29,2.18,.262]],[[.006,.006],[.013,.013],[.0135,.0135],[.011,.011]],8,'#8a6844',MAT.leather);S.tube([[-.29,2.13,.262],[-.29,2.2,.262],[-.29,2.27,.262],[-.29,2.36,.262],[-.29,2.47,.262]],[[.015,.015],[.012,.011],[.034,.009],[.022,.007],[.001,.001]],10,'#b9bdc0',MAT.metal)}
  if(k==='tiszt'){S.part=8;S.tube([[.275,.93,.10],[.28,.66,.17],[.288,.36,.25]],[[.011,.011],[.012,.012],[.010,.010]],8,(a,v)=>['#6b4a2a',MAT.leather,.8+.2*sin(v*40)],MAT.leather,{sub:3});S.part=0;for(const[x,y]of[[-.07,1.33],[.07,1.33],[-.07,1.21],[.07,1.21]])S.ball([x,y,.144],[.026,.026,.008],'#cfa85c',MAT.metal,10)}
  if(o.bow){S.part=0;const C=[.33,1.16,.34];S.tube([[C[0],C[1]+.56,C[2]-.10],[C[0],C[1]+.50,C[2]-.02],[C[0],C[1]+.28,C[2]+.05],[C[0],C[1],C[2]+.0],[C[0],C[1]-.28,C[2]+.05],[C[0],C[1]-.50,C[2]-.02],[C[0],C[1]-.56,C[2]-.10]],[[.006,.008],[.010,.012],[.013,.016],[.013,.018],[.013,.016],[.010,.012],[.006,.008]],8,(a,v)=>[v<.12||v>.88?'#ded2b4':'#5f3a20',MAT.leather],MAT.leather,{sub:hi?4:2,ref:[1,0,0]});S.tube([[C[0],C[1]+.55,C[2]-.10],[C[0],C[1]-.55,C[2]-.10]],[[.002,.002],[.002,.002]],4,'#e8e0cc',MAT.leather);
    S.tube([[-.20,1.10,-.14],[-.22,.9,-.12],[-.25,.68,-.08]],[[.052,.05],[.05,.046],[.036,.034]],12,(a,v)=>['#7a4326',MAT.leather,abs(sin(v*9))>.95?.6:1],MAT.leather,{sub:2});for(let i=0;i<(hi?7:3);i++){const a=i*1.7,x=-.2+cos(a)*.028,z=-.14+sin(a)*.026;S.tube([[x,1.05,z],[x*.98,1.22,z-.02]],[[.004,.004],[.012,.004]],5,'#d9cfb8',MAT.leather)}}
  return S}
export function horse(q,o={}){const S=new Sculpt(q),hi=q>.6,B='#ffffff',D='#241812',t=MAT.tint;
  S.part=0;S.tube([[0,1.24,-.80],[0,1.25,-.765],[0,1.235,-.66],[0,1.20,-.45],[0,1.15,-.12],[0,1.135,.18],[0,1.17,.42],[0,1.20,.58],[0,1.2,.66],[0,1.2,.685]],[[.01,.01],[.11,.12],[.215,.225],[.25,.265],[.262,.285],[.25,.285],[.215,.27],[.15,.21],[.07,.11],[.01,.01]],26,(a,v)=>[B,t,.80+.2*sm(-1,.4,sin(a))],t,{ref:[0,1,0],sub:hi?3:1});
  S.tube([[0,1.22,.40],[0,1.36,.58],[0,1.54,.75],[0,1.72,.89],[0,1.85,.965],[0,1.90,.98]],[[.12,.235],[.105,.205],[.085,.165],[.072,.13],[.062,.10],[.03,.04]],20,(a,v)=>[B,t,.86+.14*v],t,{sub:hi?3:1});
  S.part=9;S.tube([[0,1.915,.90],[0,1.90,.955],[0,1.845,1.05],[0,1.755,1.16],[0,1.675,1.25],[0,1.63,1.30],[0,1.605,1.325]],[[.02,.03],[.066,.085],[.072,.105],[.055,.078],[.043,.055],[.045,.05],[.018,.02]],18,(a,v)=>v>.84?[D,MAT.hair,1.7]:[B,t],t,{ref:[0,1,0],sub:hi?3:1});
  for(const s of[-1,1]){S.tube([[s*.04,1.915,.915],[s*.05,1.97,.92],[s*.045,2.04,.93]],[[.012,.02],[.017,.026],[.002,.003]],8,B,t,{sub:2});S.ball([s*.062,1.845,1.06],[.012,.016,.018],'#150d08',MAT.metal,8)}
  // sörény, farok
  S.patch((u,v)=>{const T=[[1.93,1.0],[1.96,.93],[1.86,.86],[1.70,.75],[1.54,.60],[1.40,.44]],x=u*5,i=min(4,x|0),f=x-i,y=mix(T[i][0],T[i+1][0],f),z=mix(T[i][1],T[i+1][1],f);const w=(v-.35)/.65;return v<.35?[-.052*(1-v/.35)+.004,y+.028*sin(v/.35*PI/2)-.03*(1-v/.35),z]:[.004+.092*sin(w*PI*.5)*(1-.12*sin(u*23)),y+.028-w*w*(.20+.03*sin(u*31))-w*.02,z-.03*w]},hi?44:12,hi?9:4,(u,v)=>[D,MAT.hair,.8+.5*abs(sin(u*70))],MAT.hair);S.patch((u,v)=>{const z=mix(.99,.93,u);return[(u-.5)*.07,1.95-v*.13,z+.02+v*.07]},4,3,D,MAT.hair);
  S.part=10;S.tube([[0,1.30,-.755],[0,1.31,-.82],[0,1.2,-.90],[0,.95,-.945],[0,.7,-.95],[0,.5,-.93]],[[.03,.03],[.042,.042],[.06,.05],[.075,.06],[.06,.045],[.006,.006]],14,D,MAT.hair,{sub:hi?3:1,fold:a=>.10*sin(a*5)});
  const leg=(x,z,p,hind)=>{S.piv=z;S.part=p;const c=(a,v)=>[B,t,.86],K=hind?.60:.56;hind?S.tube([[x*.8,1.16,z+.02],[x,1.0,z+.03],[x*1.04,.80,z+.045],[x,.62,z-.03]],[[.085,.17],[.095,.165],[.066,.105],[.042,.062]],14,c,t,{sub:hi?3:1}):S.tube([[x*.8,1.12,z],[x,.96,z-.005],[x*1.02,.78,z],[x,.56,z+.005]],[[.07,.13],[.076,.12],[.055,.072],[.041,.047]],14,c,t,{sub:hi?3:1});
    S.part=p+4;const dz=hind?-.045:0;S.tube([[x,K+.03,z+dz],[x,K-.05,z+dz-.004],[x,K-.14,z+dz],[x,.24,z+dz+.006],[x,.17,z+dz],[x,.115,z+dz+.022],[x,.085,z+dz+.03]],[[.040,.052],[.037,.047],[.026,.032],[.025,.031],[.034,.038],[.029,.033],[.036,.04]],12,(a,v)=>[v>.45?D:B,v>.45?MAT.hair:t,v>.45?1.5:.86],t,{sub:hi?2:1});S.tube([[x,.095,z+dz+.03],[x,.05,z+dz+.045],[x,0,z+dz+.058]],[[.040,.043],[.05,.055],[.056,.064]],12,'#3a3028',MAT.leather);S.piv=0};
  leg(-.125,.40,1,0);leg(.125,.40,2,0);leg(-.135,-.52,2,1);leg(.135,-.52,1,1);
  // kantár
  S.part=9;for(const[y,z,r,h]of[[1.70,1.222,.052,.068]])S.tube([[0,y-.007,z-.012],[0,y+.007,z+.012]],[[r,h],[r,h]],16,'#4a2b18',MAT.leather,{ref:[0,1,.6]});
  if(o.rider){S.part=0;S.patch((u,v)=>{const a=mix(-1.45,1.45,u),z=mix(-.36,.26,v);return[sin(a)*.285,1.14+cos(a)*.315,z]},hi?20:8,hi?6:2,(u,v)=>abs(v-.5)>.40||abs(u-.5)>.42?['#caa24e',MAT.cloth]:['#7c2318',MAT.cloth],MAT.cloth);S.patch((u,v)=>{const a=mix(-1.0,1.0,u),z=mix(-.24,.2,v);return[sin(a)*.262,1.17+cos(a)*.325+.05*abs(v-.5)*2,z]},hi?14:6,hi?6:2,'#5a3420',MAT.leather);for(const x of[-.14,.14])for(const z of[-.2,.17])S.tube([[x,1.44,z],[x*1.08,1.52,z*1.1],[x*1.12,1.58,z*1.25]],[[.03,.03],[.024,.024],[.010,.010]],8,'#6a3f26',MAT.leather);
    const R=human(q,{kind:'katona',sit:1,helm:'kup',bow:1}),off=S.p.length/3;for(let i=0;i<R.p.length;i+=3)S.p.push(R.p[i],R.p[i+1]+.585,R.p[i+2]-.03);S.n.push(...R.n);S.c.push(...R.c);S.m.push(...R.m.map(m=>m===MAT.tint?7:m));S.a.push(...R.a.map(a=>a===9?13:0));S.z.push(...R.z);S.i.push(...R.i.map(i=>i+off))}
  return S}
// --- mozgás (GLSL): aPh = fázis, sebesség, kitérés
export const ANIM=(horse=false)=>{const H=horse?1.02:.93,K=horse?.57:.52,SH=1.4,EL=1.14;return`{
  float ph=aPh.x+uTime*aPh.y,am=aPh.z,sw=sin(ph)*am,cs=cos(ph),idle=1.-step(.01,am),pt=aPart;vec3 q=transformed;
  #define ROT(pv,an) {float c_=cos(an),s_=sin(an),y_=q.y-(pv),z_=q.z-aPz;q.y=y_*c_+z_*s_+(pv);q.z=z_*c_-y_*s_+aPz;}
  if(pt>.5&&pt<2.5){float s=pt<1.5?1.:-1.;ROT(${H},sw*s)}
  else if(pt>4.5&&pt<6.5){float s=pt<5.5?1.:-1.;float kb=am*${horse?'1.5':'1.35'}*max(0.,cs*s);ROT(${K},-kb)ROT(${H},sw*s)}
  ${horse?'':`else if(pt>2.5&&pt<4.5){float s=pt<3.5?-1.:1.;ROT(${SH},sw*s*.75)}
  else if(pt>6.5&&pt<8.5){float s=pt<7.5?-1.:1.;ROT(${EL},am*.45+max(0.,sw*s)*.7)ROT(${SH},sw*s*.75)}
  else if(pt>10.5&&pt<11.5){float k=max(0.,.95-q.y);q.z+=sw*(q.x<0.?1.:-1.)*smoothstep(0.,.1,abs(q.x))*k*.8;}
  else if(pt>11.5&&pt<12.5){q.y+=.012*sin(ph*2.+1.)*step(.01,am);}`}
  if((pt>8.5&&pt<9.5)||(pt>12.5&&pt<13.5)){${horse?`if(pt<9.5){float n=.10*sin(uTime*.5+aPh.x*3.)*idle+.06*sin(ph*2.)*am;float y=q.y-1.55,z=q.z-.75;q.y=1.55+y*cos(n)-z*sin(n);q.z=.75+y*sin(n)+z*cos(n);}`:`float t=uTime*.23+aPh.x*2.7;float yw=(smoothstep(.35,.5,sin(t))-smoothstep(.35,.5,sin(t*1.31+2.)))*.75*idle+sin(ph)*.05*am;float c=cos(yw),s=sin(yw);q.xz=vec2(q.x*c+q.z*s,-q.x*s+q.z*c);`}}
  if(pt>9.5&&pt<10.5){float k=max(0.,${horse?'1.3':'1.42'}-q.y);q.z-=k*k*(am*.55+.05*sin(uTime*1.7+aPh.x*5.+q.x*6.));q.x+=k*.05*sin(uTime*1.3+aPh.x*4.)${horse?'*2.+k*sw*.12':''};}
  ${horse?'':'if(q.y>1.){q.z*=1.+.014*sin(uTime*1.5+aPh.x*9.)*idle;q.y+=.004*sin(uTime*1.5+aPh.x*9.)*idle;}q.x+=.010*sin(uTime*.6+aPh.x*7.)*idle*smoothstep(.2,1.4,q.y);'}
  q.y+=(abs(cs)-.6)*${horse?'.03':'.035'}*step(.01,am);transformed=q;}`};
export const TONE=`{float h1=fract(sin(aPh.x*91.7)*437.5),h2=fract(sin(aPh.x*37.3)*911.3);vMat=aMat;vOp=position;vec3 b=color.rgb;
  if(aMat>5.5&&aMat<6.5)b*=vTint_;else if(aMat>6.5)b*=vec3(.62,.23,.16);else if(aMat>.5&&aMat<1.5)b*=mix(vec3(.74,.70,.68),vec3(1.14,1.12,1.1),h1);else if(aMat>1.5&&aMat<2.5)b*=mix(vec3(.55),vec3(2.4,2.1,1.7),h2*h2);
  vColor.rgb=b;}`;
