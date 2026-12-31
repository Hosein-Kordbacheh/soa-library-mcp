import test from 'node:test';
import assert from 'node:assert/strict';
import {checkReply,createBus} from '../src/bus.js';
const req={requestId:'A1',book:'SOA-101',member:'M7'};
test('a receipt must belong to the original request, member and book',()=>{
  const good={...req,status:'reserved',receipt:'R-A1'};
  assert.equal(checkReply(req,good),good);
  for(const change of [{member:'M9'},{book:'DB-202'},{requestId:'A2'},
                       {receipt:'R-A2'},{member:undefined},{status:'unknown'}]) {
    assert.throws(()=>checkReply(req,{...good,...change}),{status:502,message:'correlation_error'});
  }
});
async function run(t,options) {
  const bus=await createBus(options);
  t.after(()=>bus.close());
  return bus.mediate;
}
test('offer, receipt and return message through real MCP processes',async t=>{
  const mediate=await run(t);
  const r=await mediate(req);
  assert.equal(r.receipt,'R-A1');
  assert.equal(r.trace.at(-1).to,'catalog');
  assert.equal(r.trace.at(-1).message.remaining,0);
});
test('zero stock and unknown book do not reach the write tool',async t=>{
  const mediate=await run(t);
  for(const [book,status] of [['DB-202','unavailable'],['XX-999','not_found']]){
    const r=await mediate({...req,book,requestId:book});
    assert.equal(r.status,status);
    assert.ok(!r.trace.some(x=>x.to==='reserve_copy'));
  }
});
test('one copy cannot be allocated twice, even in parallel',async t=>{
  const mediate=await run(t);
  const results=await Promise.all([mediate(req),mediate({...req,requestId:'A2'})]);
  assert.deepEqual(results.map(r=>r.status).sort(),['reserved','unavailable']);
});
test('three readers compete for two AI-303 copies',async t=>{
  const mediate=await run(t);
  const results=await Promise.all([1,2,3].map(i=>
    mediate({requestId:'C'+i,member:'M'+i,book:'AI-303'})));
  // Cursor suggested comparing the sorted statuses, independent of response order.
  assert.deepEqual(results.map(({status})=>status).sort(),
    ['reserved','reserved','unavailable']);
  const receipts=results.filter(r=>r.status==='reserved').map(r=>r.receipt);
  assert.equal(new Set(receipts).size,2);
});
test('concurrent duplicate reuses receipt, conflicting payload rejected',async t=>{
  const mediate=await run(t);
  const [a,b]=await Promise.all([mediate(req),mediate(req)]);
  assert.equal(a.receipt,b.receipt);
  assert.equal(b.replayed,true);
  await assert.rejects(mediate({...req,member:'M8'}),{status:409});
});
test('malformed requests are rejected before routing',async t=>{
  const mediate=await run(t);
  await assert.rejects(mediate({...req,book:'bad'}),{status:400});
  await assert.rejects(mediate({...req,extra:1}),{status:400});
});
test('model cannot bypass stock rules and errors are not cached',async t=>{
  let wrong=true;
  const mediate=await run(t,{model:async role=>role==='catalog'?'FORWARD':wrong?'DECLINE':'RESERVE'});
  await assert.rejects(mediate(req),{status:502});
  wrong=false;
  assert.equal((await mediate(req)).status,'reserved');
});
test('concurrency limit rejects excess work',async t=>{
  const mediate=await run(t,{limit:1});
  const first=mediate(req);
  await assert.rejects(mediate({...req,requestId:'A2'}),{status:429});
  await first;
});
