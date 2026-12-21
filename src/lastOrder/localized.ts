import{isArabic}from'../i18n/locale';
/** An object that reads from the Arabic or the English version, whichever language is on at the moment it is read. */
export function localized<T extends object>(en:T,ar:T):T{
 const pick=()=>(isArabic()?ar:en) as T;
 return new Proxy(en,{
  get:(_,k)=>Reflect.get(pick(),k),has:(_,k)=>k in pick(),ownKeys:()=>Reflect.ownKeys(pick()),
  getOwnPropertyDescriptor:(_,k)=>{const d=Reflect.getOwnPropertyDescriptor(pick(),k);return d?{...d,configurable:true}:undefined}
 });
}
export const l=(en:string,ar:string)=>isArabic()?ar:en;
