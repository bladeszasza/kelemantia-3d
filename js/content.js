// Szerkezet: helyek, kamerák, időpontok. A szövegek nyelvenként a js/lang mappában vannak.
export const LANGS={hu:'Magyar',sk:'Slovenčina',en:'English',de:'Deutsch',es:'Español',nl:'Nederlands',it:'Italiano'};
export const ERAS=[
 {id:"fa",hour:7.4},
 {id:"ko",hour:16.5},
 {id:"keso",hour:18.6},
 {id:"ma",hour:10.2}];
// p: a jelölő helye, cam: [kamera, célpont], e: melyik korszakban látszik
export const SPOTS=[
 {id:"deli-kapu",e:["ko","keso"],p:[2.3,12.4,85],cam:[[-17,7,118],[3,5,84]]},
 {id:"eszaki-kapu",e:["ko"],p:[0,12.4,-85],cam:[[20,8,-122],[0,4,-84]]},
 {id:"principia",e:["ko","keso"],p:[-42,12.5,0],cam:[[14,13,24],[-26,3.5,0]]},
 {id:"barakkok",e:["ko","keso"],p:[-37,8,-43],cam:[[4,15,-62],[-30,1,-42]]},
 {id:"horreum",e:["ko","keso"],p:[46,9.5,-45],cam:[[84,14,-20],[48,2,-46]]},
 {id:"furdo",e:["ko","keso"],p:[66,11,60],cam:[[44,12,84],[66,3,60]]},
 {id:"barakk4",e:["ko"],p:[-46,7.5,50],cam:[[-22,11,72],[-46,1,50]]},
 {id:"kemence",e:["ko","keso"],p:[-65,5.5,66],cam:[[-49,6,60],[-66,1,67]]},
 {id:"fal",e:["ko"],p:[87,8.5,-20],cam:[[70,9,-32],[87,3.5,-14]]},
 {id:"arok",e:["ko"],p:[-104,3,-36],cam:[[-122,9,-62],[-96,0,-30]]},
 {id:"hid",e:["ko","keso"],p:[-108,7,190],cam:[[-64,16,120],[-116,0,250]]},
 {id:"elfalazott",e:["keso"],p:[0,12,-93],cam:[[24,9,-126],[0,4,-90]]},
 {id:"legyezo",e:["keso"],p:[-93,11.5,-93],cam:[[-122,12,-112],[-90,4,-90]]},
 {id:"ivesarok",e:["keso"],p:[2.3,3,101],cam:[[-24,11,122],[4,0,98]]},
 {id:"vege",e:["keso"],p:[24,8,18],cam:[[6,11,42],[30,2,10]]},
 {id:"cololpfal",e:["fa"],p:[-40,7,-64],cam:[[-24,9,-92],[-34,2,-62]]},
 {id:"valyog",e:["fa"],p:[-14,8.5,72],cam:[[-34,17,38],[-8,1,78]]},
 {id:"ijasz",e:["fa"],p:[46,5,-9],cam:[[30,7,-22],[48,1,-6]]},
 {id:"tuz",e:["fa"],p:[52,9,66],cam:[[22,14,34],[50,2,74]],fire:1},
 {id:"sziluett",e:["ma"],p:[2.3,8.6,86],cam:[[-14,5,112],[4,3,84]]},
 {id:"eszakrom",e:["ma"],p:[0,5,-90],cam:[[16,12,-116],[0,1,-86]]},
 {id:"kutatas",e:["ma"],p:[-46,5,50],cam:[[-26,10,72],[-46,1,50]]},
 {id:"legenda",e:["ma"],p:[34,5,-20],cam:[[16,10,4],[34,1,-22]]}];
export const TOUR=[
 {e:"ma",cam:[[-70,36,175],[0,0,0]],to:[[60,30,168],[0,0,0]]},
 {e:"fa",cam:[[-120,34,-120],[0,2,10]],to:[[-46,17,-96],[6,1,40]]},
 {e:"fa",fire:1,hour:20.6,cam:[[6,24,22],[14,1,78]],to:[[-34,15,36],[6,2,80]]},
 {e:"ko",cam:[[-60,14,152],[2,5,84]],to:[[-8,5.5,112],[3,5,84]]},
 {e:"ko",cam:[[-3,2.2,72],[-3.6,4,0]],to:[[-3.2,2.4,20],[-14,4.6,0]]},
 {e:"ko",roofs:1,cam:[[12,50,-10],[-34,0,-20]],to:[[-14,40,-74],[-36,0,-36]]},
 {e:"ko",cam:[[112,20,-30],[50,2,-46]],to:[[104,16,58],[64,3,62]]},
 {e:"keso",cam:[[-140,30,-140],[-60,2,-60]],to:[[34,13,-132],[0,4,-88]]},
 {e:"keso",hour:19.55,cam:[[40,40,120],[0,0,10]],to:[[-150,46,190],[0,0,0]]},
 {e:"ma",cam:[[-20,7,122],[3,3,84]],to:[[-46,20,140],[0,0,40]]}];
export const FINDS=[
 {id:"tegla",p:[21.5,0.15,-29.2]},
 {id:"erme",p:[-52.4,0.2,56.2]},
 {id:"sigillata",p:[-12.5,0.25,3.6]},
 {id:"nyil",p:[60,3.75,86.2]},
 {id:"lo",p:[25.2,0.2,53.4]},
 {id:"saru",p:[-4.6,0.12,-66]}];
export const QUIZ=[{c:1},{c:1},{c:0},{c:1},{c:2},{c:1}];
export const SOURCES=[
 {u:"https://www1.leiza.de/transformation/slovakia/iza/iza_en.htm"},
 {u:"https://archeol.sav.sk/kelemantia/kamennykelge.htm"},
 {u:"https://danube-limes.org/en/component/iza-1608bis-075-077"},
 {u:"https://whc.unesco.org/en/decisions/7943/"},
 {u:"https://de.wikipedia.org/wiki/Kastell_I%C5%BEa-Le%C3%A1nyv%C3%A1r"},
 {u:"https://felvidek.ma/2016/10/01/az-izsai-leanyvar-a-mondak-es-legendak-tukreben/"},
 {u:"https://www.veda.sk/kelemantia-izha-rimska-pevnost-na-kvadskej-strane-dunaja/"},
 {u:"https://whc.unesco.org/en/list/1608/"},
 {u:"https://github.com/AWMC/geodata"},
 {u:"https://www.openstreetmap.org/copyright"}];
export let FACTS=[],KNOW=[],UI={},LANG='hu',LIMES=[],SEGS={};
export async function setLang(l){const L=(await import('./lang/'+l+'.js')).default;LANG=l;UI=L.ui;FACTS=L.facts;KNOW=L.know;SEGS=L.segs;LIMES=L.limes.map(([t0,s,t,b,f])=>({t0,s,t,b,f}));
  for(const e of ERAS)[e.year,e.name,e.lead,e.text]=L.eras[e.id];for(const s of SPOTS)[s.t,s.s,s.b,s.f,s.k]=L.spots[s.id];TOUR.forEach((t,i)=>[t.t,t.b]=L.tour[i]);
  for(const f of FINDS)[f.t,f.s,f.h,f.b]=L.finds[f.id];QUIZ.forEach((q,i)=>[q.q,q.a,q.w]=L.quiz[i]);SOURCES.forEach((s,i)=>[s.t,s.n]=L.sources[i])}
export function guessLang(){const ok=l=>LANGS[l]?l:null;let s=null;try{s=localStorage.getItem('kelemantia-nyelv')}catch{}const q=ok(new URLSearchParams(location.search).get('lang'));if(q)return q;if(ok(s))return s;for(const n of navigator.languages||[navigator.language||'en']){const l=ok(n.slice(0,2).toLowerCase());if(l)return l}return'en'}
