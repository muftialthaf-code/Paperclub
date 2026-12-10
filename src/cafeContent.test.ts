import test from 'node:test';import assert from 'node:assert/strict';
import{friendsDilemmas,cafeOpposites,cafeTraps,cafeTruthLabels}from'./content/cafeContent';
import{arabicFriendsDilemmas,arabicCafeOpposites,arabicCafeTraps,arabicCafeTruthLabels}from'./arabic/cafeContent';
import{opposites,banks,cafeStart,spokenPrompt}from'./noPropsContent';
import{oppositeBanks,arabicCafeStart}from'./arabic/spoken';import{yesnoBanks}from'./arabic/spokenBanks';
import{stemOf,STEM_WINDOW}from'./business/cafeSelect';
import{setCafeMode}from'./business/cafeMode';
import{generate,defaults}from'./engine';import{setLocale}from'./i18n/locale';
const levels=['Easy','Medium','Hard'];
test('Friends Would You Rather has at least 150 pairs in both languages, keys unique, pairs aligned',()=>{
 assert.ok(friendsDilemmas.length>=150);assert.equal(arabicFriendsDilemmas.length,friendsDilemmas.length);
 assert.equal(new Set(friendsDilemmas.map(d=>d.key)).size,friendsDilemmas.length);
 for(const d of [...friendsDilemmas,...arabicFriendsDilemmas]){assert.ok(d.a&&d.b&&d.a!==d.b)}
 assert.match(arabicFriendsDilemmas[0].a,/[؀-ۿ]/);
});
test('café Opposite Answers and traps have at least 150 / 100 prompts per level that are not arithmetic',()=>{
 for(const level of levels){
  const enO=opposites[level].length-cafeStart.opposite[level],arO=oppositeBanks[level].length-arabicCafeStart.opposite[level];
  assert.ok(enO>=150,`${level} en opposites ${enO}`);assert.ok(arO>=150,`${level} ar opposites ${arO}`);
  const enT=banks.yesno[level].length-cafeStart.yesno[level],arT=yesnoBanks[level].length-arabicCafeStart.yesno[level];
  assert.ok(enT>=100,`${level} en traps ${enT}`);assert.ok(arT>=100,`${level} ar traps ${arT}`);
  for(const row of [...opposites[level].slice(cafeStart.opposite[level]),...cafeOpposites[level]])assert.ok(row.includes('~'),row);
  for(const row of opposites[level].slice(cafeStart.opposite[level]))assert.doesNotMatch(row,/multipl|divided|plus|minus|square root|times |\d\s*[+×x÷*/-]\s*\d/i,row);
 }
 assert.ok(cafeTruthLabels.length>=30&&cafeTruthLabels.length===arabicCafeTruthLabels.length);
 assert.equal(Object.keys(arabicCafeOpposites).length,3);assert.equal(Object.keys(arabicCafeTraps).length,3);assert.equal(Object.keys(cafeTraps).length,3);
});
test('café mode picks only café opposites, never old arithmetic, in both languages',()=>{
 setCafeMode(true);try{
  for(const level of levels){const history:string[]=[];for(let i=0;i<60;i++){
   const en=spokenPrompt('np-opposite',level,history);history.push(en.key);assert.ok(Number(en.key.split(':')[2])>=cafeStart.opposite[level],en.key);assert.doesNotMatch(en.text,/multipl|divided|plus|minus|square root|\d\s*[+×x÷*/-]\s*\d/i);
   }}
  setLocale('ar-SA');try{for(const level of levels){const history:string[]=[];for(let i=0;i<40;i++){const ar=spokenPrompt('np-opposite',level,history);history.push(ar.key);assert.ok(ar.key.startsWith('ar:'));assert.ok(Number(ar.key.split(':')[3])>=arabicCafeStart.opposite[level],ar.key);assert.match(ar.text,/[\u0600-\u06FF]/)}}}finally{setLocale('en')}
 }finally{setCafeMode(false)}
});
test('café mode does not repeat a trap stem within the last ten prompts',()=>{
 setCafeMode(true);try{
  for(const level of levels){const history:string[]=[];const stems:string[]=[];
   for(let i=0;i<80;i++){const p=spokenPrompt('np-yesno',level,history);assert.ok(Number(p.key.split(':')[2])>=cafeStart.yesno[level],p.key);const stem=stemOf(p.text,3);assert.ok(!stems.slice(-STEM_WINDOW).includes(stem),`${level}: "${stem}" repeated at ${i}`);stems.push(stem);history.push(p.key)}}
 }finally{setCafeMode(false)}
});
test('café mode Two Truths Hard gives short topic labels, other levels unchanged',()=>{
 setCafeMode(true);try{const p=spokenPrompt('np-truths','Hard',[]);assert.ok(cafeTruthLabels.includes(p.text),p.text);assert.ok(p.text.split(' ').length<=4);
  const easy=spokenPrompt('np-truths','Easy',[]);assert.ok(!easy.key.includes('cafe'))}finally{setCafeMode(false)}
});
test('café mode Would You Rather uses the Friends pool for Medium only, and the normal library otherwise',()=>{
 const friendsKeys=new Set(friendsDilemmas.map(d=>d.key)),arKeys=new Set(arabicFriendsDilemmas.map(d=>d.key));
 const draw=(fn:()=>string)=>Array.from({length:12},fn);
 setCafeMode(true);try{
  for(const key of draw(()=>generate('rather',{...defaults,difficulty:'Medium'},[]).key!))assert.ok(friendsKeys.has(key),key);
  setLocale('ar-SA');try{for(const key of draw(()=>generate('rather',{...defaults,difficulty:'Medium'},[]).key!))assert.ok(arKeys.has(key),key)}finally{setLocale('en')}
  for(const key of draw(()=>generate('rather',{...defaults,difficulty:'Easy'},[]).key!))assert.ok(!friendsKeys.has(key),key);
 }finally{setCafeMode(false)}
 for(const key of draw(()=>generate('rather',{...defaults,difficulty:'Medium'},[]).key!))assert.ok(!friendsKeys.has(key),key);
});
import{cafeLevel,CAFE_LEVEL_LABELS}from'./business/cafeMode';
test('café mode shows Warm-up / Social / Deeper (تسخين / سوالف / أعمق) and leaves the level keys alone',()=>{
 assert.equal(cafeLevel('Medium'),null);
 setCafeMode(true);try{
  assert.deepEqual(['Easy','Medium','Hard'].map(cafeLevel),['Warm-up','Social','Deeper']);
  setLocale('ar-SA');try{assert.deepEqual(['Easy','Medium','Hard'].map(cafeLevel),['تسخين','سوالف','أعمق'])}finally{setLocale('en')}
  assert.deepEqual(Object.keys(CAFE_LEVEL_LABELS),['Easy','Medium','Hard']);
 }finally{setCafeMode(false)}
});
