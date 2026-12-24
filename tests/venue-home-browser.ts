import assert from'node:assert/strict';import{Pool}from'pg';import{serve}from'@hono/node-server';import{serveStatic}from'@hono/node-server/serve-static';import{chromium}from'playwright';import{mkdir}from'node:fs/promises';import{createHash}from'node:crypto';import sharp from'sharp';
import{createApp}from'../server/railway/app';import{createAuth,type Mail}from'../server/railway/auth';import{migrate,migrateAuth}from'../server/railway/migrate';import{blankBrand}from'../server/railway/business/core';
const connectionString=process.env.TEST_DATABASE_URL;if(!connectionString)throw Error('A dedicated TEST_DATABASE_URL is required');
const master=new Pool({connectionString}),schema='home_'+crypto.randomUUID().replaceAll('-','');await master.query('CREATE SCHEMA '+schema);const pool=new Pool({connectionString,options:'-c search_path='+schema,max:5});
const origin='http://127.0.0.1:18083',mail:Mail[]=[];const c={origin,secret:'venue-home-fixture-only-secret-with-more-than-32-chars',databaseUrl:connectionString,smtpPort:465,production:false,emailFrom:'test@example.test',resendKey:'injected-test-mail-only'};
const auth=createAuth(pool,c,async m=>{mail.push(m)}),app=createApp(pool,c,auth);app.use('*',serveStatic({root:'./dist'}));app.get('*',serveStatic({path:'./dist/index.html'}));
let server:ReturnType<typeof serve>|undefined,browser:Awaited<ReturnType<typeof chromium.launch>>|undefined;const output=process.env.BROWSER_OUTPUT_DIR||'/tmp/venue-home';await mkdir(output,{recursive:true});
try{
 await migrate(pool,'db/postgres');await migrateAuth(pool,auth);server=serve({overrideGlobalObjects:false,fetch:app.fetch,hostname:'127.0.0.1',port:18083});
 const businessId=crypto.randomUUID(),locationId=crypto.randomUUID(),codeId=crypto.randomUUID(),sessionId=crypto.randomUUID();
 const logoId=crypto.randomUUID();await pool.query("INSERT INTO businesses(id,name,status,contact_email) VALUES ($1,'Harbour Café','active','host@example.test')",[businessId]);await pool.query('INSERT INTO venue_assets(id,business_id,content) VALUES ($1,$2,$3)',[logoId,businessId,await sharp({create:{width:240,height:90,channels:4,background:'#bc4d3a'}}).png().toBuffer()]);
 const brand={...blankBrand('Harbour Café'),logoId,menu:[{kind:'drink',en:'Karak tea',ar:'شاي كرك'},{kind:'dessert',en:'Date cake',ar:'كيكة التمر'}],games:['np-topics','np-yesno','np-convince','speed','invent'],featured:'np-yesno',promo:{en:'Family night every Thursday',ar:'ليلة العائلة كل خميس'},categories:[{id:'talk',en:'Conversation',ar:'سوالف',games:['np-topics','np-convince']},{id:'quick',en:'Quick play',ar:'لعب سريع',games:['np-yesno']}]};

 await pool.query("INSERT INTO venue_locations(id,business_id,slug,name,status,draft,published,rotation_anchor) VALUES ($1,$2,'harbour-home','Harbour','active',$3,$3,NOW())",[locationId,businessId,JSON.stringify(brand)]);
 await pool.query("INSERT INTO venue_daily_codes(id,location_id,starts_at,expires_at,verifier,ciphertext) VALUES ($1,$2,NOW()-INTERVAL '1 hour',NOW()+INTERVAL '23 hours','x','x')",[codeId,locationId]);
 const raw='guest-token-for-browser-test';await pool.query('INSERT INTO venue_guest_sessions(id,location_id,token_hash,code_id,expires_at) VALUES ($1,$2,$3,$4,NOW()+INTERVAL \'2 hours\')',[sessionId,locationId,createHash('sha256').update(raw).digest('hex'),codeId]);
 const loc2=crypto.randomUUID(),code2=crypto.randomUUID(),sess2=crypto.randomUUID(),raw2='guest-token-two';
 const{CAFE_DEFAULT_GAMES,PAPER_PROVIDED_GAMES}=await import('../src/business/cafePicks');const brand2={...blankBrand('Harbour Café'),logoId,paper:true,games:[...CAFE_DEFAULT_GAMES,...PAPER_PROVIDED_GAMES]};
 await pool.query("INSERT INTO venue_locations(id,business_id,slug,name,status,draft,published,rotation_anchor) VALUES ($1,$2,'harbour-menu','Harbour Menu','active',$3,$3,NOW())",[loc2,businessId,JSON.stringify(brand2)]);
 await pool.query("INSERT INTO venue_daily_codes(id,location_id,starts_at,expires_at,verifier,ciphertext) VALUES ($1,$2,NOW()-INTERVAL '1 hour',NOW()+INTERVAL '23 hours','x','x')",[code2,loc2]);
 await pool.query('INSERT INTO venue_guest_sessions(id,location_id,token_hash,code_id,expires_at) VALUES ($1,$2,$3,$4,NOW()+INTERVAL \'2 hours\')',[sess2,loc2,createHash('sha256').update(raw2).digest('hex'),code2]);
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/opt/pw-browsers/chromium',headless:true,args:['--no-sandbox']});const errors:string[]=[];
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});await context.addCookies([{name:'pc-venue-'+locationId,value:raw,url:origin+'/api/venue/harbour-home',httpOnly:true,sameSite:'Strict'}]);
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(origin+'/venue/harbour-home');
 await page.getByRole('status').filter({hasText:'Family night every Thursday'}).waitFor();
 const logo=page.locator('img.venue-logo');await logo.waitFor();assert.ok(await logo.evaluate((el:HTMLImageElement)=>el.complete&&el.naturalWidth>0),'the logo loads');const box=(await logo.boundingBox())!;assert.ok(Math.abs(box.x+box.width/2-195)<4,'the logo is centred horizontally: '+JSON.stringify(box));assert.ok(box.y<130,'the logo sits at the top of the screen: '+box.y);
 assert.equal(await page.getByText('Play time left').count(),0,'no play timer');assert.equal(await page.locator('.venue-session-clock').count(),0);
 await page.getByRole('heading',{name:/Don.t Say Yes or No/}).first().waitFor();assert.ok(await page.getByText('FEATURED TODAY').isVisible(),'featured game card');
 const group=page.getByRole('group',{name:'Game categories'});assert.equal(await group.getByRole('button').count(),3,'All + two venue categories');
 const cards=()=>page.locator('.game-grid .game-card').count();const all=await cards();assert.equal(all,5);
 await group.getByRole('button',{name:'Conversation'}).click();assert.equal(await cards(),2,'category filters the grid');
 await group.getByRole('button',{name:'Quick play'}).click();assert.equal(await cards(),1);
 await group.getByRole('button',{name:'All games'}).click();assert.equal(await cards(),5);
 await group.getByRole('button',{name:'All games'}).click();
 assert.deepEqual(await page.locator('.venue-section h2').allInnerTexts(),['Pass the phone','Grab a pen'],'sections: spoken games and pen games');
 assert.equal(await page.locator('#vs-long').count(),0,'The Long Table section is hidden while the café has the game off');
 assert.equal(await page.getByText('The Lost Spring').count(),0,'The Lost Spring is hidden while the café has it off');
 // Switching The Last Order on shows its own section (never under Grab a pen), and the game opens full screen for a guest.
 await pool.query("UPDATE venue_locations SET published=jsonb_set(published::jsonb,'{games}',(published::jsonb->'games')||'\"lastorder\"') WHERE slug='harbour-home'");
 await page.evaluate(()=>localStorage.setItem('pc-language','en'));await page.goto(origin+'/venue/harbour-home');
 await page.locator('#vs-long').waitFor();assert.deepEqual(await page.locator('.venue-section h2').allInnerTexts(),['Pass the phone','Grab a pen','The Long Table']);
 assert.equal(await page.locator('#vs-pen').locator('xpath=..').locator('.game-card').count(),2,'The Last Order is not listed under Grab a pen');
 await page.locator('#vs-long').locator('xpath=..').locator('.game-card h3 button',{hasText:'The Last Order'}).click();await page.getByTestId('lastorder').waitFor();
 await page.getByTestId('lastorder').getByRole('button',{name:/Leave/}).click();await page.locator('#vs-long').waitFor();assert.equal(await page.getByTestId('lastorder').count(),0);
 assert.equal(await page.locator('#vs-long').locator('xpath=..').locator('.game-card').count(),1,'only The Last Order is on, so The Lost Spring stays hidden');
 // The Lost Spring is switched on the same way.
 await pool.query("UPDATE venue_locations SET published=jsonb_set(published::jsonb,'{games}',(published::jsonb->'games')||'\"lostspring\"') WHERE slug='harbour-home'");
 await page.goto(origin+'/venue/harbour-home');await page.locator('#vs-long').waitFor();assert.equal(await page.locator('#vs-long').locator('xpath=..').locator('.game-card').count(),2,'both Long Table games show once switched on');
 await page.locator('#vs-long').locator('xpath=..').locator('.game-card h3 button',{hasText:'The Lost Spring'}).click();await page.getByTestId('lostspring').waitFor();
 await page.getByTestId('lostspring').getByRole('button',{name:/Leave/}).click();await page.locator('#vs-long').waitFor();assert.equal(await page.getByTestId('lostspring').count(),0);
 await page.goto(origin+'/venue/harbour-home');await page.getByRole('status').filter({hasText:'Family night every Thursday'}).waitFor();
 assert.equal(await page.locator('#vs-pen').locator('xpath=..').locator('.game-card').count(),2,'speed and invent sit under Grab a pen');
 await page.screenshot({path:output+'/venue-home-mobile.png',fullPage:true});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,'venue home fits mobile width');
 await page.locator('.venue-section').first().getByRole('button',{name:'Options'}).first().click();
 {const level=page.locator('select').filter({has:page.locator('option[value=Easy]')}).first();await level.waitFor();assert.deepEqual(await level.locator('option').allInnerTexts(),['Warm-up','Social','Deeper'],'café level labels in setup');assert.deepEqual(await level.locator('option').evaluateAll(o=>o.map(x=>(x as HTMLOptionElement).value)),['Easy','Medium','Hard'],'level keys unchanged')}
 await page.goto(origin+'/venue/harbour-home');await page.getByRole('status').filter({hasText:'Family night every Thursday'}).waitFor();
 await page.getByRole('button',{name:'العربية',exact:true}).click();await page.getByRole('status').filter({hasText:'ليلة العائلة كل خميس'}).waitFor();await page.getByRole('group',{name:'تصنيفات الألعاب'}).getByRole('button',{name:'سوالف'}).click();assert.equal(await cards(),2);await page.screenshot({path:output+'/venue-home-arabic.png',fullPage:true});
 await page.getByRole('button',{name:'Play now'}).or(page.getByRole('button',{name:'العب الحين'})).click();
 {const ctx2=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});await ctx2.addCookies([{name:'pc-venue-'+loc2,value:raw2,url:origin+'/api/venue/harbour-menu',httpOnly:true,sameSite:'Strict'}]);const p2=await ctx2.newPage();p2.on('pageerror',e=>errors.push(e.message));await p2.goto(origin+'/venue/harbour-menu');
  await p2.locator('#vs-phones').waitFor();assert.deepEqual(await p2.locator('.venue-section h2').allInnerTexts(),['Everyone on their phones','Pass the phone','Grab a pen']);
  assert.equal(await p2.locator('.game-card').count(),8+2,'eight phone and spoken games plus the two paper games');assert.equal(await p2.locator('section[aria-labelledby=vs-phones] .game-card').count(),1);assert.ok(await p2.getByRole('heading',{name:'Table Vote'}).first().isVisible());
  const more=p2.getByRole('button',{name:/More games \(5\)/});await more.click();assert.equal(await p2.locator('section[aria-labelledby=vs-more] .game-card').count(),5,'the five other default games wait under More games');assert.equal(await p2.getByRole('heading',{name:'Take a Side'}).count(),0,'Take a Side is not offered');
  await p2.locator('.game-card').filter({hasText:'Buzzer Panic'}).first().getByRole('button',{name:/Open|Play|Buzzer Panic/}).last().click();
  await p2.getByRole('button',{name:/Everyone ready/}).click();
  assert.equal(await p2.getByRole('timer',{name:'Time left'}).count(),0,'no big timer until the timer starts');
  await p2.getByRole('button',{name:'Start timer'}).click();
  {const big=p2.getByRole('timer',{name:'Time left'});await big.waitFor();const digits=big.locator('.big-timer-digits');assert.match(await digits.innerText(),/^\d+$/,'big countdown shows seconds');
   const size=await digits.evaluate(el=>parseFloat(getComputedStyle(el).fontSize));assert.ok(size>=110,'digits are table-sized: '+size);
   const box=(await big.boundingBox())!;assert.ok(box.width>=389&&box.height>=843,'full screen: '+JSON.stringify(box));
   await p2.screenshot({path:output+'/big-timer.png'});await big.getByRole('button',{name:'Hide the big timer'}).click();assert.equal(await p2.getByRole('timer',{name:'Time left'}).count(),0,'the big timer can be hidden')}
  {const roundCalls:string[]=[];p2.on('request',r=>{if(/\/runs\/[^/]+\/rounds$/.test(r.url()))roundCalls.push(r.postData()||'')});
   await p2.getByRole('button',{name:'Next round'}).click();await p2.waitForTimeout(800);assert.deepEqual(roundCalls,['{"rounds":1}'],'finishing round one reports one round played, with no player data')}
  await p2.screenshot({path:output+'/venue-cafe-menu.png',fullPage:true});assert.equal(await p2.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false)}
 assert.deepEqual(errors,[]);console.log('PASS: venue homepage promo, featured game, tenant categories, Arabic labels and mobile fit. Screenshots: '+output);
}finally{await browser?.close();if(server)await new Promise<void>(r=>server!.close(()=>r()));await pool.end();await master.query('DROP SCHEMA '+schema+' CASCADE');await master.end()}
