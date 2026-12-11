import React,{useEffect,useMemo,useRef,useState}from'react';
import'./lastorder.css';
import{BRIEFING,CASE_NAME,CASE_SETTING,CASE_TITLE,CULPRIT,TRUTH,WHERE_ANSWER,WHERE_OPTIONS,characters,cluesForRound,type CharacterId}from'./case';
import{MAX_PLAYERS,MIN_PLAYERS,ROUND_TITLES,buildSteps,dealCast,fmt,verdict}from'./engine';
import{playTimerBuzzer,prepareTimerSound}from'../timerSound';
type Timer={endsAt:number|null,left:number};
type Saved={names:string[],cast:CharacterId[],phase:'deal'|'play',dealIndex:number,step:number,sub:number,timer:Timer,where:string|null,who:CharacterId|null,stage:number};
const KEY='pc-lastorder';
const load=():Saved|null=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'null');return v&&Array.isArray(v.cast)&&Array.isArray(v.names)?v:null}catch{return null}};
const save=(s:Saved|null)=>{try{s?localStorage.setItem(KEY,JSON.stringify(s)):localStorage.removeItem(KEY)}catch{}};
const defaultNames=(n:number,prev:string[])=>Array.from({length:n},(_,i)=>prev[i]||'Player '+(i+1));
/** The Last Order: a long, talk-first mystery. One phone is the Game Master; secrets are passed and peeked. */
export default function LastOrder({onClose}:{onClose?:()=>void}){
 const[saved,setSaved]=useState<Saved|null>(load);
 const[count,setCount]=useState(5);const[names,setNames]=useState<string[]>(defaultNames(6,[]));
 const[paused,setPaused]=useState(false);const[recap,setRecap]=useState(false);const[shown,setShown]=useState(false);const[pick,setPick]=useState<string|null>(null);
 const[now,setNow]=useState(Date.now());
 const[resume,setResume]=useState(()=>load());
 const steps=useMemo(()=>saved?buildSteps(saved.cast):[],[saved?.cast]);
 const upd=(patch:Partial<Saved>)=>setSaved(s=>{if(!s)return s;const n={...s,...patch};save(n);return n});
 useEffect(()=>{const t=setInterval(()=>setNow(Date.now()),250);return()=>clearInterval(t)},[]);
 useEffect(()=>{const prev=document.body.style.background;document.body.style.background='#14171e';return()=>{document.body.style.background=prev}},[]);
 const step=saved&&saved.phase==='play'?steps[saved.step]:undefined;
 const running=!!saved&&saved.timer.endsAt!==null;
 const left=!saved?0:saved.timer.endsAt!==null?Math.max(0,(saved.timer.endsAt-now)/1000):saved.timer.left;
 const expired=useRef('');
 useEffect(()=>{if(!saved||!running||left>0)return;const k=saved.step+':'+saved.sub;if(expired.current===k)return;expired.current=k;playTimerBuzzer('lo-'+k+'-'+Date.now(),true);upd({timer:{endsAt:null,left:0}})},[left,running]);
 const begin=()=>{const n=Math.min(MAX_PLAYERS,Math.max(MIN_PLAYERS,count));const cast=dealCast(n);const s:Saved={names:names.slice(0,n).map((v,i)=>v.trim()||'Player '+(i+1)),cast,phase:'deal',dealIndex:0,step:0,sub:0,timer:{endsAt:null,left:0},where:null,who:null,stage:0};save(s);setSaved(s);setShown(false);setResume(null)};
 const go=(i:number,sc:Saved|null=saved)=>{if(!sc)return;const st=buildSteps(sc.cast)[i];setShown(false);setPick(null);upd({step:i,sub:0,timer:{endsAt:null,left:st?.seconds||0}})};
 const start=()=>{if(!saved)return;prepareTimerSound();upd({timer:{endsAt:Date.now()+(left>0?left:step?.seconds||0)*1000,left:0}})};
 const stop=()=>{if(!saved||!running)return;upd({timer:{endsAt:null,left}})};
 const pauseAll=()=>{stop();setPaused(true)};
 const leave=()=>{save(null);setSaved(null);setResume(null);onClose?onClose():location.assign('/')};
 const shell=(children:React.ReactNode)=><div className="lo" data-testid="lastorder"><header className="lo-top"><button className="lo-link" onClick={()=>{onClose?onClose():location.assign('/')}}>← Leave</button><b className="lo-brand">THE LONG TABLE</b>{saved&&saved.phase==='play'&&<><button className="lo-link" onClick={()=>setRecap(true)}>Recap</button><button className="lo-link" onClick={pauseAll}>Pause</button></>}</header>{children}</div>;
 /* ---------- Setup ---------- */
 if(!saved)return shell(<main className="lo-main"><span className="lo-eyebrow">{CASE_NAME.toUpperCase()}</span><h1>{CASE_TITLE}</h1><p className="lo-lede">A café owner has vanished. One of you did it. A mystery for 3 to 6 friends, about 30 to 40 minutes.</p><ul className="lo-points"><li><b>One phone.</b> It sits in the middle and runs the game. Nobody plays on their screen.</li><li><b>You talk.</b> Questions, accusations, stories. The phone only reads, times and reveals.</li><li><b>Secrets by pass-and-peek.</b> Each of you gets a secret card on the phone, once.</li><li><b>No paper needed.</b> Pause any time for the food.</li></ul>{resume&&<div className="lo-resume"><p>A game is already in progress on this phone.</p><button className="lo-btn" onClick={()=>{setSaved(resume);setResume(null);setShown(false)}}>Resume game</button><button className="lo-link" onClick={()=>{save(null);setResume(null)}}>Start fresh</button></div>}<h2>Who is playing?</h2><div className="lo-count" role="group" aria-label="Number of players">{[3,4,5,6].map(n=><button key={n} className={count===n?'on':''} onClick={()=>setCount(n)} aria-pressed={count===n}>{n}</button>)}</div><div className="lo-names">{Array.from({length:count},(_,i)=><label key={i}>Player {i+1}<input value={names[i]||''} placeholder={'Player '+(i+1)} maxLength={16} onChange={e=>setNames(names.map((v,j)=>j===i?e.target.value:v))}/></label>)}</div><button className="lo-btn big" onClick={begin}>Deal the secrets →</button><p className="lo-small">Roles are dealt at random. One of you is the culprit, and nobody knows who.</p></main>);
 /* ---------- Deal ---------- */
 if(saved.phase==='deal'){const i=saved.dealIndex,ch=characters[saved.cast[i]];
  return shell(<main className="lo-main center" key={'deal'+i}>{!shown?<><span className="lo-eyebrow">SECRET {i+1} OF {saved.names.length}</span><h1>Pass the phone to<br/><em>{saved.names[i]}</em></h1><p className="lo-lede">Everyone else look away. Cover the screen when you finish.</p><button className="lo-btn big" onClick={()=>setShown(true)}>I’m {saved.names[i]}. Show me</button></>:<><span className="lo-eyebrow">FOR {saved.names[i].toUpperCase()} ONLY</span><div className="lo-card"><h2>You are {ch.name}</h2><p className="lo-role">{ch.role}</p><h3>What you know</h3><p>{ch.know}</p>{ch.id!=='saud'&&<><h3>What you are hiding</h3><p>{ch.hiding}</p></>}<h3>Your goal</h3><p>{ch.goal}</p><h3>Your story to the police</h3><p>“{ch.story}”</p></div><button className="lo-btn big" onClick={()=>{setShown(false);if(i+1<saved.names.length)upd({dealIndex:i+1});else{upd({phase:'play',step:0,sub:0,timer:{endsAt:null,left:0}})}}}>{i+1<saved.names.length?'Hide it. Pass the phone on':'Hide it. Start the game'}</button></>}</main>)}
 /* ---------- Play ---------- */
 const n=saved.names.length;if(!step)return shell(<main className="lo-main"><p>Something went wrong.</p><button className="lo-btn" onClick={leave}>Start again</button></main>);
 const idx=saved.step;const total=steps.length;const roundNow=step.round;
 const readIndex=(r:number)=>steps.findIndex(s=>s.round===r&&s.kind==='read');
 const visibleClues=[1,2,3].filter(r=>readIndex(r)>=0&&idx>=readIndex(r)).flatMap(r=>cluesForRound(r).map(c=>({...c,fresh:step.newClues&&step.round===r})));
 const who=(k:number)=>({name:saved.names[k],ch:characters[saved.cast[k]]});
 const cast=<ul className="lo-cast">{Object.values(characters).map(c=>{const k=saved.cast.indexOf(c.id);return<li key={c.id} className={k<0?'absent':''}><b>{c.name}</b> <span>{c.role}</span><em>{k>=0?saved.names[k]:'not here tonight'}</em><small>{k>=0?c.blurb:c.absent}</small></li>})}</ul>;
 const clueList=<ul className="lo-clues">{visibleClues.map(c=><li key={c.id} className={c.fresh?'fresh':''}>{c.fresh&&<b>NEW </b>}{c.text}</li>)}</ul>;
 const timerUi=(label:string)=><div className="lo-timer"><div className={'lo-clock'+(left<=10&&left>0?' hot':'')+(left===0&&!running?' done':'')} aria-live="off">{fmt(left)}</div><div className="lo-timer-btns">{!running?<button className="lo-btn" onClick={start}>{left>0&&left<(step.seconds||0)?'Resume':'Start '+label}</button>:<button className="lo-btn alt" onClick={stop}>Pause timer</button>}</div>{left===0&&!running&&<p className="lo-time">Time!</p>}</div>;
 const progress=<div className="lo-progress" aria-label={'Step '+(idx+1)+' of '+total}><div style={{width:((idx+1)/total*100)+'%'}}/></div>;
 const header=<div className="lo-head"><span className="lo-eyebrow">{roundNow?'ROUND '+roundNow+' OF 3 · '+ROUND_TITLES[roundNow].toUpperCase():'THE TRUTH'}</span>{progress}</div>;
 let body:React.ReactNode=null;
 if(step.kind==='read')body=<><h1>{step.title}</h1>{idx===0&&<blockquote className="lo-brief">{BRIEFING}</blockquote>}<p className="lo-lede">{step.text}</p>{clueList}{idx===0&&<details><summary>Who is who</summary>{cast}</details>}<button className="lo-btn big" onClick={()=>go(idx+1)}>{idx===0?'Begin the introductions →':'Continue →'}</button></>;
 else if(step.kind==='timer')body=<><h1>{step.title}</h1><p className="lo-lede">{step.text}</p>{timerUi('timer')}{clueList}<button className="lo-btn big" onClick={()=>go(idx+1)}>{left===0?'Next →':'Skip to next →'}</button></>;
 else if(step.kind==='turns'){const p=who(saved.sub);body=<><h1>{step.title}</h1><p className="lo-lede">{step.text}</p><div className="lo-now"><span>Now</span><b>{p.name}</b><small>as {p.ch.name}, {p.ch.role.toLowerCase()}</small></div>{step.id==='r1-intro'&&<p className="lo-prompt">Your story: <i>“{p.ch.story}”</i></p>}{timerUi('30 seconds'.replace('30',String(step.seconds)))}<button className="lo-btn big" onClick={()=>{if(saved.sub+1<n){setShown(false);upd({sub:saved.sub+1,timer:{endsAt:null,left:step.seconds||0}})}else go(idx+1)}}>{saved.sub+1<n?'Next speaker →':'Done →'}</button><p className="lo-small">{saved.sub+1} of {n}</p></>}
 else if(step.kind==='whisper'){const k=saved.cast.indexOf(step.whisperTo!);body=!shown?<div className="center"><h1>{step.title}</h1><p className="lo-lede">{step.text}</p><button className="lo-btn big" onClick={()=>setShown(true)}>I’m {saved.names[k]}. Show me</button></div>:<div className="center"><span className="lo-eyebrow">FOR {saved.names[k].toUpperCase()} ONLY</span><div className="lo-card"><p>{step.whisper}</p></div><button className="lo-btn big" onClick={()=>go(idx+1)}>Hide it. Back to the table</button></div>}
 else if(step.kind==='where')body=<><h1>{step.title}</h1><p className="lo-lede">{step.text}</p><div className="lo-opts">{WHERE_OPTIONS.map(o=><button key={o} className={pick===o?'on':''} onClick={()=>setPick(o)} aria-pressed={pick===o}>{o}</button>)}</div><button className="lo-btn big" disabled={!pick} onClick={()=>{upd({where:pick});go(idx+1)}}>Lock it in →</button></>;
 else if(step.kind==='who')body=<><h1>{step.title}</h1><p className="lo-lede">{step.text}</p><div className="lo-opts">{saved.names.map((nm,k)=><button key={k} className={pick===saved.cast[k]?'on':''} onClick={()=>setPick(saved.cast[k])} aria-pressed={pick===saved.cast[k]}><b>{characters[saved.cast[k]].name}</b><small>{nm}, {characters[saved.cast[k]].role.toLowerCase()}</small></button>)}</div><button className="lo-btn big" disabled={!pick} onClick={()=>{upd({who:pick as CharacterId});go(idx+1)}}>Lock it in. Call the police →</button></>;
 else if(step.kind==='reveal'){const s=saved.stage,v=verdict(saved.who,saved.where,CULPRIT,WHERE_ANSWER);const ci=saved.cast.indexOf(CULPRIT);const secrets=saved.cast;const done=s>=3+n;
  body=<><h1>The truth</h1>{s===0&&<><p className="lo-lede">The police arrive. You told them to check <b>{saved.where}</b> and to arrest <b>{saved.who?characters[saved.who].name:'nobody'}</b>.</p><button className="lo-btn big" onClick={()=>upd({stage:1})}>Open the door →</button></>}
  {s>=1&&<div className="lo-reveal"><h2>{saved.where===WHERE_ANSWER?'You found him.':'Not there.'}</h2><p>Nasser was in <b>the walk-in cold room</b>, cold, cross and completely fine.</p></div>}
  {s===1&&<button className="lo-btn big" onClick={()=>upd({stage:2})}>Who did it? →</button>}
  {s>=2&&<div className="lo-reveal culprit"><h2>{v.culpritRight?'You got them.':'You got it wrong.'}</h2><p>It was <b>Saud</b>, played by <b>{saved.names[ci]}</b>.</p></div>}
  {s===2&&<button className="lo-btn big" onClick={()=>upd({stage:3})}>How it happened →</button>}
  {s>=3&&<div className="lo-reveal">{TRUTH.map((t,i)=><p key={i}>{t}</p>)}</div>}
  {s>=3&&<><h2>Every secret</h2><ul className="lo-secrets">{secrets.slice(0,Math.min(n,s-3+1)).map((c,k)=><li key={c}><b>{saved.names[k]} was {characters[c].name}</b><span>{characters[c].hiding}</span></li>)}</ul></>}
  {s>=3&&s<3+n&&<button className="lo-btn big" onClick={()=>upd({stage:s+1})}>{s-3+1<n?'Next secret →':'Final result →'}</button>}
  {done&&<div className={'lo-verdict '+(v.culpritRight?'win':'lose')}><h2>{v.culpritRight&&v.whereRight?'Case closed.':v.culpritRight?'Culprit caught.':'The culprit walks free.'}</h2><p>{v.culpritRight&&v.whereRight?'Right suspect, right place. The detectives win.':v.culpritRight?'Right suspect, wrong room. The detectives win, but Nasser spent a longer evening in the cold.':'Saud takes the notebook to Brew Haus. '+saved.names[ci]+' wins.'}</p><button className="lo-btn big" onClick={leave}>Play again</button></div>}</>}
 return shell(<main className="lo-main" key={idx+':'+saved.sub}>{header}{body}{recap&&<div className="lo-overlay" role="dialog" aria-label="Recap"><div className="lo-sheet"><h2>Recap</h2><h3>Who is who</h3>{cast}<h3>Clues so far</h3>{clueList}<button className="lo-btn" onClick={()=>setRecap(false)}>Back to the game</button></div></div>}{paused&&<div className="lo-overlay pause" role="dialog" aria-label="Paused"><div className="lo-sheet center"><h2>Paused</h2><p>Enjoy the food. Your place is saved.</p><button className="lo-btn big" onClick={()=>setPaused(false)}>Back to the game</button></div></div>}</main>);
}
