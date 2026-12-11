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
export const ROUND_TITLES=['','The Scene','The Blackout','The Accusation'];
export const WHISPERS:Record<number,{to:CharacterId;text:string}>={
 2:{to:'hessa',text:'This is for you alone. You may share it, or not. At 10:14 Nasser stopped at your till and said: “The lights are flickering. I’ll check the breaker in the back corridor, then take the tray in.” You never saw him again.'},
 3:{to:'maha',text:'This is for you alone. From table four you could see table two all night. At 10:10 Saud’s chair was empty and his laptop was shut. He was still not back when the lights went out. You can say so now, or hold it back until it hurts someone.'}
};
export function buildSteps(cast:CharacterId[]):Step[]{
 const steps:Step[]=[];const present=(c:CharacterId)=>cast.includes(c);
 steps.push({id:'r1-read',round:1,kind:'read',title:'The scene',text:'Read the briefing aloud together. Then look at the first clues below.',newClues:true});
 steps.push({id:'r1-intro',round:1,kind:'turns',title:'Introductions',text:'Each player speaks as their character for 30 seconds: who you are, what you were doing from 10:00 to 10:15, and one thing you noticed. You may lie about your secret. Do not lie about the clues.',seconds:30});
 steps.push({id:'r1-q',round:1,kind:'timer',title:'Open questioning',text:'Ask anyone anything. Who was where? Who is lying? Anyone may question anyone. Say it out loud.',seconds:180});
 steps.push({id:'r2-read',round:2,kind:'read',title:'The blackout',text:'New clues. Read them aloud and discuss.',newClues:true});
 const w2=WHISPERS[2];if(present(w2.to))steps.push({id:'r2-whisper',round:2,kind:'whisper',title:'A private word',text:'Hand the phone to '+characters[w2.to].name+'. Everyone else look away.',whisperTo:w2.to,whisper:w2.text});
 steps.push({id:'r2-hot',round:2,kind:'turns',title:'Hot seat',text:'The table has one minute to cross-examine the player in the hot seat. The player answers in character.',seconds:60});
 steps.push({id:'r2-notes',round:2,kind:'timer',title:'Compare notes',text:'Everyone say one thing you know for sure. Look for stories that do not fit together. Someone here is lying.',seconds:120});
 steps.push({id:'r3-read',round:3,kind:'read',title:'The last clues',text:'The final clues. The police are coming.',newClues:true});
 const w3=WHISPERS[3];if(present(w3.to))steps.push({id:'r3-whisper',round:3,kind:'whisper',title:'A private word',text:'Hand the phone to '+characters[w3.to].name+'. Everyone else look away.',whisperTo:w3.to,whisper:w3.text});
 steps.push({id:'r3-acc',round:3,kind:'turns',title:'Accusations',text:'Each player has 20 seconds to accuse one person and say why.',seconds:20});
 steps.push({id:'r3-debate',round:3,kind:'timer',title:'Final debate',text:'Argue it out. When the timer ends, the police arrive and you must name your suspect.',seconds:180});
 steps.push({id:'where',round:3,kind:'where',title:'Where is Nasser?',text:'The police will search one place. Agree out loud on where they should look, then lock it in.'});
 steps.push({id:'who',round:3,kind:'who',title:'Who did it?',text:'Count down “three, two, one” and everyone points at who they think did it. Tap the person with the most fingers.'});
 steps.push({id:'reveal',round:0,kind:'reveal',title:'The truth',text:''});
 return steps;
}
export type Verdict={culpritRight:boolean,whereRight:boolean};
export function verdict(accused:CharacterId|null,where:string|null,culprit:CharacterId,answer:string):Verdict{return{culpritRight:accused===culprit,whereRight:where===answer}}
export const roundClues=cluesForRound;
export const fmt=(s:number)=>{const m=Math.floor(s/60),r=Math.max(0,Math.ceil(s%60));return m+':'+String(r).padStart(2,'0')};
