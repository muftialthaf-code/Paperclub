import test from'node:test';import assert from'node:assert/strict';
import{events,finalEvent,openingEvent,roleIds,roles,campfirePrompts,endings,SKILL_CHANCE,STOPS,type RoleId}from'./content';
import{apply,chanceFor,dealRoles,emptySupply,ending,eventById,leaderOf,pickCampfire,pickJourney,resolve,startSupplies,total,type Supplies}from'./engine';
const all=[openingEvent,finalEvent,...events];
test('there are 14 middle events plus a start and a finish',()=>{assert.equal(events.length,14);assert.equal(new Set(all.map(e=>e.id)).size,16)});
test('every event is complete and fair',()=>{
 for(const e of all){
  assert.equal(e.options.length,3,e.id);assert(roleIds.includes(e.lead),e.id);
  const safeOnes=e.options.filter(o=>o.chance>=1);
  assert(safeOnes.length>=1,e.id+' has no safe choice');
  for(const o of e.options){
   assert(o.label.length>3);assert(o.good.text.length>15);
   for(const v of Object.values(o.good.delta))assert(v>=-4&&v<=3,e.id+' delta');
   if(o.chance<1){assert(o.bad&&o.bad.text.length>15,e.id);assert(o.skill&&roleIds.includes(o.skill),e.id+' needs a skill');assert(o.chance>0&&o.chance<SKILL_CHANCE);
    const g=Object.values(o.good.delta).reduce((a,b)=>a+b,0),b=Object.values(o.bad!.delta).reduce((a,b)=>a+b,0);
    assert(g>=1,e.id+' good result should help');assert(b<=-3,e.id+' bad result should hurt');
    for(const v of Object.values(o.bad!.delta))assert(v>=-4&&v<=3)}
   else{const s=Object.values(o.good.delta).reduce((a,b)=>a+b,0);assert(s>=-2&&s<=2,e.id+' safe total')}
  }
 }
});
test('every role is the lead of at least one event and is used as a skill',()=>{for(const r of roleIds){assert(events.some(e=>e.lead===r),r+' never leads');assert(events.some(e=>e.options.some(o=>o.skill===r)),r+' has no skill use')}});
test('all six roles are always dealt, with at least one role each',()=>{
 for(let n=3;n<=6;n++)for(let i=0;i<100;i++){const r=dealRoles(n);assert.equal(r.length,n);const flat=r.flat();assert.equal(new Set(flat).size,6);assert.equal(flat.length,6);for(const p of r)assert(p.length>=1&&p.length<=Math.ceil(6/n))}
 assert.throws(()=>dealRoles(2));assert.throws(()=>dealRoles(7));
});
test('a journey has 8 stops: start, six different events, then the last dune',()=>{
 for(let i=0;i<100;i++){const j=pickJourney();assert.equal(j.length,STOPS);assert.equal(j[0],'start');assert.equal(j[7],'spring');assert.equal(new Set(j).size,8);j.forEach(id=>eventById(id))}
});
test('events the group saw recently are used last',()=>{
 const recent=events.slice(0,8).map(e=>e.id);for(let i=0;i<50;i++){const mid=pickJourney(recent).slice(1,7);assert(mid.every(id=>!recent.includes(id)))}
 const seen=new Set<string>();for(let i=0;i<200;i++)pickJourney().forEach(x=>seen.add(x));assert.equal(seen.size,16);
});
test('the dice follow the odds, and a role skill raises them',()=>{
 const o=events[0].options[1];assert.equal(chanceFor(o,false),o.chance);assert.equal(chanceFor(o,true),SKILL_CHANCE);
 assert.equal(resolve(o,false,()=>0.1).good,true);assert.equal(resolve(o,false,()=>0.99).good,false);assert.equal(resolve(o,true,()=>0.8).good,true);assert.equal(resolve(o,false,()=>0.8).good,false);
 const safe=events[0].options[0];assert.equal(resolve(safe,false,()=>0.999).good,true);
});
test('supplies stay between 0 and 10, and an empty one ends the journey',()=>{
 const s=apply(startSupplies(),{water:5,food:-9,hope:0});assert.deepEqual(s,{water:10,food:0,hope:6});assert.equal(emptySupply(s),'food');assert.equal(ending(s),'turned');
});
test('endings depend on what is left',()=>{
 const mk=(w:number,f:number,h:number):Supplies=>({water:w,food:f,hope:h});
 assert.equal(ending(mk(8,7,6)),'hero');assert.equal(ending(mk(5,5,5)),'well');assert.equal(ending(mk(2,3,2)),'close');assert.equal(ending(mk(0,9,9)),'turned');
 for(const e of Object.values(endings))assert(e.text.length>40);
});
test('campfire questions do not repeat until all are used',()=>{
 const used:string[]=[];for(let i=0;i<campfirePrompts.length;i++){const p=pickCampfire(used);assert(!used.includes(p));used.push(p)}
 assert(campfirePrompts.includes(pickCampfire(used)));
});
test('the lead player holds the lead role',()=>{const r=dealRoles(4);for(const e of events){assert(r[leaderOf(r,e)].includes(e.lead))}});
/** Plays many full games. A careful team should usually win. A team that picks at random should win sometimes. */
function play(strategy:'random'|'careful',rng:()=>number){
 let s=startSupplies();const used=new Set<RoleId>();
 for(const id of pickJourney([],rng)){
  const e=eventById(id);const sc=total(s);
  const score=(o:typeof e.options[number])=>{
   const skillOk=!!o.skill&&!used.has(o.skill);const c=chanceFor(o,skillOk);
   const g=Object.values(o.good.delta).reduce((a,b)=>a+b,0),b=o.bad?Object.values(o.bad.delta).reduce((a,x)=>a+x,0):0;
   let v=c*g+(1-c)*b;
   const low=Math.min(...Object.values(s));if(low<=3&&o.chance<1)v-=2;
   return v;
  };
  const o=strategy==='random'?e.options[Math.floor(rng()*e.options.length)]:e.options.slice().sort((a,b)=>score(b)-score(a))[0];
  const useSkill=strategy==='careful'&&!!o.skill&&!used.has(o.skill)&&o.chance<1;
  if(useSkill)used.add(o.skill!);
  const r=resolve(o,useSkill,rng);s=apply(s,r.outcome.delta);
  if(emptySupply(s))return false;
 }
 return true;
}
function seeded(seed:number){return()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296}}
test('balance: careful teams usually win, random teams sometimes win',()=>{
 const rng=seeded(7);let careful=0,random=0;const N=3000;
 for(let i=0;i<N;i++){if(play('careful',rng))careful++;if(play('random',rng))random++}
 const c=careful/N,r=random/N;console.log('careful win rate',c.toFixed(2),'random win rate',r.toFixed(2));
 assert(c>=0.85,'careful teams win too rarely: '+c);assert(c<=0.99,'careful teams almost never lose: '+c);assert(r>=0.25&&r<=0.72,'random teams: '+r);
});
test('all game text is simple English',()=>{
 const text:string[]=[];
 for(const e of all){text.push(e.title,e.story);for(const o of e.options){text.push(o.label,o.good.text);if(o.bad)text.push(o.bad.text)}}
 text.push(...campfirePrompts);for(const e of Object.values(endings))text.push(e.title,e.text);for(const r of roleIds)text.push(roles[r].name,roles[r].skill);
 const hard=/\b(breaker|latch|torch|sachet|unattended|cornered|compressor|invoice|culprit|whereabouts|accomplice|alibi|suspicious|reluctantly|dilemma|expedition|provisions|caravan|nomad|oasis)\b/i;
 for(const t of text){assert(!hard.test(t),'hard word in: '+t);assert(!/[—–]/.test(t),'dash in: '+t);for(const s of t.split(/[.!?]\s/))assert(s.trim().split(/\s+/).length<=26,'sentence too long: '+s)}
});
test('every event after the start has one safe option and two risky options that use different role skills',()=>{
 for(const e of all.filter(x=>x.id!=='start')){const risky=e.options.filter(o=>o.chance<1),safeOnes=e.options.filter(o=>o.chance>=1);
  assert.equal(safeOnes.length,1,e.id+' needs exactly one safe option');assert.equal(risky.length,2,e.id+' needs two risky options');
  assert.notEqual(risky[0].skill,risky[1].skill,e.id+' risky options should use different skills')}
});
