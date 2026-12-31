// Start a fresh node src/http.js --live and WSO2 MI before this script.
import assert from 'node:assert/strict';
const base='http://127.0.0.1:8290/library';
const health=await fetch(base+'/health');
const status=await health.json();
console.log(JSON.stringify({path:'/health',http:health.status,body:status}));
assert.equal(status.status,'up');
for (const [requestId,book,member,http,expect,i] of [
  ['A1','SOA-101','M7',200,'reserved'],
  ['A1','SOA-101','M7',200,'reserved'],
  ['A1','SOA-101','M8',409,'request_id_reused'],
  ['A2','DB-202','M7',409,'unavailable'],
  ['A3','SOA-101','M7',409,'unavailable'],
  ['A4','XX-999','M7',404,'not_found'],
  ['A5','oops','M7',400,'invalid_request']
].map((row,i)=>[...row,i])) {
  const input={requestId,book,member};
  const r=await fetch(base+'/reserve',{method:'POST',headers:{'content-type':'application/json'},
    body:JSON.stringify(input),signal:AbortSignal.timeout(60000)});
  const body=await r.json();
  console.log(JSON.stringify({input,http:r.status,body}));
  assert.equal(r.status,http);
  assert.equal(body.status??body.error,expect);
  if (i===1) assert.equal(body.replayed,true);
  if (body.status) assert.equal(body.mode,'llm');
}
