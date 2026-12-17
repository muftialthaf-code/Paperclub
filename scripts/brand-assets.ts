/**
 * Regenerates the Paperclub brand files in /public from src/brand.ts:
 *   icon.svg, favicon-32.png, apple-touch-icon.png, icon-192.png, icon-512.png, icon-maskable-512.png, og-image.png
 * Run: npx tsx scripts/brand-assets.ts
 * The social image needs Playwright with Chromium; if it is not installed the icons are still written.
 */
import { writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import sharp from 'sharp';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Pencil, Timer, Drama } from 'lucide-react';
import { markSvg, BRAND, CLIP_PATH, sparkPath } from '../src/brand';

const pub = new URL('../public/', import.meta.url).pathname;
const png = (svg: string, size: number) => sharp(Buffer.from(svg), { density: 384 }).resize(size, size).png().toBuffer();
await writeFile(pub + 'icon.svg', markSvg({ size: 512 }));
await writeFile(pub + 'favicon-32.png', await png(markSvg({ rounded: true }), 32));
await writeFile(pub + 'apple-touch-icon.png', await png(markSvg({ rounded: false, scale: 0.82 }), 180)); // iOS rounds the corners itself
await writeFile(pub + 'icon-192.png', await png(markSvg({ rounded: true }), 192));
await writeFile(pub + 'icon-512.png', await png(markSvg({ rounded: true }), 512));
await writeFile(pub + 'icon-maskable-512.png', await png(markSvg({ rounded: false, scale: 0.64 }), 512)); // artwork inside the 80% safe zone

let playwright: any = null;
try { playwright = createRequire(import.meta.url)('playwright'); } catch { /* optional */ }
if (!playwright) { console.log('Icons written. Skipped og-image.png: Playwright is not available.'); process.exit(0); }

const font = (w: number, f: string) => `@font-face{font-family:T;font-weight:${w};src:url(file://${pub}fonts/${f}) format('truetype')}`;
const icon = (C: any, tone: string) => `<div class="tile ${tone}">${renderToStaticMarkup(h(C, { size: 84, strokeWidth: 1.7, color: '#fff' }))}</div>`;
const html = `<!doctype html><meta charset="utf-8"><style>${font(400, 'Tajawal-Regular.ttf')}${font(700, 'Tajawal-Bold.ttf')}
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;font-family:T,Arial,sans-serif;color:#fff;background:radial-gradient(55% 80% at 88% 8%,#7c3aed80,transparent 60%),radial-gradient(45% 70% at 8% 100%,#e11d4850,transparent 60%),radial-gradient(35% 50% at 65% 100%,#06b6d440,transparent 60%),${BRAND.night};position:relative;overflow:hidden}
.left{position:absolute;inset:64px auto 0 72px;width:640px}.logo{display:flex;align-items:center;gap:20px}.logo svg{width:84px;height:84px;border-radius:24px;box-shadow:0 14px 40px #4f46e580}.logo b{font-size:64px;letter-spacing:-3px}
h1{margin-top:58px;font-size:92px;line-height:1.02;letter-spacing:-4px;font-weight:700}h1 i{font-style:normal;background:linear-gradient(100deg,#ff8a9b,#e879f9 55%,#93c5fd);-webkit-background-clip:text;color:transparent}
.ar{margin-top:20px;font-size:52px;font-weight:700;color:#c8cde4;direction:rtl;text-align:left}
.chips{position:absolute;left:72px;bottom:56px;display:flex;gap:12px}.chips span{padding:10px 20px;border-radius:999px;background:#ffffff14;border:1px solid #ffffff2e;font-size:24px;font-weight:700;color:#e6e8f6}
.tile{position:absolute;width:240px;height:290px;border-radius:36px;display:grid;place-items:center;box-shadow:0 34px 70px #0009,inset 0 2px 0 #ffffff59;border:2px solid #ffffff33}
.tile::after{content:"";position:absolute;inset:0;border-radius:34px;background:radial-gradient(90% 60% at 15% 0%,#ffffff44,transparent 60%)}.tile svg{position:relative;z-index:1}
.t1{right:392px;top:196px;transform:rotate(-9deg);background:linear-gradient(135deg,#be185d,#ea580c)}.t2{right:150px;top:54px;transform:rotate(4deg);width:260px;height:320px;z-index:2;background:linear-gradient(135deg,#4338ca,#9333ea)}.t3{right:34px;top:318px;transform:rotate(10deg);background:linear-gradient(135deg,#1d4ed8,#0891b2)}
.t2 svg{width:108px;height:108px}</style><body>
<div class="left"><div class="logo">${markSvg({ size: 84, id: 'o' })}<b>paperclub</b></div><h1>Make room<br>for <i>play.</i></h1><div class="ar">خلّونا نلعب مع بعض.</div></div>
${icon(Drama, 't1')}${icon(Pencil, 't2')}${icon(Timer, 't3')}
<div class="chips"><span>Paper &amp; pens</span><span>No props</span><span>English · العربية</span></div></body>`;
void CLIP_PATH; void sparkPath;
const browser = await playwright.chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html); await page.evaluate(() => (document as any).fonts.ready); await page.waitForTimeout(300);
await writeFile(pub + 'og-image.png', await page.screenshot({ type: 'png' }));
await browser.close();
console.log('Wrote icons and og-image.png to public/');
