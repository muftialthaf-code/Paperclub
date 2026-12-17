import test from'node:test';import assert from'node:assert/strict';
import{characters,type CharacterId}from'./case';import{variants}from'./variants';import{cluesFor}from'./engine';
import{cardHash,roundHash,parseHash,merge,phoneView,phoneUrl,type PhoneState}from'./phone';
const ids=Object.keys(characters) as CharacterId[];
test('every card and round code can be read back, and bad codes are refused',()=>{
 for(const v of variants){for(const c of ids)assert.deepEqual(parseHash(cardHash(v.id,c)),{kind:'card',variant:v.id,character:c});for(const r of[2,3] as const)assert.deepEqual(parseHash(roundHash(v.id,r)),{kind:'round',variant:v.id,round:r})}
 for(const bad of['','#','#c=','#c=nobody.saud','#c='+variants[0].id+'.nobody','#r='+variants[0].id+'.1','#r='+variants[0].id+'.4','#x='+variants[0].id+'.saud','#c='+variants[0].id,'#c=<script>.saud'])assert.equal(parseHash(bad),null,bad);
});
test('a code is tiny: only ids, never any story text',()=>{for(const v of variants)for(const c of ids)assert.ok(phoneUrl('https://paperclub.example',cardHash(v.id,c)).length<80)});
test('a phone follows the codes: card first, then each round, never backwards',()=>{
 const v=variants[0].id;let s:PhoneState|null=null;
 s=merge(s,{kind:'card',variant:v,character:'maha'});assert.deepEqual(s,{variant:v,character:'maha',round:1});
 s=merge(s,{kind:'round',variant:v,round:2});assert.equal(s.round,2);s=merge(s,{kind:'round',variant:v,round:3});assert.equal(s.round,3);
 s=merge(s,{kind:'round',variant:v,round:2});assert.equal(s.round,3,'an old code does not go back');
 s=merge(s,{kind:'card',variant:v,character:'maha'});assert.equal(s.round,3,'scanning the same card again keeps the round');
 const other=variants[1].id;s=merge(s,{kind:'card',variant:other,character:'noura'});assert.deepEqual(s,{variant:other,character:'noura',round:1},'a new story starts fresh');
 const late=merge(null,{kind:'round',variant:v,round:3});assert.deepEqual(late,{variant:v,character:null,round:3},'a late scan still shows the clues, without a card');
});
test('a phone shows the public clues up to the round, and nothing from a later round',()=>{
 for(const v of variants)for(const r of[1,2,3] as const){const view=phoneView({variant:v.id,character:'saud',round:r});assert.deepEqual(view.clues.map(g=>g.round),[1,2,3].filter(x=>x<=r));for(const g of view.clues)assert.deepEqual(g.clues,cluesFor(v,g.round))}
});
test('a phone never shows another player’s secret, or a note for someone else, or a note before its round',()=>{
 for(const v of variants)for(const c of ids)for(const r of[1,2,3] as const){
  const view=phoneView({variant:v.id,character:c,round:r});const text=JSON.stringify(view);
  assert.equal(view.card!.name,characters[c].name);
  if(c!==v.culprit){assert.ok(!text.includes(v.crime),'only the culprit sees what they did');assert.ok(!text.includes(v.crimeHiding))}
  for(const o of ids)if(o!==c){assert.ok(!text.includes(characters[o].secret),c+' sees the secret of '+o)}
  for(const[round,w]of[[2,v.whisper2],[3,v.whisper3]] as const){const mine=w.to===c&&r>=round;assert.equal(view.notes.some(n=>n.round===round),mine,v.id+' '+c+' note '+round+' at round '+r);if(!mine)assert.ok(!text.includes(w.text),'note leaked')}
  assert.ok(view.notes.length<=2);
 }
 assert.equal(phoneView({variant:variants[0].id,character:null,round:3}).card,null);assert.deepEqual(phoneView({variant:variants[0].id,character:null,round:3}).notes,[]);
});
