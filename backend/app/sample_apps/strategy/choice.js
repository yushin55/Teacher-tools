// 그날의 선택: 역사 속 인물이 되어 행동을 고르고 그 까닭을 적으면 AI가 판정합니다.
// 장면마다 { era, role, facts: [그때 알 수 있었던 사실], options, history: 실제 전개, keys: 시대 상황 핵심어 }
// 이 화면은 서버에 직접 접속할 수 없어서, 바깥 실행 페이지에 판정을 부탁하고(ssam 'judge') 답('judged')을 기다립니다.
// 답이 없으면(AI 미설정, 파일로 따로 연 경우) 선생님이 핵심어를 보고 직접 판정합니다.
const rounds = /*ROUNDS*/;
const FIT={'어울림':4,'있을 법함':2,'어울리지 않음':0}, GROUND={'충분':6,'일부':3,'부족':0}, ENOUGH=10; // ENOUGH: 까닭에 적어야 할 가장 적은 글자 수
let index, points, pick, reason, asking=0, waiting=null;
const show=html=>board(html,progress(index,rounds.length,points));
function start(){index=points=0;begin();}
function begin(){ pick=-1;reason='';clearTimeout(waiting);waiting=null;show(scene.paths(rounds[index]));scene.choosing(); }
// 1단계 행동 고르기 → 2단계 까닭 쓰기. 다시 고르러 가도 쓰던 글은 남아 있습니다
function choose(i){ pick=i;show(scene.letter(rounds[index]));scene.writing(); }
function back(){ show(scene.paths(rounds[index]));scene.choosing(); }
function ask(){
  const r=rounds[index], id=++asking;
  scene.wait();
  ssam('judge',{id,scene:{era:r.era||'',role:r.role,facts:r.facts,options:r.options,history:r.history,keys:r.keys},pick,reason:reason.trim()});
  // 바깥 화면이 없거나 답이 늦으면 선생님 판정으로 넘어갑니다
  waiting=setTimeout(()=>{waiting=null;if(id===asking)teacher('AI 판정을 받지 못했습니다.');},parent===window?0:25000);
}
window.addEventListener('message',e=>{
  const d=e.data;
  if(e.source!==parent||!d||d.ssam!=='judged'||d.id!==asking||!waiting)return;
  clearTimeout(waiting);waiting=null;
  if(d.result)settle(d.result);else teacher(d.error||'AI 판정을 받지 못했습니다.');
});
function teacher(why){
  const marks={fit:'',ground:''};
  show(scene.manual(rounds[index],why));
  scene.marking(marks,()=>settle({action:marks.fit,grounds:marks.ground,byTeacher:true}));
}
// j: { action, action_note, grounds, grounds_note, tip }
function settle(j){
  const r=rounds[index], got=FIT[j.action]+GROUND[j.grounds];
  points+=got;
  show(scene.judged(r,j)); scene.judging(got);
  verdict=got>=8?'right':got>=4?'partial':'wrong';
  solution={label:'실제 역사에서는',answer:r.history.split(/(?<=다\.)\s/)[0],steps:escapeText(r.history)};
  const part=(name,word,note)=>'<b>'+name+': '+escapeText(word)+'</b>'+(note?'<br>'+escapeText(note):'');
  outcome('+'+got+'점 · '+part('행동',j.action,j.action_note)+'<br>'+part('근거',j.grounds,j.grounds_note),index===rounds.length-1,()=>{
    if(++index===rounds.length)finish(meta.title+' · '+points+'점',meta.guide);
    else begin();
  });
}
