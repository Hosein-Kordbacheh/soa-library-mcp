import { z } from 'zod';
export const id = z.string().regex(/^[A-Za-z0-9-]{1,40}$/);
export const code = z.string().regex(/^[A-Z]{2,5}-[0-9]{3}$/);
export const request = z.object({requestId:id, member:id, book:code}).strict();
export const result = data => ({content:[{type:'text', text:JSON.stringify(data)}]});
export const inventory = new Map([['SOA-101',1], ['DB-202',0], ['AI-303',2]]);
export class Fault extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
