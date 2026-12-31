import { connect } from './mcp.js';
import { CatalogAgent, LendingAgent, infer } from './agents.js';
import { request, Fault } from './common.js';

export function checkReply(req, reply) {
  const invalid = () => { throw new Fault(502, 'correlation_error'); };
  if (!reply || !['reserved','unavailable','not_found','conflict'].includes(reply.status)) invalid();
  for (const field of ['requestId','member','book']) {
    if ((reply.status === 'reserved' || Object.hasOwn(reply, field))
        && req[field] !== reply[field]) invalid();
  }
  if (reply.status === 'reserved' && reply.receipt !== 'R-' + req.requestId) invalid();
  return reply;
}

export async function createBus({live=false, model=live?infer:null, limit=8}={}) {
  const catalog = await connect('catalog','lookup_book');
  let lending;
  try { lending = await connect('lending','reserve_copy'); }
  catch (e) { await catalog.close(); throw e; }
  // The registry is local. Only named endpoints can be dispatched.
  const registry = new Map([
    ['catalog',new CatalogAgent(catalog,model)],
    ['lending',new LendingAgent(lending,model)]
  ]);
  const cache = new Map();
  let active=0;
  async function mediate(input) {
    const parsed = request.safeParse(input);
    if (!parsed.success) throw new Fault(400,'invalid_request');
    const req = parsed.data;
    const fingerprint = JSON.stringify(req);
    const old = cache.get(req.requestId);
    if (old) {
      if (old.fingerprint !== fingerprint) throw new Fault(409,'request_id_reused');
      return {...await old.promise,replayed:true};
    }
    if (active>=limit) throw new Fault(429,'busy');
    active++;
    const log=[];
    const promise = registry.get('catalog').receive(req,offer=>
      registry.get('lending').receive(offer,log),log)
      .then(answer=>({...req,...checkReply(req,answer),mode:model?'llm':'rules',trace:log}));
    cache.set(req.requestId,{fingerprint,promise});
    try {
      const answer=await promise;
      if (cache.size>512) {
        for (const [key,entry] of cache) {
          if (entry.done) { cache.delete(key); break; }
        }
      }
      cache.get(req.requestId).done=true;
      return answer;
    } catch (e) { cache.delete(req.requestId); throw e; }
    finally { active--; }
  }
  return {mediate,close:()=>Promise.all([catalog.close(),lending.close()])};
}
