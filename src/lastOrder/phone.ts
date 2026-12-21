import{characters,type CharacterId,type Clue}from'./case';
import{variants}from'./variants';
import{cardFor,cluesFor,type Card}from'./engine';
/**
 * Own-phone play. The shared phone shows a QR code. Scanning it opens this game on the player's own phone.
 * A code carries only ids (story, character, round). All the words are already inside the app, and nothing goes to a server.
 */
export type PhoneLink={kind:'card',variant:string,character:CharacterId,seat?:number}|{kind:'round',variant:string,round:2|3};
/** The seat number (1 to 6) is only a label, so a table can spot two phones that scanned the same card. */
export const cardHash=(variant:string,character:CharacterId,seat?:number)=>'#c='+variant+'.'+character+(seat?'.'+seat:'');
export const roundHash=(variant:string,round:2|3)=>'#r='+variant+'.'+round;
export const PHONE_PATH='/last-order';
export const phoneUrl=(origin:string,hash:string)=>origin+PHONE_PATH+hash;
export function parseHash(hash:string):PhoneLink|null{
 const m=/^#([cr])=([a-z0-9-]+)\.([a-z0-9]+)(?:\.([1-6]))?$/.exec(hash);if(!m)return null;
 if(!variants.some(v=>v.id===m[2]))return null;
 if(m[1]==='c')return m[3] in characters?{kind:'card',variant:m[2],character:m[3] as CharacterId,...(m[4]?{seat:Number(m[4])}:{})}:null;
 if(m[4])return null;
 return m[3]==='2'||m[3]==='3'?{kind:'round',variant:m[2],round:Number(m[3]) as 2|3}:null;
}
/** What one phone remembers. */
export type PhoneState={variant:string,character:CharacterId|null,round:1|2|3,seat?:number};
export function merge(prev:PhoneState|null,link:PhoneLink):PhoneState{
 if(link.kind==='card')return{variant:link.variant,character:link.character,round:prev&&prev.variant===link.variant?prev.round:1,...(link.seat?{seat:link.seat}:{})};
 if(prev&&prev.variant===link.variant)return{...prev,round:Math.max(prev.round,link.round) as 1|2|3};
 return{variant:link.variant,character:null,round:link.round};
}
/** True when this card code would replace a different card that is already on the phone. The player is asked first. */
export const replacesCard=(prev:PhoneState|null,link:PhoneLink)=>link.kind==='card'&&!!prev&&prev.variant===link.variant&&prev.character!==null&&prev.character!==link.character;
/** "This is not my card": the phone drops its card but keeps the round, ready to scan the right code. */
export const dropCard=(s:PhoneState):PhoneState=>({variant:s.variant,character:null,round:s.round});
export type PhoneView={card:Card|null,notes:{round:2|3,text:string}[],clues:{round:1|2|3,clues:Clue[],fresh:boolean}[]};
/** Everything one phone may show: the player's own card, their own notes up to this round, and the public clues up to this round. Never anyone else's secrets. */
export function phoneView(s:PhoneState):PhoneView{
 const v=variants.find(x=>x.id===s.variant);if(!v)throw new Error('Unknown story');
 const notes:PhoneView['notes']=[];
 if(s.character){if(s.round>=2&&v.whisper2.to===s.character)notes.push({round:2,text:'This note is only for you. You can share it, or keep it secret. '+v.whisper2.text});
  if(s.round>=3&&v.whisper3.to===s.character)notes.push({round:3,text:'This note is only for you. You can share it, or keep it secret. '+v.whisper3.text})}
 const clues=([1,2,3] as const).filter(r=>r<=s.round).map(r=>({round:r,clues:cluesFor(v,r),fresh:r===s.round}));
 return{card:s.character?cardFor(v,s.character):null,notes,clues};
}
