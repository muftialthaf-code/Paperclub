import test from'node:test';import assert from'node:assert/strict';
import{CULPRIT,WITNESSES,characters}from'./case';
import{buildSteps,dealCast,fmt,verdict}from'./engine';
test('every deal has the culprit, a witness and unique roles for 3 to 6 players',()=>{
 for(let n=3;n<=6;n++)for(let i=0;i<300;i++){const c=dealCast(n);assert.equal(c.length,n);assert.equal(new Set(c).size,n);assert(c.includes(CULPRIT));assert(c.some(x=>WITNESSES.includes(x)))}
});
test('rejects unsupported player counts',()=>{assert.throws(()=>dealCast(2));assert.throws(()=>dealCast(7))});
test('culprit is deal-random across players',()=>{const seen=new Set<number>();for(let i=0;i<200;i++)seen.add(dealCast(5).indexOf(CULPRIT));assert.equal(seen.size,5)});
test('whisper steps appear only when their character is playing',()=>{
 assert(buildSteps(['saud','rayan','noura','khalid']).every(s=>s.kind!=='whisper'));
 assert.equal(buildSteps(['saud','hessa','maha','rayan']).filter(s=>s.kind==='whisper').length,2);
});
test('flow runs three rounds then where, who, reveal',()=>{
 const k=buildSteps(['saud','hessa','maha','rayan']).map(s=>s.kind);
 assert.deepEqual(k.slice(-3),['where','who','reveal']);assert.equal(k.filter(x=>x==='read').length,3);
});
test('every character has complete private cards in plain language',()=>{
 for(const c of Object.values(characters)){for(const f of [c.know,c.hiding,c.goal,c.story,c.blurb])assert(f.length>20);assert(!/—/.test(JSON.stringify(c)))}
});
test('verdict and clock formatting',()=>{assert.deepEqual(verdict('saud','The walk-in cold room','saud','The walk-in cold room'),{culpritRight:true,whereRight:true});assert.deepEqual(verdict('maha',null,'saud','x'),{culpritRight:false,whereRight:false});assert.equal(fmt(180),'3:00');assert.equal(fmt(9.2),'0:10')});
test('three players get two witnesses so both detectives can break the culprit’s story',()=>{for(let i=0;i<300;i++){const c=dealCast(3);assert.equal(c.filter(x=>WITNESSES.includes(x)).length,2);assert(c.includes(CULPRIT))}});
