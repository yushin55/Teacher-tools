// 정체를 밝혀라: 주제 키워드만 보고 예·아니요 질문 몇 개로 숨은 현상이나 물질을 맞힙니다.
// 문제마다 { prompt: 주제, options: 후보, questions, evidence: 질문마다의 대답, limit: 질문 기회, answer: [정답 번호], proof }
const rounds = /*ROUNDS*/;
const style=document.createElement('style');
style.textContent = `
.rd-topic{display:grid;justify-items:center;gap:6px;text-align:center}
.rd-topic small{font:800 13px/1 Pretendard,sans-serif;letter-spacing:.3em;color:var(--gold)}
.rd-topic b{font:900 clamp(30px,4.4vw,54px)/1.15 var(--serif);color:var(--gold-hi);text-shadow:0 2px 0 #000,0 0 30px #e6b85c55}
.rd-topic p{font-size:15px}
.rd-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.rd-head strong{font-size:17px}
.rd-pips{display:flex;gap:6px}
.rd-pips i{width:16px;height:16px;border-radius:50%;border:2px solid var(--gold);box-shadow:0 0 8px #e6b85c55}
.rd-pips i.used{background:#0000;border-color:#e6b85c44;box-shadow:none}
.rd-pips i:not(.used){background:radial-gradient(circle at 35% 35%,var(--gold-hi),var(--gold-lo))}
.rd-asks{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr));gap:10px}
.rd-asks button{display:flex;align-items:center;justify-content:space-between;gap:12px;text-align:left;font-size:16px;padding:12px 16px}
.rd-asks button em{flex:none;font-style:normal;font-size:14px;font-weight:900;padding:4px 12px;border-radius:999px}
.rd-asks button em.yes{background:#1f6b4f;color:#e8fff4}
.rd-asks button em.no{background:#5b2f2a;color:#ffe9e4}
.rd-asks button.known:disabled{opacity:1;background:linear-gradient(#fff8e2,#f3e4bd)}
.rd-asks button.late:disabled{opacity:.75}
.rd-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(150px,100%),1fr));gap:12px}
.rd-card{position:relative}
.rd-card>button:first-child{width:100%;min-height:78px;font-size:clamp(17px,1.8vw,21px)}
.rd-card .rd-x{position:absolute;top:-8px;right:-8px;min-height:0;width:30px;height:30px;padding:0;border-radius:50%;font-size:15px;line-height:1;
  background:#0b1511;color:var(--soft);border:1px solid #e6b85c55;box-shadow:0 2px 6px #000a}
.rd-card .rd-x:hover:not(:disabled){transform:none;color:var(--gold-hi);border-color:var(--gold)}
.rd-card.out>button:first-child{opacity:.32;text-decoration:line-through;text-decoration-thickness:2px}
.rd-card.out .rd-x{color:var(--gold-hi);border-color:var(--gold)}
button.correct:disabled{opacity:1;background:#e6b85c;color:#1b1408;border-color:#1f2622;box-shadow:0 0 0 3px #1b1408,0 0 26px #e6b85caa;text-decoration:none}
.rd-card.out>button.correct:disabled{opacity:1}
.rd-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.rd-foot small{color:var(--soft)}
`;
document.head.append(style);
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
  board('<div class="rd-topic"><small>주제</small><b>'+escapeText(r.prompt)+'</b><p>이 주제에 숨은 정답은 무엇일까요?</p></div>'+
    '<div class="rd-head"><strong>질문 '+asked.length+' / '+limit+'</strong><span class="rd-pips" aria-hidden="true">'+
      Array.from({length:limit},(_,i)=>'<i class="'+(i<asked.length?'used':'')+'"></i>').join('')+'</span></div>'+
    '<div class="rd-asks">'+asks+'</div>'+
    '<strong>후보 '+(r.options.length-crossed.length)+' / '+r.options.length+'</strong><div class="rd-cards">'+cards+'</div>'+
    (done?'':'<div class="rd-foot"><small>✕로 아닌 후보를 지워 가며 추리하세요. 질문을 적게 할수록 점수가 높습니다.</small>'+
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
