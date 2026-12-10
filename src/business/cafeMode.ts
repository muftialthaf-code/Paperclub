/** True while a guest is playing from a café's venue page. Game content picks café-friendly prompts and wording. */
let on=false;
export const isCafeMode=()=>on;
export const setCafeMode=(value:boolean)=>{on=value};
/** Level wording for café mode: the keys stay Easy / Medium / Hard; only the labels change. */
export const CAFE_LEVEL_LABELS:Record<string,[string,string]>={Easy:['Warm-up','تسخين'],Medium:['Social','سوالف'],Hard:['Deeper','أعمق']};
