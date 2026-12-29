// 정체를 밝혀라: 주제 키워드만 보고 예·아니요 질문 몇 개로 숨은 현상이나 물질을 맞힙니다.
// 문제마다 { prompt: 주제, options: 후보, questions, evidence: 질문마다의 대답, limit: 질문 기회, answer: [정답 번호], proof }
const rounds = /*ROUNDS*/;
let index, points, pick, asked, crossed;
const limitOf=r=>r.limit||3;
const gain=(right,used)=>right?Math.max(4,10-2*used):0;
function start(){index=points=0;begin();}
function begin(){
  pick=-1;asked=[];crossed=[];
  board(scene.view(rounds[index]),progress(index,rounds.length,points)); scene.sync();
}
function askOne(i){ if(asked.includes(i)||asked.length>=limitOf(rounds[index]))return; asked.push(i); scene.sync('ask',i); }
function choose(i){ pick=pick===i?-1:i; crossed=crossed.filter(v=>v!==i); scene.sync('pick',i); }
function cross(i){ crossed=crossed.includes(i)?crossed.filter(v=>v!==i):[...crossed,i]; if(pick===i)pick=-1; scene.sync('cross',i); }
function reveal(){
  const r=rounds[index], right=r.answer.includes(pick), got=gain(right,asked.length), name=r.options[r.answer[0]];
  freeze();
  scene.play(right,()=>{
    points+=got; hud(progress(index,rounds.length,points));
    verdict=right?'right':'wrong';
    solution={answer:name,steps:escapeText(r.proof)};
    outcome('+'+got+'점 · '+(right?(asked.length?'질문 '+asked.length+'개로':'질문 없이')+' 맞혔습니다.<br>':'')+escapeText(r.proof),
      index===rounds.length-1,()=>{
        if(++index===rounds.length)finish(meta.title+' · '+points+'점',meta.guide);
        else begin();
      });
  });
}
