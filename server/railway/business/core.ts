import {createHash,createHmac,randomBytes,timingSafeEqual,createCipheriv,createDecipheriv} from 'node:crypto';
import type {VenueBrand} from '../../../src/business/types';
import {games} from '../../../src/engine';
import {CAFE_DEFAULT_GAMES} from '../../../src/business/cafePicks';
import {MENU_KINDS,startsWithLongGames,venueTypeOf,type MenuKind,type VenueType} from '../../../src/business/venueType';
export {venueTypeOf};
export class BusinessError extends Error {constructor(public status:number,public code:string){super(code)}}
export const fail=(status:number,code:string):never=>{throw new BusinessError(status,code)};
export const hash=(s:string)=>createHash('sha256').update(s).digest('hex');
export const token=()=>randomBytes(32).toString('base64url');
export const identifier=(v:unknown)=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(v)?v:fail(400,'invalid_identifier');
export function text(v:unknown,max=80){if(typeof v!=='string')return fail(400,'invalid_field');const s=v.normalize('NFC').trim();if(!s||s.length>max||/[\u0000-\u001f\u007f]/.test(s))return fail(400,'invalid_field');return s}
export const email=(v:unknown)=>{const s=text(v,254).toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s))return fail(400,'invalid_email');return s};
export const iso=(value:Date|string)=>new Date(value).toISOString();
export const blankBrand=(name:string,type:VenueType='cafe'):VenueBrand=>({displayName:name,welcomeEn:'Make room for a little play.',welcomeAr:'حيّاكم، خلّونا نلعب مع بعض.',primary:'#24365b',background:'#faf9f6',logoId:null,games:[...CAFE_DEFAULT_GAMES,...(startsWithLongGames(type)?['lastorder','lostspring']:[])],paper:false});
function luminance(hex:string){const rgb=hex.slice(1).match(/../g)!.map(n=>parseInt(n,16)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]}

function rgbToHsl(r:number,g:number,b:number){r/=255;g/=255;b/=255;const max=Math.max(r,g,b),min=Math.min(r,g,b),l=(max+min)/2;let h=0,sat=0;if(max!==min){const d=max-min;sat=l>.5?d/(2-max-min):d/(max+min);h=max===r?((g-b)/d+(g<b?6:0)):max===g?(b-r)/d+2:(r-g)/d+4;h*=60}return[h,sat,l]}
function hslToHex(h:number,s:number,l:number){const f=(n:number)=>{const k=(n+h/30)%12,a=s*Math.min(l,1-l);return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1))))};return'#'+[f(0),f(8),f(4)].map(v=>v.toString(16).padStart(2,'0')).join('')}
const hexLuminance=(hex:string)=>luminance(hex);
const contrastOk=(primary:string,background:string)=>{const a=hexLuminance(primary),b=hexLuminance(background);return luminance(background)>=.7&&(Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5&&1.05/(a+.05)>=4.5};
/**
 * Choose a readable brand colour and a soft matching background from the pixels of an uploaded logo (RGBA, row after row).
 * Prefers the most common saturated hue; falls back to the darkest common neutral. The result always satisfies the same contrast rules as `brand()`.
 */
export function paletteFromPixels(rgba:ArrayLike<number>):{primary:string,background:string}{
 const buckets=new Map<number,{n:number,r:number,g:number,b:number,s:number}>();let neutralN=0,nr=0,ng=0,nb=0;
 for(let i=0;i+3<rgba.length;i+=4){const a=rgba[i+3];if(a<128)continue;const r=rgba[i],g=rgba[i+1],b=rgba[i+2];const[h,sat,l]=rgbToHsl(r,g,b);if(l>.93)continue;
  if(sat>=.25&&l>=.12&&l<=.88){const key=Math.floor(h/20);const e=buckets.get(key)||{n:0,r:0,g:0,b:0,s:0};e.n++;e.r+=r;e.g+=g;e.b+=b;e.s+=sat;buckets.set(key,e)}else{neutralN++;nr+=r;ng+=g;nb+=b}}
 let hue=215,sat=.45,hasColour=false,total=0;for(const e of buckets.values())total+=e.n;
 let best:{n:number,r:number,g:number,b:number,s:number}|null=null;for(const e of buckets.values())if(!best||e.n>best.n)best=e;
 if(best&&best.n>=Math.max(3,(total+neutralN)*.08)){const[h,s]=rgbToHsl(best.r/best.n,best.g/best.n,best.b/best.n);hue=h;sat=Math.min(.85,Math.max(.35,s));hasColour=true}
 else if(neutralN>0){const[,,l]=rgbToHsl(nr/neutralN,ng/neutralN,nb/neutralN);hue=215;sat=.12;void l}
 const background=hslToHex(hue,hasColour?.5:.12,.96);let lightness=hasColour?.4:.2;let primary=hslToHex(hue,sat,lightness);
 for(let i=0;i<40&&!contrastOk(primary,background);i++){lightness=Math.max(.08,lightness-.02);primary=hslToHex(hue,sat,lightness)}
 return contrastOk(primary,background)?{primary,background}:{primary:'#24365b',background:'#faf9f6'};
}
export type MenuItem={kind:MenuKind,en:string,ar:string};
function menuOf(v:any):MenuItem[]{if(v===undefined||v===null)return[];if(!Array.isArray(v)||v.length>60)return fail(400,'invalid_menu');const seen=new Set<string>();return v.map((x:any)=>{if(!x||typeof x!=='object'||!(MENU_KINDS as readonly string[]).includes(x.kind))return fail(400,'invalid_menu');const en=typeof x.en==='string'&&x.en.trim()?text(x.en,40):'',ar=typeof x.ar==='string'&&x.ar.trim()?text(x.ar,40):'';if(!en&&!ar)return fail(400,'invalid_menu');return{kind:x.kind,en,ar} as MenuItem}).filter(x=>{const k=x.kind+'|'+x.en.toLowerCase()+'|'+x.ar;if(seen.has(k))return false;seen.add(k);return true})}
export const INHERITABLE=['primary','background','logoId','welcomeEn','welcomeAr','games','featured','categories','promo'] as const;
export type Inherit=Partial<Record<typeof INHERITABLE[number],boolean>>;
export function inheritFlags(v:unknown):Inherit{if(v===undefined||v===null)return{};if(typeof v!=='object'||Array.isArray(v))return fail(400,'invalid_inherit');const out:Inherit={};for(const[k,flag]of Object.entries(v as Record<string,unknown>)){if(!(INHERITABLE as readonly string[]).includes(k)||typeof flag!=='boolean')return fail(400,'invalid_inherit');if(flag)(out as any)[k]=true}return out}
/** Homepage layout: optional featured game, tenant-named categories and a short promotional message. */
function layout(v:any,gameIds:string[]){
 const featured=v.featured?String(v.featured):null;if(featured&&!gameIds.includes(featured))return fail(400,'invalid_featured');
 const rawCategories=v.categories===undefined||v.categories===null?[]:v.categories;if(!Array.isArray(rawCategories)||rawCategories.length>8)return fail(400,'invalid_categories');
 const ids=new Set<string>();const categories=rawCategories.map((c:any,i:number)=>{if(!c||typeof c!=='object')return fail(400,'invalid_categories');const id=typeof c.id==='string'&&/^[a-z0-9-]{1,30}$/.test(c.id)?c.id:'c'+(i+1);if(ids.has(id))return fail(400,'invalid_categories');ids.add(id);const g=Array.isArray(c.games)?c.games:[];if(g.length<1||g.length>24||new Set(g).size!==g.length||g.some((x:unknown)=>typeof x!=='string'||!gameIds.includes(x)))return fail(400,'invalid_categories');return{id,en:text(c.en,40),ar:text(c.ar,40),games:g as string[]}});
 let promo=null as null|{en:string,ar:string};if(v.promo&&(v.promo.en||v.promo.ar)){promo={en:text(v.promo.en,120),ar:text(v.promo.ar,120)}}
 return{featured,categories,promo};
}
export function brand(v:any):VenueBrand{if(!v||typeof v!=='object')return fail(400,'invalid_brand');const color=(s:unknown)=>typeof s==='string'&&/^#[0-9a-f]{6}$/i.test(s)?s:fail(400,'invalid_colour');const primary=color(v.primary),background=color(v.background);if(luminance(background)<.7)fail(400,'colour_contrast');if((Math.max(luminance(primary),luminance(background))+.05)/(Math.min(luminance(primary),luminance(background))+.05)<4.5||1.05/(luminance(primary)+.05)<4.5)return fail(400,'colour_contrast');if(!Array.isArray(v.games)||v.games.length<1||v.games.length>24||new Set(v.games).size!==v.games.length||v.games.some((id:unknown)=>!games.some(g=>g.id===id)))return fail(400,'invalid_games');return{paper:v.paper===true,displayName:text(v.displayName),welcomeEn:text(v.welcomeEn,300),welcomeAr:text(v.welcomeAr,300),primary,background,logoId:v.logoId?identifier(v.logoId):null,games:v.games,...layout(v,v.games),menu:menuOf(v.menu)}}
/** Organisation defaults are a complete brand without a branch name. */
export function defaultsBrand(v:any):Omit<VenueBrand,'displayName'>{const {displayName:_,...rest}=brand({...v,displayName:'Organisation'});return rest}
/** Resolve what guests see: a branch's own published brand with any inherited fields replaced by the organisation's published defaults. */
export function effectiveBrand(own:VenueBrand|null,defaults:any,inherit:Inherit|null|undefined):VenueBrand|null{
 if(!own)return null;const out:any={featured:null,categories:[],promo:null,...own};
 if(defaults&&inherit)for(const f of INHERITABLE)if(inherit[f]&&defaults[f]!==undefined)out[f]=defaults[f];
 const ids:string[]=out.games;if(out.featured&&!ids.includes(out.featured))out.featured=null;
 out.categories=(out.categories||[]).map((c:any)=>({...c,games:c.games.filter((g:string)=>ids.includes(g))})).filter((c:any)=>c.games.length>0);
 return out as VenueBrand;
}
export function locationSettings(p:any){const timezone=text(p.timezone||'Asia/Riyadh',64);try{new Intl.DateTimeFormat('en',{timeZone:timezone}).format()}catch{return fail(400,'invalid_timezone')}const rotationHour=p.rotationHour??6,sessionMinutes=p.sessionMinutes??120;if(!Number.isInteger(rotationHour)||rotationHour<0||rotationHour>23||!Number.isInteger(sessionMinutes)||sessionMinutes<15||sessionMinutes>240)return fail(400,'invalid_schedule');return{timezone,rotationHour,sessionMinutes}}
/** Every window is exactly 24 hours. Time-zone offset is anchored when the location schedule is created/changed. */
export function rotationAnchor(now:number,zone:string,hour:number){const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric',hourCycle:'h23'}).formatToParts(now).map(x=>[x.type,x.value]));const wall=Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute,+p.second);const offset=wall-Math.floor(now/1000)*1000;return Date.UTC(+p.year,+p.month-1,+p.day,hour)-offset}
export function codeWindow(now:number,anchor:number){const start=anchor+Math.floor((now-anchor)/86400000)*86400000;return{start,end:start+86400000}}
export function verifier(code:string,location:string,secret:string){return createHmac('sha256',secret).update('venue-code:'+location+':'+code).digest('hex')}
export function equal(a:string,b:string){const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y)}
const key=(secret:string)=>createHash('sha256').update('venue-codes:v1:'+secret).digest();
export function encrypt(value:string,secret:string){const iv=randomBytes(12),c=createCipheriv('aes-256-gcm',key(secret),iv);const out=Buffer.concat([c.update(value,'utf8'),c.final()]);return Buffer.concat([iv,c.getAuthTag(),out]).toString('base64url')}
export function decrypt(value:string,secret:string){const raw=Buffer.from(value,'base64url'),c=createDecipheriv('aes-256-gcm',key(secret),raw.subarray(0,12));c.setAuthTag(raw.subarray(12,28));return Buffer.concat([c.update(raw.subarray(28)),c.final()]).toString('utf8')}
