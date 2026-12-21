import{chromium}from'playwright';import{pathToFileURL}from'node:url';import{dirname,join}from'node:path';import{fileURLToPath}from'node:url';
const d=dirname(fileURLToPath(import.meta.url));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/opt/pw-browsers/chromium',headless:true,args:['--no-sandbox']});
const p=await b.newPage();await p.goto(pathToFileURL(join(d,'ar','index.html')).href);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);
await p.pdf({path:join(d,'..','Paperclub-for-Cafes-AR.pdf'),format:'A4',printBackground:true,preferCSSPageSize:true});await b.close();
