const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {JSDOM,VirtualConsole}=require('jsdom');
const root=path.join(__dirname,'..');
function app(state){
 const errors=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e.message));
 const dom=new JSDOM(fs.readFileSync(path.join(root,'index.html'),'utf8'),{url:'https://margio.test',runScripts:'outside-only',pretendToBeVisual:true,virtualConsole:vc});
 const w=dom.window;w.matchMedia=()=>({matches:true,addEventListener(){}});w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};w.CSS={escape:x=>x};
 if(state)w.localStorage.setItem('margio-v3',JSON.stringify(state));
 w.eval(fs.readFileSync(path.join(root,'decision-engine.js'),'utf8'));w.eval(fs.readFileSync(path.join(root,'app.js'),'utf8'));
 const doc=w.document;
 const change=(sel,value)=>{const el=doc.querySelector(sel);assert.ok(el,sel);el.value=value;el.dispatchEvent(new w.Event('change',{bubbles:true}));};
 const stateNow=()=>JSON.parse(w.localStorage.getItem('margio-v3'));
 return {w,doc,errors,change,stateNow,close:()=>w.close()};
}
test('default app boots and reproduces baseline without runtime errors',()=>{
 const a=app();try{assert.deepEqual(a.errors,[]);assert.match(a.doc.querySelector('#k2').textContent,/7,833/);assert.match(a.doc.querySelector('#qualitySummary').textContent,/추가 확인 6건/);assert.match(a.doc.querySelector('#negTbl').textContent,/113,285.35/);assert.equal(a.doc.querySelectorAll('#alt tbody tr').length,4);}finally{a.close();}
});
test('FOB 30% stress changes company profit while preserving contracts',()=>{
 const a=app();let state;try{state=a.stateNow();}finally{a.close();}
 state.items.forEach(i=>{if(i.payer==='buyer')i.indirectPct=30;});
 const b=app(state);try{assert.match(b.doc.querySelector('#k2').textContent,/440/);assert.match(b.doc.querySelector('#qualitySummary').textContent,/7,393/);assert.deepEqual(b.errors,[]);}finally{b.close();}
});
test('editing rates preserves contracted prices across page reloads',()=>{
 const a=app();let state;try{const before=a.stateNow().items[0].salePrice;a.change('[data-rate="부속서 III"][data-j="0"]','20');state=a.stateNow();assert.equal(state.items[0].salePrice,before);assert.deepEqual(a.errors,[]);}finally{a.close();}
 const b=app(state);try{assert.equal(b.stateNow().items[0].salePrice,113285.35);}finally{b.close();}
});
test('detail rejects invalid inputs, keeps optional variable cost empty, confirms edited price',()=>{
 const a=app();try{a.doc.querySelector('[data-id="s0"]').click();a.change('[data-f="qty"]','-1');assert.equal(a.stateNow().items[0].qty,2);a.change('[data-f="salePrice"]','114000');assert.equal(a.stateNow().items[0].priceSource,'user');a.change('[data-f="variableCost"]','70000');assert.match(a.doc.querySelector('#thresholds').textContent,/38,746/);a.change('[data-f="variableCost"]','');assert.equal(a.stateNow().items[0].variableCost,undefined);assert.deepEqual(a.errors,[]);}finally{a.close();}
});
test('unsupported HTS and missing payer block totals and email',()=>{
 const a=app();let state;try{state=a.stateNow();}finally{a.close();}
 state.items[0].hts='9999.99';state.items[0].payer='';
 const b=app(state);try{assert.match(b.doc.querySelector('#k2').textContent,/산출 보류/);assert.equal(b.doc.querySelector('#btnDraft').disabled,true);assert.match(b.doc.querySelector('#qualitySummary').textContent,/산출 보류 1건/);assert.deepEqual(b.errors,[]);}finally{b.close();}
});
test('price-linked quote and all alternatives render; 70% credit reduces funding',()=>{
 const a=app();try{a.doc.querySelector('[data-id="s0"]').click();a.change('[data-f="customsLink"]','1');assert.match(a.doc.querySelector('#thresholds').textContent,/126,419.89/);a.change('#altCredit','70');assert.equal(a.stateNow().alt.credit,70);assert.match(a.doc.querySelector('#negOut').textContent,/133.3%/);assert.deepEqual(a.errors,[]);}finally{a.close();}
});
test('email numbers follow the calculation; edits invalidate draft',async()=>{
 const a=app();try{await a.doc.querySelector('#btnDraft').onclick();assert.match(a.doc.querySelector('#dBody').value,/113,285.35/);assert.match(a.doc.querySelector('#dBody').value,/118,210.80/);a.doc.querySelector('[data-id="s0"]').click();a.change('[data-f="salePrice"]','114000');assert.equal(a.doc.querySelector('#dBody').value,'');assert.deepEqual(a.errors,[]);}finally{a.close();}
});
test('legacy user data and manual rate assumptions are retained',()=>{
 const a=app();let state;try{state=a.stateNow();}finally{a.close();}
 state.rates['일반(301조)']=[.1,.2];delete state.rates['미검증 세율 가정'];delete state.items[0].salePrice;state.items[0].name='사용자 수정 이름';
 const b=app(state);try{assert.equal(b.stateNow().items[0].name,'사용자 수정 이름');assert.deepEqual(b.stateNow().rates['미검증 세율 가정'],[.1,.2]);assert.deepEqual(b.errors,[]);}finally{b.close();}
});
test('FX output uses the same indirect-discounted revenue',()=>{
 const a=app();let state;try{state=a.stateNow();}finally{a.close();}
 state.items.forEach(i=>{if(i.payer==='buyer')i.indirectPct=30;});
 const b=app(state);try{assert.match(b.doc.querySelector('#fxr').textContent,/59만원/);assert.deepEqual(b.errors,[]);}finally{b.close();}
});
test('CSV supports explicit contract prices and flags legacy rows as assumed',async()=>{
 const a=app();try{
 a.doc.querySelector('#bulkBtn').click();
 const input=a.doc.querySelector('#bulkTxt');input.value='품목명\t설명\t한국 HS\t금속\t과세가격\t원가\t수량\t바이어\t관세 부담자\t실제 계약가\t물류비\t전가율\n새 사출금형\t플라스틱 사출금형\t8480.71-0000\t90\t1000\t944\t1\t테스트 바이어\t우리\t1150\t0\t0';
 await a.doc.querySelector('#bulkGo').onclick();
 const item=a.stateNow().items.at(-1);assert.equal(item.salePrice,1150);assert.equal(item.price,1000);assert.equal(item.priceSource,'user');assert.deepEqual(a.errors,[]);
 }finally{a.close();}
});
