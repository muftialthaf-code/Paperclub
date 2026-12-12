import{useEffect,useRef,useState}from'react';
import{b}from'./api';
/** Games that get the table-sized timer when played from a café's venue page. */
export const BIG_TIMER_GAMES=['five','np-countdown'];
/** A full-screen countdown a whole table can read from across the room. Shown only while a timer is running, and for a moment at "Time!". */
export default function BigTimer({active,seconds}:{active:boolean,seconds:number}){
 const[hidden,setHidden]=useState(false),[ended,setEnded]=useState(false);const was=useRef(false);
 useEffect(()=>{
  if(active&&!was.current){setHidden(false);setEnded(false)}
  let timeout:ReturnType<typeof setTimeout>|undefined;
  if(!active&&was.current){setEnded(true);timeout=setTimeout(()=>setEnded(false),2500)}
  was.current=active;return()=>{if(timeout)clearTimeout(timeout)};
 },[active]);
 if(hidden||(!active&&!ended))return null;
 const warn=active&&seconds<=5;
 return <div className={`big-timer${warn?' warn':''}${ended?' ended':''}`} role="timer" aria-label={b('Time left','الوقت المتبقي')} aria-live="off">
  <strong className="big-timer-digits" dir="ltr">{ended?b('Time!','انتهى الوقت!'):seconds}</strong>
  <button className="secondary" onClick={()=>setHidden(true)}>{b('Hide the big timer','إخفاء المؤقت الكبير')}</button>
 </div>;
}
