import test from'node:test';import assert from'node:assert/strict';import{Pool}from'pg';import{readFileSync}from'node:fs';
import{createAuth}from'./auth';import{migrate,migrateAuth}from'./migrate';import type{RailwayConfig}from'./config';
import{blankBrand}from'./business/core';import{CAFE_DEFAULT_GAMES,LEGACY_DEFAULT_GAMES}from'../../src/business/cafePicks';
const url=process.env.TEST_DATABASE_URL;
test('café defaults: new venues start on the café list; only venues still on an earlier untouched default are moved',{skip:!url},async()=>{
 assert.deepEqual(blankBrand('Café').games,[...CAFE_DEFAULT_GAMES,'lastorder','lostspring']);assert.equal(blankBrand('Café').paper,false);assert.equal(CAFE_DEFAULT_GAMES[0],'vote');assert.ok(!CAFE_DEFAULT_GAMES.includes('np-side'));
 const master=new Pool({connectionString:url}),schema='cafe_'+crypto.randomUUID().replaceAll('-','');await master.query('CREATE SCHEMA '+schema);const pool=new Pool({connectionString:url,options:'-c search_path='+schema,max:4});
 try{
  const c:RailwayConfig={origin:'http://paperclub.test',secret:'a-long-local-only-business-test-secret',databaseUrl:url!,smtpPort:465,production:false,emailFrom:'t@example.test',resendKey:'x'};
  await migrate(pool,'db/postgres');await migrateAuth(pool,createAuth(pool,c,async()=>{}));
  const biz=crypto.randomUUID();await pool.query("INSERT INTO businesses(id,name,status,contact_email) VALUES ($1,'Test','active','t@example.test')",[biz]);
  const add=async(slug:string,games:string[],published:string[]|null)=>{const id=crypto.randomUUID();await pool.query("INSERT INTO venue_locations(id,business_id,slug,name,status,draft,published,rotation_anchor) VALUES ($1,$2,$3,$3,'active',$4,$5,NOW())",[id,biz,slug,JSON.stringify({...blankBrand(slug),games}),published?JSON.stringify({...blankBrand(slug),games:published}):null]);return id};
  const legacy=LEGACY_DEFAULT_GAMES[3];const custom=['np-topics','speed','vote'];
  const a=await add('old-default',[...legacy].reverse(),[...legacy]),b=await add('customised',custom,custom),d=await add('draft-only-custom',custom,[...legacy]);
  await pool.query(readFileSync('db/postgres/0006_cafe_default_games.sql','utf8'));
  const games=async(id:string)=>(await pool.query('SELECT draft->\'games\' AS d,published->\'games\' AS p,revision FROM venue_locations WHERE id=$1',[id])).rows[0];
  const ra=await games(a),rb=await games(b),rd=await games(d);
  assert.deepEqual(ra.d,CAFE_DEFAULT_GAMES);assert.deepEqual(ra.p,CAFE_DEFAULT_GAMES);assert.ok(ra.revision>=1);
  assert.deepEqual(rb.d,custom);assert.deepEqual(rb.p,custom);assert.equal(rb.revision,0,'a customised list is untouched');
  assert.deepEqual(rd.d,custom,'a customised draft is kept');assert.deepEqual(rd.p,CAFE_DEFAULT_GAMES,'its published list was still the untouched default');
 }finally{await pool.end();await master.query('DROP SCHEMA '+schema+' CASCADE');await master.end()}
});
