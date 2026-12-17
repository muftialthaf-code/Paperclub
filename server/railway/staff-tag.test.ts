import test from'node:test';import assert from'node:assert/strict';import{Pool}from'pg';import{createHmac}from'node:crypto';import sharp from'sharp';
import{createAuth,type Mail}from'./auth';import{createApp}from'./app';import{migrate,migrateAuth}from'./migrate';import type{RailwayConfig}from'./config';
const url=process.env.TEST_DATABASE_URL;
function totp(secret:string){const al='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';let bits='';for(const c of secret.replace(/=+$/,''))bits+=al.indexOf(c.toUpperCase()).toString(2).padStart(5,'0');const bytes=Buffer.from(bits.match(/.{8}/g)!.map(v=>parseInt(v,2))),ctr=Buffer.alloc(8);ctr.writeBigUInt64BE(BigInt(Math.floor(Date.now()/30000)));const h=createHmac('sha1',bytes).update(ctr).digest(),o=h[h.length-1]&15;return String((h.readUInt32BE(o)&0x7fffffff)%1000000).padStart(6,'0')}
test('staff tap tag: today’s code with no login, replaceable, tenant isolated, follows the daily rotation',{skip:!url},async()=>{
 const master=new Pool({connectionString:url}),schema='stag_'+crypto.randomUUID().replaceAll('-','');await master.query('CREATE SCHEMA '+schema);const pool=new Pool({connectionString:url,options:'-c search_path='+schema,max:8});
 const c:RailwayConfig={origin:'http://paperclub.test',secret:'a-long-local-only-business-test-secret',databaseUrl:url!,smtpPort:465,production:false,ownerEmails:['owner@example.test','nomfa@example.test'],emailFrom:'t@example.test',resendKey:'x'};
 const mail:Mail[]=[];const auth=createAuth(pool,c,async m=>{mail.push(m)});let clock=Date.now();const app=createApp(pool,c,auth,{now:()=>clock});let ip=1;
 const req=(path:string,method='GET',data?:any,cookie='')=>app.request(c.origin+'/api/business'+path,{method,headers:{origin:c.origin,'content-type':'application/json','x-railway-client-ip':'192.0.2.'+ip,...(cookie?{cookie}:{})},body:data===undefined?undefined:JSON.stringify(data)});
 const raw=(path:string,method='GET',data?:any,cookie='')=>app.request(c.origin+path,{method,headers:{origin:c.origin,'content-type':'application/json','x-railway-client-ip':'192.0.2.'+ip,...(cookie?{cookie}:{})},body:data===undefined?undefined:JSON.stringify(data)});
 const jar=(r:Response,base='')=>{const m=new Map(base.split('; ').filter(Boolean).map(s=>s.split(/=(.*)/s).slice(0,2) as[string,string]));for(const v of r.headers.getSetCookie()){const[k,x]=v.split(';')[0].split(/=(.*)/s);if(x)m.set(k,x);else m.delete(k)}return[...m].map(([k,v])=>k+'='+v).join('; ')};
 const signup=async(e:string)=>{ip++;await raw('/api/auth/sign-up/email','POST',{name:e.split('@')[0],email:e,password:'business-test-password'});const l=mail.findLast(m=>m.to===e)!.text.match(/https?:\/\/\S+$/)![0];return jar(await app.request(l))};
 const status=async(label:string,p:Promise<Response>,expected:number|number[])=>{const r=await p;const want=([] as number[]).concat(expected);assert.ok(want.includes(r.status),label+': expected '+want+' got '+r.status+' '+await r.clone().text());return r};
 const json=async(r:Response)=>r.json();

 try{
  await migrate(pool,'db/postgres');await migrateAuth(pool,auth);
  let owner=await signup('owner@example.test');const A=await signup('a@example.test'),staff=await signup('staff@example.test'),B=await signup('b@example.test');
  const enabled=await json(await raw('/api/auth/two-factor/enable','POST',{password:'business-test-password'},owner));const secret=new URL(enabled.totpURI).searchParams.get('secret')!;owner=jar(await raw('/api/auth/two-factor/verify-totp','POST',{code:totp(secret),trustDevice:false},owner),owner);
  await status('unlock',req('/owner/unlock','POST',{code:totp(secret)},owner),200);
  const bizA=await json(await req('/owner/businesses','POST',{name:'Chain A',email:'a@example.test'},owner)),bizB=await json(await req('/owner/businesses','POST',{name:'Chain B',email:'b@example.test'},owner));
  const accept=async(invite:any,cookie:string)=>status('accept',req('/invitations/accept','POST',{token:new URL(invite.url).hash.slice(1)},cookie),200);await accept(bizA.invitation,A);await accept(bizB.invitation,B);
  const loc=async(biz:string,slug:string,cookie:string)=>(await json(await status('location',req('/businesses/'+biz+'/locations','POST',{name:slug,slug},cookie),201))).id;
  const L1=await loc(bizA.id,'tag-one',A),L2=await loc(bizA.id,'tag-two',A);
  await accept(await json(await req('/businesses/'+bizA.id+'/invitations','POST',{email:'staff@example.test',role:'staff',locationId:L1},A)),staff);
  await status('publish L1',req('/locations/'+L1+'/publish','POST',{revision:0},owner),200);
  // a venue starts with no staff tag; a manager creates it; staff can read it but not create or change it
  assert.equal((await json(await req('/locations/'+L1+'/staff-tag','GET',undefined,A))).tag,null);
  await status('staff cannot create',req('/locations/'+L1+'/staff-tag','POST',{},staff),403);
  const made=await json(await status('create',req('/locations/'+L1+'/staff-tag','POST',{},A),201));assert.match(made.token,/^[A-Za-z0-9_-]{22}$/);
  const dash=await json(await status('dashboard code',req('/locations/'+L1+'/code','GET',undefined,A),200));assert.ok(!made.token.includes(dash.code),'the token never contains the code');
  const read=await json(await status('staff can read',req('/locations/'+L1+'/staff-tag','GET',undefined,staff),200));assert.equal(read.tag.token,made.token);assert.equal(read.tag.status,'active');
  await status('staff cannot disable',req('/staff-tag/'+made.id,'PATCH',{status:'disabled'},staff),403);
  // the tap page: no login, today's code, never cached
  const tap=(token:string,extra:Record<string,string>={})=>app.request(c.origin+'/t/'+token,{headers:{'x-railway-client-ip':'198.51.100.'+(++ip),...extra}});
  const shown=async(token:string)=>{const r=await tap(token);const html=await r.text();return{r,html,code:/aria-label="Today’s code">(\d{6})</.exec(html)?.[1]}};
  let p=await shown(made.token);assert.equal(p.r.status,200);assert.equal(p.code,dash.code,'the tap page shows the same code as the dashboard');
  assert.match(p.r.headers.get('cache-control')||'',/no-store/);assert.match(p.r.headers.get('x-robots-tag')||'',/noindex/);assert.match(p.html,/behind the counter/i);assert.ok(!p.html.includes(made.token),'the page does not repeat its own token');
  await tap(made.token);assert.equal((await json(await req('/locations/'+L1+'/staff-tag','GET',undefined,A))).tag.opensToday,2,'opens are counted');
  // it follows the daily rotation, exactly like the dashboard
  clock+=24*3600_000+60_000;p=await shown(made.token);const next=await json(await status('code after 24h',req('/locations/'+L1+'/code','GET',undefined,A),200));assert.notEqual(next.code,dash.code);assert.equal(p.code,next.code,'a new code the next day');
  // bad tokens and other businesses
  for(const bad of['AAAAAAAAAAAAAAAAAAAAAA','short',made.token+'x','<script>'])assert.equal((await tap(bad)).status,404,bad);
  await status('other business cannot read',req('/locations/'+L1+'/staff-tag','GET',undefined,B),404);await status('other business cannot create',req('/locations/'+L1+'/staff-tag','POST',{},B),404);await status('other business cannot patch',req('/staff-tag/'+made.id,'PATCH',{status:'disabled'},B),404);
  // disable, enable
  await status('disable',req('/staff-tag/'+made.id,'PATCH',{status:'disabled'},A),200);assert.equal((await tap(made.token)).status,404);assert.doesNotMatch(await (await tap(made.token)).text(),/\d{6}/,'a disabled tag shows no code');
  await status('invalid status',req('/staff-tag/'+made.id,'PATCH',{status:'replaced'},A),400);
  await status('enable',req('/staff-tag/'+made.id,'PATCH',{status:'active'},A),200);assert.equal((await tap(made.token)).status,200);
  // replace: the old tag stops working for good
  const fresh=await json(await status('replace',req('/locations/'+L1+'/staff-tag','POST',{},A),201));assert.notEqual(fresh.token,made.token);assert.equal((await tap(made.token)).status,404,'the old link stops working');assert.equal((await tap(fresh.token)).status,200);
  await status('replaced tag cannot be revived',req('/staff-tag/'+made.id,'PATCH',{status:'active'},A),409);
  // an unpublished venue shows nothing; a suspended business shows nothing
  const t2=await json(await status('tag two',req('/locations/'+L2+'/staff-tag','POST',{},A),201));assert.equal((await tap(t2.token)).status,404,'unpublished venue');
  await status('suspend',req('/businesses/'+bizA.id,'PATCH',{status:'suspended'},owner),200);assert.equal((await tap(fresh.token)).status,404);await status('reactivate',req('/businesses/'+bizA.id,'PATCH',{status:'active'},owner),200);assert.equal((await tap(fresh.token)).status,200);
  // too many taps from one phone are slowed down
  let limited=false;for(let i=0;i<80&&!limited;i++){const r=await app.request(c.origin+'/t/'+fresh.token,{headers:{'x-railway-client-ip':'203.0.113.9'}});if(r.status===429)limited=true}assert.ok(limited,'repeated taps are rate limited');
  const events=(await json(await req('/businesses/'+bizA.id+'/audit','GET',undefined,A))).events.map((e:any)=>e.action);for(const a of['staff_tag.created','staff_tag.replaced','staff_tag.updated'])assert.ok(events.includes(a),a);
  assert.ok(!JSON.stringify((await json(await req('/owner/audit','GET',undefined,owner))).events).includes(made.token),'tokens are not written to the audit trail');
 }finally{await pool.end();await master.query('DROP SCHEMA '+schema+' CASCADE');await master.end()}
});
