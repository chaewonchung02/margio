const { test } = require('node:test');
const assert = require('node:assert/strict');
const E = require('../decision-engine');
const close = (a,b) => assert.ok(Math.abs(a-b)<1e-7, `${a} != ${b}`);
const base = { sale:1150, customs:1000, cost:944, logistics:0, qty:1, payer:'us', nowRate:.15, futureRate:.25, passThrough:0, customsLink:0 };
test('DDP separates the invoiced price from customs value',()=>{
 close(E.evaluate(base,{future:false}).profit,56); close(E.evaluate(base).profit,-44);
 close(E.thresholds(base).breakEven,1194); close(E.thresholds(base).recover,1250);
});
test('price-linked customs recomputes duty and solves recovery',()=>{
 const x={...base,customsLink:1};const target=E.thresholds(x).recover;
 close(target,1283.3333333333333);close(E.evaluate(x,{sale:target}).profit,56);
 close(E.evaluate(x,{sale:1250}).profit,31);
});
test('FOB indirect burden reduces revenue once, including at zero rates',()=>{
 const x={...base,sale:1000,payer:'buyer',passThrough:.3};const r=E.evaluate(x);
 close(r.sale,970);close(r.profit,26);close(r.sellerDuty,0);close(E.thresholds(x).recover,1000);
 close(E.evaluate({...x,customsLink:1}).duty,242.5);
 close(E.evaluate({...x,nowRate:0,futureRate:0}).profit,56);
});
test('rate decrease does not invent a buyer price concession',()=>{
 close(E.evaluate({...base,sale:1000,payer:'buyer',nowRate:.25,futureRate:.15,passThrough:1}).sale,1000);
});
test('sample totals reproduce the original baseline and 30% indirect stress',()=>{
 const data=[[98509,92993,2,.15,.25,'us'],[35463,33477,3,.15,.25,'buyer'],[99236,93679,1,.15,.25,'buyer'],[20404,19261,2,.15,.25,'buyer'],[29712,28048,1,.125,.125,'buyer'],[3091,2918,6,.125,.125,'us']];
 const xs=data.map(([customs,cost,qty,nowRate,futureRate,payer])=>({...base,customs,cost,qty,nowRate,futureRate,payer,sale:customs*(1+(payer==='us'?nowRate:0))}));
 const sum=(fn)=>xs.reduce((v,x)=>v+fn(x),0);
 close(sum(x=>E.evaluate(x,{future:false}).revenue),523579.95);
 close(sum(x=>E.evaluate(x,{future:false}).profit),27535);
 close(sum(x=>E.evaluate(x).profit),7833.2);
 close(sum(x=>E.evaluate({...x,passThrough:.3}).profit),440.21);
});
test('payment extension uses proposed receivable net of advances',()=>{
 const a=E.alternatives(base,1200,{creditShare:.7,days:60,annualRate:.0463,dutyDiscountShare:1,transferLogistics:0});
 close(a[2].funding,1200*.7*.0463*60/365);
 close(a[2].economic,a[1].profit-a[2].funding);
});
test('duty transfer uses customs value, not revenue times a blended rate',()=>{
 const a=E.alternatives(base,1150,{creditShare:1,days:0,annualRate:0,dutyDiscountShare:1,transferLogistics:0});
 close(a[3].sale,1000);close(a[3].sellerDuty,0);close(a[3].profit,56);close(a[3].buyerCost,1250);
});
test('transferred logistics are included on buyer side without double counting',()=>{
 const x={...base,sale:1170,logistics:20};const a=E.alternatives(x,1170,{creditShare:0,days:0,annualRate:0,dutyDiscountShare:1,transferLogistics:1});
 close(a[3].profit,56);close(a[3].buyerCost,1270);
});
test('contribution is unavailable without variable costs; loss does not imply shutdown',()=>{
 assert.equal(E.evaluate(base).contribution,null);
 const x={...base,variableCost:700};close(E.evaluate(x).contribution,200);
 close(E.thresholds(x).contributionFloor,950);
});
test('unknown payer, nonfinite inputs and invalid prices cannot produce a recommendation',()=>{
 for (const x of [{...base,payer:''},{...base,qty:0},{...base,qty:1.5},{...base,futureRate:NaN},{...base,cost:-1},{...base,passThrough:1.1},{...base,variableCost:1000}]) assert.equal(E.evaluate(x).valid,false);
 assert.equal(E.evaluate(base,{sale:-1}).valid,false);
 assert.equal(E.thresholds({...base,customsLink:1,futureRate:1}).valid,false);
});
test('contract migration freezes original sale and preserves custom fields',()=>{
 const old={price:1000,incl:true,cost:944,qty:1,name:'edited',indirectPct:30};
 const once=E.migrateItem(old,.15,'us');close(once.salePrice,1150);
 const twice=E.migrateItem(once,.30,'buyer');assert.deepEqual(twice,once);assert.equal(twice.name,'edited');
});
test('alternative discounts cannot silently accept negative customs value',()=>{
 const x={...base,customs:1,nowRate:.15,customsLink:1};
 assert.equal(E.evaluate(x,{sale:1000}).valid,false);
 assert.throws(()=>E.alternatives(base,1150,{creditShare:2,days:0,annualRate:0,dutyDiscountShare:1,transferLogistics:0}),RangeError);
});
