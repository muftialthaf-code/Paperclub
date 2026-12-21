import test from'node:test';import assert from'node:assert/strict';import{Pool}from'pg';
import{createAuth}from'./auth';import{migrate,migrateAuth}from'./migrate';import type{RailwayConfig}from'./config';
import{blankBrand,venueTypeOf}from'./business/core';
import{menuSections}from'../../src/business/venueType';
const url=process.env.TEST_DATABASE_URL;
test('venue type: unknown values fall back to café; a salon starts without the long mystery games and gets service menu sections',()=>{
 assert.equal(venueTypeOf('salon'),'salon');assert.equal(venueTypeOf('spa'),'cafe');assert.equal(venueTypeOf(undefined),'cafe');
 assert.ok(blankBrand('Cut','salon').games.every(g=>g!=='lastorder'&&g!=='lostspring'));assert.ok(blankBrand('Café').games.includes('lastorder'));assert.ok(blankBrand('R','restaurant').games.includes('lostspring'));
 assert.deepEqual(menuSections('salon').map(s=>s.kind),['service','product']);assert.deepEqual(menuSections('cafe').map(s=>s.kind),['drink','food','dessert']);
});
test('venue type is stored on the business, defaults to café for existing rows, and rejects unknown values',{skip:!url},async()=>{
 const master=new Pool({connectionString:url}),schema='vt_'+crypto.randomUUID().replaceAll('-','');await master.query('CREATE SCHEMA '+schema);const pool=new Pool({connectionString:url,options:'-c search_path='+schema,max:4});
 try{
  const c:RailwayConfig={origin:'http://paperclub.test',secret:'a-long-local-only-business-test-secret',databaseUrl:url!,smtpPort:465,production:false,emailFrom:'t@example.test',resendKey:'x'};
  await migrate(pool,'db/postgres');await migrateAuth(pool,createAuth(pool,c,async()=>{}));
  const a=crypto.randomUUID(),b=crypto.randomUUID();
  await pool.query("INSERT INTO businesses(id,name,status,contact_email) VALUES ($1,'Old','active','a@example.test')",[a]);
  await pool.query("INSERT INTO businesses(id,name,status,contact_email,venue_type) VALUES ($1,'Barber','active','b@example.test','salon')",[b]);
  assert.equal((await pool.query('SELECT venue_type FROM businesses WHERE id=$1',[a])).rows[0].venue_type,'cafe');
  assert.equal((await pool.query('SELECT venue_type FROM businesses WHERE id=$1',[b])).rows[0].venue_type,'salon');
  await assert.rejects(pool.query("UPDATE businesses SET venue_type='spa' WHERE id=$1",[a]));
 }finally{await pool.end();await master.query('DROP SCHEMA '+schema+' CASCADE');await master.end()}
});
