import { useEffect, useRef, useState } from 'react';
import './chain.css';

// 영어 끝말잇기의 진행 화면. 차례·사전 확인·채점은 서버(wordchain.py)가 맡습니다.
const pad = n => String(n).padStart(2,'0');

// 낱말 하나가 역 하나. 첫 글자가 역 표시 안에 들어가고, 노선 색은 이은 모둠을 나타냅니다
const LINES = ['#3f83ff','#1fb866','#ff7d1f','#22b8e6','#b374e6','#d39a4e'];
const lineColor = i => LINES[i % LINES.length];

export function Train({ chain, all = false }) {
  const names = [...new Set(chain.map(c => c.name).filter(Boolean))];
  const box = useRef(null);
  useEffect(() => { if (!all && box.current) box.current.scrollTop = box.current.scrollHeight; }, [chain.length, all]);
  return <div className={'ch-train'+(all?' is-all':'')+(chain.length<9?' is-short':'')} ref={box}>{chain.map(({word,meaning,name,gain},i)=>
    <div key={word} className="ch-stop" style={{'--c':name?lineColor(names.indexOf(name)):'#7d8891'}}>
      <i aria-hidden="true">{word[0]}</i><strong lang="en">{word}</strong>
      <small>{meaning||'　'}</small>
      <span>{name?name+' '+gain+'점':'출발역'}</span>
    </div>)}</div>;
}

export function ChainPlay({ state, time, busy, send, control, ranks }) {
  const {problem,host,index,seconds}=state;
  const {chain,letter,turn,now,next,mine,hint,asked,count,laps}=problem;
  const [word,setWord]=useState('');
  const input=useRef(null);
  useEffect(()=>{ setWord(''); if(mine) input.current?.focus(); },[turn,mine]);
  const act=(action,value='')=>send('word',{turn,action,word:value});
  return <div className="ar-match">
    <div className={'ar-stage ar-chain'+(mine?' is-mine':'')}>
      <div className="ar-row ar-top"><strong className="ar-round"><b>{index}</b> / {laps} 바퀴, 낱말 {count}개</strong>
        <div className="ar-timer"><i style={{width:Math.min(100,time/seconds*100)+'%'}}/></div>
        <b className={'ar-clock '+(time<6?'urgent':'')}>{pad(Math.floor(time/60))}:{pad(time%60)}</b></div>
      <Train chain={chain}/>
      <div className="ch-now" aria-live="polite">
        <span className="ch-letter">{letter}</span>
        <div><h2>{mine?'우리 차례입니다':now+' 차례'}</h2>
          <p>{mine?'‘'+letter+'’로 시작하는 낱말을 이으세요.':'다음은 '+next+' 차례입니다. ‘'+letter+'’로 시작하는 낱말을 미리 떠올려 보세요.'}</p></div>
      </div>
      {hint && <div className="ar-answer">힌트 <b>{hint.mask.split('').join(' ')}</b> {hint.meaning}</div>}
      {mine && <form className="ch-form" onSubmit={e=>{e.preventDefault();if(word.trim())act('say',word);}}>
        <input ref={input} value={word} maxLength={20} placeholder={'첫 글자 '+letter} aria-label="영어 낱말" lang="en"
          autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} onChange={e=>setWord(e.target.value)}/>
        <button className="ar-go" disabled={busy||!word.trim()||!time}>잇기</button>
      </form>}
      {mine && <div className="ar-row ch-help">
        <button disabled={busy||!!hint} onClick={()=>act('hint')}>힌트 보기 (점수 절반)</button>
        <button disabled={busy} onClick={()=>act('pass')}>통과</button>
      </div>}
      {host && <div className="ar-controls">
        {asked && <button className="ar-go" disabled={busy} onClick={()=>control('accept')}>‘{asked}’ 인정하기</button>}
        <button disabled={busy} onClick={()=>control('extend')}>+30초</button>
        <button disabled={busy} onClick={()=>control('skip')}>차례 넘기기</button>
        <button disabled={busy} onClick={()=>{if(confirm('여기서 끝내고 결과를 볼까요?'))control('finish');}}>마치기</button>
      </div>}
    </div>
    {ranks}
  </div>;
}
