import{randomBytes,randomInt,createHash}from'node:crypto';
import{dilemmaPools}from'../../../src/creativeGames';
import{friendsDilemmas}from'../../../src/content/cafeContent';
import{arabicFriendsDilemmas}from'../../../src/arabic/cafeContent';
import{arabicDilemmas}from'../../../src/arabic/prompts';
import{likelyTo,hotTakes}from'../../../src/content/friendsContent';
import{likelyTo as arLikelyTo,hotTakes as arHotTakes}from'../../../src/arabic/friendsContent';
import{ROOM_KINDS,type RoomKind}from'../../../src/business/roomConfig';
import type{MenuItem}from'../../../src/business/types';
import{fail}from'./core';

/**
 * Table Vote rooms: every guest plays on their own phone. Rooms live only in memory (no names or votes are stored),
 * belong to one venue location, last at most three hours and hold at most twelve players.
 * Prompts must come from the shipped content libraries, or be a pair of the venue's own menu items,
 * so a guest cannot push free text onto other phones.
 */
export type{RoomKind};
export type RoomPlayer={id:string,name:string,keyHash:string,score:number,joined:number};
export type Room={code:string,locationId:string,kind:RoomKind,hostId:string,phase:'lobby'|'voting'|'reveal'|'finished',round:number,prompt:null|{text:string,a?:string,b?:string},players:RoomPlayer[],votes:Map<string,string>,predictions:Map<string,string>,created:number,touched:number,lastWinners:string[]};
export const ROOM_LIMITS={players:12,roomsPerLocation:10,lifetime:3*3600_000,idle:45*60_000};
const sha=(v:string)=>createHash('sha256').update(v).digest('hex');
const allowedPairs=new Set<string>();
/** Extra libraries (for example the Friends dilemmas) register their pairs here so the server accepts them. */
export const allowDilemmaPairs=(rows:Array<{a:string,b:string}>)=>{for(const r of rows)allowedPairs.add(r.a+'\n'+r.b)};
allowDilemmaPairs([...Object.values(dilemmaPools).flat(),...Object.values(arabicDilemmas).flat(),...friendsDilemmas,...arabicFriendsDilemmas] as Array<{a:string,b:string}>);
const allowedLikely=new Set<string>();
for(const rows of Object.values(likelyTo))for(const x of rows)allowedLikely.add(`Who at the table is most likely to ${x}?`);
for(const rows of Object.values(arLikelyTo))for(const x of rows)allowedLikely.add(`مين على الطاولة أكثر واحد ممكن ${x}؟`);
const allowedTakes=new Set<string>([...Object.values(hotTakes).flat(),...Object.values(arHotTakes).flat()]);
export const cleanName=(v:unknown)=>{if(typeof v!=='string')return fail(400,'invalid_name');const n=v.replace(/[\u0000-\u001f\u007f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,20);if(!n)return fail(400,'invalid_name');return n};
const pairKinds:RoomKind[]=['rather','majority','menu'];
export class Rooms{
 private rooms=new Map<string,Room>();
 constructor(private now:()=>number=Date.now){}
 private sweep(){const t=this.now();for(const[c,r]of this.rooms)if(t-r.created>ROOM_LIMITS.lifetime||t-r.touched>ROOM_LIMITS.idle)this.rooms.delete(c)}
 count(locationId:string){this.sweep();return[...this.rooms.values()].filter(r=>r.locationId===locationId).length}
 create(locationId:string,kind:unknown,name:unknown,menu:MenuItem[]=[]){this.sweep();if(!ROOM_KINDS.includes(kind as RoomKind))fail(400,'invalid_kind');const k=kind as RoomKind;
  if(k==='menu'&&menu.filter(i=>i.en||i.ar).length<2)fail(400,'menu_too_short');
  if(this.count(locationId)>=ROOM_LIMITS.roomsPerLocation)fail(429,'too_many_rooms');
  let code='';for(let i=0;i<50;i++){code=String(randomInt(1000,10000));if(!this.rooms.has(code))break}if(this.rooms.has(code))fail(503,'no_free_code');
  const key=randomBytes(18).toString('base64url');const p:RoomPlayer={id:randomBytes(6).toString('hex'),name:cleanName(name),keyHash:sha(key),score:0,joined:this.now()};
  const room:Room={code,locationId,kind:k,hostId:p.id,phase:'lobby',round:0,prompt:null,players:[p],votes:new Map(),predictions:new Map(),created:this.now(),touched:this.now(),lastWinners:[]};this.rooms.set(code,room);return{code,playerId:p.id,key,kind:k}}
 private find(locationId:string,code:string){this.sweep();const r=this.rooms.get(code);if(!r||r.locationId!==locationId)return fail(404,'room_not_found');return r}
 private who(r:Room,key:unknown){const h=typeof key==='string'?sha(key):'';const p=r.players.find(x=>x.keyHash===h);if(!p)fail(403,'not_in_room');return p!}
 /** What a phone needs to offer the join form before it enters a name: the room kind only. */
 join(locationId:string,code:string,name:unknown){const r=this.find(locationId,code);if(r.phase==='finished')fail(409,'room_finished');if(r.players.length>=ROOM_LIMITS.players)fail(409,'room_full');
  const n=cleanName(name);if(r.players.some(p=>p.name.toLowerCase()===n.toLowerCase()))fail(409,'name_taken');
  const key=randomBytes(18).toString('base64url');const p:RoomPlayer={id:randomBytes(6).toString('hex'),name:n,keyHash:sha(key),score:0,joined:this.now()};r.players.push(p);r.touched=this.now();return{code:r.code,playerId:p.id,key}}
 private hasVoted(r:Room,id:string){return r.votes.has(id)&&(r.kind!=='majority'||r.predictions.has(id))}
 state(locationId:string,code:string,key:unknown){const r=this.find(locationId,code),me=this.who(r,key);r.touched=this.now();const reveal=r.phase==='reveal'||r.phase==='finished';
  const tally:Record<string,number>={};const voters:Record<string,string[]>={};const predicted:Record<string,string[]>={};
  if(reveal){for(const[pid,v]of r.votes){tally[v]=(tally[v]||0)+1;const nm=r.players.find(p=>p.id===pid)?.name;if(nm)(voters[v]=voters[v]||[]).push(nm)}
   for(const[pid,v]of r.predictions){const nm=r.players.find(p=>p.id===pid)?.name;if(nm)(predicted[v]=predicted[v]||[]).push(nm)}}
  return{code:r.code,kind:r.kind,phase:r.phase,round:r.round,prompt:r.prompt,me:{id:me.id,isHost:me.id===r.hostId,vote:r.votes.get(me.id)||null,prediction:r.predictions.get(me.id)||null},
   players:r.players.map(p=>({id:p.id,name:p.name,score:p.score,isHost:p.id===r.hostId,voted:this.hasVoted(r,p.id)})),tally:reveal?tally:null,voters:reveal?voters:null,predicted:reveal&&r.kind==='majority'?predicted:null,winners:reveal?r.lastWinners:[]}}
 round(locationId:string,code:string,key:unknown,prompt:any,menu:MenuItem[]=[]){const r=this.find(locationId,code),me=this.who(r,key);if(me.id!==r.hostId)fail(403,'host_only');if(r.phase==='finished')fail(409,'room_finished');
  if(r.kind==='rather'||r.kind==='majority'){const a=prompt?.a,b=prompt?.b;if(typeof a!=='string'||typeof b!=='string'||!(allowedPairs.has(a+'\n'+b)||allowedPairs.has(b+'\n'+a)))fail(400,'prompt_not_allowed');r.prompt={text:typeof prompt.text==='string'?prompt.text.slice(0,120):'',a,b}}
  else if(r.kind==='menu'){const a=prompt?.a,b=prompt?.b;const names=new Set(menu.flatMap(i=>[i.en,i.ar]).filter(Boolean));if(typeof a!=='string'||typeof b!=='string'||a===b||!names.has(a)||!names.has(b))fail(400,'prompt_not_allowed');r.prompt={text:typeof prompt.text==='string'?prompt.text.slice(0,120):'',a,b}}
  else if(r.kind==='hottakes'){const t=prompt?.text;if(typeof t!=='string'||!allowedTakes.has(t))fail(400,'prompt_not_allowed');r.prompt={text:t}}
  else{const t=prompt?.text;if(typeof t!=='string'||!allowedLikely.has(t))fail(400,'prompt_not_allowed');r.prompt={text:t}}
  r.phase='voting';r.round++;r.votes=new Map();r.predictions=new Map();r.lastWinners=[];r.touched=this.now();return this.state(locationId,code,key)}
 vote(locationId:string,code:string,key:unknown,choice:unknown,predict?:unknown){const r=this.find(locationId,code),me=this.who(r,key);if(r.phase!=='voting')fail(409,'not_voting');
  const side=(v:unknown)=>v==='A'||v==='B';
  if(r.kind==='likely'){if(typeof choice!=='string'||!r.players.some(p=>p.id===choice))fail(400,'invalid_choice');r.votes.set(me.id,choice as string)}
  else if(r.kind==='hottakes'){if(choice!=='agree'&&choice!=='disagree')fail(400,'invalid_choice');r.votes.set(me.id,choice as string)}
  else if(r.kind==='majority'){if(choice===undefined&&predict===undefined)fail(400,'invalid_choice');if(choice!==undefined){if(!side(choice))fail(400,'invalid_choice');r.votes.set(me.id,choice as string)}if(predict!==undefined){if(!side(predict))fail(400,'invalid_choice');r.predictions.set(me.id,predict as string)}}
  else{if(!side(choice))fail(400,'invalid_choice');r.votes.set(me.id,choice as string)}
  r.touched=this.now();return this.state(locationId,code,key)}
 reveal(locationId:string,code:string,key:unknown){const r=this.find(locationId,code),me=this.who(r,key);if(me.id!==r.hostId)fail(403,'host_only');if(r.phase!=='voting')fail(409,'not_voting');
  const t:Record<string,number>={};for(const v of r.votes.values())t[v]=(t[v]||0)+1;const top=Math.max(0,...Object.values(t));let winners:string[]=[];
  if(r.kind==='hottakes'){winners=[]}
  else if(top>0){if(pairKinds.includes(r.kind)){const[a,b]=[t.A||0,t.B||0];if(a!==b){const side=a>b?'A':'B';winners=r.kind==='majority'?[...r.predictions.entries()].filter(([,v])=>v===side).map(([p])=>p):[...r.votes.entries()].filter(([,v])=>v===side).map(([p])=>p)}}else winners=Object.entries(t).filter(([,n])=>n===top).map(([p])=>p)}
  for(const p of r.players)if(winners.includes(p.id))p.score++;r.lastWinners=winners;r.phase='reveal';r.touched=this.now();return this.state(locationId,code,key)}
 finish(locationId:string,code:string,key:unknown){const r=this.find(locationId,code),me=this.who(r,key);if(me.id!==r.hostId)fail(403,'host_only');r.phase='finished';r.touched=this.now();return this.state(locationId,code,key)}
 leave(locationId:string,code:string,key:unknown){const r=this.find(locationId,code),me=this.who(r,key);if(me.id===r.hostId){r.phase='finished';return{ok:true}}r.players=r.players.filter(p=>p.id!==me.id);r.votes.delete(me.id);r.predictions.delete(me.id);return{ok:true}}
 /** Which room kind a code belongs to, so a joining phone can show the right wording. Only for guests of the same venue. */
 peek(locationId:string,code:string){const r=this.find(locationId,code);return{code:r.code,kind:r.kind,phase:r.phase,players:r.players.length}}
}
