import { useEffect, useState } from 'react';
import { ballColor, People } from './Marks';
import './thinking.css';

// 사고 요소를 수업에 옮긴 게임 일곱 개의 문제 화면. 출제와 채점은 서버(thinking.py)가 맡습니다.
export const thinkingGames = ['drawer','words','forge','robot','atoll','booth','marble'];
const isSign = i => i >= 5; // 셈 대장간: 앞의 다섯 장은 수, 나머지는 기호
const last = list => list[list.length-1];
const near = (a,b,cols) => Math.abs(a%cols-b%cols)+Math.abs(Math.floor(a/cols)-Math.floor(b/cols)) === 1;

export function nextPicks(game, problem, picks, i) {
  if (['atoll','booth','marble'].includes(game)) return [i];
  // 길은 다시 누른 칸부터 뒤를 모두 지웁니다.
  if (picks.includes(i)) return game==='robot' ? picks.slice(0,picks.indexOf(i)) : picks.filter(v=>v!==i);
  return canPick(game,problem,picks,i) ? [...picks,i] : picks;
}
function canPick(game, problem, picks, i) {
  if (game==='forge') return picks.includes(i) ? last(picks)===i : picks.length<5 && isSign(i)===(picks.length%2===1);
  if (picks.includes(i)) return true;
  if (game==='words') return picks.length<3;
  if (game==='robot') {
    const at=picks.length ? last(picks) : problem.start;
    return at!==problem.goal && picks.length<7 && near(at,i,problem.cols);
  }
  return true;
}
export function picksReady(game, problem, picks) {
  if (game==='words') return picks.length===3;
  if (game==='forge') return picks.length===5;
  if (game==='robot') return last(picks)===problem.goal;
  return picks.length>0;
}

function Study({ left }) {
  const [now,setNow]=useState(Math.ceil(left));
  useEffect(()=>{
    const end=Date.now()+left*1000;
    const show=()=>setNow(Math.max(0,Math.ceil((end-Date.now())/1000)));
    show();
    const id=setInterval(show,200);
    return ()=>clearInterval(id);
  },[left]);
  return <div className="ar-prompt">{now ? <>카드의 자리를 외우세요. <b>{now}초</b> 남았습니다</> : '카드를 뒤집습니다'}</div>;
}

export function ThinkingBoard({ state, picks, toggle, locked }) {
  const { game, host, problem }=state;
  const { options, solution, study, counts, crowd }=problem;
  const revealed=state.phase==='reveal';
  const faces={
    words:(o,i)=>o ? <b>{o}</b> : <span className="tk-back">{i+1}</span>,
    robot:(o,i)=>i===problem.start ? <strong>출발</strong> : o===null ? <span>공사 중</span> :
      <><b>{o}</b>{i===problem.goal && <small>집</small>}</>,
    booth:(o,i)=><><strong>{o}</strong><People n={crowd[i]}/><b>손님 {crowd[i]}명</b>{counts && <small>{counts[i]}{state.mode==='team'?'팀':'명'} 선택</small>}</>,
    marble:(o,i)=><><strong className="ar-letter">{'ABCD'[i]}</strong><span>{o}</span>{problem.fractions && <b>{problem.fractions[i]}</b>}</>,
    forge:(o,i)=><b>{o}</b>,
    drawer:o=><b>{o}</b>,
    atoll:(o,i)=><><b>{o}</b>{problem.shown?.includes(i) && <small>등대</small>}</>,
  };
  const card=(o,i)=>{
    const order=picks.indexOf(i);
    const fixed=game==='robot' && (o===null || i===problem.start);
    const face=<>{faces[game](o,i)}{order>=0 && game==='robot' && <em>{order+1}</em>}</>;
    const style=[
      solution?.includes(i) && 'ar-winner',
      game==='robot' && o===null && 'tk-wall',
      game==='robot' && i===problem.start && 'tk-start',
      problem.shown?.includes(i) && !solution?.includes(i) && 'tk-beacon',
    ].filter(Boolean).join(' ');
    return host||fixed ? <div key={i} className={style}>{face}</div> :
      <button key={i} className={style} aria-pressed={order>=0} aria-label={game==='words' && !o ? (i+1)+'번 카드' : undefined}
        disabled={locked||!!study||!canPick(game,problem,picks,i)} onClick={()=>toggle(i)}>{face}</button>;
  };
  const cards=options.map(card);
  return <div className={'ar-puzzle tk ar-'+game}>
    {game==='drawer' && <>
      <div className="tk-drawers">
        <div className="is-in"><small>같은 서랍에 든 것</small><b>{problem.inside.join(', ')}</b></div>
        <div><small>이 서랍에 넣지 않은 것</small><b>{problem.outside.join(', ')}</b></div>
      </div>
      <div className="ar-rules is-small"><small>서랍의 기준은 이 중 하나입니다</small>{problem.rules.map(rule=><span key={rule}>{rule}</span>)}</div>
    </>}
    {game==='words' && (study ? <Study left={study}/> : <div className="ar-prompt">{problem.prompt}</div>)}
    {game==='forge' && <>
      <div className="ar-prompt">주문받은 수 <b>{problem.target}</b></div>
      {!host && <div className="tk-formula" aria-label="만든 식">{[0,1,2,3,4].map(n=>
        <span key={n} className={picks[n]===undefined?'':'on'}>{options[picks[n]]}</span>)}</div>}
    </>}
    {game==='atoll' && <div className="ar-clues">{[0,1,2].map(i=><div key={i} className={problem.clues[i]?'lit':''}>
      <small>단서 {i+1}</small><b>{problem.clues[i]||'아직 몰라요'}</b></div>)}</div>}
    {game==='marble' && <>
      <div className="tk-balls">{problem.marbles.map(([n,c])=>
        <i key={n} role="img" aria-label={['빨강','파랑','노랑'][c]+' '+n+'번'} style={ballColor(c)}>{n}</i>)}</div>
      <div className="ar-prompt">{problem.prompt}</div>
    </>}
    {game==='forge' ? <>
      <div className="ar-options">{cards.slice(0,5)}</div>
      <div className="ar-options tk-signs">{cards.slice(5)}</div>
    </> : <div className="ar-options">{cards}</div>}
    {game==='robot' && !host && !revealed && <strong className="ar-count">지금까지 {picks.length}칸, {picks.reduce((sum,i)=>sum+options[i],0)}분</strong>}
  </div>;
}
