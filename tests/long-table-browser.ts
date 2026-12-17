import assert from'node:assert/strict';import{createServer}from'node:http';import{readFileSync,existsSync,statSync}from'node:fs';import{extname,join}from'node:path';import{chromium}from'playwright';import{mkdir}from'node:fs/promises';
// The Long Table: category card, opening The Last Order, a full 4-player game, Play again, leave and resume, Back, Arabic card, and the offline bundle.
const types:Record<string,string>={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.ttf':'font/ttf','.webmanifest':'application/manifest+json'};
const server=createServer((req,res)=>{const path=new URL(req.url!,'http://x').pathname;let file=join('dist',path);if(!existsSync(file)||statSync(file).isDirectory())file='dist/index.html';res.writeHead(200,{'content-type':types[extname(file)]||'application/octet-stream'});res.end(readFileSync(file))}).listen(18090,'127.0.0.1');
const origin='http://127.0.0.1:18090',output=process.env.BROWSER_OUTPUT_DIR||'/tmp/long-table';await mkdir(output,{recursive:true});
const errors:string[]=[];let browser:Awaited<ReturnType<typeof chromium.launch>>|undefined;
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/opt/pw-browsers/chromium',headless:true,args:['--no-sandbox']});
 // The offline worker caches every asset listed in index.html, so the game must be inside them.
 {const html=readFileSync('dist/index.html','utf8');const assets=[...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map(m=>m[1]);const js=assets.filter(a=>a.endsWith('.js')).map(a=>readFileSync('dist'+a,'utf8')).join('\n'),css=assets.filter(a=>a.endsWith('.css')).map(a=>readFileSync('dist'+a,'utf8')).join('\n');
  assert.ok(js.includes('Give out the secret cards')&&js.includes('pc-lastorder'),'the game code is in the cached JavaScript');assert.ok(css.includes('.lo-top'),'the game styles are in the cached CSS')}
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
 const fits=async(label:string)=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,label+': no horizontal scroll');
 // Three cards at three widths.
 for(const[width,height]of[[360,740],[390,844],[1280,800]]){await page.setViewportSize({width,height});await page.goto(origin+'/');await page.locator('.game-collections .collection-card').first().waitFor();
  assert.equal(await page.locator('.game-collections .collection-card').count(),3,'three category cards at '+width);await fits('home '+width);
  const boxes=await page.locator('.game-collections .collection-card').evaluateAll(els=>els.map(e=>{const r=e.getBoundingClientRect();return{x:r.x,w:r.width,right:r.right}}));for(const b of boxes)assert.ok(b.right<=width+1&&b.x>=-1,'card inside the screen at '+width);
  if(width===1280)assert.ok(Math.abs(boxes[0].x-boxes[2].x)>100,'three cards sit side by side on desktop');
  await page.locator('.game-collections').screenshot({path:output+'/cards-'+width+'.png'})}
 await page.setViewportSize({width:390,height:844});await page.goto(origin+'/');
 const longCard=page.locator('.collection-card').filter({hasText:'The Long Table'});assert.ok(await longCard.getByText('New',{exact:true}).isVisible(),'New badge');assert.match(await longCard.innerText(),/Longer games for friends. One phone. About 30 to 45 minutes./);assert.match(await longCard.innerText(),/2 games · Explore/);
 // Library shows only the long game.
 await longCard.click();await page.getByRole('heading',{name:'The Last Order'}).first().waitFor();assert.equal(await page.locator('.game-grid .game-card').count(),2,'two long games');assert.match(await page.locator('.game-grid .game-card').filter({hasText:'The Last Order'}).innerText(),/40 min/);await fits('library');await page.screenshot({path:output+'/library-long.png'});
 // Open it, play 4 players to the end screen.
 const lo=page.getByTestId('lastorder');
 const MEN=['Saud','Rayan','Khalid'];
 /** Says Man, Woman, Man, Woman... for the first n players. Nothing can start until every player has a choice. */
 const chooseGenders=async(n:number)=>{await page.getByRole('button',{name:/One shared phone/}).click();await page.getByRole('button',{name:String(n),exact:true}).click();const start=page.getByRole('button',{name:/Give out the secret cards/});
  for(let i=0;i<n;i++)await page.getByRole('group',{name:'Character for Player '+(i+1)}).getByRole('button',{name:i%2?'Woman':'Man',exact:true}).click();assert.ok(await start.isEnabled(),'can start once everyone has chosen');return start};
 /** Gives out the cards: each player sees a character of the gender they chose. */
 const dealChecked=async(n:number)=>{for(let i=0;i<n;i++){await page.getByRole('button',{name:/Show my card/}).click();const who=(await page.locator('.lo-card h2').innerText()).replace('You are ','');assert.equal(MEN.includes(who),i%2===0,'player '+(i+1)+' got '+who+' but chose '+(i%2?'Woman':'Man'));await page.getByRole('button',{name:/Hide the card/}).click()}};
 const playThrough=async()=>{const start=await chooseGenders(4);await start.click();await dealChecked(4);

  for(let i=0;i<200;i++){if(await page.getByRole('button',{name:'Play again'}).count())return;const big=page.locator('.lo-btn.big:not([disabled])').first();
   if(!await big.count()){const pickBtn=page.locator('.lo-main button[aria-pressed]').first();await pickBtn.click();continue}
   await big.click()}
  throw Error('the game did not reach its end screen')};
 await page.locator('.game-card h3 button',{hasText:'The Last Order'}).click();await lo.waitFor();assert.equal(page.url(),origin+'/','no route change');await fits('game setup');{await page.setViewportSize({width:360,height:740});await page.getByRole('button',{name:'6',exact:true}).click();assert.ok(await page.getByRole('button',{name:/Give out the secret cards/}).isDisabled(),'cannot start before everyone chooses');for(let i=0;i<6;i++)await page.getByRole('group',{name:'Character for Player '+(i+1)}).getByRole('button',{name:'Man',exact:true}).click();assert.ok(await page.getByRole('status').filter({hasText:'some players must play the other gender'}).isVisible(),'warns when one gender is over three');await fits('setup with six players at 360');await page.screenshot({path:output+'/lastorder-gender-360.png',fullPage:true});await page.getByRole('group',{name:'Character for Player 4'}).getByRole('button',{name:'Either'}).click();await page.getByRole('group',{name:'Character for Player 5'}).getByRole('button',{name:'Either'}).click();await page.getByRole('group',{name:'Character for Player 6'}).getByRole('button',{name:'Either'}).click();assert.equal(await page.getByRole('status').filter({hasText:'other gender'}).count(),0,'no warning once Either is picked');await page.setViewportSize({width:390,height:844})}await page.screenshot({path:output+'/lastorder-setup.png'});
 await playThrough();assert.ok(await page.getByText('Everyone’s secret').isVisible(),'the end screen shows the truth and the secrets');await fits('end screen');
 await page.getByRole('button',{name:'Play again'}).click();assert.ok(await page.getByRole('button',{name:/Give out the secret cards/}).isVisible(),'Play again returns to setup');
 // Leave mid-game keeps the saved game; resume continues it.
 await(await chooseGenders(4)).click();await page.getByRole('button',{name:/Show my card/}).click();await page.getByRole('button',{name:/Hide|Give the phone|Next/}).first().click();
 const saved=await page.evaluate(()=>localStorage.getItem('pc-lastorder'));assert.ok(saved,'a game is saved');
 await page.getByRole('button',{name:/Leave/}).click();await page.getByRole('heading',{name:'The Last Order'}).first().waitFor();assert.equal(await lo.count(),0,'back in the library');assert.equal(await page.evaluate(()=>localStorage.getItem('pc-lastorder')),saved,'Leave keeps the saved game');
 assert.equal(await page.getByText('Resume').count()+await page.locator('.resume-banner').count(),0,'no resume banner or session for this game');
 await page.locator('.game-card h3 button',{hasText:'The Last Order'}).click();await lo.waitFor();assert.equal(await page.getByRole('button',{name:/Give out the secret cards/}).count(),0,'resumed, not restarted');
 // Browser Back returns to the library like the other games, and keeps the save.
 await page.goBack();await page.getByRole('heading',{name:'The Last Order'}).first().waitFor();assert.equal(await lo.count(),0,'Back closes the game');assert.equal(await page.evaluate(()=>localStorage.getItem('pc-lastorder')),saved);
 // Random quick play never opens it (20 tries).
 for(let i=0;i<20;i++){await page.goto(origin+'/');await page.locator('.game-collections .collection-card').first().waitFor();await page.getByRole('button',{name:/Surprise us/}).first().click();await page.waitForTimeout(60);assert.equal(await lo.count(),0,'Surprise us never opens a long game')}
 // Arabic: card is shown, disabled, labelled, right-to-left.
 await page.goto(origin+'/');await page.getByRole('button',{name:'العربية',exact:true}).click();
 {const card=page.locator('.collection-card').filter({hasText:'الطاولة الطويلة'});await card.waitFor();assert.ok(await card.isDisabled(),'disabled in Arabic');assert.match(await card.innerText(),/متوفرة بالإنجليزية فقط حالياً/);assert.equal(await page.evaluate(()=>document.documentElement.dir),'rtl');await fits('home arabic');
  const first=await page.locator('.collection-card').first().boundingBox(),last=await card.boundingBox();assert.ok(first!.x+first!.width>=last!.x+last!.width-1||first!.y<last!.y,'cards run right to left');await page.locator('.game-collections').screenshot({path:output+'/cards-arabic.png'});
  await card.click({force:true});assert.equal(await lo.count(),0,'does not open in Arabic')}
 assert.deepEqual(errors,[]);console.log('PASS: The Long Table card at 360/390/1280 px, English and Arabic; The Last Order setup, 4-player game to the end, Play again, leave and resume, Back, no random pick, game bundled for offline. Screenshots: '+output);
}finally{await browser?.close();server.close()}
