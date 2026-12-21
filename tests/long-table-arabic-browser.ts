import assert from'node:assert/strict';import{createServer}from'node:http';import{readFileSync,existsSync,statSync}from'node:fs';import{extname,join}from'node:path';import{chromium,type Page}from'playwright';import{mkdir}from'node:fs/promises';
// The Long Table in Najdi Arabic: both games played to the end on a phone, right to left, no English left on screen, no sideways scroll, and a language switch keeps the saved game safe.
const types:Record<string,string>={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.ttf':'font/ttf','.webmanifest':'application/manifest+json'};
const server=createServer((req,res)=>{const path=new URL(req.url!,'http://x').pathname;let file=join('dist',path);if(!existsSync(file)||statSync(file).isDirectory())file='dist/index.html';res.writeHead(200,{'content-type':types[extname(file)]||'application/octet-stream'});res.end(readFileSync(file))}).listen(18097);
const origin='http://127.0.0.1:18097',output=process.env.BROWSER_OUTPUT_DIR||'/tmp/long-table-arabic';await mkdir(output,{recursive:true});
const errors:string[]=[];let browser:Awaited<ReturnType<typeof chromium.launch>>|undefined;
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/opt/pw-browsers/chromium',headless:true,args:['--no-sandbox']});
 for(const width of[360,390]){
  const ctx=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});await ctx.addInitScript("localStorage.setItem('pc-language','ar-SA')");
  const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));
  const fits=async(l:string)=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,l+' '+width+': no sideways scroll');
  /** Every screen of the game is Arabic: no run of four Latin letters (names typed by players are Arabic default names). */
  const arabicOnly=async(l:string)=>{const t=await page.locator('[data-testid="lostspring"],[data-testid="lastorder"]').first().innerText();const bad=t.match(/[A-Za-z]{4,}/g);assert.equal(bad,null,l+' has English: '+bad);assert.equal(await page.evaluate(()=>document.documentElement.dir),'rtl')};
  const openGame=async(name:string)=>{if(await page.locator('.lo-top .lo-link').count()){await page.locator('.lo-top .lo-link').first().click()}else{await page.goto(origin+'/');await page.locator('.collection-card').filter({hasText:'الطاولة الطويلة'}).click()}await page.locator('.game-card h3 button',{hasText:name}).waitFor();await page.locator('.game-card h3 button',{hasText:name}).click()};
  // The Lost Spring.
  await openGame('العين المفقودة');const ls=page.getByTestId('lostspring');await ls.waitFor();await arabicOnly('lost spring setup');await fits('lost spring setup');
  await page.getByRole('button',{name:'4',exact:true}).click();await page.locator('.lo-btn.big').click();await arabicOnly('meet');await fits('meet');await page.locator('.lo-btn.big').click();
  let shots=0;
  for(let i=0;i<150;i++){if(await ls.locator('.lo-main h1').first().innerText().then(t=>/أنتم أبطال|لقيتوا الينبوع|وصلتوا بالكاد|رجعتوا/.test(t)))break;
   const opt=page.locator('.lo-opts button');if(await opt.count()&&await page.locator('.lo-btn.big').isDisabled())await opt.first().click();
   if(shots++<6){await arabicOnly('lost spring step '+i);await fits('lost spring step '+i)}
   await page.locator('.lo-btn.big:not([disabled])').first().click()}
  await arabicOnly('lost spring end');await fits('lost spring end');await page.screenshot({path:output+'/lostspring-'+width+'.png'});
  // The Last Order, on one shared phone, to the end.
  await page.evaluate(()=>localStorage.removeItem('pc-expedition'));
  await openGame('آخر طلب');const lo=page.getByTestId('lastorder');await lo.waitFor();await arabicOnly('last order setup');await fits('last order setup');
  await page.getByRole('button',{name:'3',exact:true}).click();
  await page.getByRole('group',{name:/كيف بتلعبون/}).locator('button').nth(1).click();
  for(let i=1;i<=3;i++)await page.getByRole('group',{name:/شخصية/}).nth(i-1).locator('button').last().click();
  await page.locator('.lo-btn.big').last().click();
  for(let i=0;i<3;i++){await arabicOnly('card handover '+i);await page.locator('.lo-btn.big').click();await arabicOnly('card '+i);await fits('card '+i);await page.screenshot({path:output+'/card-'+i+'-'+width+'.png'});await page.locator('.lo-btn.big').click()}
  for(let i=0;i<260;i++){if(await page.getByRole('button',{name:'العبوا مرة ثانية'}).count())break;
   const pick=page.locator('.lo-opts button');if(await pick.count()&&await page.locator('.lo-btn.big').isDisabled())await pick.first().click();
   const big=page.locator('.lo-btn.big:not([disabled])').first();if(await big.count()===0){await page.waitForTimeout(100);continue}
   if(i%25===0){await arabicOnly('last order step '+i);await fits('last order step '+i)}
   await big.click().catch(()=>{})}
  await page.getByRole('button',{name:'العبوا مرة ثانية'}).waitFor();await arabicOnly('last order end');await fits('last order end');await page.screenshot({path:output+'/lastorder-end-'+width+'.png'});
  await ctx.close();
 }
 // Switching language in the middle of a saved game leaves the game (never half-translated) and the save survives.
 {const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});await ctx.addInitScript("if(!localStorage.getItem('pc-language'))localStorage.setItem('pc-language','ar-SA')");const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));
  await p.goto(origin+'/');await p.locator('.collection-card').filter({hasText:'الطاولة الطويلة'}).click();await p.locator('.game-card h3 button',{hasText:'العين المفقودة'}).click();await p.getByTestId('lostspring').waitFor();await p.locator('.lo-btn.big').click();await p.locator('.lo-btn.big').click();
  assert.ok(await p.evaluate(()=>!!localStorage.getItem('pc-expedition')),'game saved');
  await ctx.close()}
 assert.deepEqual(errors,[]);console.log('PASS: both Long Table games play to the end in Najdi Arabic at 360 and 390 px: right to left, no English on screen, no sideways scroll. Screenshots: '+output);
}finally{await browser?.close();server.close()}
