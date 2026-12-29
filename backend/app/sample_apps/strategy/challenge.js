const rounds = /*ROUNDS*/;
const pick = meta.key==='vault'?3:1; // 한 번에 고르는 장수. 삼색 금고만 세 장을 고릅니다
let index, points, picks, asked;
function start(){index=0;points=0;begin();}
function begin(){picks=[];asked=[];draw();}
// 무대는 scenes/<게임>.js 의 scene 이 그립니다.
//   scene.view(r)       한 라운드의 무대
//   scene.sync()        고른 것이 바뀌었을 때
//   scene.ask(r,i)      질문을 하나 열었을 때 (종이 울린 뒤)
//   scene.play(r,i,gain,done)  확정한 뒤의 연출. 끝나면 done()
function draw(){
  const r=rounds[index];
  board(scene.view(r),progress(index,rounds.length,points));sync();
  bind('ask',i=>{asked.push(i);sync();scene.ask(r,i);});
  bind('option',i=>{
    if(pick===1)picks=[i];
    else if(picks.includes(i))picks=picks.filter(v=>v!==i);
    else if(picks.length<pick)picks.push(i);
    sync();
  });
  on('commit',()=>{
    const gain=r.delta.length?r.delta[picks[0]]:picks.every(i=>r.answer.includes(i))?10:0;
    freeze();
    scene.play(r,picks[0],gain,()=>reveal(gain));
  });
  function reveal(gain){
    points+=gain;
    hud(progress(index,rounds.length,points));
    freeze();
    stage.querySelectorAll('[data-option]').forEach((b,i)=>{if(r.answer.includes(i))b.classList.add('correct');});
    verdict=r.delta.length?(gain>0?'right':gain<0?'wrong':'partial'):(gain>0?'right':'wrong');
    solution={steps:escapeText(r.proof),answer:pick>1?r.answer.map(i=>r.options[i][0]).join(' · '):
      r.delta.length?r.options[r.answer[0]].split(' · ')[0]:r.options[r.answer[0]]};
    outcome((gain>0?'+':'')+gain+'점 · '+escapeText(r.proof),index===rounds.length-1,()=>{
      if(++index===rounds.length)finish(meta.title+' · '+points+'점',meta.guide);
      else begin();
    });
  }
}
// 무대를 다시 그리지 않고 고른 것만 표시합니다
function sync(){
  stage.querySelectorAll('[data-option]').forEach((b,i)=>{b.classList.toggle('active',picks.includes(i));b.setAttribute('aria-pressed',picks.includes(i));});
  stage.querySelectorAll('[data-ask]').forEach((b,i)=>{b.classList.toggle('known',asked.includes(i));b.disabled=asked.includes(i)||asked.length>=3;});
  $('commit').disabled=picks.length<pick;
  if(scene.sync)scene.sync();
}
