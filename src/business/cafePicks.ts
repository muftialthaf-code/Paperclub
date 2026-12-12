import{games}from'../engine';
/** Games shown first on a café's page, in order: Table Vote leads, then the quick, laugh-out-loud group games. */
export const CAFE_PICKS:string[]=['vote','np-likely','rather','five','np-hottakes','np-yesno','np-truths','np-countdown'].filter(id=>games.some(g=>g.id===id));
/** Enabled by default but listed under "More games" on the guest page. Take a Side is merged into Hot Takes, so it is not here. */
export const CAFE_MORE:string[]=['np-topics','np-rapid','np-opposite','np-association','np-scenario'].filter(id=>games.some(g=>g.id===id));
/** The game list a new venue starts with. */
export const CAFE_DEFAULT_GAMES:string[]=[...CAFE_PICKS,...CAFE_MORE];
/** Paper games switched on by "We provide paper and pencils". */
export const PAPER_PROVIDED_GAMES:string[]=['speed','impossible'];
/** The earlier default lists (sorted), used to tell a venue still on an untouched default from one that was customised. */
export const LEGACY_DEFAULT_GAMES:string[][]=[
 ['np-topics','np-story60','np-convince','np-side','np-countdown','np-association','np-truths','np-scenario','np-yesno','np-rapid','np-opposite'],
 ['rather','five','np-topics','np-yesno','np-side','np-truths','np-rapid','np-opposite','np-countdown','np-association','np-scenario'],
 ['rather','five','np-topics','np-yesno','np-likely','np-hottakes','np-side','np-truths','np-rapid','np-opposite','np-countdown','np-association','np-scenario'],
 ['rather','five','np-topics','np-yesno','np-likely','np-hottakes','np-side','np-truths','np-rapid','np-opposite','np-countdown','np-association','np-scenario','vote'],
].map(l=>[...l].sort());
export const isUntouchedDefault=(list:string[])=>{const s=[...list].sort().join('|');return LEGACY_DEFAULT_GAMES.some(l=>l.join('|')===s)};
/** Sections of the guest page. Would You Rather and 5-Second Challenge are registered as paper games but need no pens. */
export type CafeSection='phones'|'pass'|'pen';
export const cafeSection=(g:{id:string,collection:string}):CafeSection=>g.id==='vote'?'phones':g.collection==='none'||g.id==='rather'||g.id==='five'?'pass':'pen';
const rank=(id:string)=>{const i=CAFE_PICKS.indexOf(id);if(i>=0)return i;const j=CAFE_MORE.indexOf(id);return j>=0?100+j:1000};
export const cafeOrder=<T extends{id:string}>(list:T[]):T[]=>list.map((g,i)=>({g,i})).sort((a,b)=>rank(a.g.id)-rank(b.g.id)||a.i-b.i).map(x=>x.g);
export const CAFE_VISIBLE=8,CAFE_PEN_VISIBLE=3;
/** Split enabled games into what the page shows and what waits under "More games". */
export function cafeMenu<T extends{id:string,collection:string}>(list:T[]){
 const ordered=cafeOrder(list.filter(g=>g.id!=='np-side'&&g.collection!=='long'));const by=(s:CafeSection)=>ordered.filter(g=>cafeSection(g)===s);
 const front=[...by('phones'),...by('pass')],pen=by('pen');
 return{long:list.filter(g=>g.collection==='long'),phones:front.slice(0,CAFE_VISIBLE).filter(g=>cafeSection(g)==='phones'),pass:front.slice(0,CAFE_VISIBLE).filter(g=>cafeSection(g)==='pass'),pen:pen.slice(0,CAFE_PEN_VISIBLE),more:[...front.slice(CAFE_VISIBLE),...pen.slice(CAFE_PEN_VISIBLE)]};
}
