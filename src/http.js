import http from 'node:http';
import { createBus } from './bus.js';
import { Fault } from './common.js';

const live=process.argv.includes('--live');
const bus=await createBus({live});
const server=http.createServer(async(req,res)=>{
  const reply=(status,data)=>{
    res.writeHead(status,{'content-type':'application/json; charset=utf-8'});
    res.end(JSON.stringify(data));
  };
  try {
    if (req.url!=='/reserve' || req.method!=='POST') throw new Fault(404,'no_route');
    if (req.headers['content-type']?.split(';')[0].trim()!=='application/json')
      throw new Fault(415,'json_required');
    const chunks=[];
    let size=0;
    for await(const part of req) {
      size+=part.length;
      if (size>4096) { reply(413,{error:'too_large'}); return; }
      chunks.push(part);
    }
    let input;
    try { input=JSON.parse(Buffer.concat(chunks).toString('utf8')); }
    catch { throw new Fault(400,'invalid_json'); }
    const out=await bus.mediate(input);
    const status={reserved:200,not_found:404,unavailable:409,conflict:409}[out.status] ?? 502;
    reply(status,out);
  } catch (err) {
    if (err instanceof Fault) reply(err.status,{error:err.message});
    else { console.error(err.message); reply(502,{error:'upstream_failure'}); }
  }
});
server.listen(3100,'127.0.0.1',()=>console.log('Listening on 127.0.0.1:3100, mode='+(live?'llm':'rules')));
for (const signal of ['SIGINT','SIGTERM']) process.once(signal,()=>{
  server.close(async()=>{ await bus.close(); process.exit(0); });
});
