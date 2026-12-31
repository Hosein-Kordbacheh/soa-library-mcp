import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { inventory, request, result } from './common.js';

const server = new McpServer({name:'lending',version:'1.0.0'});
const receipts = new Map();
server.registerTool('reserve_copy', {
  description:'Reserve one available copy. Repeating the same request is safe within this process.',
  inputSchema:request.shape
}, async ({book,member,requestId}) => {
  const prior = receipts.get(requestId);
  if (prior) return result(prior.member === member && prior.book === book
    ? prior : {status:'conflict'});
  const left = inventory.get(book) ?? 0;
  // No await between the stock check, decrement and receipt.
  const reply = {requestId, member, book, status:'unavailable'};
  if (left > 0) {
    inventory.set(book,left-1);
    Object.assign(reply,{status:'reserved', receipt:'R-'+requestId, remaining:left-1});
  }
  receipts.set(requestId,reply);
  return result(reply);
});
await server.connect(new StdioServerTransport());
