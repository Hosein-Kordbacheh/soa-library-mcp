import { createBus } from './bus.js';
const bus = await createBus({live:process.argv.includes('--live')});
try {
  for (const [requestId,book] of [['A1','SOA-101'],['A2','DB-202'],['A3','SOA-101'],['A4','XX-999']]) {
    console.log(JSON.stringify(await bus.mediate({requestId,book,member:'M7'})));
  }
} finally { await bus.close(); }
