const rounds = /*ROUNDS*/;
const multi = meta.key === 'vault';
const style=document.createElement('style');
style.textContent = `
.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.cards button{display:flex;align-items:center;justify-content:center;gap:12px;padding:12px 4px}
.cards button b{font-size:clamp(22px,3vw,42px)}
.cards button span{font-size:clamp(24px,3vw,44px)}
button.correct:disabled{opacity:1;background:#e6b85c;color:#1b1408;border-color:#1f2622;box-shadow:0 3px 0 #1f2622}
.questions{display:flex;flex-wrap:wrap;gap:8px}
.questions button{font-size:15px;flex:1 1 150px}
.questions button.known:disabled{opacity:1;background:#fff3d6}
@media(min-width:750px){.cards{grid-template-columns:repeat(6,1fr)}.cards button{flex-direction:column;gap:2px}}
@media(max-width:550px){.cards button{flex-direction:column;gap:0}}
`;
document.head.append(style);
let index, points, picks, asked;
function start(){index=0;points=0;begin();}
function begin(){picks=[];asked=[];draw();}
function draw(){
  const r=rounds[index];
  const questions=r.questions?'<strong>질문 '+asked.length+' / 3</strong><div class="questions">'+r.questions.map((q,i)=>
    '<button data-ask="'+i+'" '+(asked.includes(i)?'disabled class="known"':asked.length>=3?'disabled':'')+'>'+escapeText(q)+(asked.includes(i)?' · '+r.evidence[i]:'')+'</button>').join('')+'</div>':'';
  const options=r.options.map((item,i)=>{
    const label=multi?'<span style="color:'+['#c4473a','#2f6fae','#d49a1c'][item[1]]+'">'+'●▲■'[item[2]]+'</span><b>'+item[0]+'</b><small>'+['빨강','파랑','노랑'][item[1]]+'</small>':escapeText(item);
    return '<button data-option="'+i+'" class="'+(picks.includes(i)?'active':'')+'" aria-pressed="'+picks.includes(i)+'">'+label+'</button>';
  }).join('');
  board('<h2>'+escapeText(r.prompt)+'</h2>'+questions+'<div class="'+(multi?'cards':'grid')+'">'+options+'</div>'+
    '<button class="primary" id="commit" '+(picks.length===(multi?3:1)?'':'disabled')+'>'+(multi?'세 장 선택 · '+picks.length+' / 3':'선택 확정')+'</button>', progress(index,rounds.length,points));
  bind('ask',i=>{asked.push(i);draw();});
  bind('option',i=>{
    if(!multi)picks=[i];
    else if(picks.includes(i))picks=picks.filter(v=>v!==i);
    else if(picks.length<3)picks.push(i);
    draw();
  });
  on('commit',()=>{
    const gain=r.delta.length?r.delta[picks[0]]:picks.every(i=>r.answer.includes(i))?10:0;
    points+=gain;
    $('score').textContent=progress(index,rounds.length,points);
    stage.querySelectorAll('button').forEach(b=>b.disabled=true);
    stage.querySelectorAll('[data-option]').forEach((b,i)=>{
      if(r.answer.includes(i))b.classList.add('correct');
      if(r.delta.length)b.textContent+='　'+(r.delta[i]>0?'▲ +':r.delta[i]<0?'▼ ':'')+r.delta[i];
    });
    outcome((gain>0?'+':'')+gain+'점 · '+escapeText(r.proof),index===rounds.length-1,()=>{
      if(++index===rounds.length)finish(meta.title+' · '+points+'점',meta.guide);
      else begin();
    });
  });
}
