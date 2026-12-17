import React,{useEffect,useState}from'react';
import'./lastorder.css';
import{BRIEFING,ROUND_TITLES}from'./engine';
import{characters}from'./case';
import{parseHash,merge,phoneView,type PhoneState}from'./phone';
const KEY='pc-lastorder-phone';
const read=():PhoneState|null=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'null');return v&&typeof v.variant==='string'?v:null}catch{return null}};
const write=(s:PhoneState|null)=>{try{s?localStorage.setItem(KEY,JSON.stringify(s)):localStorage.removeItem(KEY)}catch{}};
/** The Last Order on a player's own phone: their secret card, their private notes and the public clues. It follows the codes the table shows. */
export default function PlayerPhone(){
 const[state,setState]=useState<PhoneState|null>(()=>{const link=parseHash(location.hash);const s=link?merge(read(),link):read();write(s);return s});
 const[card,setCard]=useState(false);const[note,setNote]=useState<number|null>(null);
 useEffect(()=>{const on=()=>{const link=parseHash(location.hash);if(!link)return;setState(prev=>{const s=merge(prev??read(),link);write(s);return s});setNote(null)};window.addEventListener('hashchange',on);return()=>window.removeEventListener('hashchange',on)},[]);
 // Secrets hide themselves when the screen goes away, so a notification or a quick glance cannot show them.
 useEffect(()=>{const hide=()=>{if(document.hidden){setCard(false);setNote(null)}};document.addEventListener('visibilitychange',hide);return()=>document.removeEventListener('visibilitychange',hide)},[]);
 useEffect(()=>{const prev=document.body.style.background;document.body.style.background='#14171e';return()=>{document.body.style.background=prev}},[]);
 const forget=()=>{write(null);setState(null);setCard(false);setNote(null);history.replaceState(null,'',location.pathname)};
 if(!state)return<div className="lo" data-testid="lastorder-phone"><header className="lo-top"><b className="lo-brand">THE LAST ORDER</b></header><main className="lo-main"><h1>Your phone</h1><p className="lo-lede">Scan the code on the table phone with your camera. It opens your secret card here.</p></main></div>;
 const view=phoneView(state);const round=state.round;
 return<div className="lo" data-testid="lastorder-phone"><header className="lo-top"><b className="lo-brand">THE LAST ORDER</b><span className="lo-eyebrow">PART {round} OF 3</span></header>
  <main className="lo-main"><span className="lo-eyebrow">YOUR PHONE</span><h1>{ROUND_TITLES[round]}</h1><blockquote className="lo-brief">{BRIEFING}</blockquote>
   {view.card?<section aria-label="Your secret card">{!card?<button className="lo-btn big" onClick={()=>setCard(true)}>Show my secret card</button>:<><div className="lo-card"><h2>You are {view.card.name}</h2><p className="lo-role">{view.card.role}</p><h3>{view.card.hiding===undefined?'What you did':'What you know'}</h3><p>{view.card.know}</p>{view.card.hiding&&<><h3>Your secret</h3><p>{view.card.hiding}</p></>}<h3>Your goal</h3><p>{view.card.goal}</p><h3>What you tell the police</h3><p>“{view.card.story}”</p></div><button className="lo-btn" onClick={()=>setCard(false)}>Hide my card</button></>}</section>
    :<p className="lo-note" role="status">You do not have a secret card on this phone yet. Scan your own card code on the table phone.</p>}
   {view.notes.map((n,i)=><section key={n.round} aria-label={'Private note, part '+n.round}>{note!==i?<button className="lo-btn" onClick={()=>setNote(i)}>Show my private note (part {n.round})</button>:<><div className="lo-card"><p>{n.text}</p></div><button className="lo-btn" onClick={()=>setNote(null)}>Hide the note</button></>}</section>)}
   <h2>Clues</h2>
   {[...view.clues].reverse().map(g=><section key={g.round} aria-label={'Part '+g.round+' clues'}><h3>Part {g.round}: {ROUND_TITLES[g.round]}</h3><ul className="lo-clues">{g.clues.map(c=><li key={c.id} className={g.fresh&&g.round>1?'fresh':''}>{g.fresh&&g.round>1&&<b>NEW </b>}{c.text}</li>)}</ul></section>)}
   {round<3&&<p className="lo-small">More clues come when the table phone shows the next code. Scan it with your camera.</p>}
   <details><summary>Who is who</summary><ul className="lo-cast">{Object.values(characters).map(c=><li key={c.id}><b>{c.name}</b> <span>{c.role}</span><small>{c.blurb}</small></li>)}</ul></details>
   <button className="lo-link" onClick={forget}>Forget this game on this phone</button>
  </main></div>;
}
