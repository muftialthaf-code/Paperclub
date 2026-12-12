import React,{useState}from'react';
import{b,useBusinessLocale}from'./api';
import{cafeMenu}from'./cafePicks';
type G={id:string,collection:string};
/** The venue guest page: three sections, at most about eight games up front, the rest behind "More games". */
export default function VenueSections<T extends G>({games,card}:{games:T[],card:(g:T)=>React.ReactNode}){
 useBusinessLocale();const[open,setOpen]=useState(false);const m=cafeMenu(games);
 const section=(id:string,en:string,ar:string,list:T[])=>list.length>0&&<section className="venue-section" aria-labelledby={'vs-'+id} key={id}><h2 id={'vs-'+id}>{b(en,ar)}</h2><div className="game-grid">{list.map(card)}</div></section>;
 return<div className="venue-menu">{section('phones','Everyone on their phones','كل واحد على جواله',m.phones)}{section('pass','Pass the phone','مرروا الجوال',m.pass)}{section('pen','Grab a pen','خذوا قلم',m.pen)}{section('long','The Long Table','الطاولة الطويلة',m.long)}
  {m.more.length>0&&<div className="venue-more">{!open&&<button className="secondary" aria-expanded="false" onClick={()=>setOpen(true)}>{b('More games','ألعاب أكثر')} ({m.more.length})</button>}{open&&<section className="venue-section" aria-labelledby="vs-more"><h2 id="vs-more">{b('More games','ألعاب أكثر')}</h2><div className="game-grid">{m.more.map(card)}</div></section>}</div>}</div>}
