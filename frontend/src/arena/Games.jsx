import { ThinkingBoard, thinkingGames } from './Thinking';

export const catalog = {
  vault: ['삼색 금고','초등 수학','금고를 여는 카드 세 장을 찾으세요','합과 색의 종류, 도형의 종류를 모두 맞히면 10점입니다. 순서는 상관없습니다.','#e3b25c'],
  case: ['종이 울린 뒤','중학교 창체','세 가지 질문으로 사건을 해결하세요','모둠별로 질문을 제안하세요. 진행자가 세 개까지 공개합니다. 가장 타당한 설명을 고르면 10점입니다.','#e08a5f'],
  market: ['마지막 종가','초등 사회','오늘의 뉴스로 투자처를 결정하세요','한 주를 사서 장 마감에 팝니다. 가격 변화만큼 점수를 얻거나 잃고, 현금을 고르면 0점입니다.','#6fbf8f'],
  relay: ['두 개의 열쇠','초등 수학','두 수의 관계를 식으로 바꿔 보세요','파란 열쇠가 항상 더 큽니다. 두 수를 알아낸 뒤 큰 수를 선택하면 10점입니다.','#b49ae0'],
  signal: ['신호탑의 비밀', '초등 수학', '단서에 맞는 신호탑을 찾으세요', '단서가 하나씩 늘어납니다. 정답을 제출한 시점에 따라 10 · 8 · 6점을 얻습니다.', '#5fbfb2'],
  press: ['뒤섞인 호외', '초등 국어', '문장을 원래 순서대로 선택하세요', '모두 맞히면 10점, 아니면 자리가 맞는 문장마다 1점입니다. 선택한 카드를 다시 누르면 취소됩니다.', '#d9a75a'],
  lab: ['안개섬 연구소', '중학교 과학', '미지의 액체 밀도를 추리하세요', '시료의 밀도는 질량 ÷ 부피입니다. 액체보다 밀도가 작은 시료는 뜹니다. 단서별 10 · 8 · 6점.', '#74b3d6'],
  council: ['열두 칸의 도시', '중학교 사회', '예산 12칸으로 도시의 세 목표를 채우세요', '교통 · 환경 · 복지 순서입니다. 모두 충족하면 10점에 남긴 예산을 더하고, 미달 시 목표당 2점입니다.', '#e58c6c'],
  orbit: ['궤도 설계국', '고등학교 수학', '기대 순이익이 가장 큰 항로는?', '성공할 때만 보상을 받고 연료비는 항상 냅니다. 성공 확률 × 보상 − 연료비가 가장 크면 10점입니다.', '#a39ce6'],
  coast: ['공동 어장의 겨울', '고등학교 사회', '다섯 계절 동안 함께 어장을 지키세요', '각자 1~5마리 선택. 모두 12점 이상과 잔여 목표를 함께 달성하세요. 어획량이 소득이며 자원 초과 시 전원 0점, 고갈 시 종료됩니다.', '#62bccb'],
  drawer: ['표본실의 비밀 서랍','초등 과학','같은 서랍에 들어갈 카드를 모두 고르세요','서랍 안에 있는 것에만 맞는 기준을 찾으세요. 모두 맞히면 10점, 아니면 맞힌 카드마다 2점을 얻고 틀린 카드마다 2점을 잃습니다.','#d9a75a'],
  words: ['사라진 낱말 카드','초등 영어','낱말 카드의 자리를 기억하세요','15초 뒤 카드가 뒤집히고 문제가 나옵니다. 세 장을 모두 맞히면 10점, 아니면 한 장에 3점입니다.','#6fbf8f'],
  forge: ['셈 대장간','초등 수학','수와 기호로 주문받은 수를 만드세요','수 · 기호 · 수 · 기호 · 수 순서로 고릅니다. 곱셈과 나눗셈을 먼저 계산합니다. 정확하면 10점, 가까우면 6 · 3 · 1점.','#e08a5f'],
  robot: ['새벽 배달 로봇','중학교 정보','가장 빨리 도착하는 길을 설계하세요','출발부터 이어진 칸을 차례로 누릅니다(최대 7칸). 가장 빠른 길이면 10점, 늦어질수록 7 · 4 · 2점입니다.','#74b3d6'],
  atoll: ['좌표 섬 탐사대','중학교 수학','보물이 묻힌 점의 좌표를 찾으세요','거리는 가로와 세로로 움직인 칸 수의 합입니다. 단서를 1 · 2 · 3개 보고 맞히면 10 · 8 · 6점입니다.','#62bccb'],
  booth: ['축제 거리의 빈자리','중학교 사회','어느 부스를 열까요?','같은 부스를 고른 팀끼리 손님을 똑같이 나눕니다. 나눈 손님 수가 점수입니다. 제출 전 협상은 자유입니다.','#e58c6c'],
  marble: ['안개 속 구슬','고등학교 수학','조건을 듣고 가장 그럴듯한 설명을 고르세요','조건에 맞는 구슬만 남기고 그 안에서 확률을 비교합니다. 맞히면 10점입니다.','#a39ce6'],
  choice: ['그날의 선택','중학교 역사','그 사람이라면 어떻게 했을까요?','인물의 처지와 그때 알 수 있었던 사실을 읽고 행동을 고른 뒤 까닭을 적습니다. 그 사람이 했을 법한 행동이면 최대 4점, 근거가 당시 상황에 맞으면 최대 6점입니다.','#c08a5b'],
  riddle: ['정체를 밝혀라','중학교 과학','주제 속에 숨은 정답을 질문으로 좁히세요','진행자가 모둠이 추천한 예·아니요 질문을 하나씩 공개합니다. 맞히면 10점에서 공개한 질문 하나에 2점씩 빠지고(최소 4점), 틀리면 0점입니다.','#7fb8a4'],
  chain: ['끝말잇기 특급','초등 영어','마지막 글자로 시작하는 영어 낱말을 이으세요','모둠이 차례로 낱말을 잇습니다. 한 글자에 1점, 한 번에 최대 10점입니다. 이미 나온 낱말은 쓸 수 없습니다.','#e2705a'],
  rhythm: ['사라진 한 마디','중학교 음악','빈칸의 박자를 손뼉으로 채우세요','리듬을 듣고 비어 있는 박이나 이어질 마디를 손뼉으로 칩니다. 한 번에 맞히면 10점, 두 번째에 맞히면 7점입니다.','#b07ac8'],
  teach: ['분류기를 가르쳐라','중학교 정보','AI에게 내릴 명령을 정확하게 고치세요','조건을 골라 명령을 만들고 세 번까지 연습시킵니다. 처음 보는 자료 10개 가운데 맞힌 개수가 점수입니다.','#5fa8d3'],
};
// 선생님 화면 하나로만 하는 게임. 마이크를 쓰거나(학생 기기는 교실 주소가 https 가 아니라 마이크를 못 씀) 함께 보며 고쳐 가는 게임입니다.
export const screenOnly = ['rhythm', 'teach', 'choice'];

const glyphs = {
  vault:<path d="M47 52h106v96H47zM70 100a30 30 0 1 0 60 0 30 30 0 1 0-60 0M100 77v23l18 10"/>,
  case:<><circle cx="88" cy="84" r="37"/><path d="m115 111 38 38M70 84q0-18 18-18"/></>,
  market:<path d="M43 44v108h115M57 122l30-36 25 12 40-49m-25 0h25v25"/>,
  relay:<path d="M47 71h43m-21-21v43M114 71h40M47 114l40 40m-40 0 40-40m27 20h40m-20-15v1m0 28v1"/>,
  signal: <><path d="M76 150 100 62l24 88M84 122h32l-35 24h40l-33-24M77 40q-26 22 0 44m46-44q26 22 0 44M61 25q-43 37 0 74m78-74q43 37 0 74"/><circle cx="100" cy="62" r="8" fill="currentColor"/></>,
  press: <><path d="M50 40h82v95a12 12 0 0 0 24 0V68h-24m12 79H61a11 11 0 0 1-11-11zM66 62h48M66 80h48m-48 18h18v28H66zM98 98h16m-16 14h16m-16 14h16"/></>,
  lab: <><path d="M78 35h44M86 35v48l-36 59q-4 11 10 11h80q14 0 10-11l-36-59V35M70 111q14-7 28 0t32 0"/><circle cx="89" cy="127" r="7"/><circle cx="112" cy="137" r="4"/><circle cx="103" cy="92" r="4"/></>,
  council: <path d="M37 75 100 38l63 37H37zm10 13h106M42 144h116M36 155h128M57 88v56m28-56v56m30-56v56m28-56v56M94 61h12"/>,
  orbit: <><circle cx="100" cy="96" r="42"/><ellipse cx="100" cy="96" rx="78" ry="23" transform="rotate(-32 100 96)"/><circle cx="146" cy="45" r="8" fill="currentColor"/><path d="m70 70 10 4 5 12-7 10 14 9 8 25"/></>,
  coast: <><path d="M100 37v75H52zM111 55v57h37zM41 122h118l-20 18H60zM34 156q11-10 22 0t22 0 22 0 22 0 22 0 22 0"/></>,
  drawer:<path d="M45 48h110v104H45zM45 83h110M45 118h110M90 66h20M90 101h20M90 135h20"/>,
  words:<path d="M44 62h50v68H44zM106 62h50v68h-50zM57 84h24M57 98h16M124 88q0-9 8-9t8 8q0 6-8 10v6m0 8v1"/>,
  forge:<path d="M52 92h74q22 0 30-16H90v16M80 92q0 26-16 34v14h72v-14q-16-8-16-34M70 52h38v16H70z"/>,
  robot:<><path d="M62 74h76v56H62zM100 74V54M76 130v14M124 130v14M88 114h24"/><circle cx="100" cy="49" r="6"/><circle cx="84" cy="95" r="6" fill="currentColor"/><circle cx="116" cy="95" r="6" fill="currentColor"/></>,
  atoll:<><path d="M100 42v116M42 100h116M71 94v12M129 94v12M94 71h12M94 129h12"/><path d="m122 64 14 14m0-14-14 14"/></>,
  booth:<path d="M48 78 60 48h80l12 30zM56 78v70h88V78M56 112h88M74 48l-6 30M100 48v30M126 48l6 30"/>,
  marble:<><circle cx="78" cy="112" r="24"/><circle cx="126" cy="116" r="20"/><circle cx="106" cy="70" r="18" fill="currentColor"/><path d="M44 152h112"/></>,
  choice:<><path d="M100 40v120M100 70 58 52v34l42 18M100 70l42-18v34l-42 18"/><path d="M62 146h76"/></>,
  riddle:<><path d="M70 70q0-28 30-28t30 26q0 18-22 26-8 4-8 16v8"/><circle cx="100" cy="146" r="6" fill="currentColor"/><path d="M40 52h14M146 52h14M48 120l10-6M152 120l-10-6"/></>,
  chain:<><path d="M42 82h44v42H42zM98 82h44v42H98zM86 112h12M142 112h14M50 82V66h18v16"/><circle cx="54" cy="134" r="9"/><circle cx="76" cy="134" r="9"/><circle cx="110" cy="134" r="9"/><circle cx="132" cy="134" r="9"/></>,
  rhythm:<><path d="M78 126V58l54-10v68"/><path d="M78 74l54-10"/><ellipse cx="66" cy="128" rx="13" ry="10" fill="currentColor"/><ellipse cx="120" cy="118" rx="13" ry="10" fill="currentColor"/><path d="M44 60q-8 14 0 28M156 60q8 14 0 28" strokeDasharray="2 7"/></>,
  teach:<><path d="M58 66h84v62H58zM100 66V48M82 128v14M118 128v14"/><circle cx="100" cy="43" r="6" fill="currentColor"/><path d="M76 97q14-16 32 0-18 16-32 0zM108 97l14-10v20z"/></>,
};
export function Emblem({ game }) {
  return <svg className="ar-emblem" viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    <circle className="ar-orbit" cx="100" cy="100" r="94" strokeDasharray="1 8.84" strokeWidth="5" />
    <circle cx="100" cy="100" r="85" strokeWidth="1" opacity=".4"/>
    {glyphs[game]}
  </svg>;
}

function Scene({game,i}) {
  const color = ['#2f6f6a','#3f5f9a','#b5603a','#6b55a0'][i%4];
  const size = 12+i*3;
  return <svg className="ar-scene" style={{color}} viewBox="0 0 130 76" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    {game==='signal' && <>
      <path d="M10 67h110L83 54H47Z" fill="currentColor" opacity=".18"/>
      <ellipse cx="65" cy="59" rx="28" ry="7" opacity=".48"/>
      <path d="M55 58 65 21l10 37M58 48l14 7H58l12-9M55 12q-10 9 0 18m20-18q10 9 0 18M50 7q-16 14 0 28M80 7q16 14 0 28"/>
      <circle className="ar-blip" cx="65" cy="21" r="5" fill="currentColor"/>
    </>}
    {game==='lab' && <>
      <path d="M46 7h38M51 7v50q0 11 14 11t14-11V7" fill="currentColor" fillOpacity=".09"/>
      <path d={'M54 '+(51-i*5)+'h22V56q0 9-11 9T54 56Z'} fill="currentColor" fillOpacity=".6"/>
      {[15,23,31,39,47,55].map(y=><path key={y} d={'M79 '+y+'h-6'}/>)}
      <circle cx="61" cy={55-i*4} r="3" fill="#1b2940"/>
    </>}
    {game==='orbit' && <>
      <ellipse cx="65" cy="38" rx="58" ry="23" transform={'rotate('+(i*22-22)+' 65 38)'} strokeDasharray="4 5"/>
      <circle cx="65" cy="38" r={size+8} fill="currentColor" fillOpacity=".35"/>
      <path d="M40 36q22 9 50-4M43 48q27 8 44-4"/>
      <circle className="ar-blip" cx="106" cy="21" r="4" fill="currentColor"/>
    </>}
    {game==='coast' && <>
      <path d="M12 58q9-6 18 0t18 0 18 0 18 0 18 0 18 0M12 67q9-6 18 0t18 0 18 0 18 0 18 0 18 0"/>
      <path d="M30 42h70l-12 12H42ZM63 5v32H39ZM70 17v20h19Z" fill="currentColor" fillOpacity=".35"/>
    </>}
    {game==='council' && <>
      {[1,2,3,4,5].map(n=><path key={n} d={'M'+(n*18)+' 64v-'+(14+(n*23+i*11)%42)+'h13V64Z'} fill="currentColor" fillOpacity=".26"/>)}
      <path d="M10 64h110"/>
    </>}
  </svg>;
}

export function Board({ state, picks, toggle, locked, ask, busy }) {
  const {game,problem:{options,clues,needs,stock,goal,growth}}=state;
  if (thinkingGames.includes(game)) return <ThinkingBoard {...{state,picks,toggle,locked}}/>;
  const council=game==='council';
  const {prompt, questions, opened, delta, solution}=state.problem;
  if (prompt) return <div className={'ar-puzzle challenge ar-'+game}>
    <div className="ar-prompt">{game==='riddle' && <small>주제　</small>}{prompt}</div>
    {questions && <>
      <small>질문 공개 {Object.keys(opened).length} / {state.problem.limit || 3}</small>
      <div className="ar-questions">{questions.map((q,i)=>
        <button key={i} disabled={!state.host||busy||state.phase!=='play'||!!opened[i]||Object.keys(opened).length>=(state.problem.limit || 3)}
          onClick={()=>ask('ask-'+i)}>{q} <strong>{opened[i] || state.problem.evidence?.[i]}</strong></button>)}</div>
    </>}
    <div className="ar-options">{options.map((option,i)=>{
      const picked=picks.includes(i);
      const face=game==='vault'?<>
        <span style={{color:['#c4473a','#2f6fae','#d49a1c'][option[1]]}}>{'●▲■'[option[2]]}</span>
        <b>{option[0]}</b><small>{['빨강','파랑','노랑'][option[1]]}</small>
      </>:<>
        {game==='case' && <strong>{'ABCD'[i]}</strong>}{option}
        {delta && <b>{delta[i]>0?'▲ +':delta[i]<0?'▼ ':''}{delta[i]}</b>}
      </>;
      const style=solution?.includes(i)?'ar-winner':'';
      return state.host?<div className={style} key={i}>{face}</div>:
        <button key={i} className={style} aria-pressed={picked}
          disabled={locked||(!picked && game==='vault' && picks.length===3)} onClick={()=>toggle(i)}>{face}</button>;
    })}</div>
    {game==='vault' && !state.host && <strong>선택한 카드　{picks.length} / 3</strong>}
  </div>;
  const totals=council ? [1,2,3,4].map(j=>picks.reduce((sum,i)=>sum+options[i][j],0)) : [];
  return <div className={'ar-puzzle ar-'+game}>
    {clues && <div className="ar-clues">{[0,1,2].map(i=><div key={i} className={clues[i]?'lit':''}>
      <small>단서 0{i+1}</small><b>{clues[i] || '•••'}</b></div>)}</div>}
    {game==='coast' && <>
      <div className="ar-water"><b>어장 {stock}마리</b><span>최종 목표 {goal} 이상</span>
        <div><i style={{width: Math.min(100,stock/(14*state.players.length)*100)+'%'}} /></div>
      </div>
      <p>어획 후 {growth}마리 이상이면 +{growth}, 그보다 적으면 +{growth/3} 회복 · 최대 {14*state.players.length}마리</p>
    </>}
    {council && <div className="ar-targets">{['예산','교통','환경','복지'].map((name,i)=>
      <strong key={i}>{name} {state.host?'':totals[i]+' / '}{i===0?12:needs[i-1]}</strong>)}</div>}
    <div className="ar-options">
      {options.map((o,i)=>{
        const picked=picks.includes(i);
        const contents=game==='orbit'?<><small>항로 {'ABC'[i]}</small><b>{o[0]}/{o[1]}</b><span>성공 확률</span><strong>보상 {o[2]} · 연료비 {o[3]}</strong></>:
          game==='press'?<><b>{'ABCDE'[i]}</b><span>{o}</span>{picked && <em>{picks.indexOf(i)+1}</em>}</>:
          council?<><strong>{i+1}. {o[0]}</strong><b>{o[1]}칸</b><span>{o.slice(2).join(' · ')}</span></>:
          <><b>{o}</b>{game!=='signal' && <small>{game==='lab'?'g/mL':'마리'}</small>}</>;
        const face=<>{game!=='press' && <Scene game={game} i={i}/>}{contents}
          {state.problem.order && <small>원문 {state.problem.order.indexOf(i)+1}</small>}</>;
        const highlight=state.problem.correct===i?'ar-winner':'';
        return state.host?<div className={highlight} key={i}>{face}</div>:
          <button className={highlight} key={i} aria-pressed={picked} disabled={locked || (council && !picked && totals[0]+o[1]>12)} onClick={()=>toggle(i)}>{face}</button>;
      })}
    </div>
    {game==='press' && !state.host && <strong>편집 순서　{picks.map(i=>'ABCDE'[i]).join(' → ') || '—'}</strong>}
  </div>;
}

