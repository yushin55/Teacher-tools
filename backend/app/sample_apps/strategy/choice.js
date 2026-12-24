// 그날의 선택: 역사 속 인물이 되어 행동을 고르고 그 까닭을 적으면 AI가 판정합니다.
// 장면마다 { era, role, facts: [그때 알 수 있었던 사실], options, history: 실제 전개, keys: 시대 상황 핵심어 }
// 이 화면은 서버에 직접 접속할 수 없어서, 바깥 실행 페이지에 판정을 부탁하고(ssam 'judge') 답('judged')을 기다립니다.
// 답이 없으면(AI 미설정, 파일로 따로 연 경우) 선생님이 핵심어를 보고 직접 판정합니다.
const rounds = /*ROUNDS*/;
const style=document.createElement('style');
style.textContent = `
.ch-era{justify-self:center;font:800 13px/1 Pretendard,sans-serif;letter-spacing:.2em;color:var(--gold);padding:6px 14px;border:1px solid #e6b85c66;border-radius:999px}
.ch-role{text-align:center;display:grid;gap:4px}
.ch-role small{color:var(--soft);font-size:15px}
.ch-role b{font:900 clamp(24px,3.4vw,40px)/1.25 var(--serif);color:var(--gold-hi);text-shadow:0 2px 0 #000,0 0 26px #e6b85c44}
.ch-facts{margin:0;padding:16px 20px 16px 40px;display:grid;gap:6px;border-radius:12px;color:#2b241a;font-size:17px;
  background:linear-gradient(#f6ecd4,#eadbb7);box-shadow:inset 0 0 0 1px #0002,0 10px 26px #0008}
.ch-facts li::marker{color:#a8772a}
.ch-opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr));gap:10px}
.ch-opts button{display:flex;align-items:center;gap:12px;text-align:left;font-size:17px}
.ch-opts button span{flex:none;display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:#1f2622;color:var(--gold-hi);font-weight:900}
.ch-opts button.active span{background:#a8772a;color:#fff}
.ch-why{display:grid;gap:8px}
.ch-why textarea{width:100%;min-height:110px;resize:vertical;padding:14px 16px;border-radius:12px;border:2px solid #e6b85c55;background:#fdf9ef;color:#1f2622;font:17px/1.6 Pretendard,system-ui,sans-serif}
.ch-why textarea:focus{outline:none;border-color:var(--gold)}
.ch-why small{color:var(--soft)}
.ch-row{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.ch-wait{text-align:center;color:var(--gold-hi);font-weight:800;animation:ch-blink 1.1s ease-in-out infinite alternate}
@keyframes ch-blink{from{opacity:.45}to{opacity:1}}
.ch-judge{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:12px}
.ch-judge>div{padding:16px 18px;border-radius:12px;background:linear-gradient(#0b1511e6,#060d0ae6);border:1px solid #e6b85c44;display:grid;gap:6px}
.ch-judge small{color:var(--soft);font-weight:800;letter-spacing:.06em}
.ch-judge b{font:900 22px/1.2 var(--serif)}
.ch-judge p{color:var(--cream);font-size:16px}
.ch-ok{color:#8fe0b3}.ch-mid{color:var(--gold-hi)}.ch-no{color:#ff9d8a}
.ch-tip{padding:12px 16px;border-left:3px solid var(--gold);background:#e6b85c14;color:var(--cream)}
.ch-real{padding:16px 18px;border-radius:12px;background:#f3eee30f;border:1px dashed #e6b85c66;display:grid;gap:6px}
.ch-real small{color:var(--gold);font-weight:800;letter-spacing:.06em}
.ch-real p{color:var(--cream)}
.ch-keys{display:flex;flex-wrap:wrap;gap:6px}
.ch-keys span{padding:4px 12px;border-radius:999px;background:#e6b85c22;color:var(--gold-hi);font-size:14px;font-weight:700}
.ch-pick{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.ch-pick strong{min-width:44px}
.ch-pick button{min-height:38px;padding:6px 14px;font-size:15px}
`;
document.head.append(style);
const FIT={'어울림':4,'있을 법함':2,'어울리지 않음':0}, GROUND={'충분':6,'일부':3,'부족':0};
const tone=w=>w==='어울림'||w==='충분'?'ch-ok':w==='있을 법함'||w==='일부'?'ch-mid':'ch-no';
let index, points, pick, reason, asking=0, waiting=null;
function start(){index=0;points=0;begin();}
function begin(){pick=-1;reason='';clearTimeout(waiting);waiting=null;draw();}
function scene(r){
  return '<span class="ch-era">'+escapeText(r.era||'그날')+'</span>'+
    '<div class="ch-role"><small>오늘 나는</small><b>'+escapeText(r.role)+'</b></div>'+
    '<ol class="ch-facts">'+r.facts.map(f=>'<li>'+escapeText(f)+'</li>').join('')+'</ol>';
}
function options(r,locked){
  return '<div class="ch-opts">'+r.options.map((o,i)=>'<button data-option="'+i+'" class="'+(i===pick?'active':'')+'" aria-pressed="'+(i===pick)+'" '+(locked?'disabled':'')+'><span>'+'ABCD'[i]+'</span>'+escapeText(o)+'</button>').join('')+'</div>';
}
function draw(){
  const r=rounds[index], ready=pick>=0&&reason.trim().length>=10;
  board(scene(r)+'<strong>내가 이 사람이라면 어떻게 할까요?</strong>'+options(r,false)+
    '<label class="ch-why"><strong>그렇게 한 까닭</strong><textarea id="why" maxlength="600" placeholder="그때 내가 알 수 있었던 사실과 내 처지를 근거로 두세 문장 적어 보세요.">'+escapeText(reason)+'</textarea>'+
    '<small>오늘날의 생각이나 그 뒤에 일어난 일은 근거가 되지 않아요.</small></label>'+
    '<div class="ch-row"><small id="count">'+reason.trim().length+' / 600자</small><button class="primary" id="commit" '+(ready?'':'disabled')+'>판정 받기</button></div>',
    progress(index,rounds.length,points));
  const why=$('why');
  why.oninput=()=>{reason=why.value;$('count').textContent=reason.trim().length+' / 600자';$('commit').disabled=!(pick>=0&&reason.trim().length>=10);};
  bind('option',i=>{reason=why.value;pick=i;draw();});
  on('commit',ask);
}
function ask(){
  const r=rounds[index], id=++asking;
  stage.querySelectorAll('button,textarea').forEach(b=>b.disabled=true);
  stage.insertAdjacentHTML('beforeend','<p class="ch-wait" id="wait">AI가 당시 상황에 비추어 판정하는 중…</p>');
  ssam('judge',{id,scene:{era:r.era||'',role:r.role,facts:r.facts,options:r.options,history:r.history,keys:r.keys},pick,reason:reason.trim()});
  // 바깥 화면이 없거나 답이 늦으면 선생님 판정으로 넘어갑니다
  waiting=setTimeout(()=>{if(id===asking)teacher('AI 판정을 받지 못했습니다.');},parent===window?0:25000);
}
window.addEventListener('message',e=>{
  const d=e.data;
  if(e.source!==parent||!d||d.ssam!=='judged'||d.id!==asking||!waiting)return;
  clearTimeout(waiting);waiting=null;
  if(d.result)show(d.result);else teacher(d.error||'AI 판정을 받지 못했습니다.');
});
function done(r){
  return '<div class="ch-real"><small>교과서에 기록된 실제 전개</small><p>'+escapeText(r.history)+'</p></div>';
}
function show(j){
  const r=rounds[index], got=FIT[j.action]+GROUND[j.grounds];
  finishRound(r,got,'<div class="ch-judge">'+
    '<div><small>행동 · 그 사람이 했을 법한가</small><b class="'+tone(j.action)+'">'+escapeText(j.action)+'</b><p>'+escapeText(j.action_note)+'</p></div>'+
    '<div><small>근거 · 당시 상황에 맞는가</small><b class="'+tone(j.grounds)+'">'+escapeText(j.grounds)+'</b><p>'+escapeText(j.grounds_note)+'</p></div></div>'+
    (j.tip?'<p class="ch-tip">'+escapeText(j.tip)+'</p>':''),
    j.action+' · 근거 '+j.grounds);
}
function teacher(why){
  const r=rounds[index];
  let fit='', ground='';
  stage.querySelector('#wait')?.remove();
  stage.insertAdjacentHTML('beforeend','<div class="ch-real" id="manual"><small>'+escapeText(why)+' 선생님이 판정해 주세요</small>'+
    '<p>아래 시대 상황을 근거에 담았는지 살펴보세요.</p><div class="ch-keys">'+r.keys.map(k=>'<span>'+escapeText(k)+'</span>').join('')+'</div>'+
    '<div class="ch-pick"><strong>행동</strong>'+Object.keys(FIT).map(k=>'<button data-fit="'+k+'">'+k+'</button>').join('')+'</div>'+
    '<div class="ch-pick"><strong>근거</strong>'+Object.keys(GROUND).map(k=>'<button data-ground="'+k+'">'+k+'</button>').join('')+'</div>'+
    '<button class="primary" id="decide" disabled>판정 확정</button></div>');
  const box=$('manual');
  const mark=()=>{box.querySelectorAll('[data-fit]').forEach(b=>b.classList.toggle('active',b.dataset.fit===fit));
    box.querySelectorAll('[data-ground]').forEach(b=>b.classList.toggle('active',b.dataset.ground===ground));$('decide').disabled=!(fit&&ground);};
  box.querySelectorAll('[data-fit]').forEach(b=>b.onclick=()=>{fit=b.dataset.fit;mark();});
  box.querySelectorAll('[data-ground]').forEach(b=>b.onclick=()=>{ground=b.dataset.ground;mark();});
  on('decide',()=>{box.remove();finishRound(r,FIT[fit]+GROUND[ground],'<div class="ch-judge">'+
    '<div><small>행동 · 선생님 판정</small><b class="'+tone(fit)+'">'+fit+'</b></div><div><small>근거 · 선생님 판정</small><b class="'+tone(ground)+'">'+ground+'</b></div></div>',fit+' · 근거 '+ground);});
}
function finishRound(r,got,judged,line){
  points+=got;
  board(scene(r)+options(r,true)+'<div class="ch-why"><strong>내가 적은 까닭</strong><p class="ch-tip">'+escapeText(reason.trim())+'</p></div>'+judged+done(r),
    progress(index,rounds.length,points));
  verdict=got>=8?'right':got>=4?'partial':'wrong';
  solution={answer:r.history.split(/(?<=다\.)\s/)[0],steps:escapeText(r.history)};
  outcome('+'+got+'점 · '+escapeText(line),index===rounds.length-1,()=>{
    if(++index===rounds.length)finish(meta.title+' · '+points+'점',meta.guide);
    else begin();
  });
}
