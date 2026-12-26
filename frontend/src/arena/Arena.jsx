import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { sheetFromMatch } from '../lib/assess';
import { QRCodeSVG } from 'qrcode.react';
import { request } from '../lib/api';
import { countView } from '../lib/counts';
import { Board, Emblem, catalog, screenOnly } from './Games';
import RulesVideo from './RulesVideo';
import { ChainPlay, Train } from './Chain';
import { nextPicks, picksReady, thinkingGames } from './Thinking';
import { supportsBook } from '../lessons/strategy';
import StrategyBook from '../lessons/StrategyBook';
import { useTool } from '../hooks/useTool';
import ScreenPrep from './ScreenPrep';
import './arena.css';

const post = (path,body) => request('/api/arena'+path,{method:'POST',body});
const pad = n => String(n).padStart(2,'0');

function Standings({ state }) {
  const live=state.phase==='play';
  const chain=live && state.game==='chain'; // 차례로 하는 게임은 제출 여부 대신 마지막 낱말을 보여 줍니다.
  return <aside className="ar-ranks">
    <div className="ar-row"><strong>{live&&!chain?'제출 현황':'스코어보드'}</strong><small>{live && !chain && state.players.filter(p=>p.submitted).length+' / '}{state.players.length}{state.mode==='team'?'팀':'명'}</small></div>
    <div className="ar-list">{state.players.map((p,i)=>
      <div key={p.name} className={chain&&p.name===state.problem.now?'is-turn':p.submitted?'sent':''}>
        <small>{pad(i+1)}</small><strong>{p.name}</strong>
        <span>{chain?(p.name===state.problem.now?'지금 차례':p.choice||''):live?(p.submitted?'제출 ✓':'생각 중'):state.phase==='reveal'?(p.choice?p.choice+'　'+(p.gain>0?'+':'')+p.gain:'미제출'):''}</span>
        <b>{p.points}</b>
      </div>)}</div>
  </aside>;
}

const modes = [
  ['team','모둠전','모둠당 기기 1대 · 최대 12팀'],
  ['solo','개인전','학생당 기기 1대 · 최대 40명'],
  ['screen','교실 화면','학생 기기 없이 함께 풀기'],
];

// 진행 방법과 정리 질문. 자료의 memo 가 "진행 방법 정리 질문 · 질문" 형태입니다.
function GuideNote({game}) {
  const {data:tool}=useTool('studio-'+game);
  if(!tool?.memo)return null;
  const [guide,question]=tool.memo.split(' 정리 질문 · ');
  return <div className="ar-guide">
    {tool.about && <>
      <p>{tool.about.story}</p>
      <ol>{tool.about.steps.map(step=><li key={step}>{step}</li>)}</ol>
      <p><b>점수</b>　{tool.about.score}</p>
    </>}
    <p>{tool.about && <b>진행 팁　</b>}{guide}</p>
    {question && <p><b>정리 질문</b>　{question}</p>}
  </div>;
}

function Setup({host,game,code,enter,busy,book,setBook,onPrep}) {
  const only=screenOnly.includes(game);
  const [mode,setMode]=useState(only?'screen':'team');
  const turns=game==='chain';
  const [seconds,setSeconds]=useState(turns?20:90);
  const [name,setName]=useState('');
  const [pin,setPin]=useState(code||'');
  const info=catalog[game];
  return <div className="ar-setup">
    <div className="ar-hero">{host?<RulesVideo game={game}/>:<Emblem game="signal"/>}
      <small>{host?info[1]:'PLAYER ACCESS'}</small>
      {host ? <>
        <div className="ar-title"><h1>{info[0]}</h1><p>{info[2]}</p></div>
        <GuideNote game={game}/>
      </> : <>
        <h1>게임 참가</h1>
        <p>모둠전은 대표 한 명만 접속하세요.</p>
      </>}
    </div>
    {host?<div className="ar-box">
      <small>{only?'교실 화면 하나로 함께 하는 게임입니다':'어떻게 참여하나요?'}</small>
      <div className="ar-modes" role="group" aria-label="참여 방식">{modes.filter(([key])=>!only||key==='screen').map(([key,title,help])=>
        <button key={key} disabled={busy} aria-pressed={mode===key} onClick={()=>setMode(key)}><b>{title}</b><span>{help}</span></button>)}</div>
      {supportsBook('studio-'+game) && <div className="ar-book">
        <div><b>{book?'교과서 문제 적용됨':'우리 반 교과서로 바꾸기'}</b>
          <span>{book?'교과서 내용으로 '+book.total+'라운드를 진행합니다.':'교과서 PDF를 읽거나 내용을 적으면 게임 문제가 바뀝니다.'}</span></div>
        <StrategyBook id={'studio-'+game} book={book} onApply={setBook} className=""/>
      </div>}
      {mode==='screen' ? <>
        <p>선생님 화면을 전자칠판에 띄우고 함께 답을 정하세요. 다음 단계에서 점수를 받을 모둠·학생과 제한 시간을 정합니다.</p>
        <button className="ar-go" onClick={onPrep}>시작 준비　→</button>
      </> : <>
        <small>{turns?'한 차례 제한 시간':'라운드 제한 시간'}</small>
        <div className="ar-times" role="group" aria-label="제한 시간">{(turns?[15,20,30,60]:[60,90,180,300]).map(t=><button key={t} disabled={busy} aria-pressed={seconds===t} onClick={()=>setSeconds(t)}>{t%60?t+'초':t/60+'분'}</button>)}</div>
        <p aria-live="polite">대기실에서 {mode==='team'?'모둠 대표 한 명씩':'학생 각자'} QR이나 참가 코드로 접속하면 게임을 시작하세요.</p>
        <button className="ar-go" disabled={busy} onClick={()=>enter('',{game,mode,seconds,book:book?.text||''})}>{busy?'대기실 준비 중…':'대기실 열기　→'}</button>
      </>}
    </div>:<form className="ar-box" onSubmit={e=>{e.preventDefault();enter('/'+pin+'/join',{name:name.trim()});}}>
      <label>참가 코드<input required inputMode="numeric" pattern="[0-9]{6}" placeholder="숫자 6자리" value={pin} onChange={e=>setPin(e.target.value.replace(/\D/g,'').slice(0,6))}/></label>
      <label>모둠 이름 또는 별명<input required maxLength={12} value={name} placeholder="실명 대신 별명을 입력하세요" onChange={e=>setName(e.target.value)}/></label>
      <button className="ar-go" disabled={busy||!name.trim()||pin.length!==6}>참가하기 →</button>
    </form>}
  </div>;
}

function Lobby({state,code,origin,control,busy}){
  const local=['localhost','127.0.0.1'].includes(new URL(origin).hostname);
  return <div className="ar-lobby">
    {state.host?<div className="ar-lobby__top">
    <div className="ar-invite">
      {!local && <QRCodeSVG value={origin+'/join/'+code} size={220} marginSize={3}/>}
      <div><small>참가 코드</small><h1>{code.slice(0,3)} {code.slice(3)}</h1>
        <p>{origin}/join</p>
        <p>{local?'현재 이 기기에서만 접속됩니다. 교실용 서버를 실행하세요.':state.mode==='team'?'같은 Wi-Fi에서 모둠 대표 한 명이 접속하세요.':'같은 Wi-Fi에서 각자 접속하세요.'}</p>
      </div>
    </div>
    <div className="ar-lobby__video">
      <RulesVideo game={state.game} compact/>
      <p>학생들이 들어오는 동안 소개 영상을 틀어 주세요. 모두 모이면 ‘게임 시작’을 누릅니다.</p>
    </div>
    </div>:<div className="ar-wait"><Emblem game={state.game}/><h2>{state.me} 참가 완료</h2><p>진행자가 시작할 때까지 기다려 주세요.</p></div>}
    <div className="ar-row"><strong>참가 {state.players.length}{state.mode==='team'?'팀':'명'}</strong>
      {state.host && <button className="ar-go" disabled={busy||!state.players.length} onClick={()=>control('start')}>게임 시작 ▶</button>}
    </div>
    <div className="ar-names">{state.players.map(p=><span key={p.name}>{p.name}</span>)}</div>
  </div>;
}

export default function Arena({host=false}){
  const {game,code}=useParams();
  const navigate=useNavigate();
  const key='arena:'+(host?'host:'+game:'player:'+(code||''));
  const [session,setSession]=useState(()=>JSON.parse(sessionStorage.getItem(key)||'null'));
  const [state,setState]=useState(null);
  const [origin,setOrigin]=useState(location.origin);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [offline,setOffline]=useState(false);
  const [picks,setPicks]=useState([]);
  const [book,setBook]=useState(null);
  const [prep,setPrep]=useState(false); // 교실 화면의 시작 준비 단계
  const [time,setTime]=useState(0);
  const expires=useRef(0);
  const version=useRef(0);
  const screen=useRef(null);
  const title=state?.title||catalog[game]?.[0]||'게임 참가';
  const info=catalog[state?.game||game];
  const player=state?.players.find(p=>p.name===state.me);
  const active=state?.phase==='play';
  useEffect(()=>{ if(host&&catalog[game]) countView('studio-'+game); },[host,game]);
  useEffect(()=>{
    window.scrollTo({top:0,behavior:'instant'});
    if(screen.current) screen.current.scrollTop=0;
  },[game,state?.phase,state?.index]);
  function accept(data){
    expires.current=Date.now()+data.remaining*1000;
    setTime(Math.ceil(data.remaining));
    setOffline(false);
    setState(data);
  }
  function leave(){
    version.current++;
    sessionStorage.removeItem(key);
    setSession(null);
    setState(null);
    setError('');
    setOffline(false);
  }
  useEffect(()=>{
    if(!host || !['localhost','127.0.0.1'].includes(location.hostname)) return;
    fetch('/classroom.local.json',{cache:'no-store'}).then(r=>r.json()).then(data=>{
      if(/^http:\/\/[\d.]+:4180$/.test(data.origin)) setOrigin(data.origin);
    }).catch(()=>{});
  },[host,session]);
  useEffect(()=>{
    setPicks([]);
    setError('');
  },[state?.index]);
  useEffect(()=>{
    if(!session)return;
    let disposed=false, timer;
    async function poll(){
      const stamp=version.current;
      try{
        const data=await post('/'+session.code+'/state',{token:session.token});
        if(!disposed && stamp===version.current)accept(data);
      }catch(err){
        if(disposed || stamp!==version.current)return;
        if([403,404].includes(err.status)){leave();setError(err.message);return;}
        setOffline(true);
      }
      if(!disposed)timer=setTimeout(poll,1300);
    }
    poll();
    const tick=setInterval(()=>setTime(Math.max(0,Math.ceil((expires.current-Date.now())/1000))),250);
    return ()=>{disposed=true;clearTimeout(timer);clearInterval(tick);};
  },[session]);
  async function run(fn){
    setBusy(true);setError('');version.current++;
    try {await fn();} catch(err){setError(err.message);}
    finally {version.current++;setBusy(false);}
  }
  const enter=(path,body)=>run(async()=>{
    const data=await post(path,body);
    const saved={code:data.code,token:data.token};
    sessionStorage.setItem(key,JSON.stringify(saved));
    setSession(saved);accept(data.state);
  });
  const send=(path,body)=>run(async()=>{
    const data=await post('/'+session.code+'/'+path,{token:session.token,index:state.index,...body});
    if(data.closed)leave();else accept(data);
  });
  const control=action=>send('control',{action,phase:state.phase});
  function toggle(i){
    setError('');
    if(thinkingGames.includes(state.game))setPicks(old=>nextPicks(state.game,state.problem,old,i));
    else if(['press','council','vault'].includes(state.game))setPicks(old=>old.includes(i)?old.filter(v=>v!==i):[...old,i]);
    else setPicks([i]);
  }
  if(host && !info)return <Link to="/main">자료실로 돌아가기</Link>;
  const locked=busy||!!player?.submitted||time===0;
  return <main className={'arena '+(host?'ar-host':'ar-player')+((state?.game||game)==='vault'?'':' ar-hud')} ref={screen} style={{'--beam':info?.[4]||'#55edd6'}}>
    <div className="ar-shell">
      <header className="ar-row ar-nav">
        {host?<Link to="/main">←　게임 목록</Link>:<strong>{(state?.game||game)==='vault'&&'◈　'}{session?.code||'쌤메이드'}</strong>}
        {state && <strong>{title}　·　{state.mode==='team'?'모둠전':'개인전'}　·　{state.seconds}초{state.book?'　·　교과서 문제':''}</strong>}
        <div className="ar-row">
          {state && host && <button disabled={busy} onClick={()=>{if(confirm('모든 참가자의 경기를 종료할까요?'))control('close');}}>방 종료</button>}
          {host && <button onClick={()=>document.fullscreenElement?document.exitFullscreen():screen.current.requestFullscreen?.()}>⛶ 전체 화면</button>}
          {!host && player && <b>{player.name}　{player.points}점</b>}
        </div>
      </header>
      {host && (!session || state?.phase==='lobby') && <div className="ar-steps">
        <span aria-current={!session&&!prep?'step':undefined}>01 진행 설정</span> → <span aria-current={session||prep?'step':undefined}>02 시작 준비</span> → <span>03 게임 진행</span>
      </div>}
      {(error||offline) && <p role="alert">{offline?'연결을 다시 시도합니다…':error}</p>}
      {!session?(host&&prep?<ScreenPrep game={game} book={book} onBack={()=>setPrep(false)}/>:<Setup {...{host,game,code,enter,busy,book,setBook}} onPrep={()=>{setPrep(true);window.scrollTo({top:0});}}/>):!state?<p>경기장 연결 중…</p>:
       state.phase==='lobby'?<Lobby {...{state,origin,control,busy}} code={session.code}/>:
       active&&state.game==='chain'?<ChainPlay {...{state,time,busy,send,control}} ranks={<Standings state={state}/>}/>:
       <div className="ar-match">
         <div className="ar-stage" key={state.phase+state.index}>
           {state.phase==='final'?<>
              <Emblem game={state.game}/><small>FINAL　/　최종 결과</small>
              <h1>{state.game==='coast'?state.feedback:state.players.filter(p=>p.points===state.players[0].points).map(p=>p.name).join(' · ')}</h1>
              <h2>{state.game==='coast'?'함께 세운 전략을 돌아봅시다':state.players[0].points+'점 · 최고 점수'}</h2>
              {state.game==='chain' && <Train chain={state.problem.chain} all/>}
              <p>{state.question}</p>
              {host && <button className="ar-go" disabled={busy} onClick={()=>control('restart')}>같은 멤버로 다시 하기</button>}
              {host && <button onClick={()=>{
                try{ navigate('/assess/studio-'+state.game+'?sheet='+encodeURIComponent(sheetFromMatch('studio-'+state.game,session.code,state))); }
                catch{ setError('이 브라우저에 평가표를 저장하지 못했습니다.'); }
              }}>이 결과로 학생 평가하기</button>}
              {host && <small>평가 내용이 학생에게 보이지 않도록 화면 공유를 끄고 여세요.</small>}
           </>:<>
             <div className="ar-row"><small>ROUND　{pad(state.index)} / {pad(state.total)}</small>
               {active?<b className={'ar-clock '+(time<11?'urgent':'')}>{pad(Math.floor(time/60))}:{pad(time%60)}</b>:<strong>결과 공개</strong>}
             </div>
             {active && <div className="ar-timer"><i style={{width:Math.min(100,time/state.seconds*100)+'%'}}/></div>}
             <h2>{info[2]}</h2>
             {active?<p>{info[3]}</p>:<div className="ar-answer">{state.feedback}</div>}
             <Board {...{state,picks,toggle,busy}} ask={control} locked={!active||locked}/>
             {host?<div className="ar-controls">
               {active?<>{state.problem.clues && <button disabled={busy||state.problem.clues.length===3} onClick={()=>control('hint')}>다음 단서</button>}
                 <button disabled={busy} onClick={()=>control('extend')}>+30초</button>
                 <button className="ar-go" disabled={busy} onClick={()=>{
                   if (!time || state.players.every(p=>p.submitted) || confirm('아직 제출하지 않은 참가자가 있습니다. 제출을 마감하고 공개할까요?')) control('reveal');
                 }}>결과 공개</button>
               </>:<button className="ar-go" disabled={busy} onClick={()=>control('next')}>{state.index===state.total?'최종 결과':'다음 라운드'} →</button>}
             </div>:active?<button className="ar-go" disabled={locked||!picks.length||(state.game==='press'&&picks.length!==state.problem.options.length)||(state.game==='vault'&&picks.length!==3)||(thinkingGames.includes(state.game)&&!picksReady(state.game,state.problem,picks))} onClick={()=>send('answer',{picks})}>
               {player?.submitted?'제출 완료 ✓':!time?'시간 종료':busy?'제출 중…':'최종 제출'}
             </button>:<p>{player?.submitted?'내 선택 '+player.choice+'　'+(player.gain>0?'+':'')+player.gain+'점':'미제출'} · 다음 화면을 기다려 주세요.</p>}
           </>}
         </div>
         {(host || !active) && <Standings state={state}/>}
       </div>}
    </div>
  </main>;
}

