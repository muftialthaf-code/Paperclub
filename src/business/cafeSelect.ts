/** Café-mode prompt selection: pick from a café-only slice of a bank, and never reuse a stem from the last prompts. */
export const STEM_WINDOW=10;
/** The stem of a prompt: its first words, lower-cased, punctuation removed. English uses three words, Arabic two. */
export const stemOf=(text:string,words=3)=>text.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu,' ').split(/\s+/).filter(Boolean).slice(0,words).join(' ');
export function cafePick<T extends{key:string,text:string}>(pool:T[],history:string[],words=3):T{
 if(!pool.length)throw Error('No challenges available');
 const keys=new Set(pool.map(p=>p.key));const own=history.filter(k=>keys.has(k));
 const consumed=own.length%pool.length;const used=new Set(consumed?own.slice(-consumed):[]);
 const byKey=new Map(pool.map(p=>[p.key,p]));
 const recent=new Set(own.slice(-STEM_WINDOW).map(k=>stemOf(byKey.get(k)!.text,words)));
 const fresh=pool.filter(p=>!used.has(p.key)&&p.key!==own.at(-1));
 const candidates=[fresh.filter(p=>!recent.has(stemOf(p.text,words))),pool.filter(p=>!used.has(p.key)&&!recent.has(stemOf(p.text,words))),fresh,pool].find(list=>list.length)!;
 return candidates[Math.floor(Math.random()*candidates.length)];
}
