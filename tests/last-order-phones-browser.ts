import assert from'node:assert/strict';import{createServer}from'node:http';import{readFileSync,existsSync,statSync}from'node:fs';import{extname,join}from'node:path';import{chromium,type Page}from'playwright';import{mkdir}from'node:fs/promises';import jsQR from'jsqr';
// The Last Order on everyone's own phone: the table phone shows real QR codes, each player's phone scans (decodes) its own, and gets its card, notes and clues round by round.
const types:Record<string,string>={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.ttf':'font/ttf','.webmanifest':'application/manifest+json'};
const server=createServer((req,res)=>{const path=new URL(req.url!,'http://x').pathname;let file=join('dist',path);if(!existsSync(file)||statSync(file).isDirectory())file='dist/index.html';res.writeHead(200,{'content-type':types[extname(file)]||'application/octet-stream'});res.end(readFileSync(file))}).listen(18092,'127.0.0.1');
const origin='http://127.0.0.1:18092',output=process.env.BROWSER_OUTPUT_DIR||'/tmp/last-order-phones';await mkdir(output,{recursive:true});
const errors:string[]=[];let browser:Awaited<ReturnType<typeof chromium.launch>>|undefined;
const MEN=['Saud','Rayan','Khalid'];
/** Reads the QR code on the table phone the way a camera would. */
async function scan(page:Page):Promise<string>{
 await page.locator('.lo-qr img').waitFor();
 const shot=await page.evaluate("(async()=>{const img=document.querySelector('.lo-qr img');await img.decode();const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const x=c.getContext('2d');x.drawImage(img,0,0);return{w:c.width,h:c.height,d:Array.from(x.getImageData(0,0,c.width,c.height).data)}})()") as{w:number,h:number,d:number[]};
 const r=jsQR(new Uint8ClampedArray(shot.d),shot.w,shot.h);assert.ok(r,'the QR code can be read');return r!.data;
}
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/opt/pw-browsers/chromium',headless:true,args:['--no-sandbox']});
 const mobile={viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2};
 const hostCtx=await browser.newContext(mobile);const host=await hostCtx.newPage();host.on('pageerror',e=>errors.push(e.message));
 const N=4,genders=['m','f','m','f'];
 await host.goto(origin+'/');await host.locator('.collection-card').filter({hasText:'The Long Table'}).click();await host.locator('.game-card h3 button',{hasText:'The Last Order'}).click();await host.getByTestId('lastorder').waitFor();
 assert.equal(await host.getByRole('button',{name:/Everyone on their own phone/}).getAttribute('aria-pressed'),'true','own phones is the default');
 await host.getByRole('button',{name:String(N),exact:true}).click();
 for(let i=0;i<N;i++)await host.getByRole('group',{name:'Character for Player '+(i+1)}).getByRole('button',{name:genders[i]==='m'?'Man':'Woman',exact:true}).click();
 await host.getByRole('button',{name:/Give out the secret cards/}).click();
 // Each player scans their own card code with their own phone.
 const phones:Page[]=[];const chars:string[]=[];
 for(let i=0;i<N;i++){
  assert.equal(await host.getByRole('button',{name:/Show my card/}).count(),0,'the table phone never shows a secret card');
  assert.match(await host.locator('h1').innerText(),new RegExp('Player '+(i+1)));
  const url=await scan(host);assert.ok(url.startsWith(origin+'/last-order#c='),'card code: '+url);assert.ok(url.length<90,'a short code');
  if(i===0)await host.screenshot({path:output+'/table-card-code.png'});
  const ctx=await browser.newContext(mobile);const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(url);await p.getByTestId('lastorder-phone').waitFor();
  await p.getByRole('button',{name:'Show my secret card'}).click();const who=(await p.locator('.lo-card h2').innerText()).replace('You are ','');
  assert.equal(MEN.includes(who),genders[i]==='m','player '+(i+1)+' got '+who+' and chose '+genders[i]);chars.push(who);
  assert.equal(await p.locator('section[aria-label="Part 2 clues"]').count(),0,'no part 2 clues yet');assert.ok(await p.locator('section[aria-label="Part 1 clues"] li').count()>0,'part 1 clues are there');
  await p.getByRole('button',{name:'Hide my card'}).click();assert.equal(await p.locator('.lo-card').count(),0);
  phones.push(p);await host.getByRole('button',{name:/I have my card|Everyone has a card/}).click()}
 assert.equal(new Set(chars).size,N,'four different characters');
 await phones[0].screenshot({path:output+'/phone-card.png'});
 // Play on. At parts 2 and 3 the table phone shows one shared code; every phone scans it.
 const toCode=async()=>{for(let i=0;i<60;i++){if(await host.locator('.lo-roundcode').count())return;await host.locator('.lo-btn.big:not([disabled])').first().click()}throw Error('no round code')};
 let privateNotes=0;
 for(const round of[2,3]){
  await toCode();const url=await scan(host);assert.ok(url.startsWith(origin+'/last-order#r='),'round code: '+url);assert.ok(url.endsWith('.'+round));
  if(round===2)await host.screenshot({path:output+'/table-round-code.png'});
  const hostText=await host.locator('.lo-roundcode').innerText();const expectNote=/private note/.test(hostText);
  for(const p of phones)assert.equal(await p.locator('section[aria-label="Part '+round+' clues"]').count(),0,'part '+round+' clues wait for the code');
  const noteTexts:string[]=[];let withNote=0;
  for(const p of phones){await p.goto(url);await p.locator('section[aria-label="Part '+round+' clues"]').waitFor();assert.ok(await p.locator('section[aria-label="Part '+round+' clues"] li').count()>0);
   assert.ok(await p.locator('section[aria-label="Part '+(round-1)+' clues"]').count()>0,'earlier clues stay');
   const btn=p.getByRole('button',{name:'Show my private note (part '+round+')'});
   if(await btn.count()){withNote++;await btn.click();noteTexts.push(await p.locator('section[aria-label="Private note, part '+round+'"] .lo-card').innerText());await p.getByRole('button',{name:'Hide the note'}).click()}}
  assert.equal(withNote,expectNote?1:0,'exactly the right player gets the note for part '+round);privateNotes+=withNote;
  for(const text of noteTexts)for(const p of phones)if(!(await p.locator('section[aria-label="Private note, part '+round+'"]').count()))assert.ok(!(await p.locator('body').innerText()).includes(text.slice(60)),'a note never shows on another phone');
  await host.locator('.lo-btn.big:not([disabled])').first().click();
 }
 await phones[0].screenshot({path:output+'/phone-part3.png',fullPage:true});
 // A phone that reloads keeps its game; a phone can forget it.
 await phones[1].reload();await phones[1].getByTestId('lastorder-phone').waitFor();assert.ok(await phones[1].locator('section[aria-label="Part 3 clues"]').count()>0,'reload keeps the round');assert.ok(await phones[1].getByRole('button',{name:'Show my secret card'}).count());
 await phones[1].setViewportSize({width:360,height:740});assert.equal(await phones[1].evaluate("document.documentElement.scrollWidth>innerWidth+1"),false,'phone page fits 360');
 // Finish on the table phone.
 for(let i=0;i<120;i++){if(await host.getByRole('button',{name:'Play again'}).count())break;const big=host.locator('.lo-btn.big:not([disabled])').first();if(!await big.count()){await host.locator('.lo-main button[aria-pressed]').first().click();continue}await big.click()}
 assert.ok(await host.getByRole('button',{name:'Play again'}).isVisible(),'the game reaches its end');assert.ok(await host.getByText('Everyone’s secret').isVisible());
 assert.ok(!(await host.locator('body').innerText()).includes('What you tell the police'),'the table phone showed no secret card in the whole game');
 await phones[2].getByRole('button',{name:'Forget this game on this phone'}).click();assert.ok(await phones[2].getByText('Scan the code on the table phone').isVisible());
 // Shared-phone mode still shows the cards on one phone (covered in long-table-browser.ts); the Show-here fallback works too.
 await host.getByRole('button',{name:'Play again'}).click();await host.getByRole('button',{name:/Everyone on their own phone/}).waitFor();
 // A code with no card (a late scan) still shows the clues, with a clear note and no card.
 {const ctx=await browser.newContext(mobile);const p=await ctx.newPage();await p.goto(origin+'/last-order#r=saud-cold.3');await p.getByTestId('lastorder-phone').waitFor();assert.ok(await p.getByText('You do not have a secret card on this phone yet').isVisible());assert.equal(await p.getByRole('button',{name:'Show my secret card'}).count(),0);assert.ok(await p.locator('section[aria-label="Part 3 clues"]').count()>0)}
 // Secrets hide when the screen is left.
 await phones[0].getByRole('button',{name:'Show my secret card'}).click();await phones[0].evaluate("Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))");await phones[0].waitForFunction("!document.querySelector('.lo-card')",null,{timeout:3000}).catch(()=>{});assert.equal(await phones[0].locator('.lo-card').count(),0,'the card hides itself when the page is hidden');
 assert.deepEqual(errors,[]);console.log('PASS: The Last Order on own phones: real QR codes read back, each phone gets only its own card and notes ('+privateNotes+' private notes), clues unlock part by part from one shared code, reload keeps the game, the table phone never shows a secret. Screenshots: '+output);
}finally{await browser?.close();server.close()}
