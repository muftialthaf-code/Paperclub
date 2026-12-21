import test from'node:test';import assert from'node:assert/strict';
import{setLocale}from'../i18n/locale';
import{characters,PLACES,PLACES_EN,PLACES_AR,type CharacterId}from'./case';
import{variants}from'./variants';
import{buildSteps,cardFor,cluesFor,variantById,verdict,ROUND_TITLES,briefing}from'./engine';
import{cardWords}from'./words';
import{phoneView,merge,cardHash,parseHash}from'./phone';
const ids=Object.keys(characters) as CharacterId[];
const ar=/[\u0600-\u06ff]/;
const inArabic=<T,>(f:()=>T):T=>{setLocale('ar-SA');try{return f()}finally{setLocale('en')}};
test('every Last Order card, clue and step reads in Arabic and none is left in English',()=>{inArabic(()=>{
 for(const v of variants.map(x=>variantById(x.id))){
  for(const id of ids){const c=cardFor(v,id);for(const t of[c.name,c.role,c.know,c.goal,c.story,...(c.hiding?[c.hiding]:[])]){assert(ar.test(t),v.id+' '+id+': '+t);assert(!/[A-Za-z]{4,}/.test(t),v.id+' '+id+' still has English: '+t)}}
  for(const r of[1,2,3] as const)for(const c of cluesFor(v,r))assert(ar.test(c.text)&&!/[A-Za-z]{4,}/.test(c.text),v.id+' clue '+c.text);
  const steps=buildSteps(v,ids.slice(0,4));assert(steps.length>5);
  for(const s of steps){for(const t of[s.title,s.text]){if(t)assert(ar.test(t)&&!/[A-Za-z]{4,}/.test(t),v.id+' step '+t)}}
 }
 assert(ar.test(briefing()));assert(ar.test(ROUND_TITLES[2]));
})});
test('Arabic card headings follow the holder: a man and a woman are spoken to differently',()=>{inArabic(()=>{
 assert.notEqual(cardWords('saud').did,cardWords('noura').did);assert.notEqual(cardWords('khalid').youAre,cardWords('maha').youAre);
 assert.match(cardFor(variantById('saud-cold'),'saud').goal,/./);
})});
test('English is untouched after Arabic has been read',()=>{
 inArabic(()=>cardFor(variantById('saud-cold'),'saud'));
 assert(!ar.test(cardFor(variantById('saud-cold'),'saud').know));assert(!ar.test(PLACES.cold));
});
test('the verdict accepts the place in either language',()=>{
 const v=variantById('saud-cold');
 assert(verdict(null,PLACES_EN[v.where],v).whereRight);assert(verdict(null,PLACES_AR[v.where],v).whereRight);
});
test('a player phone in Arabic shows the Arabic card and clues',()=>{inArabic(()=>{
 const s=merge(null,parseHash(cardHash('saud-cold','noura',3))!);const view=phoneView(s);
 assert(view.card&&ar.test(view.card.know));assert(view.clues.every(g=>g.clues.every(c=>ar.test(c.text))));
})});
