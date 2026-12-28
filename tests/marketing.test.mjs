import test from 'node:test';
import assert from 'node:assert/strict';
import { estimate, report } from '../assets/js/marketing-demos.js';
import { createPayload, proposalChat } from '../assets/js/contact-core.js';

test('monthly projections calculate acquisition, attributed revenue and return on ad spend',()=>{
  assert.deepEqual(estimate(1500,25,60,25,450),{leads:60,qualified:36,sales:9,cpa:1500/9,revenue:4050,roas:2.7});
  assert.equal(estimate(1500,25,60,25,0).roas,0);
});

test('projections count whole leads and sales, including zero conversions and cent-level inputs',()=>{
  assert.deepEqual(estimate(10,20,100,100,35),{leads:0,qualified:0,sales:0,cpa:null,revenue:0,roas:0});
  assert.equal(estimate(2.9,.1,100,100,1.1).revenue,31.9);
  assert.equal(estimate(250,10,25,55,100).sales,3);
  assert.equal(estimate(100,5,0,100,80).cpa,null);
  assert.equal(estimate(100,5,100,0,80).cpa,null);
});

for (const month of ['nov','out']) test('dashboard reconciles weeks, distinct audience and cost ratios for '+month,()=>{
  const google=report(month,'google'), meta=report(month,'meta'), both=report(month,'total');
  for (const k of ['leads','qualified','sales','revenue','impressions','spend','reach','clicks']) {
    assert.equal(both[k], google[k]+meta[k]);
  }
  assert.deepEqual(both.weeks,google.weeks.map((v,i)=>v+meta.weeks[i]));
  for (const r of [google,meta,both]) {
    assert.equal(r.leads,r.weeks.reduce((a,b)=>a+b));
    assert.ok(r.sales<=r.qualified && r.qualified<=r.leads && r.leads<=r.clicks && r.clicks<=r.reach && r.reach<=r.impressions);
    assert.equal(r.ctr,r.clicks/r.impressions);
    assert.equal(r.cpc,r.spend/r.clicks);
    assert.equal(r.cpl,r.spend/r.leads);
    assert.equal(r.cpa,r.spend/r.sales);
    assert.equal(r.roas,r.revenue/r.spend);
    assert.equal(r.conversion,r.sales/r.leads);
  }
});

test('the customer and studio see the same plan on both proposal channels',()=>{
  const fields={service:'trafego',pacote:'Meta Ads + site',name:'Teste',phone:'(21) 99999-0000',email:'teste@example.org',message:'Anunciar a loja'};
  const draft=f=>new URL(proposalChat(f,'5500000000000')).searchParams.get('text');
  const payload=createPayload(fields,'local');
  assert.equal(payload['Plano de interesse'],fields.pacote);
  assert.ok(draft(fields).includes(fields.pacote));
  assert.ok(new URL(payload['Atender cliente no WhatsApp']).searchParams.get('text').includes(fields.pacote));
  fields.service='web';
  assert.ok(!draft(fields).includes(fields.pacote));
  assert.ok(!('Plano de interesse' in createPayload(fields,'local')));
});
