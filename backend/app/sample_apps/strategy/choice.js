// 그날의 선택: 역사 속 인물이 되어 행동을 고르고 그 까닭을 적으면 AI가 판정합니다.
// 장면마다 { era, role, facts: [그때 알 수 있었던 사실], options, history: 실제 전개, keys: 시대 상황 핵심어 }
// 이 화면은 서버에 직접 접속할 수 없어서, 바깥 실행 페이지에 판정을 부탁하고(ssam 'judge') 답('judged')을 기다립니다.
// 답이 없으면(AI 미설정, 파일로 따로 연 경우) 선생님이 핵심어를 보고 직접 판정합니다.
const rounds = /*ROUNDS*/;
const style=document.createElement('style');
style.textContent = `
.ch-role{display:grid;justify-items:center;gap:6px;text-align:center}
.ch-era{padding:3px 14px;border-radius:6px;font-size:18px;font-weight:800;color:#fff;background:#a33a2a}
.ch-role b{font-size:clamp(28px,3.4vw,44px);font-weight:900;line-height:1.25;letter-spacing:-.04em}
.ch-ask{font-size:22px;font-weight:900}
.ch-facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(480px,100%),1fr));gap:8px 44px;margin:0;padding:18px 24px 18px 50px;border-radius:12px;font-size:19px;font-weight:600;line-height:1.45;color:#2b241a;background:#f7ecd2}
.ch-facts li::marker{font-weight:900;color:#a33a2a}
.ch-opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(480px,100%),1fr));gap:12px}
.ch-opts button{display:flex;align-items:center;gap:14px;min-height:64px;text-align:left;font-size:20px;line-height:1.3}
.ch-opts button span{flex:none;display:grid;place-items:center;width:38px;height:38px;border-radius:8px;font-weight:900;color:#fff;background:#4b3a2c}
.ch-opts button.active span{color:var(--ink);background:var(--gold)}
.ch-why{display:grid;gap:8px}
.ch-why textarea{width:100%;min-height:104px;resize:vertical;padding:14px 18px;border:0;border-radius:12px;font:600 19px/1.55 var(--serif);color:var(--ink);background:#fff}
.ch-why textarea:focus{outline:5px solid var(--gold)}
.ch-why textarea::placeholder{color:#6d7484}
.ch-row{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.ch-row .primary{min-height:60px;padding-inline:36px;font-size:22px}
.ch-wait{padding:14px;border-radius:12px;text-align:center;font-size:20px;font-weight:800;color:var(--ink)!important;background:var(--gold)}
.ch-judge{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:12px}
.ch-judge>div{display:grid;align-content:start;gap:4px;padding:16px 20px;border-radius:12px;color:var(--ink);background:#fff}
.ch-judge small{font-weight:700;color:#596174}
.ch-judge b{font-size:28px;font-weight:900;line-height:1.2}
.ch-judge p{font-size:18px;color:#2b3140}
.ch-ok{color:#13763f}.ch-mid{color:#a85700}.ch-no{color:#c22a20}
.ch-tip{padding:14px 18px;border-radius:12px;color:#fff!important;background:#3a2c20}
.ch-real{display:grid;gap:8px;padding:16px 20px;border-radius:12px;background:#3a2c20}
.ch-real small{font-weight:800;color:var(--gold)}
.ch-real p{font-size:19px;color:#fff}
.ch-keys{display:flex;flex-wrap:wrap;gap:8px}
.ch-keys span{padding:4px 12px;border-radius:6px;font-size:17px;font-weight:700;color:#2b241a;background:#f7ecd2}
.ch-pick{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.ch-pick strong{min-width:48px}
`;
document.head.append(style);
backdrop(art(1600,900,'<rect width="1600" height="900" fill="#6d5138"/><circle cx="1330" cy="190" r="74" fill="#b8583f"/><path d="M0 520 170 330 300 450 470 260 640 470 800 340 980 500 1160 300 1330 470 1470 350 1600 480V900H0Z" fill="#5d4530"/><path d="M0 660Q200 520 420 640T860 620 1260 640 1600 580V900H0Z" fill="#4d3927"/><path d="M0 790Q300 720 640 780T1240 760 1600 780V900H0Z" fill="#3e2d1f"/>'));

const FIT={'어울림':4,'있을 법함':2,'어울리지 않음':0}, GROUND={'충분':6,'일부':3,'부족':0};
const tone=w=>w==='어울림'||w==='충분'?'ch-ok':w==='있을 법함'||w==='일부'?'ch-mid':'ch-no';
let index, points, pick, reason, asking=0, waiting=null;
function start(){index=0;points=0;begin();}
function begin(){pick=-1;reason='';clearTimeout(waiting);waiting=null;draw();}
function scene(r){
  return '<div class="ch-role"><span class="ch-era">'+escapeText(r.era||'그날')+'</span><b>나는 '+escapeText(r.role)+'</b></div>'+
    '<ol class="ch-facts">'+r.facts.map(f=>'<li>'+escapeText(f)+'</li>').join('')+'</ol>';
}
function options(r,locked){
  return '<div class="ch-opts">'+r.options.map((o,i)=>'<button data-option="'+i+'" class="'+(i===pick?'active':'')+'" aria-pressed="'+(i===pick)+'" '+(locked?'disabled':'')+'><span>'+'ABCD'[i]+'</span>'+escapeText(o)+'</button>').join('')+'</div>';
}
function draw(){
  const r=rounds[index], ready=pick>=0&&reason.trim().length>=10;
  board(scene(r)+'<strong class="ch-ask">내가 이 사람이라면 어떻게 할까요?</strong>'+options(r,false)+
    '<label class="ch-why"><strong class="ch-ask">그렇게 한 까닭</strong><textarea id="why" maxlength="600" placeholder="그때 내가 알 수 있었던 사실과 내 처지를 근거로 두세 문장 적어 보세요.">'+escapeText(reason)+'</textarea>'+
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
  board(scene(r)+options(r,true)+'<div class="ch-why"><strong class="ch-ask">내가 적은 까닭</strong><p class="ch-tip">'+escapeText(reason.trim())+'</p></div>'+judged+done(r),
    progress(index,rounds.length,points));
  verdict=got>=8?'right':got>=4?'partial':'wrong';
  solution={answer:r.history.split(/(?<=다\.)\s/)[0],steps:escapeText(r.history)};
  outcome('+'+got+'점 · '+escapeText(line),index===rounds.length-1,()=>{
    if(++index===rounds.length)finish(meta.title+' · '+points+'점',meta.guide);
    else begin();
  });
}
