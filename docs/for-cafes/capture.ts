// Retakes the brochure screenshots from the real app with a sample café. Needs a dedicated TEST_DATABASE_URL and a built dist/.
import{Pool}from'pg';import{serve}from'@hono/node-server';import{serveStatic}from'@hono/node-server/serve-static';import{chromium,type Page}from'playwright';import{createHash}from'node:crypto';import{readFile}from'node:fs/promises';
import{createApp}from'../../server/railway/app';import{createAuth}from'../../server/railway/auth';import{migrate,migrateAuth}from'../../server/railway/migrate';import{blankBrand}from'../../server/railway/business/core';
const connectionString=process.env.TEST_DATABASE_URL;if(!connectionString)throw Error('A dedicated TEST_DATABASE_URL is required');
const master=new Pool({connectionString}),schema='shots_'+crypto.randomUUID().replaceAll('-','');await master.query('CREATE SCHEMA '+schema);const pool=new Pool({connectionString,options:'-c search_path='+schema,max:5});
const origin='http://127.0.0.1:'+(process.env.ONLY==='ar'?18096:18095),c={origin,secret:'brochure-fixture-only-secret-with-more-than-32-chars',databaseUrl:connectionString,smtpPort:465,production:false,emailFrom:'test@example.test',resendKey:'injected-test-mail-only'};
const auth=createAuth(pool,c,async()=>{}),app=createApp(pool,c,auth);app.use('*',serveStatic({root:'./dist'}));app.get('*',serveStatic({path:'./dist/index.html'}));
await migrate(pool,'db/postgres');await migrateAuth(pool,auth);const server=serve({overrideGlobalObjects:false,fetch:app.fetch,hostname:'127.0.0.1',port:Number(origin.split(':')[2])});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/opt/pw-browsers/chromium',headless:true,args:['--no-sandbox']});
try{
 const biz=crypto.randomUUID(),loc=crypto.randomUUID(),code=crypto.randomUUID(),logoId=crypto.randomUUID();
 await pool.query("INSERT INTO businesses(id,name,status,contact_email) VALUES ($1,'Harbour Café','active','host@example.test')",[biz]);
 await pool.query('INSERT INTO venue_assets(id,business_id,content) VALUES ($1,$2,$3)',[logoId,biz,await readFile('docs/for-cafes/sample-logo.png')]);
 const brand={...blankBrand('Harbour Café'),logoId,menu:[{kind:'drink',en:'Karak tea',ar:'شاي كرك'},{kind:'drink',en:'Spanish latte',ar:'سبانش لاتيه'},{kind:'dessert',en:'Date cake',ar:'كيكة التمر'},{kind:'dessert',en:'Kunafa',ar:'كنافة'}]};
 await pool.query("INSERT INTO venue_locations(id,business_id,slug,name,status,draft,published,rotation_anchor) VALUES ($1,$2,'harbour','Harbour','active',$3,$3,NOW())",[loc,biz,JSON.stringify(brand)]);
 await pool.query("INSERT INTO venue_daily_codes(id,location_id,starts_at,expires_at,verifier,ciphertext) VALUES ($1,$2,NOW()-INTERVAL '1 hour',NOW()+INTERVAL '23 hours','x','x')",[code,loc]);
 const phone=async(lang:string,guest=true)=>{const x=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2,reducedMotion:'reduce'});await x.addInitScript(l=>localStorage.setItem('pc-language',l==='ar'?'ar-SA':'en'),lang);
  if(guest){const raw=crypto.randomUUID();await pool.query("INSERT INTO venue_guest_sessions(id,location_id,token_hash,code_id,expires_at) VALUES ($1,$2,$3,$4,NOW()+INTERVAL '2 hours')",[crypto.randomUUID(),loc,createHash('sha256').update(raw).digest('hex'),code]);await x.addCookies([{name:'pc-venue-'+loc,value:raw,url:origin+'/api/venue/harbour',httpOnly:true,sameSite:'Strict'}])}
  x.setDefaultTimeout(12000);return x.newPage()};
 for(const[lang,out,names]of([['en','docs/for-cafes/',['Noura','Faisal','Sara']],['ar','docs/for-cafes/ar/',['نورة','فيصل','سارة']]]as const).filter(x=>!process.env.ONLY||x[0]===process.env.ONLY)){
  const T=lang==='ar';
  // Crop out the site's own bars so the small brochure pictures show the branded content.
  const shot=async(p:Page,name:string,height:number)=>{await p.addStyleTag({content:'.language-toggle,.site-header,.venue-session-actions,.venue-privacy,nav{display:none!important}*{animation:none!important;transition:none!important}'});
   await p.evaluate(()=>{for(const e of document.querySelectorAll<HTMLElement>('body *')){const f=getComputedStyle(e).position;if(f==='fixed'||f==='sticky')e.style.display='none'}const h=[...document.querySelectorAll<HTMLElement>('h1')].find(e=>/one more round|جولة/.test(e.textContent||'')&&!e.closest('.table-vote'));if(h)for(const e of[h.previousElementSibling,h,h.nextElementSibling]as HTMLElement[])if(e&&/^(SPAN|H1|P)$/.test(e.tagName))e.style.display='none'});
   await p.waitForTimeout(400);const box=await p.locator('.table-vote').boundingBox({timeout:500}).catch(()=>null),y=box?Math.max(0,box.y+await p.evaluate(()=>scrollY)-14):44;await p.screenshot({path:out+name+'.png',fullPage:true,clip:{x:0,y,width:390,height}})};
  const e=await phone(lang,false);await e.goto(origin+'/venue/harbour');await e.locator('input').first().waitFor();await e.locator('input').first().fill('483912');await shot(e,'entry',606);
  const[h,...g]=await Promise.all(names.map(()=>phone(lang)));await h.goto(origin+'/venue/harbour');const vote=h.getByRole('button',{name:T?'تصويت الطاولة':'Table Vote',exact:true});await vote.waitFor();await shot(h,'menu',1230);
  await vote.click();await h.locator('input').first().fill(names[0]);await h.getByRole('button',{name:T?/^تفضل وش/:'Split the Table',exact:!T}).click();
  const room=(await h.locator('.table-vote-code').innerText()).trim();await h.locator('.table-vote-qr').waitFor();
  for(const[i,p]of g.entries()){await p.goto(origin+'/venue/harbour?room='+room);await p.locator('input').first().fill(names[i+1]);await p.getByRole('button',{name:T?'انضم لهالطاولة':'Join this table'}).click();await h.getByText(names[i+1]).first().waitFor()}
  await shot(h,'lobby',740);await h.getByRole('button',{name:T?/^ابدأ/:'Start first round'}).click();
  const o=(p:Page)=>p.locator('.table-vote-options button');await o(g[0]).nth(1).waitFor();await o(h).nth(0).click();await o(g[0]).nth(1).click();await o(g[1]).nth(1).click();await h.getByText('3/3').waitFor();await shot(g[0],'vote',490);
  await h.getByRole('button',{name:T?'اكشف النتيجة':'Reveal results'}).click();await g[0].locator('.table-vote-names li').nth(2).waitFor({timeout:12000});await shot(g[0],'result',770);
 }
 console.log('done');
}finally{await browser.close();await new Promise<void>(r=>server.close(()=>r()));await pool.end();await master.query('DROP SCHEMA '+schema+' CASCADE');await master.end()}
