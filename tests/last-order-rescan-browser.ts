import assert from'node:assert/strict';import{createServer}from'node:http';import{readFileSync,existsSync,statSync}from'node:fs';import{extname,join}from'node:path';import{chromium,type Page}from'playwright';import{mkdir}from'node:fs/promises';import jsQR from'jsqr';
// The Last Order on everyone's own phone: the table phone shows real QR codes, each player's phone scans (decodes) its own, and gets its card, notes and clues round by round.
const types:Record<string,string>={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.ttf':'font/ttf','.webmanifest':'application/manifest+json'};
const server=createServer((req,res)=>{const path=new URL(req.url!,'http://x').pathname;let file=join('dist',path);if(!existsSync(file)||statSync(file).isDirectory())file='dist/index.html';res.writeHead(200,{'content-type':types[extname(file)]||'application/octet-stream'});res.end(readFileSync(file))}).listen(18093,'127.0.0.1');
const origin='http://127.0.0.1:18093',output=process.env.BROWSER_OUTPUT_DIR||'/tmp/last-order-rescan';await mkdir(output,{recursive:true});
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
 const host=await(await browser.newContext(mobile)).newPage();host.on('pageerror',e=>errors.push(e.message));
 const open=async()=>{const p=await(await browser.newContext(mobile)).newPage();p.on('pageerror',e=>errors.push(e.message));return p};
 await host.goto(origin+'/');await host.locator('.collection-card').filter({hasText:'The Long Table'}).click();await host.locator('.game-card h3 button',{hasText:'The Last Order'}).click();await host.getByTestId('lastorder').waitFor();
 await host.getByRole('button',{name:'3',exact:true}).click();for(let i=1;i<=3;i++)await host.getByRole('group',{name:'Character for Player '+i}).getByRole('button',{name:'Either',exact:true}).click();await host.getByRole('button',{name:/Give out the secret cards/}).click();
 // Card 1 on phone A.
 await host.getByText('Your phone will say “Card 1”').waitFor();assert.equal(await host.getByRole('button',{name:/Show the previous player/}).count(),0,'no previous player at card 1');assert.ok(await host.getByRole('button',{name:/Change the players/}).isVisible(),'card 1 can go back to setup');
 const url0=await scan(host);assert.match(url0,/\.[a-z]+\.1$/,'the code carries seat 1');
 const A=await open();await A.goto(url0);await A.getByRole('button',{name:'Show my secret card'}).click();const charA=(await A.locator('.lo-card h2').innerText());assert.ok(await A.getByText('YOUR PHONE · CARD 1').isVisible(),'the phone says Card 1');await A.getByRole('button',{name:'Hide my card'}).click();
 await host.getByRole('button',{name:/I have my card/}).click();
 // Card 2: phone B scans the wrong code (card 1 again), the table sees two phones saying "Card 1".
 await host.getByText('Your phone will say “Card 2”').waitFor();const url1=await scan(host);assert.match(url1,/\.2$/);assert.notEqual(url0,url1);
 const B=await open();await B.goto(url0);await B.getByRole('button',{name:'Show my secret card'}).click();assert.equal(await B.locator('.lo-card h2').innerText(),charA,'the wrong scan really gives the same card');assert.ok(await B.getByText('YOUR PHONE · CARD 1').isVisible(),'both phones say Card 1, so the table can see the mistake');
 // B says "this is not my card", then scans the right code.
 await B.getByRole('button',{name:'This is not my card. Scan again'}).click();assert.equal(await B.getByRole('button',{name:'Show my secret card'}).count(),0);assert.ok(await B.getByText('You do not have a secret card on this phone yet').isVisible());
 await B.goto(url1);await B.getByRole('button',{name:'Show my secret card'}).click();const charB=await B.locator('.lo-card h2').innerText();assert.notEqual(charB,charA,'now two different cards');assert.ok(await B.getByText('YOUR PHONE · CARD 2').isVisible());await B.getByRole('button',{name:'Hide my card'}).click();
 // Going back on the table phone shows the earlier code again.
 await host.getByRole('button',{name:/Show the previous player/}).click();await host.getByText('Your phone will say “Card 1”').waitFor();assert.equal(await scan(host),url0,'the previous code is shown again');
 await host.getByRole('button',{name:/I have my card/}).click();await host.getByText('Your phone will say “Card 2”').waitFor();assert.equal(await scan(host),url1);
 // A scan of a different card on a phone that already has one asks first.
 await A.goto(url1);await A.getByRole('heading',{name:'Use this new card?'}).waitFor();await A.getByRole('button',{name:'No, keep the card I have'}).click();await A.getByRole('button',{name:'Show my secret card'}).click();assert.equal(await A.locator('.lo-card h2').innerText(),charA,'keeping leaves the card alone');await A.getByRole('button',{name:'Hide my card'}).click();
 await A.goto(url1);await A.getByRole('heading',{name:'Use this new card?'}).waitFor();await A.reload();await A.getByRole('heading',{name:'Use this new card?'}).waitFor();
 await A.getByRole('button',{name:/Yes, replace it/}).click();await A.getByRole('button',{name:'Show my secret card'}).click();assert.equal(await A.locator('.lo-card h2').innerText(),charB,'replacing swaps the card');await A.getByRole('button',{name:'Hide my card'}).click();
 // Card 3 and into play.
 await host.getByRole('button',{name:/I have my card/}).click();await host.getByText('Your phone will say “Card 3”').waitFor();await host.getByRole('button',{name:/Everyone has a card/}).click();
 // Play: no Back on the first step, Back after it.
 await host.locator('.lo-btn.big').first().waitFor();assert.equal(await host.getByRole('button',{name:'← Back'}).count(),0,'no Back on the first step');const title0=await host.locator('h1').first().innerText();
 await host.locator('.lo-btn.big:not([disabled])').first().click();await host.getByRole('button',{name:'← Back'}).click();assert.equal(await host.locator('h1').first().innerText(),title0,'Back returns to the first step');
 // Card codes can be shown again during the game, and the game can be restarted.
 await host.getByRole('button',{name:'Pause'}).click();await host.getByRole('button',{name:'Player 2',exact:true}).click();assert.equal(await host.getByRole('dialog',{name:'Card code'}).locator('img').count(),1);
 {const shot=await host.evaluate("(async()=>{const img=document.querySelector('[aria-label=\"Card code\"] img');await img.decode();const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const x=c.getContext('2d');x.drawImage(img,0,0);return{w:c.width,h:c.height,d:Array.from(x.getImageData(0,0,c.width,c.height).data)}})()") as{w:number,h:number,d:number[]};const r=jsQR(new Uint8ClampedArray(shot.d),shot.w,shot.h);assert.equal(r?.data,url1,'the card code for Player 2 is shown again')}
 await host.getByRole('button',{name:'Done'}).click();
 await host.getByRole('button',{name:'Start over'}).click();await host.getByRole('button',{name:'No, keep playing'}).click();assert.ok(await host.getByRole('button',{name:'Start over'}).isVisible(),'No keeps the game');
 await host.getByRole('button',{name:'Start over'}).click();await host.getByRole('button',{name:'Yes, start over'}).click();await host.getByRole('heading',{name:'How will you play?'}).waitFor();
 // The change-players link from card 1 also lands on setup.
 for(let i=1;i<=3;i++)await host.getByRole('group',{name:'Character for Player '+i}).getByRole('button',{name:'Either',exact:true}).click();await host.getByRole('button',{name:/Give out the secret cards/}).click();await host.getByRole('button',{name:/Change the players/}).click();await host.getByRole('heading',{name:'How many players?'}).waitFor();
 assert.deepEqual(errors,[]);console.log('PASS: wrong or doubled card scans can be fixed: Back to the earlier code, seat numbers, "not my card", ask-before-replace, card codes during play, Back between steps, Start over.');
}finally{await browser?.close();server.close()}
