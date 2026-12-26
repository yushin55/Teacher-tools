// 정체를 밝혀라: 주제 키워드만 보고 예·아니요 질문 몇 개로 숨은 현상이나 물질을 맞힙니다.
// 문제마다 { prompt: 주제, options: 후보, questions, evidence: 질문마다의 대답, limit: 질문 기회, answer: [정답 번호], proof }
const rounds = /*ROUNDS*/;
const style=document.createElement('style');
style.textContent = `
.rd-topic{display:grid;justify-items:center;gap:4px;text-align:center}
.rd-topic small{font-size:19px;font-weight:700;color:#d8efe6}
.rd-topic b{font-size:clamp(34px,4.6vw,60px);font-weight:900;line-height:1.15;letter-spacing:-.04em}
.rd-head{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.rd-head strong,.rd-label{font-size:22px;font-weight:900}
.rd-head small{color:#d8efe6}
.rd-pips{display:flex;gap:6px}
.rd-pips i{width:30px;height:14px;border-radius:4px;background:var(--gold)}
.rd-pips i.used{background:#0b2b26}
.rd-asks{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr));gap:12px}
.rd-asks button{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:62px;text-align:left;font-size:19px;line-height:1.3}
.rd-asks button em{flex:none;min-width:74px;padding:5px 12px;border-radius:8px;font-style:normal;font-size:19px;font-weight:900;text-align:center;color:#fff}
.rd-asks button em.yes{background:var(--ok)}
.rd-asks button em.no{background:var(--no)}
.rd-asks button:disabled{opacity:1;color:#c3d6cf;background:#2a5a50;box-shadow:none}
.rd-asks button.known:disabled,.rd-asks button.late:disabled{color:var(--ink);background:#e6efeb}
.rd-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(180px,100%),1fr));gap:14px}
.rd-card{position:relative}
.rd-card>button:first-child{width:100%;height:100%;min-height:92px;padding-right:40px;padding-left:40px;font-size:clamp(20px,1.8vw,25px);line-height:1.25}
.rd-card .rd-x{position:absolute;top:0;right:0;min-height:0;width:40px;height:40px;padding:0;border-radius:0 12px 0 12px;font-size:18px;line-height:1;color:#596174;background:#e3e7ef;box-shadow:none}
.rd-card .rd-x:hover:not(:disabled){color:#fff;background:var(--no)}
.rd-card.out>button:first-child{color:#8fb0a6;background:#1a4039;box-shadow:none;text-decoration:line-through;text-decoration-thickness:3px}
.rd-card.out .rd-x{color:#fff;background:#2a5a50}
button.correct:disabled,.rd-card.out>button.correct:disabled{opacity:1;color:#fff;background:var(--ok);text-decoration:none}
.rd-foot{display:flex;align-items:center;justify-content:space-between;gap:12px 20px;flex-wrap:wrap}
.rd-foot .primary{min-height:60px;padding-inline:32px;font-size:22px}
`;
document.head.append(style);
backdrop(art(1600,900,'<rect width="1600" height="900" fill="#1c4a42"/><path d="M0 800H1600V900H0Z" fill="#6b4a30"/><path d="M0 800H1600" stroke="#8a6241" stroke-width="12"/><g fill="none" stroke="#2a6054" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M90 250h60M104 250v70L52 430q-10 26 18 26h100q28 0 18-26L136 320v-70M76 390h90"/><circle cx="1490" cy="330" r="22"/><ellipse cx="1490" cy="330" rx="92" ry="34"/><ellipse cx="1490" cy="330" rx="92" ry="34" transform="rotate(60 1490 330)"/><ellipse cx="1490" cy="330" rx="92" ry="34" transform="rotate(120 1490 330)"/><path d="M60 640q30-40 60 0t60 0M1420 620h130M1420 660h90"/></g>'));

let index, points, pick, asked, crossed;
function start(){index=0;points=0;begin();}
function begin(){pick=-1;asked=[];crossed=[];draw();}
const gain=(right,used)=>right?Math.max(4,10-2*used):0;
function draw(done){
  const r=rounds[index], limit=r.limit||3, left=limit-asked.length;
  const asks=r.questions.map((q,i)=>{
    const known=asked.includes(i), said=known||done?r.evidence[i]:'';
    const tag=said?'<em class="'+(said==='예'?'yes':'no')+'">'+said+'</em>':'';
    const off=done||known||left<=0;
    return '<button data-ask="'+i+'" class="'+(known?'known':done?'late':'')+'" '+(off?'disabled':'')+'>'+escapeText(q)+tag+'</button>';
  }).join('');
  const cards=r.options.map((name,i)=>{
    const out=crossed.includes(i), mark=done&&r.answer.includes(i)?' correct':i===pick?' active':'';
    return '<div class="rd-card'+(out?' out':'')+'"><button data-option="'+i+'" class="'+mark.trim()+'" aria-pressed="'+(i===pick)+'" '+(done?'disabled':'')+'>'+escapeText(name)+'</button>'+(done?'':
      '<button class="rd-x" data-cross="'+i+'" aria-label="'+escapeText(name)+' '+(out?'되살리기':'지우기')+'" title="'+(out?'되살리기':'후보에서 지우기')+'" '+(done?'disabled':'')+'>'+(out?'↺':'✕')+'</button>')+'</div>';
  }).join('');
  board('<div class="rd-topic"><small>이 주제에 숨은 정답은 무엇일까요?</small><b>'+escapeText(r.prompt)+'</b></div>'+
    '<div class="rd-head"><strong>질문</strong><span class="rd-pips" aria-hidden="true">'+
      Array.from({length:limit},(_,i)=>'<i class="'+(i<asked.length?'used':'')+'"></i>').join('')+'</span><small>'+limit+'번 중 '+left+'번 남음</small></div>'+
    '<div class="rd-asks">'+asks+'</div>'+
    '<strong class="rd-label">후보 '+(r.options.length-crossed.length)+' / '+r.options.length+'</strong><div class="rd-cards">'+cards+'</div>'+
    (done?'':'<div class="rd-foot"><small>✕를 누르면 후보에서 지웁니다. 질문을 적게 할수록 점수가 높습니다.</small>'+
      '<button class="primary" id="commit" '+(pick<0||done?'disabled':'')+'>정답 확정 · '+gain(true,asked.length)+'점</button></div>'), progress(index,rounds.length,points));
  if(done)return;
  bind('ask',i=>{asked.push(i);draw();});
  bind('option',i=>{pick=pick===i?-1:i;crossed=crossed.filter(v=>v!==i);draw();});
  bind('cross',i=>{crossed=crossed.includes(i)?crossed.filter(v=>v!==i):[...crossed,i];if(pick===i)pick=-1;draw();});
  on('commit',()=>{
    const right=r.answer.includes(pick), got=gain(right,asked.length);
    points+=got;
    draw(true);
    verdict=right?'right':'wrong';
    solution={answer:r.options[r.answer[0]],steps:escapeText(r.proof)};
    outcome((right?'+'+got+'점 · 질문 '+asked.length+'개로 맞혔습니다':'0점 · 정답은 '+escapeText(r.options[r.answer[0]]))+'<br>'+escapeText(r.proof),
      index===rounds.length-1,()=>{
        if(++index===rounds.length)finish(meta.title+' · '+points+'점',meta.guide);
        else begin();
      });
  });
}
