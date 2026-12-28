// Version 1 portable publication contract. Keep aligned with app/src/platform/contracts/study.ts.
import {z} from 'zod';
const identifier=z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,127}$/);
export const safePath=z.string().min(1).max(240).refine(p=>p.split('/').every(s=>/^[a-zA-Z0-9][a-zA-Z0-9_.-]*$/.test(s)&&s!=='.'&&s!=='..'),'Unsafe relative path');
const side=z.object({text:z.string().max(20000).optional(),media:z.array(safePath).max(8).optional(),acceptedAnswers:z.array(z.string().min(1).max(20000)).max(50).optional()}).strict().refine(s=>Boolean(s.text?.trim()||s.media?.length),'Side needs text or image');
const card=z.object({id:identifier,front:side,back:side,tags:z.array(z.string().max(100)).max(30).optional()}).strict();
export const datasetSchema=z.object({schemaVersion:z.literal(1),id:identifier,name:z.string().trim().min(1).max(150),description:z.string().max(2000).optional(),version:z.number().int().positive(),cards:z.array(card).max(50000)}).strict().refine(d=>new Set(d.cards.map(c=>c.id)).size===d.cards.length,'Duplicate card IDs');
export const mediaPaths=d=>[...new Set(d.cards.flatMap(c=>[...(c.front.media||[]),...(c.back.media||[])]))];
