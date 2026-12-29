import { Block, Fish, Key, Lots, Odds, Planet, Shop } from './Marks';
import { ThinkingBoard, thinkingGames } from './Thinking';

export const catalog = {
  vault: ['삼색 금고','초등 수학','세 조건을 모두 지키는 블록 세 개를 고르세요','합과 색의 종류, 도형의 종류를 모두 맞히면 10점입니다. 순서는 상관없습니다.','#e3b25c'],
  case: ['종이 울린 뒤','중학교 창체','세 가지 질문으로 사건을 해결하세요','모둠별로 질문을 제안하세요. 진행자가 세 개까지 공개합니다. 가장 타당한 설명을 고르면 10점입니다.','#e08a5f'],
  market: ['마지막 종가','초등 사회','오늘의 뉴스로 투자처를 결정하세요','한 주를 사서 장 마감에 팝니다. 가격 변화만큼 점수를 얻거나 잃고, 현금을 고르면 0점입니다.','#6fbf8f'],
  relay: ['두 개의 열쇠','초등 수학','두 수의 관계를 식으로 바꿔 보세요','파란 열쇠가 항상 더 큽니다. 두 수를 알아낸 뒤 큰 수를 선택하면 10점입니다.','#b49ae0'],
  signal: ['신호탑의 비밀', '초등 수학', '단서에 맞는 신호탑을 찾으세요', '단서가 하나씩 늘어납니다. 정답을 제출한 시점에 따라 10점, 8점, 6점을 얻습니다.', '#5fbfb2'],
  press: ['뒤섞인 호외', '초등 국어', '문장을 원래 순서대로 선택하세요', '모두 맞히면 10점, 아니면 자리가 맞는 문장마다 1점입니다. 선택한 카드를 다시 누르면 취소됩니다.', '#d9a75a'],
  lab: ['안개섬 연구소', '중학교 과학', '미지의 액체 밀도를 추리하세요', '시료의 밀도는 질량 ÷ 부피입니다. 액체보다 밀도가 작은 시료는 뜹니다. 단서를 하나, 둘, 셋 보고 맞히면 10점, 8점, 6점입니다.', '#74b3d6'],
  council: ['열두 칸의 도시', '중학교 사회', '예산 12칸으로 도시의 세 목표를 채우세요', '교통, 환경, 복지 목표를 모두 채우면 10점에 남긴 예산을 더하고, 모자라면 채운 목표마다 2점입니다.', '#e58c6c'],
  orbit: ['궤도 설계국', '고등학교 수학', '기대 순이익이 가장 큰 항로는?', '성공할 때만 보상을 받고 연료비는 항상 냅니다. 성공 확률 × 보상 − 연료비가 가장 크면 10점입니다.', '#a39ce6'],
  coast: ['공동 어장의 겨울', '고등학교 사회', '다섯 계절 동안 함께 어장을 지키세요', '1~5마리를 고릅니다. 모두가 12마리 넘게 잡으면서 물고기도 남겨야 합니다. 남은 것보다 많이 잡으면 모두 0점이고, 다 잡으면 끝납니다.', '#62bccb'],
  drawer: ['표본실의 비밀 서랍','초등 과학','같은 서랍에 들어갈 카드를 모두 고르세요','서랍 안에 있는 것에만 맞는 기준을 찾으세요. 모두 맞히면 10점, 아니면 맞힌 카드마다 2점을 얻고 틀린 카드마다 2점을 잃습니다.','#d9a75a'],
  words: ['사라진 낱말 카드','초등 영어','낱말 카드의 자리를 기억하세요','15초 뒤 카드가 뒤집히고 문제가 나옵니다. 세 장을 모두 맞히면 10점, 아니면 한 장에 3점입니다.','#6fbf8f'],
  forge: ['셈 대장간','초등 수학','수와 기호로 주문받은 수를 만드세요','수, 기호, 수, 기호, 수 순서로 고릅니다. 곱셈과 나눗셈을 먼저 계산합니다. 정확하면 10점, 가까우면 6점, 3점, 1점입니다.','#e08a5f'],
  robot: ['새벽 배달 로봇','중학교 정보','가장 빨리 도착하는 길을 설계하세요','출발부터 이어진 칸을 차례로 누릅니다(최대 7칸). 가장 빠른 길이면 10점, 늦어질수록 7점, 4점, 2점입니다.','#74b3d6'],
  atoll: ['좌표 섬 탐사대','중학교 수학','보물이 묻힌 점의 좌표를 찾으세요','거리는 가로와 세로로 움직인 칸 수의 합입니다. 단서를 하나, 둘, 셋 보고 맞히면 10점, 8점, 6점입니다.','#62bccb'],
  booth: ['축제 거리의 빈자리','중학교 사회','어느 부스를 열까요?','같은 부스를 고른 팀끼리 손님을 똑같이 나눕니다. 나눈 손님 수가 점수입니다. 제출 전 협상은 자유입니다.','#e58c6c'],
  marble: ['안개 속 구슬','고등학교 수학','조건을 듣고 가장 그럴듯한 설명을 고르세요','조건에 맞는 구슬만 남기고 그 안에서 확률을 비교합니다. 맞히면 10점입니다.','#a39ce6'],
  choice: ['그날의 선택','중학교 역사','그 사람이라면 어떻게 했을까요?','인물의 처지와 그때 알 수 있었던 사실을 읽고 행동을 고른 뒤 까닭을 적습니다. 그 사람이 했을 법한 행동이면 최대 4점, 근거가 당시 상황에 맞으면 최대 6점입니다.','#c08a5b'],
  riddle: ['정체를 밝혀라','중학교 과학','주제 속에 숨은 정답을 질문으로 좁히세요','진행자가 모둠이 추천한 예·아니요 질문을 하나씩 공개합니다. 맞히면 10점에서 공개한 질문 하나에 2점씩 빠지고(최소 4점), 틀리면 0점입니다.','#7fb8a4'],
  chain: ['끝말잇기 특급','초등 영어','마지막 글자로 시작하는 영어 낱말을 이으세요','모둠이 차례로 낱말을 잇습니다. 한 글자에 1점, 한 번에 최대 10점입니다. 이미 나온 낱말은 쓸 수 없습니다.','#e2705a'],
  rhythm: ['사라진 한 마디','중학교 음악','빈칸의 박자를 손뼉으로 채우세요','리듬을 듣고 비어 있는 박이나 이어질 마디를 손뼉으로 칩니다. 한 번에 맞히면 10점, 두 번째에 맞히면 7점입니다.','#b07ac8'],
  teach: ['분류기를 가르쳐라','중학교 정보','AI에게 내릴 명령을 정확하게 고치세요','조건을 골라 명령을 만들고 세 번까지 연습시킵니다. 처음 보는 자료 10개 가운데 맞힌 개수가 점수입니다.','#5fa8d3'],
  timeline: ['빈칸 연표 대결','중학교 역사','이 사건은 어디에 걸어야 할까요?','걸려 있는 사건을 기준으로 새 사건의 자리를 정합니다. 맞힌 카드마다 3점, 세 장을 모두 맞히면 1점을 더 얻습니다.','#d9a05b'],
  scale: ['양팔저울 탈출','중학교 수학','x 상자 하나의 무게를 알아내세요','저울 양쪽에 같은 일을 해서 식을 간단하게 만듭니다. 한 번에 맞히면 10점, 두 번째에 맞히면 6점입니다.','#5fb8a8'],
  rail: ['직선 레일 설계','중학교 수학','레일 하나로 별을 가장 많이 지나게 놓으세요','기울기와 y절편을 계산해 식을 정합니다. 레일은 굴려야 보입니다. 한 번에 성공하면 10점, 두 번째에 성공하면 6점입니다.'],
  react: ['반응식 타일 공장','중학교 과학','반응 전과 후의 원자 수를 맞추세요','화학식 앞의 계수만 바꿉니다. 한 번에 맞추면 10점, 두 번째에 맞추면 6점이고, 더 줄일 수 있는 계수는 3점을 뺍니다.','#f0894e'],
  idiom: ['네 글자 해결사','중학교 한문','상황에 맞는 성어를 완성하세요','한자 도장 네 개를 순서대로 고릅니다. 한 번에 맞히면 10점, 두 번째에 맞히면 6점이고, 가려진 뜻을 보면 2점을 뺍니다.','#d86a55'],
  gap: ['서로 다른 시간표','중학교 영어','영어로 묻고 답해 계획을 정하세요','두 팀이 서로 다른 칸이 가려진 표를 봅니다. 알아낸 정보와 함께 정한 계획마다 3점, 모두 맞히면 1점을 더 얻습니다.','#6fa8e8'],
  cord: ['소리 교환국','고등학교 국어','소리를 바꾼 규칙에 코드를 꽂으세요','적힌 말과 들리는 소리를 견주어 일어난 음운 변동을 모두 찾습니다. 한 번에 맞히면 10점, 두 번째에 맞히면 6점입니다.','#d79a2b'],
  film: ['잘라 낼 한 컷','고등학교 영어','흐름에서 벗어난 한 컷을 자르세요','자를 컷과 이음말을 함께 고릅니다. 한 번에 모두 맞히면 10점, 두 번째에 맞히면 6점이고, 끝까지 하나만 맞으면 3점입니다.','#e8a33d'],
  dive: ['깊이를 잃은 잠수정','고등학교 수학','속도 기록으로 가장 깊은 순간을 찾으세요','그래프의 부호로 순간을, 넓이로 깊이를 구합니다. 한 번에 맞히면 10점, 두 번째에 맞히면 6점이고, 순간만 맞으면 3점입니다.','#3fa7b5'],
  court: ['세 개의 문','고등학교 사회','이 사건은 어느 문에서, 왜 멈출까요?','구성요건, 위법성, 책임을 차례로 따집니다. 한 번에 맞히면 10점, 두 번째에 맞히면 6점이고, 문만 맞으면 3점입니다.','#b98d47'],
  portrait: ['초상화의 방','고등학교 과학','가계도를 보고 빈 명패를 채우세요','머리색에서 유전자형과 유전 방식을 추리합니다. 명패 세 개를 한 번에 맞히면 10점, 두 번째에 맞히면 6점이고, 두 개만 맞으면 3점입니다.','#c9a24b'],
  sophist: ['궤변가의 무대','고등학교 국어','세 사람의 말에 알맞은 이름표를 거세요','근거가 주장을 뒷받침하는지 따집니다. 이름표 세 개를 한 번에 맞히면 10점, 두 번째에 맞히면 6점이고, 두 개만 맞으면 3점입니다.','#f2c879'],
  forgery: ['바꿔치기한 낱말','고등학교 영어','뜻이 통하지 않게 바뀐 낱말을 되돌리세요','앞뒤 흐름과 부딪치는 낱말을 찾습니다. 한 번에 모두 맞히면 10점, 두 번째에 맞히면 6점이고, 끝까지 하나만 맞으면 3점입니다.','#f0cf86'],
  liar: ['거짓말쟁이의 방','고등학교 수학','가면을 쓴 손님 가운데 누가 거짓말쟁이일까요?','한 사람의 말을 참이라고 가정하고 모순을 찾습니다. 한 번에 모두 맞히면 10점, 두 번째에 맞히면 6점입니다.','#e8d9b0'],
  wheel: ['멈춘 관람차','고등학교 수학','높이 기록지로 관람차의 식을 되살리세요','반지름, 중심 높이, 한 바퀴 시간을 읽습니다. 세 값을 한 번에 맞히면 10점, 두 번째에 맞히면 6점이고, 두 개만 맞으면 3점입니다.','#d8472f'],
  flask: ['기울어진 플라스크','고등학교 과학','평형을 원하는 쪽으로 옮기세요','온도, 부피, 농도를 어떻게 바꿀지 정합니다. 손잡이 세 개를 한 번에 맞히면 10점, 두 번째에 맞히면 6점이고, 두 개만 맞으면 3점입니다.','#f1d9a0'],
  strata: ['절벽의 증언','고등학교 과학','먼저 일어난 일부터 차례를 밝히세요','끊기고 뚫리고 깎인 흔적을 봅니다. 차례를 한 번에 맞히면 10점, 두 번째에 맞히면 6점이고, 마지막 두 가지만 바뀌었으면 3점입니다.','#f3c98b'],
  rink: ['빙판 위의 충돌','고등학교 과학','1초 뒤 스톤이 있을 자리에 깃발을 꽂으세요','운동량의 합과 자리를 구합니다. 한 번에 모두 맞히면 10점, 두 번째에 맞히면 6점이고, 끝까지 하나만 맞으면 3점입니다.','#ffc35a'],
  auction: ['새벽 경매장','고등학교 사회','소식을 듣고 가격과 거래량을 내다보세요','수요와 공급 가운데 무엇이 움직였는지 가립니다. 네 가지를 한 번에 맞히면 10점, 두 번째에 맞히면 6점이고, 세 개만 맞으면 3점입니다.','#ffd68a'],
  treaty: ['불탄 조약문','고등학교 역사','떨어져 나온 조항을 제자리에 되돌리세요','조항에 담긴 그때의 형편을 읽습니다. 한 번에 모두 맞히면 10점, 두 번째에 맞히면 6점이고, 끝까지 하나만 틀리면 3점입니다.','#f0c27a'],
  cipher: ['암호실의 원판','고등학교 정보','원판을 돌려 암호문을 푸세요','실마리로 글자가 밀린 칸수를 알아냅니다. 한 번에 해독하면 10점, 두 번째에 해독하면 6점이고, 원판 한 장만 틀리면 3점입니다.','#e2c67c'],
  wilt: ['시드는 온실','중학교 과학','상추가 자라지 않는 까닭을 찾아 실험을 설계하는 탐구','의견에는 점수가 없습니다. 고른 의견을 뒷받침하는 자료마다 3점을 얻고, 관계없는 자료마다 1점을 잃습니다. 쓴 글은 평가표에 학생별로 남습니다.','#b9dc8a'],
  arrow: ['마지막 화살','중학교 수학','평균이 같은 세 선수 중 한 명을 뽑는 통계 추리','의견에는 점수가 없습니다. 고른 의견을 뒷받침하는 자료마다 3점을 얻고, 관계없는 자료마다 1점을 잃습니다. 쓴 글은 평가표에 학생별로 남습니다.','#f3c74f'],
  tipoff: ['밤 11시의 제보','중학교 국어','제보의 사진과 그래프를 따져 기사를 결정하는 추리','의견에는 점수가 없습니다. 고른 의견을 뒷받침하는 자료마다 3점을 얻고, 관계없는 자료마다 1점을 잃습니다. 쓴 글은 평가표에 학생별로 남습니다.','#f1c27b'],
  alley: ['물에 잠기는 골목','중학교 사회','침수를 막을 예산 3억 원의 쓰임을 정하는 주민 회의','의견에는 점수가 없습니다. 고른 의견을 뒷받침하는 자료마다 3점을 얻고, 관계없는 자료마다 1점을 잃습니다. 쓴 글은 평가표에 학생별로 남습니다.','#ffd27a'],
  record: ['엇갈린 기록','중학교 역사','서로 다른 기록을 견주어 사라진 종을 쫓는 사료 추리','의견에는 점수가 없습니다. 고른 의견을 뒷받침하는 자료마다 3점을 얻고, 관계없는 자료마다 1점을 잃습니다. 쓴 글은 평가표에 학생별로 남습니다.','#e9b767'],
  mosquito: ['마지막 모기','고등학교 과학','유전자 기술로 모기를 없앨지 정하는 과학 자문 회의','의견에는 점수가 없습니다. 고른 의견을 뒷받침하는 자료마다 3점을 얻고, 관계없는 자료마다 1점을 잃습니다. 쓴 글은 평가표에 학생별로 남습니다.','#e6cf7a'],
  forecast: ['빗나간 예측','고등학교 수학','여론 조사의 표본과 신뢰구간을 따지는 통계 추리','의견에는 점수가 없습니다. 고른 의견을 뒷받침하는 자료마다 3점을 얻고, 관계없는 자료마다 1점을 잃습니다. 쓴 글은 평가표에 학생별로 남습니다.','#a9b8ff'],
  rebut: ['닫히지 않은 토론','고등학교 국어','휴대전화 수거를 두고 쟁점별 논증을 세우는 토론','의견에는 점수가 없습니다. 고른 의견을 뒷받침하는 자료마다 3점을 얻고, 관계없는 자료마다 1점을 잃습니다. 쓴 글은 평가표에 학생별로 남습니다.','#f0b9a0'],
  purse: ['세 개의 봉투','고등학교 사회','장학금 300만 원을 나눌 정의의 기준을 정하는 회의','의견에는 점수가 없습니다. 고른 의견을 뒷받침하는 자료마다 3점을 얻고, 관계없는 자료마다 1점을 잃습니다. 쓴 글은 평가표에 학생별로 남습니다.','#e8c07d'],
  hire: ['기계 면접관','고등학교 도덕','인공지능 면접관을 계속 쓸지 따지는 윤리 위원회','의견에는 점수가 없습니다. 고른 의견을 뒷받침하는 자료마다 3점을 얻고, 관계없는 자료마다 1점을 잃습니다. 쓴 글은 평가표에 학생별로 남습니다.','#8fd6d2'],
};
// 선생님 화면 하나로만 하는 게임. 마이크를 쓰거나(학생 기기는 교실 주소가 https 가 아니라 마이크를 못 씀) 함께 보며 고쳐 가는 게임입니다.
export const screenOnly = ['rhythm', 'teach', 'choice', 'timeline', 'scale', 'rail', 'react', 'idiom', 'gap', 'cord', 'film', 'dive', 'court', 'portrait',
  'sophist', 'forgery', 'liar', 'wheel', 'flask', 'strata', 'rink', 'auction', 'treaty', 'cipher'];

const SHOPS = ['바람 자전거','별빛 극장','새봄 과일'];

export function Board({ state, picks, toggle, locked, ask, busy }) {
  const {game,problem:{options,clues,needs,stock,goal,growth}}=state;
  if (state.quiz) return <div className="ar-puzzle">
    <p className="ar-prompt">{state.problem.prompt} <small>PDF {state.problem.page}쪽</small></p>
    <div className="ar-options is-4">{options.map((option, i) => {
      const className = state.problem.correct === i ? 'ar-winner' : '';
      return state.host ? <div key={i} className={className}>{option}</div>
        : <button key={i} className={className} aria-pressed={picks.includes(i)} disabled={locked}
            onClick={() => toggle(i)}>{option}</button>;
    })}</div>
  </div>;
  if (thinkingGames.includes(game)) return <ThinkingBoard {...{state,picks,toggle,locked}}/>;
  const council=game==='council';
  const {prompt, questions, opened, delta, solution}=state.problem;
  if (prompt) return <div className={'ar-puzzle ar-'+game}>
    {game==='vault'||game==='relay' ? <div className="ar-rules">{prompt.replace(/^.*찾으세요\.\s*/,'').split(/\s*·\s*/).map(rule=><span key={rule}>{rule}</span>)}</div>
      : <div className="ar-prompt">{prompt}</div>}
    {questions && <div className="ar-questions">
      <small>질문 {state.problem.limit || 3}개 가운데 {Object.keys(opened).length}개를 물었습니다</small>
      {questions.map((q,i)=>{ const reply=opened[i] || state.problem.evidence?.[i];
        return <button key={i} className={opened[i]?'is-open':''} disabled={!state.host||busy||state.phase!=='play'||!!opened[i]||Object.keys(opened).length>=(state.problem.limit || 3)}
          onClick={()=>ask('ask-'+i)}><span>{q}</span>{reply && <strong>{reply}</strong>}</button>; })}
    </div>}
    <div className={'ar-options is-'+options.length}>{options.map((option,i)=>{
      const picked=picks.includes(i);
      const face=game==='vault'?<>
        <Block of={option}/><span className="sr-only">{['빨강','파랑','노랑'][option[1]]} {['동그라미','세모','네모'][option[2]]}</span>
      </>:game==='relay'?<Key n={option}/>:<>
        {game==='case' && <strong className="ar-letter">{'ABCD'[i]}</strong>}
        {game==='market' ? <><Shop i={SHOPS.indexOf(option.split(' · ')[0])}/><span>{option.split(' · ')[0]}</span><small>{option.split(' · ')[1]||'0점'}</small></> : <span>{option}</span>}
        {delta && <b className={'ar-delta '+(delta[i]>0?'is-up':delta[i]<0?'is-down':'')}>{delta[i]>0?'+':''}{String(delta[i]).replace('-','−')}</b>}
      </>;
      const style=(solution?.includes(i)?'ar-winner ':'')+(['vault','relay'].includes(game)?'is-bare':'');
      return state.host?<div className={style} key={i}>{face}</div>:
        <button key={i} className={style} aria-pressed={picked}
          disabled={locked||(!picked && game==='vault' && picks.length===3)} onClick={()=>toggle(i)}>{face}</button>;
    })}</div>
    {game==='vault' && !state.host && <strong className="ar-count">블록 3개 가운데 {picks.length}개를 골랐습니다</strong>}
  </div>;
  const totals=council ? [1,2,3,4].map(j=>picks.reduce((sum,i)=>sum+options[i][j],0)) : [];
  return <div className={'ar-puzzle ar-'+game}>
    {clues && <div className="ar-clues">{[0,1,2].map(i=><div key={i} className={clues[i]?'lit':''}>
      <small>단서 {i+1}</small><b>{(clues[i] || '아직 몰라요').split(' · ').map(part=><span key={part}>{part}</span>)}</b></div>)}</div>}
    {game==='coast' && <div className="ar-water">
      <b>바닷속 물고기 {stock}마리</b><span>마지막에 {goal}마리 이상 남기기</span>
      <div><i style={{width: Math.min(100,stock/(14*state.players.length)*100)+'%'}} /></div>
      <small>잡고 나서 {growth}마리 이상 남기면 {growth}마리, 그보다 적게 남기면 {growth/3}마리가 늘어납니다. {14*state.players.length}마리까지 살 수 있습니다</small>
    </div>}
    {council && <div className="ar-targets">{['예산','교통','환경','복지'].map((name,i)=>{ const need=i===0?12:needs[i-1];
      return <strong key={i} className={!state.host&&i>0&&totals[i]>=need?'is-met':''}>{name}<b>{state.host?'':totals[i]+' / '}{need}</b></strong>; })}</div>}
    <div className={'ar-options is-'+options.length}>
      {options.map((o,i)=>{
        const picked=picks.includes(i);
        const contents=game==='orbit'?<><Planet i={i}/><small>성공 확률</small><b>{o[0]}/{o[1]}</b><Odds won={o[0]} of={o[1]}/><strong>보상 {o[2]}</strong><strong>연료비 {o[3]}</strong></>:
          game==='press'?<><strong className="ar-letter">{'ABCDE'[i]}</strong><span>{o}</span>{picked && <em>{picks.indexOf(i)+1}</em>}</>:
          council?<><strong>{o[0]}</strong><Lots n={o[1]}/><small>땅 {o[1]}칸</small><span>{['교통','환경','복지'].map((g,k)=>o[k+2]>0 && <i key={g}>{g} <b>{o[k+2]}</b></i>)}</span></>:
          game==='signal'?<b>{o}</b>:
          game==='coast'?<><span className="ar-fish">{Array.from({length:o},(_,k)=><Fish key={k}/>)}</span><b>{o}마리</b></>:
          <><b>{o}</b><small>g/mL</small></>;
        const face=<>{contents}{state.problem.order && <small>원문 {state.problem.order.indexOf(i)+1}</small>}</>;
        const highlight=state.problem.correct===i?'ar-winner':'';
        return state.host?<div className={highlight} key={i}>{face}</div>:
          <button className={highlight} key={i} aria-pressed={picked} disabled={locked || (council && !picked && totals[0]+o[1]>12)} onClick={()=>toggle(i)}>{face}</button>;
      })}
    </div>
    {game==='press' && !state.host && <strong className="ar-count">{picks.length ? '고른 순서: '+picks.map(i=>'ABCDE'[i]).join(', ') : '첫 문장부터 차례로 누르세요'}</strong>}
  </div>;
}
