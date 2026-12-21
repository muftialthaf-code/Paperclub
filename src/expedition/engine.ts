import{isArabic}from'../i18n/locale';
import{CAMPFIRE_AFTER,MAX_SUPPLY,SKILL_CHANCE,START_SUPPLY,STOPS,SUPPLIES,campfirePrompts,endings,events,finalEvent,openingEvent,roleIds,type Delta,type EndingId,type GameEvent,type Option,type Outcome,type RoleId,type Supply}from'./content';
export type Rng=()=>number;
export const MIN_PLAYERS=3,MAX_PLAYERS=6;
export type Supplies=Record<Supply,number>;
export const startSupplies=():Supplies=>({water:START_SUPPLY,food:START_SUPPLY,hope:START_SUPPLY});
export function shuffle<T>(items:T[],rng:Rng=Math.random):T[]{const a=items.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
/** Every one of the six roles is always in the game. With fewer than six players, some players hold two roles. Returns the roles for each player. */
export function dealRoles(n:number,rng:Rng=Math.random):RoleId[][]{
 if(n<MIN_PLAYERS||n>MAX_PLAYERS)throw new Error('The Lost Spring needs 3 to 6 players');
 const out:RoleId[][]=Array.from({length:n},()=>[]);
 shuffle(roleIds,rng).forEach((r,i)=>out[i%n].push(r));
 return shuffle(out,rng);
}
export const eventById=(id:string):GameEvent=>{const e=[openingEvent,finalEvent,...events].find(x=>x.id===id);if(!e)throw new Error('Unknown event '+id);return e};
/** Eight stops: the start, six different events (ones the group has not seen lately come first), then the last dune. */
export function pickJourney(recent:string[]=[],rng:Rng=Math.random):string[]{
 const fresh=shuffle(events.filter(e=>!recent.includes(e.id)),rng);
 const old=shuffle(events.filter(e=>recent.includes(e.id)),rng);
 const mid=[...fresh,...old].slice(0,STOPS-2).map(e=>e.id);
 return[openingEvent.id,...mid,finalEvent.id];
}
/** Who reads this event aloud: a player who holds the lead role. */
export const leaderOf=(roles:RoleId[][],e:GameEvent)=>Math.max(0,roles.findIndex(r=>r.includes(e.lead)));
export const holderOf=(roles:RoleId[][],role:RoleId)=>Math.max(0,roles.findIndex(r=>r.includes(role)));
export const chanceFor=(o:Option,skillUsed:boolean)=>o.skill&&skillUsed?Math.max(o.chance,SKILL_CHANCE):o.chance;
export type Result={good:boolean,outcome:Outcome};
export function resolve(o:Option,skillUsed:boolean,rng:Rng=Math.random):Result{
 const good=o.chance>=1||!o.bad||rng()<chanceFor(o,skillUsed);
 return{good,outcome:good?o.good:o.bad!};
}
export function apply(s:Supplies,delta:Delta):Supplies{
 const n={...s};for(const k of SUPPLIES)n[k]=Math.max(0,Math.min(MAX_SUPPLY,s[k]+delta[k]));return n;
}
export const emptySupply=(s:Supplies):Supply|null=>SUPPLIES.find(k=>s[k]<=0)||null;
export const total=(s:Supplies)=>SUPPLIES.reduce((a,k)=>a+s[k],0);
export function ending(s:Supplies):EndingId{
 if(emptySupply(s))return'turned';
 const t=total(s);return t>=19?'hero':t>=13?'well':'close';
}
export const isCampfireAfter=(stop:number)=>CAMPFIRE_AFTER.includes(stop);
export function pickCampfire(used:string[]=[],rng:Rng=Math.random):string{
 const pool=campfirePrompts.filter(p=>!used.includes(p));const from=pool.length?pool:campfirePrompts;return from[Math.floor(rng()*from.length)];
}
export const chanceWord=(c:number)=>isArabic()?(c>=1?'آمن':c>=0.75?'غالباً':c>=0.5?'نص بنص':'مخاطرة'):(c>=1?'Safe':c>=0.75?'Likely':c>=0.5?'50-50':'Risky');
export{endings};
