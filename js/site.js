// Az erőd valódi helye. A falak OpenStreetMapen berajzolt alapjaihoz illesztve (átlagos eltérés kb. 0,6 m).
// A modell -z tengelye nem pont északra, hanem kb. 350,1°-ra néz.
import {clamp,lerp} from './util.js';
export const SITE={lat:47.744779,lon:18.1989597,rot:9.87,decl:5.7}; // decl: mágneses elhajlás kelet felé, WMM2025, 2027 eleje
const D=Math.PI/180,MY=111195,MX=111320*Math.cos(SITE.lat*D),C=Math.cos(SITE.rot*D),S=Math.sin(SITE.rot*D);
// A tervrajz és a mai felmérés a déli kapu helyében kb. 4 m-t eltér: kaputól kapuig folyamatosan egyenlítjük ki
const dx=z=>lerp(-.15,3.9,clamp((z+87)/174));
export function fromLL(lat,lon){const e=(lon-SITE.lon)*MX,s=-(lat-SITE.lat)*MY,z=e*S+s*C;return[e*C-s*S+dx(z),z]}
export function toLL(x,z){x-=dx(z);const e=x*C+z*S,s=-x*S+z*C;return[SITE.lat-s/MY,SITE.lon+e/MX]}
// valódi (földrajzi) irányszög <-> a modell saját irányszöge (0 = a modell északa)
export const toModel=b=>b+SITE.rot;export const toTrue=b=>b-SITE.rot;
export const dist=(lat,lon)=>{const a=Math.sin((lat-SITE.lat)*D/2)**2+Math.cos(lat*D)*Math.cos(SITE.lat*D)*Math.sin((lon-SITE.lon)*D/2)**2;return 12742017*Math.asin(Math.sqrt(a))};
