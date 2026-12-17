import{BRIEFING,PLACES,characters,commonClues,placeIds,CULPRIT_GOAL,type CharacterId,type Clue,type Variant}from'./case';
import{variants}from'./variants';
export{BRIEFING};
export type Rng=()=>number;
export const MIN_PLAYERS=3,MAX_PLAYERS=6;
export function shuffle<T>(items:T[],rng:Rng=Math.random):T[]{const a=items.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export const variantById=(id:string):Variant=>{const v=variants.find(x=>x.id===id);if(!v)throw new Error('Unknown variant '+id);return v};
/** Picks a variant the group has not played yet. When all are played, starts again with all of them. */
export function pickVariant(played:string[],rng:Rng=Math.random):Variant{
 const fresh=variants.filter(v=>!played.includes(v.id));
 const pool=fresh.length?fresh:variants;
 return pool[Math.floor(rng()*pool.length)];
}
/** Cast for n players: the culprit, witnesses (two when only 3 play, so both detectives can break the culprit's story), then others. One character per player, shuffled. */
export function dealCast(v:Variant,n:number,rng:Rng=Math.random):CharacterId[]{
 if(n<MIN_PLAYERS||n>MAX_PLAYERS)throw new Error('The Last Order needs 3 to 6 players');
 const witnesses=shuffle(v.witnesses,rng).slice(0,n===3?2:1);
 const rest=shuffle((Object.keys(characters) as CharacterId[]).filter(c=>c!==v.culprit&&!witnesses.includes(c)),rng);
 return shuffle([v.culprit,...witnesses,...rest.slice(0,n-1-witnesses.length)],rng);
}
export function dealGame(n:number,played:string[],rng:Rng=Math.random):{variantId:string,cast:CharacterId[]}{
 const v=pickVariant(played,rng);return{variantId:v.id,cast:dealCast(v,n,rng)};
}
/** The six characters are three men and three women. Each player says which they want to play. */
export type Pref='m'|'f'|'any';
export const GENDER:Record<CharacterId,'m'|'f'>={saud:'m',rayan:'m',khalid:'m',noura:'f',maha:'f',hessa:'f'};
/** Every way to give each player a different character, with the culprit and enough witnesses in the cast. Keeps only those with the fewest players on a character of the other gender. */
export function assignCast(v:Variant,prefs:Pref[],rng:Rng=Math.random):{cast:CharacterId[],mismatches:number}{
 const n=prefs.length;if(n<MIN_PLAYERS||n>MAX_PLAYERS)throw new Error('The Last Order needs 3 to 6 players');
 const ids=Object.keys(characters) as CharacterId[],need=n===3?2:1;let best:CharacterId[][]=[],bestMis=99;
 const rec=(i:number,cur:CharacterId[],mis:number)=>{
  if(mis>bestMis)return;
  if(i===n){if(!cur.includes(v.culprit)||cur.filter(c=>v.witnesses.includes(c)).length<need)return;if(mis<bestMis){bestMis=mis;best=[]}best.push(cur.slice());return}
  for(const c of ids){if(cur.includes(c))continue;cur.push(c);rec(i+1,cur,mis+(prefs[i]!=='any'&&GENDER[c]!==prefs[i]?1:0));cur.pop()}
 };
 rec(0,[],0);
 return{cast:best[Math.floor(rng()*best.length)],mismatches:bestMis};
}
/** Smallest number of players who must play a character of the other gender, whatever the story. */
export const unavoidableMismatches=(prefs:Pref[])=>Math.max(0,prefs.filter(p=>p==='m').length-3)+Math.max(0,prefs.filter(p=>p==='f').length-3);
/** Picks a story and a cast so that every player gets a character of the gender they chose, whenever that is possible. Stories not yet played come first. */
export function dealGameFor(prefs:Pref[],played:string[],rng:Rng=Math.random):{variantId:string,cast:CharacterId[],mismatches:number}{
 const options=variants.map(v=>({v,...assignCast(v,prefs,rng)}));const low=Math.min(...options.map(o=>o.mismatches));
 const ok=options.filter(o=>o.mismatches===low);const fresh=ok.filter(o=>!played.includes(o.v.id));const pool=fresh.length?fresh:ok;
 const pick=pool[Math.floor(rng()*pool.length)];return{variantId:pick.v.id,cast:pick.cast,mismatches:pick.mismatches};
}
export type Card={name:string,role:string,know:string,hiding?:string,goal:string,story:string};
/** What one player sees on their secret card. */
export function cardFor(v:Variant,id:CharacterId):Card{
 const c=characters[id];
 if(id===v.culprit)return{name:c.name,role:c.role,know:v.crime,goal:CULPRIT_GOAL,story:c.story};
 return{name:c.name,role:c.role,know:v.know[id]??c.base,hiding:c.secret,goal:c.goal,story:c.story};
}
/** What is shown for this person at the end. */
export const revealFor=(v:Variant,id:CharacterId)=>id===v.culprit?v.crimeHiding:characters[id].secret;
export function cluesFor(v:Variant,round:1|2|3):Clue[]{
 const common=commonClues.filter(c=>c.round===round);
 if(round===1)return common;
 if(round===2)return[...common,...v.r2.map((text,i)=>({id:'r2-'+i,round:2 as const,text}))];
 const police=common.find(c=>c.id==='police')!;
 return[...common.filter(c=>c.id!=='police'),{id:'r3-0',round:3 as const,text:v.r3},police];
}
export const placeOptions=()=>placeIds.map(id=>PLACES[id]);
export type Step={
 id:string;round:0|1|2|3;kind:'read'|'timer'|'turns'|'whisper'|'where'|'who'|'reveal';title:string;text:string;
 /** Seconds for a timer step. */seconds?:number;
 whisperTo?:CharacterId;whisper?:string;
 newClues?:boolean;
};
export const ROUND_TITLES=['','The Scene','The Blackout','The Decision'];
export function buildSteps(v:Variant,cast:CharacterId[]):Step[]{
 const steps:Step[]=[];const present=(c:CharacterId)=>cast.includes(c);
 const whisper=(r:2|3)=>{const w=r===2?v.whisper2:v.whisper3;if(present(w.to))steps.push({id:'r'+r+'-whisper',round:r,kind:'whisper',title:'A private note',text:'Give the phone to '+characters[w.to].name+'. Everyone else, look away.',whisperTo:w.to,whisper:'This note is only for you. You can share it, or keep it secret. '+w.text})};
 steps.push({id:'r1-read',round:1,kind:'read',title:'The scene',text:'Read the story aloud together. Then read the clues.',newClues:true});
 steps.push({id:'r1-intro',round:1,kind:'turns',title:'Say who you are',text:'One at a time, say who you are and where you were from 10:00 to 10:15. Two sentences is enough.'});
 steps.push({id:'r1-q',round:1,kind:'timer',title:'Ask questions',text:'Ask each other anything. Where were you? Who is lying? Just talk.',seconds:180});
 steps.push({id:'r2-read',round:2,kind:'read',title:'The lights go out',text:'New clues. Read them aloud.',newClues:true});
 whisper(2);
 steps.push({id:'r2-notes',round:2,kind:'timer',title:'Share what you know',text:'Say one thing you know for sure. Look for stories that do not match.',seconds:180});
 steps.push({id:'r3-read',round:3,kind:'read',title:'The last clues',text:'These are the last clues. The police are coming.',newClues:true});
 whisper(3);
 steps.push({id:'r3-debate',round:3,kind:'timer',title:'Talk it out',text:'Who did it? Where is Nasser? Talk, then decide.',seconds:180});
 steps.push({id:'where',round:3,kind:'where',title:'Where is Nasser?',text:'Agree where the police should look. Tap the place, then lock it in.'});
 steps.push({id:'who',round:3,kind:'who',title:'Who did it?',text:'Count “three, two, one”. Everyone points at who they think did it. Tap the person with the most fingers.'});
 steps.push({id:'reveal',round:0,kind:'reveal',title:'The truth',text:''});
 return steps;
}
export type Verdict={culpritRight:boolean,whereRight:boolean};
export function verdict(accused:CharacterId|null,where:string|null,v:Variant):Verdict{return{culpritRight:accused===v.culprit,whereRight:where===PLACES[v.where]}}
export const fmt=(s:number)=>{const m=Math.floor(s/60),r=Math.max(0,Math.ceil(s%60));return m+':'+String(r).padStart(2,'0')};
