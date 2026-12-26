import assert from'node:assert/strict';import{Pool}from'pg';import{serve}from'@hono/node-server';import{serveStatic}from'@hono/node-server/serve-static';import{chromium}from'playwright';import{mkdir}from'node:fs/promises';import{createHash}from'node:crypto';import sharp from'sharp';
import{createApp}from'../server/railway/app';import{createAuth,type Mail}from'../server/railway/auth';import{migrate,migrateAuth}from'../server/railway/migrate';import{blankBrand}from'../server/railway/business/core';
const connectionString=process.env.TEST_DATABASE_URL;if(!connectionString)throw Error('A dedicated TEST_DATABASE_URL is required');
const master=new Pool({connectionString}),schema='vote_'+crypto.randomUUID().replaceAll('-','');await master.query('CREATE SCHEMA '+schema);const pool=new Pool({connectionString,options:'-c search_path='+schema,max:5});
const origin='http://127.0.0.1:18084',mail:Mail[]=[];const c={origin,secret:'table-vote-fixture-only-secret-with-more-than-32-chars',databaseUrl:connectionString,smtpPort:465,production:false,emailFrom:'test@example.test',resendKey:'injected-test-mail-only'};
const auth=createAuth(pool,c,async m=>{mail.push(m)}),app=createApp(pool,c,auth);app.use('*',serveStatic({root:'./dist'}));app.get('*',serveStatic({path:'./dist/index.html'}));
let server:ReturnType<typeof serve>|undefined,browser:Awaited<ReturnType<typeof chromium.launch>>|undefined;const output=process.env.BROWSER_OUTPUT_DIR||'/tmp/table-vote';await mkdir(output,{recursive:true});
try{
 await migrate(pool,'db/postgres');await migrateAuth(pool,auth);server=serve({overrideGlobalObjects:false,fetch:app.fetch,hostname:'127.0.0.1',port:18084});
 const businessId=crypto.randomUUID(),locationId=crypto.randomUUID(),codeId=crypto.randomUUID(),sessionId=crypto.randomUUID();
 const logoId=crypto.randomUUID();await pool.query("INSERT INTO businesses(id,name,status,contact_email) VALUES ($1,'Harbour Café','active','host@example.test')",[businessId]);await pool.query('INSERT INTO venue_assets(id,business_id,content) VALUES ($1,$2,$3)',[logoId,businessId,await sharp({create:{width:240,height:90,channels:4,background:'#bc4d3a'}}).png().toBuffer()]);
 const brand={...blankBrand('Harbour Café'),logoId,menu:[{kind:'drink',en:'Karak tea',ar:'شاي كرك'},{kind:'dessert',en:'Date cake',ar:'كيكة التمر'},...['Purple berry latte','Red velvet mocha','Marshmallow hot chocolate','Halloumi croissant','Spicy chicken toastie','Strawberry kunafa'].map(en=>({kind:'food' as const,en,ar:''}))],games:['vote','np-yesno'],categories:[]};

 await pool.query("INSERT INTO venue_locations(id,business_id,slug,name,status,draft,published,rotation_anchor) VALUES ($1,$2,'harbour-vote','Harbour','active',$3,$3,NOW())",[locationId,businessId,JSON.stringify(brand)]);
 await pool.query("INSERT INTO venue_daily_codes(id,location_id,starts_at,expires_at,verifier,ciphertext) VALUES ($1,$2,NOW()-INTERVAL '1 hour',NOW()+INTERVAL '23 hours','x','x')",[codeId,locationId]);
 const raw2='second-guest-token-for-browser-test';await pool.query('INSERT INTO venue_guest_sessions(id,location_id,token_hash,code_id,expires_at) VALUES ($1,$2,$3,$4,NOW()+INTERVAL \'2 hours\')',[crypto.randomUUID(),locationId,createHash('sha256').update(raw2).digest('hex'),codeId]);const raw='guest-token-for-browser-test';await pool.query('INSERT INTO venue_guest_sessions(id,location_id,token_hash,code_id,expires_at) VALUES ($1,$2,$3,$4,NOW()+INTERVAL \'2 hours\')',[sessionId,locationId,createHash('sha256').update(raw).digest('hex'),codeId]);
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/opt/pw-browsers/chromium',headless:true,args:['--no-sandbox']});const errors:string[]=[];
 const jsqr=await import('jsqr' as string).then(m=>m.default||m).catch(()=>null);
 const phone=async(token:string,path='/venue/harbour-vote',motion:'reduce'|'no-preference'='reduce')=>{const context=await browser!.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2,reducedMotion:motion});await context.addCookies([{name:'pc-venue-'+locationId,value:token,url:origin+'/api/venue/harbour-vote',httpOnly:true,sameSite:'Strict'}]);const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(origin+path);if(!path.includes('room='))await page.getByRole('button',{name:'Table Vote',exact:true}).click();return page};
 const host=await phone(raw),guest=await phone(raw2,'/venue/harbour-vote','no-preference');
 // Host a Split the Table table, show the QR, join by scanning (the room URL pre-fills the code).
 await host.getByLabel('Your name').fill('Host');await host.getByRole('button',{name:'Split the Table',exact:true}).click();
 const code=(await host.locator('.table-vote-code').innerText()).trim();assert.match(code,/^\d{4}$/);
 const qr=host.locator('.table-vote-qr');await qr.waitFor();
 if(jsqr){const png=await qr.screenshot();const{data,info}=await sharp(png).ensureAlpha().raw().toBuffer({resolveWithObject:true});assert.equal(jsqr(new Uint8ClampedArray(data),info.width,info.height)?.data,origin+'/venue/harbour-vote?room='+code,'the lobby QR decodes to the venue URL with the room code')}else console.log('NOTE: jsqr missing; QR not decoded');
 await guest.close();const guest2=await phone(raw2,'/venue/harbour-vote?room='+code,'no-preference');
 await guest2.getByText('Joining table').waitFor();await guest2.getByLabel('Your name').fill('Amal');await guest2.getByRole('button',{name:'Join this table'}).click();
 await host.getByText('Amal').first().waitFor();await guest2.getByRole('heading',{name:'Scan to join'}).waitFor();
 await host.getByRole('button',{name:'Start first round'}).click();
 const options=guest2.locator('.table-vote-options button');await options.first().waitFor();assert.equal(await options.count(),2);
 await host.locator('.table-vote-options button').first().click();await options.first().click();await host.getByText('2/2 voted').waitFor();
 await host.getByRole('button',{name:'Reveal results'}).click();
 await guest2.getByRole('timer').waitFor();assert.ok(/[123]/.test(await guest2.getByRole('timer').innerText()),'a count-in is shown before the reveal');
 await guest2.locator('.table-vote-names li').nth(1).waitFor({timeout:9000});
 await guest2.getByText('The majority gets a point.').waitFor();assert.deepEqual(await guest2.locator('.table-vote-names li').allInnerTexts().then(v=>v.sort()),['Amal','Host']);
 assert.equal(await guest2.locator('.score-row b').allInnerTexts().then(v=>v.sort().join(',')),'1,1');
 await host.screenshot({path:output+'/table-vote-host.png',fullPage:true});
 await host.getByRole('button',{name:'Finish game'}).click();await guest2.getByRole('heading',{name:'Thanks for playing'}).waitFor();
 await host.getByRole('button',{name:'Back to games'}).click();await guest2.getByRole('button',{name:'Back to games'}).click();
 const lobby=async(label:string)=>{await host.getByRole('button',{name:'Table Vote',exact:true}).click();await host.getByLabel('Your name').fill('Host');await host.getByRole('button',{name:label,exact:true}).click();const c=(await host.locator('.table-vote-code').innerText()).trim();await guest2.getByRole('button',{name:'Table Vote',exact:true}).click();await guest2.getByLabel('Your name').fill('Amal');await guest2.getByLabel('Four-digit code').fill(c);await guest2.getByRole('button',{name:'Join',exact:true}).click();await host.getByText('Amal').first().waitFor()};
 // Hot Takes: agree / disagree with names and no points.
 await lobby('Hot Takes');await host.getByRole('button',{name:'Start first round'}).click();await guest2.getByRole('button',{name:'Agree',exact:true}).click();await host.getByRole('button',{name:'Disagree',exact:true}).click();await host.getByText('2/2 voted').waitFor();await host.getByRole('button',{name:'Reveal results'}).click();
 await host.getByText('Agree',{exact:true}).waitFor({timeout:9000});await host.locator('.table-vote-names li').nth(1).waitFor({timeout:9000});assert.equal(await host.locator('.score-panel').count(),0,'Hot Takes has no scoreboard');
 await host.getByRole('button',{name:'Leave table'}).click();await guest2.getByRole('button',{name:'Back to games'}).or(guest2.getByRole('button',{name:'Leave table'})).click();
 // Guess the Majority: one point for a correct prediction.
 await lobby('Guess the Majority');await host.getByRole('button',{name:'Start first round'}).click();const hostOpts=host.locator('.table-vote-options button'),guestOpts=guest2.locator('.table-vote-options button');await guestOpts.first().waitFor();
 await hostOpts.first().click();await host.locator('.table-vote-levels button').first().click();await guestOpts.first().click();await guest2.locator('.table-vote-levels button').nth(1).click();await host.getByText('2/2 voted').waitFor();await host.getByRole('button',{name:'Reveal results'}).click();
 await host.getByText(/Right on the majority: Host/).waitFor({timeout:9000});assert.equal(await host.locator('.score-row').filter({hasText:'Host'}).locator('b').innerText(),'1');assert.equal(await host.locator('.score-row').filter({hasText:'Amal'}).locator('b').innerText(),'0');
 await host.getByRole('button',{name:'Leave table'}).click();await guest2.getByRole('button',{name:'Back to games'}).or(guest2.getByRole('button',{name:'Leave table'})).click();
 // Menu Vote: the host picks two of the venue's own items.
 await lobby('Menu Vote');for(const sel of['.table-vote-qr','.table-vote-code','.table-vote-menu button:last-child']){const x=(await host.locator(sel).last().boundingBox())!;assert.ok(x.x>=0&&x.x+x.width<=390,'a long menu keeps '+sel+' on the phone screen: '+JSON.stringify(x))}await host.getByRole('button',{name:'Karak tea',exact:true}).click();await host.getByRole('button',{name:'Date cake',exact:true}).click();await host.getByRole('button',{name:'Start first round'}).click();
 await guest2.getByRole('button',{name:'Karak tea',exact:true}).waitFor();await guest2.getByRole('button',{name:'Date cake',exact:true}).waitFor();
 await guest2.getByRole('button',{name:'Karak tea',exact:true}).click();await host.getByRole('button',{name:'Karak tea',exact:true}).click();await host.getByText('2/2 voted').waitFor();await host.getByRole('button',{name:'Reveal results'}).click();await host.getByText('The majority gets a point.').waitFor({timeout:9000});
 assert.equal(await host.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,'fits mobile width');
 assert.deepEqual(errors,[]);console.log('PASS: QR join, count-in reveal with names, Split the Table, Hot Takes, Guess the Majority and Menu Vote on two phones. Screenshots: '+output);
}finally{await browser?.close();if(server)await new Promise<void>(r=>server!.close(()=>r()));await pool.end();await master.query('DROP SCHEMA '+schema+' CASCADE');await master.end()}
