import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { code, inventory, result } from './common.js';

const server = new McpServer({name:'catalog',version:'1.0.0'});
const titles = new Map([['SOA-101','Service Architecture'], ['DB-202','Databases'], ['AI-303','AI Basics']]);
// The catalog publishes a snapshot. Only the lending server may allocate a copy.
server.registerTool('lookup_book', {
  description:'Look up title and initial number of copies for a book code.',
  inputSchema:{book:code}
}, async ({book}) => result(titles.has(book)
  ? {found:true, book, title:titles.get(book), copies:inventory.get(book)}
  : {found:false, book}));
await server.connect(new StdioServerTransport());
