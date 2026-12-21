import test from'node:test';import assert from'node:assert/strict';
import{setLocale}from'../i18n/locale';
import{events,finalEvent,openingEvent,roles,roleIds,campfirePrompts,endings,SUPPLY_LABEL,TURNED_TEXT}from'./content';
import{chanceWord,eventById}from'./engine';
const ar=/[\u0600-\u06ff]/;
const inArabic=<T,>(f:()=>T):T=>{setLocale('ar-SA');try{return f()}finally{setLocale('en')}};
const snap=()=>JSON.stringify([...events,openingEvent,finalEvent].map(e=>({id:e.id,lead:e.lead,o:e.options.map(o=>({c:o.chance,s:o.skill,g:o.good.delta,b:o.bad?.delta}))})));
test('The Lost Spring in Arabic has the same stops, chances and numbers as English',()=>{
 const en=snap();assert.equal(inArabic(snap),en);
});
test('every event, role, ending and campfire question is written in Arabic',()=>{inArabic(()=>{
 for(const e of[openingEvent,finalEvent,...events]){for(const t of[e.title,e.story,...e.options.flatMap(o=>[o.label,o.good.text,...(o.bad?[o.bad.text]:[])])])assert(ar.test(t)&&!/[A-Za-z]{3,}/.test(t),e.id+': '+t)}
 for(const r of roleIds)assert(ar.test(roles[r].name)&&ar.test(roles[r].skill));
 assert.equal(campfirePrompts.length,16);for(const p of campfirePrompts)assert(ar.test(p),p);
 for(const e of Object.values(endings))assert(ar.test(e.title)&&ar.test(e.text));
 for(const k of['water','food','hope'] as const){assert(ar.test(SUPPLY_LABEL[k]));assert(ar.test(TURNED_TEXT[k]))}
 assert(ar.test(chanceWord(0.5)));assert(ar.test(eventById('storm').title));
})});
test('English is unchanged after Arabic is read',()=>{inArabic(()=>events[0].title);assert(!ar.test(events[0].title));assert.equal(chanceWord(1),'Safe')});
