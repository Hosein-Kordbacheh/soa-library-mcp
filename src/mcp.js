import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { fileURLToPath } from 'node:url';
import { Fault } from './common.js';

export async function connect(name,tool) {
  const client = new Client({name:name+'-agent',version:'1.0.0'});
  const transport = new StdioClientTransport({
    command:process.execPath, args:[fileURLToPath(new URL('./'+name+'.js',import.meta.url))]
  });
  try {
    await client.connect(transport);
    const list = await client.listTools();
    if (!list.tools.some(item => item.name === tool)) throw new Error('Missing tool '+tool);
    return {
      close:()=>client.close(),
      async invoke(args) {
        const r = await client.callTool({name:tool,arguments:args},undefined,{timeout:5000});
        if (r.isError || r.content[0]?.type !== 'text') throw new Fault(502,'tool_error');
        return JSON.parse(r.content[0].text);
      }
    };
  } catch (e) { await client.close(); throw e; }
}
