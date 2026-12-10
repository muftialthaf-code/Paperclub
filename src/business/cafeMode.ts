import{isArabic}from'../i18n/locale';
/** True while a guest is playing from a café's venue page. Game content picks café-friendly prompts and wording. */
let on=false;
export const isCafeMode=()=>on;
export const setCafeMode=(value:boolean)=>{on=value};
/** Level wording for café mode: the keys stay Easy / Medium / Hard; only the labels change. */
export const CAFE_LEVEL_LABELS:Record<string,[string,string]>={Easy:['Warm-up','تسخين'],Medium:['Social','سوالف'],Hard:['Deeper','أعمق']};
/** The café-mode label for a level key (Warm-up / Social / Deeper), or null outside café mode. The key itself never changes. */
export const cafeLevel=(level:string):string|null=>{if(!on)return null;const pair=CAFE_LEVEL_LABELS[level];return pair?(isArabic()?pair[1]:pair[0]):null};
