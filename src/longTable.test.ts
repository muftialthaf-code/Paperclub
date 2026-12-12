import test from 'node:test';import assert from 'node:assert/strict';
import{games,quickPlayGames,standaloneGames,rules}from'./engine';
import{CAFE_PICKS}from'./business/cafePicks';
import{setLocale}from'./i18n/locale';import{tx}from'./i18n/translate';
test('The Last Order is registered in the Long Table collection with its agreed details',()=>{
 const g=games.find(x=>x.id==='lastorder')!;assert.ok(g);
 assert.deepEqual([g.name,g.collection,g.min,g.max,g.age,g.time,g.category,g.icon,g.color],['The Last Order','long',3,6,10,40,'Mystery','search','blue']);
 assert.equal(g.desc,'A café owner has disappeared. One of you did it. Talk, question and find out who.');assert.equal(g.tag,'A new story every time');
 assert.ok(standaloneGames.includes('lastorder'));assert.equal(rules.lastorder,undefined,'no invented rules text');
 assert.equal(games.filter(x=>x.collection==='long').length,2);
});
test('collection filters count the long game and no other collection does',()=>{
 for(const c of ['paper','none'])assert.ok(!games.filter(g=>g.collection===c).some(g=>g.id==='lastorder'));
 assert.deepEqual(games.filter(g=>g.collection==='long').map(g=>g.id),['lastorder','lostspring']);
 assert.ok(games.filter(g=>g.collection==='paper').length>0&&games.filter(g=>g.collection==='none').length>0);
});
test('random quick play never returns a long game, in any collection',()=>{
 for(const c of ['all','paper','none','long']){const pool=quickPlayGames(games,c);assert.ok(!pool.some(g=>g.collection==='long'));assert.ok(c==='long'?pool.length===0:pool.length>0)}
 for(let i=0;i<500;i++){const pool=quickPlayGames(games);assert.notEqual(pool[Math.floor(Math.random()*pool.length)].collection,'long')}
});
test('The Last Order is not a café quick pick',()=>{assert.ok(!CAFE_PICKS.includes('lastorder'))});
test('the new card and game copy have Arabic strings',()=>{
 setLocale('ar-SA');try{for(const s of['The Long Table','New','English only for now','One phone · No levels','The Last Order','A new story every time','The Lost Spring','Cross the desert as one team.','Cross the desert as one team. Share out water and food, take risks together and find the hidden spring.','Longer games for friends. One phone. About 30 to 45 minutes.'])assert.notEqual(tx(s),s,s)}finally{setLocale('en')}
});
test('The Lost Spring is registered in the Long Table collection with its agreed details',()=>{
 const g=games.find(x=>x.id==='lostspring')!;assert.ok(g);
 assert.deepEqual([g.name,g.collection,g.min,g.max,g.tag],['The Lost Spring','long',3,6,'Cross the desert as one team.']);
 assert.ok(g.time>=30&&g.time<=40,'about 30 to 40 minutes');assert.ok(standaloneGames.includes('lostspring'));assert.equal(rules.lostspring,undefined,'no invented rules text');
 assert.ok(!CAFE_PICKS.includes('lostspring'));assert.ok(!['paper','none'].some(c=>games.some(x=>x.id==='lostspring'&&x.collection===c)));
});
