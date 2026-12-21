import React,{useEffect,useState}from'react';
import'./lastorder.css';
import{briefing,ROUND_TITLES}from'./engine';
import{l,cardWords}from'./words';
import{useLocale}from'../i18n/LanguageProvider';
import{characters}from'./case';
import{parseHash,merge,phoneView,replacesCard,dropCard,type PhoneState,type PhoneLink}from'./phone';
const KEY='pc-lastorder-phone';
const read=():PhoneState|null=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'null');return v&&typeof v.variant==='string'?v:null}catch{return null}};
const write=(s:PhoneState|null)=>{try{s?localStorage.setItem(KEY,JSON.stringify(s)):localStorage.removeItem(KEY)}catch{}};
/** The Last Order on a player's own phone: their secret card, their private notes and the public clues. It follows the codes the table shows. */
export default function PlayerPhone(){
 useLocale();
 const[pending,setPending]=useState<PhoneLink|null>(null);
 const[state,setState]=useState<PhoneState|null>(()=>{const link=parseHash(location.hash);const prev=read();if(link&&replacesCard(prev,link))return prev;const s=link?merge(prev,link):prev;write(s);return s});
 const[card,setCard]=useState(false);const[note,setNote]=useState<number|null>(null);
 // A card code that arrives while a different card is on the phone is never applied silently. The player is asked first.
 useEffect(()=>{const link=parseHash(location.hash);if(link&&replacesCard(read(),link))setPending(link)},[]);
 useEffect(()=>{const on=()=>{const link=parseHash(location.hash);if(!link)return;setNote(null);setState(prev=>{const cur=prev??read();if(replacesCard(cur,link)){setPending(link);return cur}const s=merge(cur,link);write(s);return s})};window.addEventListener('hashchange',on);return()=>window.removeEventListener('hashchange',on)},[]);
 // Secrets hide themselves when the screen goes away, so a notification or a quick glance cannot show them.
 useEffect(()=>{const hide=()=>{if(document.hidden){setCard(false);setNote(null)}};document.addEventListener('visibilitychange',hide);return()=>document.removeEventListener('visibilitychange',hide)},[]);
 useEffect(()=>{const prev=document.body.style.background;document.body.style.background='#14171e';return()=>{document.body.style.background=prev}},[]);
 const tidy=()=>history.replaceState(null,'',location.pathname);
 const useNew=()=>{if(!pending)return;setState(prev=>{const s=merge(prev,pending);write(s);return s});setPending(null);setCard(false);setNote(null);tidy()};
 const keepMine=()=>{setPending(null);tidy()};
 const notMine=()=>{setState(prev=>{if(!prev)return prev;const s=dropCard(prev);write(s);return s});setCard(false);setNote(null);tidy()};
 const forget=()=>{write(null);setState(null);setCard(false);setNote(null);history.replaceState(null,'',location.pathname)};
 if(!state)return<div className="lo" data-testid="lastorder-phone"><header className="lo-top"><b className="lo-brand">{l('THE LAST ORDER','آخر طلب')}</b></header><main className="lo-main"><h1>{l('Your phone','جوالك')}</h1><p className="lo-lede">{l('Scan the code on the table phone with your camera. It opens your secret card here.','صوّر الرمز اللي على جوال الطاولة بكاميرتك، وتنفتح لك بطاقتك السرية هنا.')}</p></main></div>;
 if(pending)return<div className="lo" data-testid="lastorder-phone"><header className="lo-top"><b className="lo-brand">{l('THE LAST ORDER','آخر طلب')}</b></header><main className="lo-main"><h1>{l('Use this new card?','تبي تستخدم هالبطاقة الجديدة؟')}</h1><p className="lo-lede">{l('You scanned a card code'+(pending.kind==='card'&&pending.seat?' for card '+pending.seat:'')+', but this phone already has a secret card. Only replace it if the card on this phone is not yours.','صوّرت رمز بطاقة'+(pending.kind==='card'&&pending.seat?' رقم '+pending.seat:'')+'، بس هالجوال فيه بطاقة سرية من قبل. لا تبدّلها إلا إذا البطاقة اللي على جوالك مو بطاقتك.')}</p><button className="lo-btn big" onClick={useNew}>{l('Yes, replace it. This new card is mine','إي، بدّلها. هالبطاقة الجديدة بطاقتي')}</button><button className="lo-btn" onClick={keepMine}>{l('No, keep the card I have','لا، خلّ البطاقة اللي عندي')}</button></main></div>;
 const view=phoneView(state);const round=state.round;const cw=cardWords(view.card?.id);
 return<div className="lo" data-testid="lastorder-phone"><header className="lo-top"><b className="lo-brand">{l('THE LAST ORDER','آخر طلب')}</b><span className="lo-eyebrow">{l('PART '+round+' OF 3','الجزء '+round+' من 3')}</span></header>
  <main className="lo-main"><span className="lo-eyebrow">{l('YOUR PHONE','جوالك')}{view.card&&state.seat?l(' · CARD '+state.seat,' · بطاقة '+state.seat):''}</span><h1>{ROUND_TITLES[round]}</h1><blockquote className="lo-brief">{briefing()}</blockquote>
   {view.card?<section aria-label={l('Your secret card','بطاقتك السرية')}>{!card?<button className="lo-btn big" onClick={()=>setCard(true)}>{l('Show my secret card','وريني بطاقتي السرية')}</button>:<><div className="lo-card"><h2>{cw.youAre}{view.card.name}</h2><p className="lo-role">{view.card.role}</p><h3>{view.card.hiding===undefined?cw.did:cw.know}</h3><p>{view.card.know}</p>{view.card.hiding&&<><h3>{cw.secret}</h3><p>{view.card.hiding}</p></>}<h3>{cw.goal}</h3><p>{view.card.goal}</p><h3>{cw.police}</h3><p>“{view.card.story}”</p></div><button className="lo-btn" onClick={()=>setCard(false)}>{l('Hide my card','أخفي بطاقتي')}</button></>}<button className="lo-link" onClick={notMine}>{l('This is not my card. Scan again','هذي مو بطاقتي. أصوّر من جديد')}</button></section>
    :<p className="lo-note" role="status">{l('You do not have a secret card on this phone yet. Scan your own card code on the table phone.','ما عندك بطاقة سرية على هالجوال للحين. صوّر رمز بطاقتك من جوال الطاولة.')}</p>}
   {view.notes.map((n,i)=><section key={n.round} aria-label={l('Private note, part '+n.round,'ملاحظة خاصة، الجزء '+n.round)}>{note!==i?<button className="lo-btn" onClick={()=>setNote(i)}>{l('Show my private note (part '+n.round+')','وريني ملاحظتي الخاصة (الجزء '+n.round+')')}</button>:<><div className="lo-card"><p>{n.text}</p></div><button className="lo-btn" onClick={()=>setNote(null)}>{l('Hide the note','أخفي الملاحظة')}</button></>}</section>)}
   <h2>{l('Clues','الأدلة')}</h2>
   {[...view.clues].reverse().map(g=><section key={g.round} aria-label={l('Part '+g.round+' clues','أدلة الجزء '+g.round)}><h3>{l('Part ','الجزء ')}{g.round}: {ROUND_TITLES[g.round]}</h3><ul className="lo-clues">{g.clues.map(c=><li key={c.id} className={g.fresh&&g.round>1?'fresh':''}>{g.fresh&&g.round>1&&<b>{l('NEW','جديد')} </b>}{c.text}</li>)}</ul></section>)}
   {round<3&&<p className="lo-small">{l('More clues come when the table phone shows the next code. Scan it with your camera.','بتجيك أدلة زيادة لما جوال الطاولة يعرض الرمز اللي بعده. صوّره بكاميرتك.')}</p>}
   <details><summary>{l('Who is who','مين هو مين')}</summary><ul className="lo-cast">{Object.values(characters).map(c=><li key={c.id}><b>{c.name}</b> <span>{c.role}</span><small>{c.blurb}</small></li>)}</ul></details>
   <button className="lo-link" onClick={forget}>{l('Forget this game on this phone','انسَ هالعبة على هالجوال')}</button>
  </main></div>;
}
