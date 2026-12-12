import assert from'node:assert/strict';import{createServer}from'node:http';import{readFileSync,existsSync,statSync}from'node:fs';import{extname,join}from'node:path';import{chromium}from'playwright';import{mkdir}from'node:fs/promises';
// The Lost Spring in the Long Table: open from the collection, full games at 3 and 6 players, reload and Leave keep the game, storage blocked, replay history cap, phone layout, accessibility, Arabic label.
const types:Record<string,string>={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.ttf':'font/ttf','.webmanifest':'application/manifest+json'};
const server=createServer((req,res)=>{const path=new URL(req.url!,'http://x').pathname;let file=join('dist',path);if(!existsSync(file)||statSync(file).isDirectory())file='dist/index.html';res.writeHead(200,{'content-type':types[extname(file)]||'application/octet-stream'});res.end(readFileSync(file))}).listen(18091,'127.0.0.1');
const origin='http://127.0.0.1:18091',output=process.env.BROWSER_OUTPUT_DIR||'/tmp/lost-spring';await mkdir(output,{recursive:true});
const errors:string[]=[];let browser:Awaited<ReturnType<typeof chromium.launch>>|undefined;
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/opt/pw-browsers/chromium',headless:true,args:['--no-sandbox']});
 // The offline worker caches every asset listed in index.html, so the game must be inside them.
 {const html=readFileSync('dist/index.html','utf8');const assets=[...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map(m=>m[1]);const js=assets.filter(a=>a.endsWith('.js')).map(a=>readFileSync('dist'+a,'utf8')).join('\n'),css=assets.filter(a=>a.endsWith('.css')).map(a=>readFileSync('dist'+a,'utf8')).join('\n');assert.ok(js.includes('pc-expedition')&&js.includes('The Lost Spring'),'game code is in the cached JavaScript');assert.ok(css.includes('.ex-supplies'),'game styles are in the cached CSS')}
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
 const fits=async(label:string)=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,label+': no horizontal scroll');
 const ls=page.getByTestId('lostspring');
 const openFromCollection=async()=>{await page.goto(origin+'/');await page.locator('.collection-card').filter({hasText:'The Long Table'}).click();await page.locator('.game-card h3 button',{hasText:'The Lost Spring'}).click();await ls.waitFor()};
 /** Plays to the end screen. Returns the ending title. */
 const playOut=async(n:number)=>{await page.getByRole('button',{name:String(n),exact:true}).click();await page.getByRole('button',{name:/Meet your team/}).click();await page.getByRole('button',{name:/Start the trip/}).click();
  for(let i=0;i<120;i++){if(await page.getByRole('button',{name:'Play again'}).count())break;
   const opt=page.locator('.lo-opts button');if(await opt.count()&&await page.locator('.lo-btn.big').isDisabled())await opt.first().click();
   await page.locator('.lo-btn.big:not([disabled])').first().click()}
  await page.getByRole('button',{name:'Play again'}).waitFor();return page.locator('.lo-main h1').first().innerText()};
 // Opening from the collection: full screen, no route change, no resume banner, back to the collection on Leave.
 await openFromCollection();assert.equal(page.url(),origin+'/','no route change');assert.ok(await ls.locator('h1',{hasText:'The Lost Spring'}).isVisible());await fits('setup 390');
 assert.match(await page.locator('.lo-lede').first().innerText(),/3 to 6 friends/);
 // 3 players: full game.
 {const title=await playOut(3);assert.ok(title.length>3,'an ending is shown: '+title);await fits('end 390');await page.screenshot({path:output+'/end-3.png'});
  const seen=await page.evaluate(()=>JSON.parse(localStorage.getItem('pc-expedition-seen')||'[]'));assert.ok(seen.length>=8&&seen.length<=14,'recent events recorded: '+seen.length);
  await page.getByRole('button',{name:'Play again'}).click();assert.ok(await page.getByRole('button',{name:/Meet your team/}).isVisible(),'Play again returns to setup');assert.equal(await page.evaluate(()=>localStorage.getItem('pc-expedition')),null,'finished game is cleared')}
 // 6 players: full game, and the replay list never passes 14 over several games.
 await playOut(6);
 for(let g=0;g<3;g++){await page.getByRole('button',{name:'Play again'}).click();await playOut(4);const seen=await page.evaluate(()=>JSON.parse(localStorage.getItem('pc-expedition-seen')||'[]'));assert.ok(seen.length<=14,'replay history never grows past 14: '+seen.length)}
 await page.getByRole('button',{name:'Play again'}).click();
 // Leave keeps the saved game; reopening resumes. Reload resumes on the same screen.
 await page.getByRole('button',{name:'4',exact:true}).click();await page.getByRole('button',{name:/Meet your team/}).click();await page.getByRole('button',{name:/Start the trip/}).click();
 await page.locator('.lo-opts button').first().click();await page.locator('.lo-btn.big:not([disabled])').first().click();// now on the result screen
 const title1=await page.locator('.lo-main h1').first().innerText();const state1=await page.evaluate(()=>localStorage.getItem('pc-expedition'));assert.ok(state1);
 await page.reload();await ls.waitFor();assert.equal(await page.locator('.lo-main h1').first().innerText(),title1,'reload reopens the game on the same screen');assert.equal(await page.getByRole('button',{name:/Meet your team/}).count(),0);
 await page.getByRole('button',{name:/Leave/}).click();// asks nothing, leaves for the collection
 await page.locator('.collection-card').filter({hasText:'The Long Table'}).click();// after a reload the app is back on the home page
 await page.locator('.game-card h3 button',{hasText:'The Lost Spring'}).waitFor();assert.equal(await ls.count(),0,'back in the collection');assert.equal(await page.evaluate(()=>localStorage.getItem('pc-expedition')),state1,'Leave keeps the saved game');
 await page.locator('.game-card h3 button',{hasText:'The Lost Spring'}).click();await ls.waitFor();assert.equal(await page.locator('.lo-main h1').first().innerText(),title1,'reopening resumes');
 await page.goBack();await page.locator('.game-card h3 button',{hasText:'The Lost Spring'}).waitFor();assert.equal(await ls.count(),0,'browser Back closes the game');
 // Accessibility and phone layout, mid-game, at 360, 390 and 768.
 await page.locator('.game-card h3 button',{hasText:'The Lost Spring'}).click();await ls.waitFor();
 {// move to the next story screen
  await page.locator('.lo-btn.big:not([disabled])').first().click();await page.locator('.lo-opts button').first().waitFor();
  const sup=page.getByTestId('supplies');const labels=await sup.locator('[role=img]').evaluateAll(els=>els.map(e=>e.getAttribute('aria-label')));assert.equal(labels.length,3);for(const l of labels)assert.match(l!,/^(Water|Food|Hope) \d+ of 10/,'supply label: '+l);
  const opts=page.locator('.lo-opts button');assert.ok(await opts.count()>=3);assert.equal(await opts.first().getAttribute('aria-pressed'),'false');await opts.first().click();assert.equal(await opts.first().getAttribute('aria-pressed'),'true');
  for(const w of[360,390,768]){await page.setViewportSize({width:w,height:844});await fits('story '+w);
   const boxes=await opts.evaluateAll(els=>els.map(e=>{const r=e.getBoundingClientRect();return{r:r.right,l:r.left,h:r.height,over:e.scrollWidth>e.clientWidth+1}}));for(const b of boxes){assert.ok(b.r<=w+1&&b.l>=-1&&!b.over,'option fits at '+w);assert.ok(b.h>=44,'option tall enough at '+w)}
   const skill=page.locator('.ex-skill');if(await skill.count()){const b=await skill.first().boundingBox();assert.ok(b!.height>=48&&b!.x+b!.width<=w+1,'skill row easy to tap at '+w)}
   await page.screenshot({path:output+'/story-'+w+'.png'})}
  await page.setViewportSize({width:390,height:844})}
 // Low supplies are shown with words, not only colour.
 {await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('pc-expedition')!);s.supplies.water=2;s.supplies.food=0;localStorage.setItem('pc-expedition',JSON.stringify(s))});await page.reload();await ls.waitFor();
  const sup=page.getByTestId('supplies');assert.equal(await sup.locator('.ex-low').allTextContents().then(a=>a.join(',')),'Low,Empty');const lab=await sup.locator('[role=img]').evaluateAll(els=>els.map(e=>e.getAttribute('aria-label')));assert.ok(lab.includes('Water 2 of 10, low')&&lab.includes('Food 0 of 10, low'))}
 // Start a new game from the Team sheet clears the save (needs two taps).
 await page.getByRole('button',{name:'Team'}).click();await page.getByRole('button',{name:'Start a new game'}).click();assert.ok(await page.getByRole('button',{name:/Tap again/}).isVisible());await page.getByRole('button',{name:/Tap again/}).click();
 await page.getByRole('button',{name:/Meet your team/}).waitFor();assert.equal(await page.evaluate(()=>localStorage.getItem('pc-expedition')),null,'Start a new game clears the save');
 // Random picks never open it.
await page.getByRole('button',{name:/Leave/}).click();await page.waitForTimeout(100);
for(let i=0;i<15;i++){await page.goto(origin+'/');await page.locator('.game-collections .collection-card').first().waitFor().catch(async e=>{await page.screenshot({path:output+'/debug.png'});throw Error('iteration '+i+' '+e.message)});await page.getByRole('button',{name:/Surprise us/}).first().click();await page.waitForTimeout(40);assert.equal(await ls.count(),0,'Surprise us never opens a long game')}
 await context.close();
 // Storage blocked: the game still runs in memory.
 {const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});await ctx.addInitScript("Object.defineProperty(window,'localStorage',{get(){throw new DOMException('blocked','SecurityError')}})");const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));
  await p.goto(origin+'/lost-spring');await p.getByTestId('lostspring').waitFor();await p.getByRole('button',{name:'3',exact:true}).click();await p.getByRole('button',{name:/Meet your team/}).click();await p.getByRole('button',{name:/Start the trip/}).click();
  for(let i=0;i<120;i++){if(await p.getByRole('button',{name:'Play again'}).count())break;const opt=p.locator('.lo-opts button');if(await opt.count()&&await p.locator('.lo-btn.big').isDisabled())await opt.first().click();await p.locator('.lo-btn.big:not([disabled])').first().click()}
  assert.ok(await p.getByRole('button',{name:'Play again'}).isVisible(),'a full game runs with storage blocked');await ctx.close()}
 // Arabic card, in a clean context.
 {const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});await ctx.addInitScript("localStorage.setItem('pc-language','ar')");const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));
  await p.goto(origin+'/');await p.getByRole('button',{name:'العربية',exact:true}).click().catch(()=>{});
  const card=p.locator('.collection-card').filter({hasText:'الطاولة الطويلة'});await card.waitFor();assert.ok(await card.isDisabled());assert.match(await card.innerText(),/متوفرة بالإنجليزية فقط حالياً/);
  // The collection card is disabled in Arabic, so the game list is reached with the language switched after opening the library in English.
  await p.goto(origin+'/');await p.getByRole('button',{name:'English',exact:true}).click().catch(()=>{});await p.locator('.collection-card').filter({hasText:'The Long Table'}).click();await p.locator('.game-card h3 button',{hasText:'The Lost Spring'}).waitFor();
  await p.getByRole('button',{name:'العربية',exact:true}).click();const gc=p.locator('.game-card').filter({hasText:'العين المفقودة'});await gc.waitFor();assert.ok(await gc.locator('h3 button').isDisabled(),'game button disabled in Arabic');assert.match(await gc.innerText(),/متوفرة بالإنجليزية فقط حالياً/,'English-only label on the game card');
  await gc.locator('h3 button').click({force:true});assert.equal(await p.getByTestId('lostspring').count(),0,'does not open in Arabic');await p.screenshot({path:output+'/arabic-lostspring.png'});await ctx.close()}
 assert.deepEqual(errors,[]);console.log('PASS: The Lost Spring opens from The Long Table; full games at 3, 4 and 6 players; replay history stays within 14; Leave, reload and Back keep the game; Start a new game clears it; works with storage blocked; supplies readable and low state shown in words; fits 360/390/768; English-only label in Arabic. Screenshots: '+output);
}finally{await browser?.close();server.close()}
