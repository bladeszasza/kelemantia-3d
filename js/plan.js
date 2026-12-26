// Az izsai kőkastélum alaprajza méterben. Alap: J. Rajtár közölt ásatási terve (AÚ SAV Nyitra / LEIZA),
// a tervrajz képpontjaiból átszámítva: 1 px = 0,306 m, origó az erőd közepe, -z = észak, +x = kelet.
export const K=.306,OX=404.6,OY=351.8;
export const mx=n=>(n-OX)*K,mz=n=>(n-OY)*K;
export const FORT={W:86.9,r:13,th:1.8,walk:3.6}; // falközép 86,9 m -> belső tér 172 m, külső méret 175,6 m
export const GATES=[
  {id:'S',side:'S',c:2.3,tw:7.1,pw:11.3,lw:3.9,lanes:[-2.95,2.95],ev:0},
  {id:'N',side:'N',c:0,tw:6.6,pw:5.4,lw:3.6,lanes:[0],ev:0},
  {id:'W',side:'W',c:0,tw:5.8,pw:8.2,lw:2.9,lanes:[-2.15,2.15],ev:1},
  {id:'E',side:'E',c:0,tw:5.8,pw:8.2,lw:2.9,lanes:[-2.15,2.15],ev:1}];
export const TOWERS=[['N',-43.6],['N',43.4],['S',-43.4],['S',43.4],['W',-44],['W',44.3],['E',-44],['E',43.8]];
export const DITCH=[7.5,16.8],DITCH_LATE=[7.5,16.8,26.2,35.6,45];
// px: külső befoglaló a tervrajzon; cuts: osztófalak; ev: 0 = modern ásatás, 1 = régi ásatás (1906–1913), 2 = feltevés
const R1=[217.5,240,258.5,277,294.5,314,333.5,352.5],R2=[240,257,278.5,297,315,334.5,354];
export const BLD=[
  {id:'raktar1',kind:'hall',px:[164,110,308,149],h:4.6,ev:1},
  {id:'barakk1a',kind:'row',px:[191,153,373,179],cuts:R1,door:'n',ev:1},
  {id:'barakk1b',kind:'row',px:[191,183,373,211],cuts:R1,door:'s',ev:1},
  {id:'barakk2a',kind:'row',px:[192,228,373,259],cuts:[217.5,314.5,333.5,353.5],door:'n',porch:1,ev:1},
  {id:'barakk2b',kind:'row',px:[192,263,373,290],cuts:[217.5,296.5,334.5,353.5],door:'s',porch:1,ev:1},
  {id:'principia',kind:'principia',px:[155,315,379,388],ev:1},
  {id:'barakk3a',kind:'row',px:[218,415,373,440],cuts:R2,door:'n',porch:1,ev:1},
  {id:'barakk3b',kind:'row',px:[220,446,373,474],cuts:R2,door:'s',porch:1,ev:1},
  {id:'barakk4',kind:'row2',px:[207,498,305,534],cuts:[225.5,242.5,260,277.5,295],mid:515.5,ev:0,frame:1},
  {id:'kis',kind:'row2',px:[337,523,376,562],cuts:[355],mid:545.5,ev:1},
  {id:'hosszuE',kind:'long',px:[411,145,450,274],ev:1},
  {id:'hosszuD',kind:'long',px:[411,386,449,563],ev:1},
  {id:'barakk5',kind:'row2',px:[410,279,597,316],cuts:[430.5,448,465.5,483.5,501.5,520.5,538,557.5],mid:296.5,ev:1},
  {id:'raktar2',kind:'hall',px:[471,109,640,150],h:4.8,ev:1},
  {id:'horreum1',kind:'horreum',px:[473,161,640,204],posts:[492,511,530,547,590,606.5,622],ev:1},
  {id:'horreum2',kind:'horreum',px:[474,218,638,261],posts:[497.4,517,538.7,559,579,599,617.7],ev:1},
  {id:'muhely1',kind:'hut',px:[608,305,651,330],ev:1},
  {id:'muhely2',kind:'row2',px:[530,361,579,412],cuts:[561.5],mid:383.5,ev:1},
  {id:'muhely3',kind:'hut',px:[582,361,626,391],ev:1},
  {id:'furdo',kind:'baths',px:[587,493,652,603],ev:1}];
for(const b of BLD){const p=b.px;b.x0=mx(p[0]);b.z0=mz(p[1]);b.x1=mx(p[2]);b.z1=mz(p[3])}
// A föld-fa tábor (175–179): enyhén elforduló, rombusz alakú, lekerekített sarkú
export const CAMP={cx:2,cz:22,ax:102,az:90,r:24,shear:.114,ditch:[7,16]};
export const shoreZ=x=>143+7*Math.sin(x*.0042+.6)+3*Math.sin(x*.017);
export const RIVER=440;
