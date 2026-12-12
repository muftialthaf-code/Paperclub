import test from'node:test';import assert from'node:assert/strict';
import{BRIEFING,PLACES,characters,commonClues,type CharacterId}from'./case';
import{variants}from'./variants';
import{buildSteps,cardFor,cluesFor,dealCast,dealGame,fmt,pickVariant,revealFor,verdict}from'./engine';
const ids=Object.keys(characters) as CharacterId[];
test('there are ten variants with unique ids and unique culprit and place pairs',()=>{
 assert.equal(variants.length,10);assert.equal(new Set(variants.map(v=>v.id)).size,10);
 assert.equal(new Set(variants.map(v=>v.culprit+':'+v.where)).size,10);
 for(const id of ids)assert(variants.some(v=>v.culprit===id),id+' is never the one who did it');
 for(const p of Object.keys(PLACES))assert(variants.some(v=>v.where===p),p+' is never used');
});
test('every variant is complete and fair',()=>{
 const keyword:Record<string,string>={cold:'cold room',store:'storeroom',roof:'roof',toilet:'staff toilet',pantry:'pantry',van:'van'};
 for(const v of variants){
  assert(v.crime.startsWith('YOU DID IT.'),v.id);
  assert.equal(new Set(v.witnesses).size,3,v.id);
  for(const w of v.witnesses){assert.notEqual(w,v.culprit,v.id);assert(v.know[w]&&v.know[w]!.length>30,v.id+' witness '+w+' has no fact');assert.notEqual(v.know[w],characters[w].base)}
  assert.equal(v.know[v.culprit],undefined,v.id);
  for(const w of [v.whisper2,v.whisper3]){assert.notEqual(w.to,v.culprit,v.id);assert(w.text.length>30)}
  assert(v.r2.join(' ').toLowerCase().includes(keyword[v.where]),v.id+' round 2 does not point at '+v.where);
  assert.equal(v.truth.length,3);assert(v.escape.length>10);
  assert(v.truth.join(' ').includes(PLACES[v.where].toLowerCase().replace('the ',''))||v.truth.join(' ').toLowerCase().includes(keyword[v.where]),v.id+' truth does not name the place');
 }
});
test('every deal has the culprit, a witness (two for 3 players) and unique roles',()=>{
 for(const v of variants)for(let n=3;n<=6;n++)for(let i=0;i<60;i++){
  const c=dealCast(v,n);assert.equal(c.length,n);assert.equal(new Set(c).size,n);assert(c.includes(v.culprit));
  assert(c.filter(x=>v.witnesses.includes(x)).length>=(n===3?2:1),v.id+' n='+n);
 }
});
test('rejects unsupported player counts',()=>{assert.throws(()=>dealCast(variants[0],2));assert.throws(()=>dealCast(variants[0],7))});
test('the player who did it is random',()=>{for(const v of variants){const seen=new Set<number>();for(let i=0;i<200;i++)seen.add(dealCast(v,5).indexOf(v.culprit));assert.equal(seen.size,5)}});
test('the phone gives a story the group has not played',()=>{
 const played=variants.slice(0,9).map(v=>v.id);for(let i=0;i<50;i++)assert.equal(pickVariant(played).id,variants[9].id);
 assert(variants.includes(pickVariant(variants.map(x=>x.id))));
 const seen=new Set<string>();for(let i=0;i<300;i++)seen.add(dealGame(4,[]).variantId);assert.equal(seen.size,10);
});
test('only the one who did it sees the crime, and each player sees their own secret',()=>{
 for(const v of variants)for(const id of ids){const c=cardFor(v,id);
  if(id===v.culprit){assert.equal(c.know,v.crime);assert.equal(c.hiding,undefined)}else{assert.notEqual(c.know,v.crime);assert(c.hiding===characters[id].secret)}
  assert(revealFor(v,id).length>20)}
});
test('whisper steps appear only when their player is in the game',()=>{
 for(const v of variants){
  assert.equal(buildSteps(v,[v.culprit,v.whisper2.to,v.whisper3.to,'maha' as CharacterId].filter((x,i,a)=>a.indexOf(x)===i)).filter(s=>s.kind==='whisper').length,v.whisper2.to===v.whisper3.to?2:2);
  const none=ids.filter(i=>i!==v.whisper2.to&&i!==v.whisper3.to).slice(0,4);assert(buildSteps(v,none).every(s=>s.kind!=='whisper'));
 }
});
test('the game has three parts then where, who and the truth',()=>{
 const v=variants[0];const k=buildSteps(v,['saud','hessa','maha','rayan']).map(s=>s.kind);
 assert.deepEqual(k.slice(-3),['where','who','reveal']);assert.equal(k.filter(x=>x==='read').length,3);
});
test('clues grow by round',()=>{for(const v of variants){assert.equal(cluesFor(v,1).length,4);assert.equal(cluesFor(v,2).length,4);assert.equal(cluesFor(v,3).length,3);assert.equal(new Set([1,2,3].flatMap(r=>cluesFor(v,r as 1|2|3).map(c=>c.text))).size,11)}});
test('verdict and clock',()=>{const v=variants[0];assert.deepEqual(verdict('saud',PLACES.cold,v),{culpritRight:true,whereRight:true});assert.deepEqual(verdict('maha',null,v),{culpritRight:false,whereRight:false});assert.equal(fmt(180),'3:00');assert.equal(fmt(9.2),'0:10')});
test('all game text is simple English',()=>{
 const text:string[]=[BRIEFING,...commonClues.map(c=>c.text)];
 for(const c of Object.values(characters))text.push(c.blurb,c.story,c.secret,c.base,c.goal,c.absent);
 for(const v of variants)text.push(v.crime,v.crimeHiding,...v.r2,v.r3,...Object.values(v.know) as string[],v.whisper2.text,v.whisper3.text,...v.truth,v.escape);
 const hard=/\b(breaker|latch|torch|sachet|red herring|unattended|cornered|compressor|car park|till|invoice|culprit|whereabouts|accomplice|alibi|suspicious|reluctantly|dilemma)\b/i;
 for(const t of text){
  assert(!hard.test(t),'hard word in: '+t);assert(!/[—–]/.test(t),'dash in: '+t);
  for(const s of t.split(/[.!?]\s/)){assert(s.trim().split(/\s+/).length<=32,'sentence too long: '+s)}
 }
});
