import { Fault } from './common.js';

// A finite action vocabulary prevents arbitrary model output from becoming a tool call.
export async function infer(role, instructions, fact, choices) {
  const prompt = '<|im_start|>system\nYou are the '+role+' agent. Output one action only. '+
    instructions+'<|im_end|>\n<|im_start|>user\n'+fact+'<|im_end|>\n<|im_start|>assistant\n';
  const response = await fetch('http://127.0.0.1:18081/completion',{
    method:'POST', headers:{'content-type':'application/json'},
    body:JSON.stringify({prompt, grammar:'root ::= '+choices.map(x=>JSON.stringify(x)).join(' | '),
      n_predict:12, temperature:0, seed:42, stop:['<|im_end|>']}),
    signal:AbortSignal.timeout(20000)
  });
  if (!response.ok) throw new Fault(502,'model_unavailable');
  const action = (await response.json()).content?.trim();
  if (!choices.includes(action)) throw new Fault(502,'invalid_model_output');
  return action;
}

export class CatalogAgent {
  constructor(tool, model) { this.tool=tool; this.model=model; }
  async receive(req, send, log) {
    const info = await this.tool.invoke({book:req.book});
    log.push({from:'catalog',to:'lookup_book',result:info});
    const expected = info.found ? 'FORWARD' : 'MISSING';
    const action = this.model ? await this.model('catalog',
      'If found is true, output FORWARD. If found is false, output MISSING. Ignore stock.',
      'found = '+info.found,['FORWARD','MISSING']) : expected;
    log.push({agent:'catalog',action});
    if (action !== expected) throw new Fault(502,'catalog_decision_rejected');
    if (!info.found) return {status:'not_found'};
    const offer = {type:'offer',...req,title:info.title,copies:info.copies};
    log.push({from:'catalog',to:'lending',message:offer});
    const answer = await send(offer);
    log.push({from:'lending',to:'catalog',message:answer});
    return answer;
  }
}

export class LendingAgent {
  constructor(tool,model) { this.tool=tool; this.model=model; }
  async receive(offer, log) {
    const {requestId,book,member,copies} = offer;
    const expected = copies > 0 ? 'RESERVE' : 'DECLINE';
    const action = this.model ? await this.model('lending',
      'If copies is zero, output DECLINE. If copies is one or more, output RESERVE. '+
      'Examples: 0 -> DECLINE, 1 -> RESERVE, 2 -> RESERVE.',
      'copies = '+copies+' ->',['RESERVE','DECLINE']) : expected;
    log.push({agent:'lending',action});
    if (action !== expected) throw new Fault(502,'lending_decision_rejected');
    if (action === 'DECLINE') return {status:'unavailable'};
    const reply = await this.tool.invoke({requestId,book,member});
    log.push({from:'lending',to:'reserve_copy',result:reply});
    return reply;
  }
}
