import React,{useCallback,useEffect,useMemo,useRef,useState}from'react';
import{b,request,message,useBusinessLocale}from'./api';
import{dilemmaPools}from'../creativeGames';import{arabicDilemmas}from'../arabic/prompts';import{friendsDilemmas}from'../content/cafeContent';import{arabicFriendsDilemmas}from'../arabic/cafeContent';import{spokenPrompt}from'../noPropsContent';import{chooseContent}from'../newGames';
import{isArabic}from'../i18n/locale';
import{qrMatrix}from'./qrCard';
import{ROOM_POLL_MS,type RoomKind}from'./roomConfig';
import type{MenuItem}from'./types';
type Player={id:string,name:string,score:number,isHost:boolean,voted:boolean};
type RoomState={code:string,kind:RoomKind,phase:'lobby'|'voting'|'reveal'|'finished',round:number,prompt:null|{text:string,a?:string,b?:string},me:{id:string,isHost:boolean,vote:string|null,prediction:string|null},players:Player[],tally:Record<string,number>|null,voters:Record<string,string[]>|null,predicted:Record<string,string[]>|null,winners:string[]};
const LEVELS:Array<[string,string,string]>=[['Easy','Warm-up','تسخين'],['Medium','Social','سوالف'],['Hard','Deeper','أعمق']];
const KINDS:Array<[RoomKind,string,string]>=[['rather','Would You Rather','تفضل وش'],['likely','Most Likely To','مين الأكثر'],['hottakes','Hot Takes','رأي جريء'],['majority','Guess the Majority','خمّن الأغلبية'],['menu','Menu Vote','تصويت المنيو']];
const kindName=(k:RoomKind)=>{const row=KINDS.find(x=>x[0]===k)!;return b(row[1],row[2])};
const reducedMotion=()=>{try{return window.matchMedia('(prefers-reduced-motion: reduce)').matches}catch{return false}};
const itemName=(i:MenuItem)=>isArabic()?(i.ar||i.en):(i.en||i.ar);
/** A scannable QR code (same generator as the printed card). Drawn as one SVG path so it stays crisp at any size. */
function RoomQr({url}:{url:string}){const{size,dark}=useMemo(()=>qrMatrix(url),[url]);const pad=4;let d='';dark.forEach((row,y)=>row.forEach((on,x)=>{if(on)d+=`M${x+pad} ${y+pad}h1v1h-1z`}));return<svg className="table-vote-qr" viewBox={`0 0 ${size+pad*2} ${size+pad*2}`} role="img" aria-label={b('QR code to join this table','رمز QR للانضمام لهالطاولة')} shapeRendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d={d} fill="#000"/></svg>}
type Group={id:string,label:string,names:string[],mine?:boolean};
/** The reveal moment: a three-second count-in, then voter names appear one by one under each option. Skipped for reduced motion. */
function RevealStage({groups,resetKey}:{groups:Group[],resetKey:string}){
 const total=groups.reduce((n,g)=>n+g.names.length,0);const instant=reducedMotion();
 const[count,setCount]=useState(instant?0:3);const[shown,setShown]=useState(instant?total:0);
 useEffect(()=>{if(instant){setCount(0);setShown(total);return}setCount(3);setShown(0);const timers:number[]=[];[1,2,3].forEach(i=>timers.push(window.setTimeout(()=>setCount(3-i),i*1000)));for(let n=1;n<=total;n++)timers.push(window.setTimeout(()=>setShown(n),3000+n*450));return()=>timers.forEach(clearTimeout)},[resetKey,total,instant]);
 let left=shown;const visible=groups.map(g=>{const take=Math.max(0,Math.min(g.names.length,left));left-=take;return{...g,names:g.names.slice(0,take)}});
 return<div className="table-vote-reveal" aria-live="polite">{count>0?<p className="table-vote-count" role="timer" aria-label={b('Revealing in','نكشف بعد')+' '+count}>{count}</p>:
  <div className="table-vote-options">{visible.map(g=><div key={g.id} className={'table-vote-result'+(g.mine?' chosen':'')}><div><strong>{g.names.length}</strong> <span>{g.label}</span></div><ul className="table-vote-names">{g.names.map(n=><li key={n}><bdi>{n}</bdi></li>)}</ul></div>)}</div>}</div>}
/** Table Vote: every guest answers on their own phone. The host's phone picks prompts; the server only accepts shipped prompts or the venue's own menu items. */
export default function TableVote({slug,menu=[],initialCode='',onClose}:{slug:string,menu?:MenuItem[],initialCode?:string,onClose:()=>void}){
 useBusinessLocale();const base='/api/venue/'+slug+'/rooms';
 const[session,setSession]=useState<{code:string,key:string}|null>(()=>{try{const v=sessionStorage.getItem('pc-vote-'+slug);return v?JSON.parse(v):null}catch{return null}});
 const[state,setState]=useState<RoomState|null>(null);const[error,setError]=useState('');const[name,setName]=useState('');const[code,setCode]=useState(initialCode.replace(/\D/g,'').slice(0,4));const[level,setLevel]=useState('Medium');const[busy,setBusy]=useState(false);const[picked,setPicked]=useState<number[]>([]);
 const used=useRef<string[]>([]);
 const save=(s:{code:string,key:string}|null)=>{setSession(s);try{s?sessionStorage.setItem('pc-vote-'+slug,JSON.stringify(s)):sessionStorage.removeItem('pc-vote-'+slug)}catch{}};
 const call=useCallback(async<T,>(path:string,method='GET',data?:unknown,key=session?.key)=>request<T>(path,method,data,key?{'x-room-key':key}:{}),[session?.key]);
 const act=async(fn:()=>Promise<void>)=>{setBusy(true);setError('');try{await fn()}catch(e){setError(message(e))}finally{setBusy(false)}};
 useEffect(()=>{if(!session)return;let live=true;const poll=async()=>{try{const s=await call<RoomState>(base+'/'+session.code);if(live){setState(s);setError('')}}catch(e){if(live){const m=(e as any)?.code;if(m==='room_not_found'||m==='not_in_room'){save(null);setState(null);setError(message(e))}}}};void poll();const t=setInterval(poll,ROOM_POLL_MS);return()=>{live=false;clearInterval(t)}},[session?.code,session?.key]);
 const usableMenu=useMemo(()=>menu.filter(i=>i.en||i.ar),[menu]);
 const host=(kind:RoomKind)=>act(async()=>{const r=await request<{code:string,key:string}>(base,'POST',{kind,name});save({code:r.code,key:r.key})});
 const join=()=>act(async()=>{const r=await request<{code:string,key:string}>(base+'/'+code.trim()+'/join','POST',{name});save({code:r.code,key:r.key})});
 const send=(prompt:unknown)=>act(async()=>{if(state){setPicked([]);setState(await call<RoomState>(base+'/'+state.code+'/round','POST',prompt))}});
 const nextRound=(chosen?:number[])=>{if(!state)return;const kind=state.kind;
  if(kind==='rather'||kind==='majority'){const pool=(level==='Medium'?(isArabic()?arabicFriendsDilemmas:friendsDilemmas):isArabic()?arabicDilemmas[level]:dilemmaPools[level]) as Array<{key:string,a:string,b:string}>;const c=chooseContent(pool.map(p=>({...p,key:p.key})),used.current);used.current.push(c.key);return send({a:c.a,b:c.b,text:b('Which would you choose?','وش تختار؟')})}
  if(kind==='menu'){const ids=chosen&&chosen.length===2?chosen:(()=>{const a=Math.floor(Math.random()*usableMenu.length);let c=Math.floor(Math.random()*(usableMenu.length-1));if(c>=a)c++;return[a,c]})();return send({a:itemName(usableMenu[ids[0]]),b:itemName(usableMenu[ids[1]]),text:b('Which one should the table share?','وش تبون تتشاركون؟')})}
  const game=kind==='hottakes'?'np-hottakes':'np-likely';const p=spokenPrompt(game,level,used.current);used.current.push(p.key);return send({text:p.text})};
 const vote=(choice:string)=>act(async()=>{if(state)setState(await call<RoomState>(base+'/'+state.code+'/vote','POST',{choice}))});
 const predict=(side:string)=>act(async()=>{if(state)setState(await call<RoomState>(base+'/'+state.code+'/vote','POST',{predict:side}))});
 const reveal=()=>act(async()=>{if(state)setState(await call<RoomState>(base+'/'+state.code+'/reveal','POST',{}))});
 const finish=()=>act(async()=>{if(state)setState(await call<RoomState>(base+'/'+state.code+'/finish','POST',{}))});
 const leave=async()=>{try{if(session)await call(base+'/'+session.code+'/leave','POST',{})}catch{}save(null);setState(null);onClose()};
 const nameOf=(id:string)=>state?.players.find(p=>p.id===id)?.name||'';
 if(!session||!state)return<section className="table-vote" aria-labelledby="tv-title"><span className="eyebrow">{b('EVERYONE ON THEIR OWN PHONE','كل واحد على جواله')}</span><h1 id="tv-title">{b('Table Vote','تصويت الطاولة')}</h1><p>{b('One person hosts a table and shares the QR code. Everyone else scans it, or types the four-digit code, and votes at the same time.','واحد يفتح الطاولة ويعطي الباقين رمز QR. الكل يمسحه، أو يكتب الرمز المكون من أربع أرقام، ويصوتون مع بعض.')}</p>
  {error&&<p className="feedback" role="alert">{error}</p>}
  <label>{b('Your name','اسمك')}<input value={name} maxLength={20} autoComplete="off" onChange={e=>setName(e.target.value)}/></label>
  {code.length===4&&<p className="table-vote-joinbar">{b('Joining table ','انضمام للطاولة ')}<bdi dir="ltr">{code}</bdi></p>}
  {code.length===4&&<div className="table-vote-actions"><button className="primary" disabled={busy||!name.trim()} onClick={join}>{b('Join this table','انضم لهالطاولة')}</button></div>}
  <h2>{b('Host a table','استضف طاولة')}</h2><div className="table-vote-actions">{KINDS.filter(([k])=>k!=='menu'||usableMenu.length>=2).map(([k])=><button key={k} className="primary" disabled={busy||!name.trim()} onClick={()=>host(k)}>{kindName(k)}</button>)}</div>
  <h2>{b('Join a table','انضم لطاولة')}</h2><label>{b('Four-digit code','الرمز المكون من أربع أرقام')}<input dir="ltr" inputMode="numeric" pattern="[0-9]*" maxLength={4} value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,''))}/></label>
  <div className="table-vote-actions"><button className="secondary" disabled={busy||!name.trim()||code.length!==4} onClick={join}>{b('Join','انضم')}</button><button className="text-button" onClick={onClose}>{b('Back to games','رجوع للألعاب')}</button></div></section>;
 const isHost=state.me.isHost,kind=state.kind,prompt=state.prompt;
 const joinUrl=location.origin+'/venue/'+slug+'?room='+state.code;
 const levelPicker=isHost&&kind!=='menu'&&<div className="table-vote-levels" role="group" aria-label={b('Tone','الأجواء')}>{LEVELS.map(([id,en,ar])=><button key={id} className={level===id?'active':''} aria-pressed={level===id} onClick={()=>setLevel(id)}>{b(en,ar)}</button>)}</div>;
 const rank=[...state.players].sort((x,y)=>y.score-x.score);const scored=kind!=='hottakes';
 const pairLabel=(k:'A'|'B')=>k==='A'?prompt?.a:prompt?.b;
 const groups:Group[]=(()=>{if(!state.voters&&!state.tally)return[];const v=state.voters||{};
  if(kind==='likely')return state.players.map(p=>({id:p.id,label:p.name,names:v[p.id]||[],mine:state.me.vote===p.id})).sort((x,y)=>y.names.length-x.names.length);
  if(kind==='hottakes')return[{id:'agree',label:b('Agree','أتفق'),names:v.agree||[],mine:state.me.vote==='agree'},{id:'disagree',label:b('Disagree','أختلف'),names:v.disagree||[],mine:state.me.vote==='disagree'}];
  return(['A','B'] as const).map(k=>({id:k,label:pairLabel(k)||'',names:v[k]||[],mine:state.me.vote===k}))})();
 const headline=state.winners.length?kind==='majority'?b('Right on the majority: ','توقعوا الأغلبية صح: ')+state.winners.map(nameOf).join(' · '):kind==='likely'?b('Most votes: ','الأكثر أصوات: ')+state.winners.map(nameOf).join(' · '):b('The majority gets a point.','الأغلبية تاخذ نقطة.'):kind==='hottakes'?'':b('A tie. No points this round.','تعادل. ما فيه نقاط هالجولة.');
 return<section className="table-vote" aria-live="polite"><span className="eyebrow">{kindName(kind).toUpperCase()} · {b('TABLE','طاولة')} <bdi dir="ltr">{state.code}</bdi></span>
  {error&&<p className="feedback" role="alert">{error}</p>}
  {state.phase==='lobby'&&<><h1>{b('Scan to join','امسح للانضمام')}</h1><RoomQr url={joinUrl}/><p className="table-vote-code" dir="ltr">{state.code}</p><p>{b('Scan the code with your phone camera, or open this venue page, pick Table Vote and type the four digits.','امسح الرمز بكاميرا جوالك، أو افتح صفحة المكان واختر تصويت الطاولة واكتب الأرقام الأربعة.')}</p></>}
  {state.phase==='voting'&&prompt&&<><h1>{b('Round ','الجولة ')}{state.round}</h1><h2>{prompt.text}</h2>
   {kind==='likely'?<div className="table-vote-options">{state.players.map(p=><button key={p.id} className={state.me.vote===p.id?'chosen':''} aria-pressed={state.me.vote===p.id} disabled={busy} onClick={()=>vote(p.id)}><bdi>{p.name}</bdi></button>)}</div>
   :kind==='hottakes'?<div className="table-vote-options">{(['agree','disagree'] as const).map(k=><button key={k} className={state.me.vote===k?'chosen':''} aria-pressed={state.me.vote===k} disabled={busy} onClick={()=>vote(k)}>{k==='agree'?b('Agree','أتفق'):b('Disagree','أختلف')}</button>)}</div>
   :<><div className="table-vote-options">{(['A','B'] as const).map(k=><button key={k} className={state.me.vote===k?'chosen':''} aria-pressed={state.me.vote===k} disabled={busy} onClick={()=>vote(k)}>{pairLabel(k)}</button>)}</div>
    {kind==='majority'&&<><h3>{b('What will the table pick?','وش بتختار الطاولة؟')}</h3><div className="table-vote-levels" role="group" aria-label={b('Your prediction','توقعك')}>{(['A','B'] as const).map(k=><button key={k} className={state.me.prediction===k?'active':''} aria-pressed={state.me.prediction===k} disabled={busy} onClick={()=>predict(k)}>{pairLabel(k)}</button>)}</div></>}</>}
   <p className="small">{state.players.filter(p=>p.voted).length}/{state.players.length} {b('voted','صوتوا')}</p></>}
  {state.phase==='reveal'&&prompt&&<><h1>{b('Results','النتيجة')}</h1><h2>{prompt.text}</h2><RevealStage groups={groups} resetKey={state.code+':'+state.round}/>
   {kind==='majority'&&state.predicted&&<p className="small">{(['A','B'] as const).map(k=>`${b('Predicted','توقعوا')} ${pairLabel(k)}: ${(state.predicted?.[k]||[]).join(' · ')||'—'}`).join('  |  ')}</p>}
   {headline&&<p>{headline}</p>}</>}
  {state.phase==='finished'&&<h1>{b('Thanks for playing','شكرًا للعب')}</h1>}
  {scored&&<aside className="score-panel"><h3>{state.phase==='finished'?b('Final scores','النقاط النهائية'):b('Scoreboard','لوحة النقاط')}</h3>{rank.map(p=><div className={'score-row'+(state.winners.includes(p.id)&&state.phase==='reveal'?' gained':'')} key={p.id}><span><bdi>{p.name}</bdi>{p.isHost&&<small> · {b('host','المضيف')}</small>}</span><b>{p.score}</b></div>)}</aside>}
  {!scored&&state.phase==='lobby'&&<aside className="score-panel"><h3>{b('At the table','على الطاولة')} ({state.players.length})</h3>{state.players.map(p=><div className="score-row" key={p.id}><span><bdi>{p.name}</bdi>{p.isHost&&<small> · {b('host','المضيف')}</small>}</span></div>)}</aside>}
  {scored&&state.phase==='lobby'&&<p className="small">{b('At the table: ','على الطاولة: ')}{state.players.length}</p>}
  {isHost&&kind==='menu'&&(state.phase==='lobby'||state.phase==='reveal')&&<div className="table-vote-menu"><h3>{b('Pick two items for the table to vote on','اختر عنصرين تصوتون عليهم')}</h3><div className="table-vote-levels" role="group" aria-label={b('Menu items','عناصر المنيو')}>{usableMenu.map((i,idx)=><button key={idx} className={picked.includes(idx)?'active':''} aria-pressed={picked.includes(idx)} onClick={()=>setPicked(p=>p.includes(idx)?p.filter(x=>x!==idx):p.length<2?[...p,idx]:[p[1],idx])}>{itemName(i)}</button>)}</div></div>}
  {isHost&&state.phase!=='finished'&&<div className="table-vote-actions">{levelPicker}
   {(state.phase==='lobby'||state.phase==='reveal')&&<><button className="primary" disabled={busy||state.players.length<2||(kind==='menu'&&picked.length!==2)} onClick={()=>nextRound(picked)}>{state.phase==='lobby'?b('Start first round','ابدأ الجولة الأولى'):b('Next round','الجولة التالية')}</button>{kind==='menu'&&<button className="secondary" disabled={busy||state.players.length<2} onClick={()=>nextRound()}>{b('Surprise me','فاجئني')}</button>}</>}
   {state.phase==='voting'&&<button className="primary" disabled={busy} onClick={reveal}>{b('Reveal results','اكشف النتيجة')}</button>}
   {state.phase!=='lobby'&&<button className="secondary" disabled={busy} onClick={finish}>{b('Finish game','أنهِ اللعبة')}</button>}</div>}
  {!isHost&&state.phase!=='finished'&&<p className="small">{state.phase==='lobby'?b('The host will start the first round.','المضيف راح يبدأ الجولة الأولى.'):state.phase==='reveal'?b('Waiting for the host’s next round.','ننتظر الجولة التالية من المضيف.'):''}</p>}
  <div className="table-vote-actions"><button className="text-button" onClick={leave}>{state.phase==='finished'?b('Back to games','رجوع للألعاب'):b('Leave table','اترك الطاولة')}</button></div></section>;
}
