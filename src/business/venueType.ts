/** What kind of business an account is. It sets the wording, the menu sections and the starting game list. */
export const VENUE_TYPES=['cafe','restaurant','salon','other'] as const;
export type VenueType=typeof VENUE_TYPES[number];
export const venueTypeOf=(v:unknown):VenueType=>(VENUE_TYPES as readonly string[]).includes(v as string)?v as VenueType:'cafe';
export const MENU_KINDS=['drink','food','dessert','service','product'] as const;
export type MenuKind=typeof MENU_KINDS[number];
export const VENUE_TYPE_LABEL:Record<VenueType,[string,string]>={cafe:['Café or coffee shop','مقهى أو كافيه'],restaurant:['Restaurant','مطعم'],salon:['Salon or barber shop','صالون أو حلاق'],other:['Other venue with a waiting area','مكان ثاني فيه منطقة انتظار']};
type Section={kind:MenuKind,en:string,ar:string,exEn:string,exAr:string};
const food:Section[]=[{kind:'drink',en:'Drinks',ar:'المشروبات',exEn:'Karak tea | شاي كرك\nIced latte',exAr:'شاي كرك\nلاتيه بارد | Iced latte'},{kind:'food',en:'Food',ar:'الأكل',exEn:'Club sandwich | كلوب ساندويتش\nShakshuka',exAr:'كبسة دجاج\nشكشوكة | Shakshuka'},{kind:'dessert',en:'Desserts',ar:'الحلويات',exEn:'Date cake | كيكة التمر\nKunafa',exAr:'كنافة\nكيكة التمر | Date cake'}];
const services:Section[]=[{kind:'service',en:'Services',ar:'الخدمات',exEn:'Skin fade | سكن فيد\nHot towel shave',exAr:'قصّة سكن فيد\nحلاقة بالمنشفة الحارة | Hot towel shave'},{kind:'product',en:'Products',ar:'المنتجات',exEn:'Beard oil | زيت اللحية\nOud hair wax',exAr:'زيت اللحية\nشمع الشعر بالعود | Oud hair wax'}];
/** The menu sections the owner fills in, for this kind of business. */
export const menuSections=(t:VenueType):Section[]=>t==='salon'||t==='other'?services:food;
export const menuTitle=(t:VenueType):[string,string]=>t==='salon'||t==='other'?['Your services and products','خدماتك ومنتجاتك']:['Your menu','قائمتك'];
export const menuHint=(t:VenueType):[string,string]=>t==='salon'||t==='other'
 ?['Add a few services and products you offer. Guests will meet them inside the games while they wait. One item per line; add the Arabic after a vertical bar if you like.','أضف كم خدمة ومنتج تقدمهم. الضيف يتعرّف عليها داخل الألعاب وهو ينتظر. صنف في كل سطر، وتقدر تضيف الاسم العربي بعد الخط العمودي.']
 :['Add a few items you serve. Guests will meet them inside the games, mixed in with the usual questions, so the experience feels like your place. One item per line; add the Arabic name after a vertical bar if you have both.','أضف شوية أصناف تقدمها. الضيوف يلاقونها داخل الألعاب ومخلوطة مع الأسئلة المعتادة، فتحس التجربة إنها من مكانك. صنف بكل سطر؛ وإذا عندك الاسمين اكتب الاسم العربي بعد الخط العمودي.'];
/** Games switched on for a new location. A salon starts with the quick games only; the long mystery games can be turned on by hand. */
export const startsWithLongGames=(t:VenueType)=>t==='cafe'||t==='restaurant';
