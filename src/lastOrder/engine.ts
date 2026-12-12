import{CULPRIT,WITNESSES,characterIds,characters,cluesForRound,type CharacterId}from'./case';
export type Rng=()=>number;
export const MIN_PLAYERS=3,MAX_PLAYERS=6;
export function shuffle<T>(items:T[],rng:Rng=Math.random):T[]{const a=items.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
/** Chooses the cast for n players: the culprit, at least one witness (two witnesses at 3 players, so both detectives hold a fact that breaks the culprit's story), then random others. Returns one character per player, shuffled. */
export function dealCast(n:number,rng:Rng=Math.random):CharacterId[]{
 if(n<MIN_PLAYERS||n>MAX_PLAYERS)throw new Error('The Last Order needs 3 to 6 players');
 const witnesses=shuffle(WITNESSES,rng).slice(0,n===3?2:1);
 const rest=shuffle(characterIds.filter(c=>c!==CULPRIT&&!witnesses.includes(c)),rng);
 return shuffle([CULPRIT,...witnesses,...rest.slice(0,n-1-witnesses.length)],rng);
}
export type Step={
 id:string;round:0|1|2|3;kind:'read'|'timer'|'turns'|'whisper'|'where'|'who'|'reveal';title:string;text:string;
 /** Seconds for timer, or per turn for turns. */seconds?:number;
 /** Character who gets a private whisper. */whisperTo?:CharacterId;whisper?:string;
 newClues?:boolean;
};
export const ROUND_TITLES=['','The Scene','The Blackout','The Decision'];
export const WHISPERS:Record<number,{to:CharacterId;text:string}>={
 2:{to:'hessa',text:'This is for you alone. You may share it, or not. At 10:14 Nasser stopped at your till and said: “The lights are flickering. I’ll check the breaker in the back corridor, then take the tray in.” You never saw him again.'},
 3:{to:'maha',text:'This is for you alone. From table four you could see table two all night. At 10:10 Saud’s chair was empty and his laptop was shut. He was still not back when the lights went out. You can say so now, or hold it back until it hurts someone.'}
};
export function buildSteps(cast:CharacterId[]):Step[]{
 const steps:Step[]=[];const present=(c:CharacterId)=>cast.includes(c);
 const whisper=(r:2|3)=>{const w=WHISPERS[r];if(present(w.to))steps.push({id:'r'+r+'-whisper',round:r,kind:'whisper',title:'A private word',text:'Hand the phone to '+characters[w.to].name+'. Everyone else look away.',whisperTo:w.to,whisper:w.text})};
 steps.push({id:'r1-read',round:1,kind:'read',title:'The scene',text:'Read the briefing aloud together, then read the clues.',newClues:true});
 steps.push({id:'r1-intro',round:1,kind:'turns',title:'Introductions',text:'One at a time, say who you are and where you were from 10:00 to 10:15. Two sentences is plenty.'});
 steps.push({id:'r1-q',round:1,kind:'timer',title:'Open questioning',text:'Ask each other anything. Who was where? Who is lying? Just talk.',seconds:180});
 steps.push({id:'r2-read',round:2,kind:'read',title:'The blackout',text:'New clues. Read them aloud.',newClues:true});
 whisper(2);
 steps.push({id:'r2-notes',round:2,kind:'timer',title:'Compare notes',text:'Say one thing you know for sure. Look for stories that do not fit together.',seconds:180});
 steps.push({id:'r3-read',round:3,kind:'read',title:'The last clues',text:'The final clues. The police are on their way.',newClues:true});
 whisper(3);
 steps.push({id:'r3-debate',round:3,kind:'timer',title:'Final debate',text:'Argue it out. Who did it, and where is Nasser? Then it is time to decide.',seconds:180});
 steps.push({id:'where',round:3,kind:'where',title:'Where is Nasser?',text:'Agree out loud where the police should look, then lock it in.'});
 steps.push({id:'who',round:3,kind:'who',title:'Who did it?',text:'Count down “three, two, one” and everyone points at who they think did it. Tap the person with the most fingers.'});
 steps.push({id:'reveal',round:0,kind:'reveal',title:'The truth',text:''});
 return steps;
}
export type Verdict={culpritRight:boolean,whereRight:boolean};
export function verdict(accused:CharacterId|null,where:string|null,culprit:CharacterId,answer:string):Verdict{return{culpritRight:accused===culprit,whereRight:where===answer}}
export const roundClues=cluesForRound;
export const fmt=(s:number)=>{const m=Math.floor(s/60),r=Math.max(0,Math.ceil(s%60));return m+':'+String(r).padStart(2,'0')};
