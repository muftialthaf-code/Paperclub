import{isArabic}from'../i18n/locale';
import{GENDER_OF,type CharacterId}from'./case';
export{l}from'./localized';
/** Arrows point the way the reading goes: back is to the right in Arabic. */
export const arrowBack=()=>isArabic()?'→':'←';
export const arrowNext=()=>isArabic()?'←':'→';
/** The words on a secret card, written for the person who holds it (the Arabic changes for a man and a woman). */
export function cardWords(id:CharacterId|undefined){
 const f=!!id&&GENDER_OF[id]==='f';
 if(!isArabic())return{youAre:'You are ',did:'What you did',know:'What you know',secret:'Your secret',goal:'Your goal',police:'What you tell the police'};
 return{youAre:f?'إنتِ ':'إنت ',did:f?'اللي سوّيتيه':'اللي سوّيته',know:f?'اللي تعرفينه':'اللي تعرفه',secret:'سرّك',goal:'هدفك',police:f?'اللي تقولينه للشرطة':'اللي تقوله للشرطة'};
}

/** “To <name>” in Arabic: لـ before a name, لل before a name that starts with ال (للاعب 1). */
export const lam=(name:string)=>name.startsWith('ال')?'لل'+name.slice(2):'لـ'+name;
