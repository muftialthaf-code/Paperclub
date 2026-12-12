import test from 'node:test';import assert from 'node:assert/strict';
import{CAFE_PICKS}from'./business/cafePicks';import{games}from'./engine';
test('café picks are real, unique games that need no pens or paper',()=>{
 assert.ok(CAFE_PICKS.length>=8);assert.equal(new Set(CAFE_PICKS).size,CAFE_PICKS.length);
 for(const id of CAFE_PICKS){const g=games.find(x=>x.id===id);assert.ok(g,id);assert.ok(g.collection==='none'||['rather','five'].includes(id),id)}
});
import{cafeMenu,cafeOrder,CAFE_DEFAULT_GAMES,CAFE_MORE,PAPER_PROVIDED_GAMES,cafeSection,isUntouchedDefault,LEGACY_DEFAULT_GAMES}from'./business/cafePicks';
test('café picks are in the agreed order and the removed games sit under More games',()=>{
 assert.deepEqual(CAFE_PICKS,['vote','np-likely','rather','five','np-hottakes','np-yesno','np-truths','np-countdown']);
 for(const id of ['np-topics','np-side','np-rapid','np-opposite','np-association','np-scenario'])assert.ok(!CAFE_PICKS.includes(id),id);
 assert.ok(!CAFE_DEFAULT_GAMES.includes('np-side'));assert.deepEqual(CAFE_MORE,['np-topics','np-rapid','np-opposite','np-association','np-scenario']);
});
test('the café page groups games into three sections, shows about eight, and keeps the rest under More games',()=>{
 const enabled=games.filter(g=>CAFE_DEFAULT_GAMES.includes(g.id));const m=cafeMenu(enabled);
 assert.deepEqual(m.phones.map(g=>g.id),['vote']);assert.equal(m.phones.length+m.pass.length,8);assert.deepEqual(m.pen,[]);assert.deepEqual(m.more.map(g=>g.id).sort(),[...CAFE_MORE].sort());
 assert.equal(cafeSection({id:'rather',collection:'paper'}),'pass');assert.equal(cafeSection({id:'speed',collection:'paper'}),'pen');assert.equal(cafeSection({id:'vote',collection:'none'}),'phones');
 const withPaper=cafeMenu(games.filter(g=>[...CAFE_DEFAULT_GAMES,...PAPER_PROVIDED_GAMES].includes(g.id)));assert.deepEqual(withPaper.pen.map(g=>g.id),['speed','impossible']);
 assert.ok(!cafeMenu(games).phones.concat(cafeMenu(games).pass,cafeMenu(games).more).some(g=>g.id==='np-side'),'Take a Side is hidden in café mode');
 assert.deepEqual(cafeOrder([{id:'np-topics'},{id:'five'},{id:'vote'}]).map(g=>g.id),['vote','five','np-topics']);
});
test('only earlier untouched default lists count as untouched',()=>{for(const l of LEGACY_DEFAULT_GAMES)assert.ok(isUntouchedDefault([...l].reverse()));assert.ok(!isUntouchedDefault(['vote','np-topics']))});
import{startDefend,switchDefender,stopDefend,createNoPropsGame,noPropsDefaults}from'./noPropsEngine';
test('Hot Takes "Defend it" uses Take a Side’s mechanic: an agree speaker, a disagree speaker and an optional timer',()=>{
 const c={...noPropsDefaults('np-hottakes','Medium'),players:['Amal','Sami','Noor'],timed:true};let s=createNoPropsGame('np-hottakes',c);
 s=startDefend(s,0,2);assert.equal(s.player,0);assert.equal(s.side,'A');assert.equal(s.phase,'ready');assert.equal(s.milliseconds,c.speech*1000);
 s=switchDefender(s);assert.equal(s.player,2);assert.equal(s.side,'B');s=switchDefender(s);assert.equal(s.player,0);assert.equal(s.side,'A');
 s=stopDefend(s);assert.equal(s.defend,undefined);assert.equal(s.side,undefined);
});
