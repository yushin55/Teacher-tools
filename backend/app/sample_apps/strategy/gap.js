// 서로 다른 시간표: A팀과 B팀이 서로 다른 칸이 비어 있는 카드를 봅니다. 영어로 묻고 답해 두 칸을 채우고 계획을 정합니다.
//   문제는 backend/app/services/gap.py 에 있습니다. 칸이 { v, hide:'A' } 이면 A 카드에서만 비어 보입니다
const ROUNDS=/*ROUNDS*/;
const questions=r=>[...r.ask,{who:'',...r.plan}];
const cellOf=(cell,who)=>typeof cell==='string'?cell:cell.hide===who?null:cell.v;
const gapPoints=hits=>hits*3+(hits===3?1:0);
let round,score,choice;
function start(){round=score=0;begin();}
function begin(){
  choice=[null,null,null];
  board(scene.view(ROUNDS[round]),progress(round,ROUNDS.length,score)); scene.sync();
}
function decide(){
  const r=ROUNDS[round], list=questions(r), marks=list.map((q,i)=>choice[i]===q.answer), hits=marks.filter(Boolean).length;
  freeze();
  scene.play(marks,()=>{
    const gain=gapPoints(hits);
    score+=gain; hud(progress(round,ROUNDS.length,score));
    verdict=hits===3?'right':hits?'partial':'wrong';
    solution={answer:r.plan.answer,steps:r.ask.map(q=>q.ko+': '+q.answer).join('<br>')+'<br>'+r.plan.why};
    outcome('+'+gain+'점 · '+(hits===3?r.plan.answer+'<br>':(hits?'질문 3개 가운데 '+hits+'개를 맞혔습니다.':'세 질문의 답이 모두 달랐습니다.')+'<br>')+r.plan.why,round===ROUNDS.length-1,()=>{
      if(++round===ROUNDS.length) finish('네 가지 약속 완성 · '+score+'점','같은 정보를 묻는 말은 여러 가지입니다. What day ~? 대신 When ~? 이라고 물어도 뜻이 통합니다.');
      else begin();
    });
  });
}
