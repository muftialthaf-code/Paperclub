import test from 'node:test';import assert from 'node:assert/strict';
import{Rooms,ROOM_LIMITS}from'./business/rooms';
import{dilemmaPools}from'../../src/creativeGames';import{likelyTo}from'../../src/content/friendsContent';
const pair=dilemmaPools.Medium[0];const likely=`Who at the table is most likely to ${likelyTo.Medium[0]}?`;
const err=(fn:()=>unknown,code:string)=>assert.throws(fn,(e:any)=>e.code===code||e.message===code||String(e.message).includes(code));
test('Table Vote: a Would You Rather room scores the majority and hides votes until the reveal',()=>{
 const r=new Rooms();const h=r.create('L1','rather','Host');const a=r.join('L1',h.code,'Amal'),c=r.join('L1',h.code,'Sami');
 r.round('L1',h.code,h.key,{a:pair.a,b:pair.b,text:'x'});
 r.vote('L1',h.code,h.key,'A');r.vote('L1',h.code,a.key,'A');r.vote('L1',h.code,c.key,'B');
 const mid=r.state('L1',h.code,a.key);assert.equal(mid.tally,null);assert.equal(mid.players.find(p=>p.id===c.playerId)!.voted,true);assert.equal(mid.me.vote,'A');
 const done=r.reveal('L1',h.code,h.key);assert.deepEqual(done.tally,{A:2,B:1});assert.deepEqual(done.players.map(p=>p.score),[1,1,0]);
 r.round('L1',h.code,h.key,{a:pair.a,b:pair.b});r.vote('L1',h.code,h.key,'A');r.vote('L1',h.code,a.key,'B');assert.deepEqual(r.reveal('L1',h.code,h.key).winners,[]);
});
test('Table Vote: Most Likely To awards the most-voted player, ties share the point',()=>{
 const r=new Rooms();const h=r.create('L1','likely','Host');const a=r.join('L1',h.code,'Amal');r.round('L1',h.code,h.key,{text:likely});
 r.vote('L1',h.code,h.key,a.playerId);r.vote('L1',h.code,a.key,a.playerId);const s=r.reveal('L1',h.code,h.key);assert.deepEqual(s.winners,[a.playerId]);assert.equal(s.players.find(p=>p.id===a.playerId)!.score,1);
 err(()=>r.vote('L1',h.code,h.key,'nobody'),'not_voting');r.round('L1',h.code,h.key,{text:likely});err(()=>r.vote('L1',h.code,h.key,'nobody'),'invalid_choice');
});
test('Table Vote: only shipped prompts, only the host, only this venue, bounded rooms and names',()=>{
 const r=new Rooms();const h=r.create('L1','rather','Host');const a=r.join('L1',h.code,'Amal');
 err(()=>r.round('L1',h.code,h.key,{a:'Free text',b:'From a guest'}),'prompt_not_allowed');
 err(()=>r.round('L1',h.code,a.key,{a:pair.a,b:pair.b}),'host_only');err(()=>r.reveal('L1',h.code,a.key),'host_only');
 err(()=>r.state('L2',h.code,h.key),'room_not_found');err(()=>r.state('L1',h.code,'bad-key'),'not_in_room');err(()=>r.join('L1',h.code,'amal'),'name_taken');
 err(()=>r.create('L1','quiz','x'),'invalid_kind');{const b=r.join('L1',h.code,'<b>Bad</b>\u0007name that is much too long for a table');const nm=r.state('L1',h.code,b.key).me.id&&r.state('L1',h.code,b.key).players.find(p=>p.id===b.playerId)!.name;assert.ok(nm.length<=20&&!/[<>\u0007]/.test(nm))}
 const full=new Rooms();const f=full.create('L1','rather','H');for(let i=1;i<ROOM_LIMITS.players;i++)full.join('L1',f.code,'P'+i);err(()=>full.join('L1',f.code,'Late'),'room_full');
 const many=new Rooms();for(let i=0;i<ROOM_LIMITS.roomsPerLocation;i++)many.create('L1','rather','H');err(()=>many.create('L1','rather','H'),'too_many_rooms');many.create('L2','rather','H');
});
test('Table Vote: rooms expire when idle and finish when the host leaves',()=>{
 let t=1_000_000;const r=new Rooms(()=>t);const h=r.create('L1','rather','Host');const a=r.join('L1',h.code,'Amal');r.leave('L1',h.code,h.key);assert.equal(r.state('L1',h.code,a.key).phase,'finished');err(()=>r.join('L1',h.code,'Late'),'room_finished');
 t+=ROOM_LIMITS.idle+1;err(()=>r.state('L1',h.code,a.key),'room_not_found');
});
import{hotTakes}from'../../src/content/friendsContent';
const menu=[{kind:'drink' as const,en:'Karak tea',ar:'شاي كرك'},{kind:'dessert' as const,en:'Date cake',ar:'كيكة التمر'}];
test('Table Vote: Hot Takes accepts only shipped takes, records names at the reveal and gives no points',()=>{
 const r=new Rooms();const h=r.create('L1','hottakes','Host');const a=r.join('L1',h.code,'Amal');
 err(()=>r.round('L1',h.code,h.key,{text:'Free text'}),'prompt_not_allowed');r.round('L1',h.code,h.key,{text:hotTakes.Medium[0]});
 err(()=>r.vote('L1',h.code,h.key,'A'),'invalid_choice');r.vote('L1',h.code,h.key,'agree');r.vote('L1',h.code,a.key,'disagree');
 assert.equal(r.state('L1',h.code,a.key).voters,null);const s=r.reveal('L1',h.code,h.key);assert.deepEqual(s.voters,{agree:['Host'],disagree:['Amal']});assert.deepEqual(s.players.map(p=>p.score),[0,0]);
});
test('Table Vote: Guess the Majority needs a vote and a prediction, and scores correct predictions',()=>{
 const r=new Rooms();const h=r.create('L1','majority','Host');const a=r.join('L1',h.code,'Amal'),c=r.join('L1',h.code,'Sami');r.round('L1',h.code,h.key,{a:pair.a,b:pair.b});
 r.vote('L1',h.code,h.key,'A');assert.equal(r.state('L1',h.code,h.key).players[0].voted,false,'a vote alone is not enough');r.vote('L1',h.code,h.key,undefined,'A');assert.equal(r.state('L1',h.code,h.key).players[0].voted,true);
 r.vote('L1',h.code,a.key,'A',undefined);r.vote('L1',h.code,a.key,undefined,'B');r.vote('L1',h.code,c.key,'B');r.vote('L1',h.code,c.key,undefined,'A');
 const s=r.reveal('L1',h.code,h.key);assert.deepEqual(s.tally,{A:2,B:1});assert.deepEqual(s.players.map(p=>p.score),[1,0,1]);assert.deepEqual(s.predicted,{A:['Host','Sami'],B:['Amal']});
 err(()=>r.vote('L1',h.code,h.key,'C'),'not_voting');
});
test('Table Vote: Menu Vote accepts only two different items from the venue menu',()=>{
 const r=new Rooms();err(()=>r.create('L1','menu','Host',[menu[0]]),'menu_too_short');const h=r.create('L1','menu','Host',menu);r.join('L1',h.code,'Amal');
 err(()=>r.round('L1',h.code,h.key,{a:'Karak tea',b:'Free text'},menu),'prompt_not_allowed');err(()=>r.round('L1',h.code,h.key,{a:'Karak tea',b:'Karak tea'},menu),'prompt_not_allowed');
 const s=r.round('L1',h.code,h.key,{a:'Karak tea',b:'كيكة التمر'},menu);assert.equal(s.prompt!.a,'Karak tea');assert.equal(s.phase,'voting');
});
test('Table Vote: the polling interval is a single shared constant',async()=>{const{ROOM_POLL_MS}=await import('../../src/business/roomConfig');assert.equal(ROOM_POLL_MS,1500)});
test('Table Vote: the Friends dilemmas are accepted in English and Arabic, invented pairs are still refused',async()=>{
 const{friendsDilemmas}=await import('../../src/content/cafeContent');const{arabicFriendsDilemmas}=await import('../../src/arabic/cafeContent');
 const r=new Rooms();const h=r.create('L1','rather','Host');
 for(const d of [friendsDilemmas[0],arabicFriendsDilemmas[0]])r.round('L1',h.code,h.key,{a:d.a,b:d.b});
 err(()=>r.round('L1',h.code,h.key,{a:'Always be right',b:'Never be wrong'}),'prompt_not_allowed');
});
