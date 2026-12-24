const rounds = /*ROUNDS*/;
const multi = meta.key === 'vault';
// 3D로 미리 그린 금고와 열쇠 그림 { 이름: data URI }. 만드는 방법은 tools/covers/scenesVault.js (삼색 금고에만 들어갑니다)
const VT3 = /*VAULT*/;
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
/* 삼색 금고: 라운드 표시, 금고 조건, 번호 카드판 */
.vt-top{display:flex;align-items:center;justify-content:center;gap:clamp(4px,1vw,14px);flex-wrap:wrap}
.vt-top i{font-style:normal;color:#e6b85c55;font-size:12px}
.vt-round{font:900 clamp(14px,1.5vw,19px)/1 var(--serif);color:#e6b85c88;padding:5px 3px}
.vt-round.is-done{color:#e6b85c}
.vt-round.is-now{color:#1b1408;background:linear-gradient(#f3d18a,#d7a246);padding:6px 10px;border-radius:6px;box-shadow:0 0 0 2px #1b1408,0 0 0 4px #e6b85c,0 0 22px #e6b85c66}
.vt-rule{display:flex;justify-content:center;flex-wrap:wrap;gap:clamp(8px,1.4vw,18px);text-align:center}
.vt-rule span{display:inline-flex;align-items:baseline;gap:.35em;padding:.25em .8em;border-radius:10px;background:#00000055;box-shadow:inset 0 0 0 1px #e6b85c55}
.vt-rule b{color:var(--gold-hi)}
/* 카드판은 한 줄(여섯 장까지) 또는 두 줄. 화면 너비와 높이에 맞춰 가장 크게 그리고, 열쇠는 그 아래에 둡니다 */
.vt-play{container-type:inline-size;display:grid;justify-items:center;gap:clamp(12px,2.4vh,24px)}
.vt-board{--gap:clamp(6px,1.2cqw,16px);--pad:clamp(12px,1.8cqw,22px);--size:min((100cqw - 2*var(--pad) - (var(--cols) - 1)*var(--gap))/var(--cols),var(--tall),200px);
  display:grid;gap:var(--gap);padding:var(--pad);border-radius:14px;
  background:linear-gradient(#0c1411,#0a110e);box-shadow:inset 0 0 0 1px #e6b85c55,inset 0 0 0 6px #0a110e,inset 0 0 0 7px #e6b85c33,0 20px 60px #000a}
.vt-line{display:flex;justify-content:center;gap:var(--gap)}
.vt-card{position:relative;min-height:0;width:var(--size);aspect-ratio:1;padding:0;display:grid;place-items:center;border-radius:10px;border:3px solid #0006;
  background:linear-gradient(#1b2420,#0f1513);box-shadow:0 6px 0 #0008,0 10px 22px #0007,inset 0 0 0 2px #ffffff1a}
.vt-card svg{position:absolute;inset:14%;width:72%;height:72%;filter:drop-shadow(0 3px 2px #0007)}
.vt-card b{position:relative;font:900 calc(var(--size) * .34)/1 var(--serif);color:#fff;text-shadow:0 0 4px #000,0 2px 0 #000;margin-top:var(--lift,0)}
.vt-card.is-yellow b{color:#1b1408;text-shadow:0 1px 0 #fff8}
.vt-card small{position:absolute;bottom:4%;left:0;right:0;font-size:calc(var(--size) * .11);font-weight:800;color:#b9c3bd}
.vt-card:hover:not(:disabled){transform:translateY(-3px);border-color:#e6b85c;background:linear-gradient(#22302a,#121a17)}
.vt-card.active{border-color:#e6b85c;box-shadow:0 0 0 3px #e6b85c,0 0 28px #e6b85caa,0 6px 0 #0008;background:linear-gradient(#2b2a1c,#15140c)}
.vt-card:disabled{opacity:.6}
.vt-card.active:disabled,.vt-card.correct:disabled{opacity:1}
.vt-card.correct{border-color:#e6b85c;box-shadow:0 0 0 4px #e6b85c,0 0 36px #e6b85c}
/* 열쇠: 꺼진 열쇠 위에 금빛 열쇠를 겹쳐 두고, 카드를 한 장 고를 때마다 1/3씩 드러냅니다 */
.vt-key{--lit:0;width:var(--key);aspect-ratio:12/5;min-height:0;padding:0;border:0;background:none;box-shadow:none;border-radius:8px;position:relative;z-index:5}
.vt-key img{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 5px 5px #0009)}
.vt-key .lit{clip-path:inset(-20% calc((1 - var(--lit)) * 100%) -20% 0)}
.vt-key:disabled{opacity:1;cursor:default}
.vt-key:hover:not(:disabled),.vt-key:active:not(:disabled){transform:none;box-shadow:none;border:0;background:none}
.vt-key.is-ready{animation:vt-glow 1.2s ease-in-out infinite alternate}
.vt-key.is-ready:hover{animation-duration:.5s}
@keyframes vt-glow{from{filter:drop-shadow(0 0 5px #e6b85c77)}to{filter:drop-shadow(0 0 16px #f8dfa0cc) drop-shadow(0 0 30px #e6b85c88)}}
.vt-keybox{display:grid;justify-items:center;gap:8px}
.vt-keybox small{min-height:1.2em;font:800 clamp(14px,1.3vw,18px)/1.2 Pretendard,sans-serif;color:var(--soft);letter-spacing:.04em}
/* 금고: 열쇠를 누르면 문제 화면을 어둡게 덮고 가운데에 나타납니다 (정답 공개 화면과 같은 어둡기) */
.vt-stage{position:fixed;inset:0;z-index:50;display:grid;place-items:center;overflow:hidden;background:#060a09c2;backdrop-filter:blur(2px)}
.vt-stage .vt-key{position:fixed;margin:0}
/* 금고 그림(3D 연속 장면)은 canvas 에 그리고, 바닥 그림자·빛살·반짝이만 CSS 로 더합니다 */
.vt-safe{position:relative;width:var(--safe);aspect-ratio:720/680}
.vt-safe canvas{position:absolute;inset:0;width:100%;height:100%}
.vt-safe::before{content:'';position:absolute;left:10%;right:14%;top:69%;height:18%;border-radius:50%;rotate:5deg;background:radial-gradient(closest-side,#000c,#0000)}
.vt-rays{position:absolute;left:50%;top:42%;width:190%;aspect-ratio:1;translate:-50% -50%;border-radius:50%;opacity:0;
  background:repeating-conic-gradient(from 0deg,#ffe9a055 0 7deg,transparent 11deg 24deg,#ffe9a055 28deg);mask:radial-gradient(circle,#000 15%,transparent 64%);-webkit-mask:radial-gradient(circle,#000 15%,transparent 64%);
  transition:opacity .5s .2s;animation:vt-spin 14s linear infinite}
.vt-shine{position:absolute;left:50%;top:40%;width:120%;aspect-ratio:1.1;translate:-50% -50%;opacity:0;transition:opacity .5s .1s;background:radial-gradient(closest-side,#ffd77acc,#ffb84055 45%,#0000)}
.vt-bloom{position:absolute;left:18%;top:8%;width:68%;height:52%;opacity:0;transition:opacity .6s .25s;mix-blend-mode:screen;background:radial-gradient(closest-side at 50% 74%,#fff3c4cc,#ffc85a66 45%,#0000)}
.vt-spk{position:absolute;width:var(--d);aspect-ratio:1;border-radius:50%;opacity:0;background:#fff8d2;box-shadow:0 0 8px 2px #ffd76a}
.vt-safe.is-open :is(.vt-rays,.vt-shine,.vt-bloom){opacity:1}
.vt-safe.is-open .vt-spk{animation:vt-spk 1.7s ease-out infinite}
@keyframes vt-spk{0%{opacity:0;transform:none}25%{opacity:1}100%{opacity:0;transform:translateY(-110px)}}
.vt-safe.is-shake{animation:vt-shake .45s}
.vt-safe.is-shake canvas{animation:vt-deny .7s}
@keyframes vt-spin{to{rotate:360deg}}
@keyframes vt-deny{25%,60%{filter:drop-shadow(0 0 22px #e8402acc) brightness(.8)}}
@keyframes vt-shake{0%,100%{transform:none}20%{transform:translateX(-12px) rotate(-2deg)}40%{transform:translateX(12px) rotate(2deg)}60%{transform:translateX(-8px)}80%{transform:translateX(6px)}}
`;
document.head.append(style);
let index, points, picks, asked, vtLit=0;
function start(){index=0;points=0;begin();}
function begin(){picks=[];asked=[];draw();}
const VT_INK=['#d9493b','#3b7fd9','#f0b62a'], VT_COLOR=['빨강','파랑','노랑'], VT_SHAPE=['동그라미','세모','네모'];
function vtShape(shape,color){
  const f='fill="'+color+'" stroke="#0009" stroke-width="3" stroke-linejoin="round"';
  return '<svg viewBox="0 0 100 100" aria-hidden="true">'+(shape===0?'<circle cx="50" cy="50" r="44" '+f+'/>':shape===1?'<path d="M50 4 97 92H3Z" '+f+'/>':'<rect x="8" y="8" width="84" height="84" rx="8" '+f+'/>')+'</svg>';
}

const VT_KEY=multi?'<img src="'+VT3['key-off']+'" alt="" decoding="sync"><img class="lit" src="'+VT3['key-on']+'" alt="" decoding="sync">':'';
const VT_SAFE='<div class="vt-shine"></div><div class="vt-rays"></div><canvas width="720" height="680"></canvas><div class="vt-bloom"></div>'+
  Array.from({length:14},(_,i)=>'<i class="vt-spk" style="left:'+(26+i*37%50)+'%;top:'+(24+i*23%26)+'%;--d:'+(3+i%3*1.5)+'px;animation-delay:'+(i*.37%1.6).toFixed(2)+'s"></i>').join('');
// 열쇠를 누르는 순간 끊기지 않도록 그림을 미리 풀어 둡니다
const vtImg={};
if(multi)for(const name in VT3){const im=vtImg[name]=new Image();im.src=VT3[name];im.decode().catch(()=>{});}
// 연속 장면에서 쓰는 자리 (tools/covers/scenesVault.js 의 CROP·START 와 같은 값, 금고 그림 720×680 기준)
const VT_CROP=[30,250,510,420], VT_START={x:.493,y:.81,w:.507};
const vtName=(kind,i)=>kind+String(i).padStart(2,'0');
function vtDraw(ctx,name){
  ctx.clearRect(0,0,720,680);
  if(name[0]==='k'){ctx.drawImage(vtImg.base,0,0,720,680);ctx.drawImage(vtImg[name],...VT_CROP);}
  else ctx.drawImage(vtImg[name],0,0,720,680);
}
// ms 동안 from 장면부터 to 장면까지 차례로 그립니다. to 가 더 작으면 거꾸로 돕니다
function vtPlay(ctx,kind,ms,from,to){
  return new Promise(end=>{const t0=performance.now();let last='';
    (function step(now){const t=Math.min(1,Math.max(0,(now-t0)/ms)),name=vtName(kind,Math.round(from+(to-from)*t));
      if(name!==last)vtDraw(ctx,last=name);
      if(t<1)requestAnimationFrame(step);else end();})(t0);});
}
// 금고 소리는 파일 없이 바로 합성합니다: 슉(바람) → 찰칵(열쇠) → 철컥철컥(돌림) → 끼익·띠링(열림) 또는 삐빅(잠김)
let vtAudio;
function vtSound(ok,delay){
  try{
    const A=vtAudio=vtAudio||new (window.AudioContext||window.webkitAudioContext)(), t0=A.currentTime+.02+delay;
    const noise=(at,len,type,f1,f2,vol)=>{const b=A.createBuffer(1,A.sampleRate*len,A.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
      const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=b;f.type=type;f.frequency.setValueAtTime(f1,at);f.frequency.exponentialRampToValueAtTime(f2,at+len);f.Q.value=1.2;
      g.gain.setValueAtTime(0.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+len*.3);g.gain.exponentialRampToValueAtTime(0.0001,at+len);s.connect(f).connect(g).connect(A.destination);s.start(at);s.stop(at+len);};
    const tone=(at,len,type,f1,f2,vol)=>{const o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f1,at);o.frequency.exponentialRampToValueAtTime(f2,at+len);
      g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(0.0001,at+len);o.connect(g).connect(A.destination);o.start(at);o.stop(at+len);};
    noise(t0,.5,'bandpass',500,3200,.35);                                   // 슉
    noise(t0+.55,.05,'highpass',2500,4000,.5);tone(t0+.55,.04,'square',1900,1500,.08); // 찰칵
    [.8,1.02].forEach(d=>{tone(t0+d,.14,'sine',150,55,.6);noise(t0+d,.08,'lowpass',900,300,.4);}); // 철컥철컥
    if(ok){tone(t0+1.25,.7,'sawtooth',85,140,.05);noise(t0+1.25,.6,'bandpass',300,700,.08);           // 끼익
      [[1.75,1047],[1.85,1319],[1.95,1568]].forEach(([d,f])=>tone(t0+d,.9,'sine',f,f,.18));}            // 띠링
    else [1.25,1.45].forEach(d=>tone(t0+d,.16,'square',140,110,.12));                                  // 삐빅
  }catch(e){/* 소리를 못 내는 환경 */}
}
// 화면이 어두워지며 가운데에 금고가 나타나고, 열쇠가 날아가 꽂혀 돌면 금고가 열리거나(정답) 덜컹거립니다(오답).
// 다 보여 준 뒤 done() 으로 정답·오답 화면을 띄우고 금고는 사라집니다.
async function vtUnlock(ok,done){
  const key=$('commit'), box=key.parentElement, k=key.getBoundingClientRect();
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches||!key.animate;
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  ssam('opening');
  stage.querySelectorAll('button').forEach(b=>b.disabled=true);
  key.classList.remove('is-ready');
  box.style.minHeight=box.offsetHeight+'px';  // 열쇠가 빠져나가도 카드판이 움직이지 않도록
  box.querySelector('small').textContent='';
  const cover=document.createElement('div');
  cover.className='vt-stage';
  cover.innerHTML='<div class="vt-safe" style="--safe:min(72vw,68vh,600px)">'+VT_SAFE+'</div>';
  const safe=cover.firstChild, ctx=safe.querySelector('canvas').getContext('2d');
  // 그림을 푸는 동안에도 열쇠는 제자리에 있습니다 (보통은 미리 풀려 있어 바로 지나갑니다)
  await Promise.all(Object.values(vtImg).map(im=>im.decode().catch(()=>{})));
  document.body.append(cover);
  if(calm){
    key.style.visibility='hidden';vtDraw(ctx,ok?'o14':'k16');safe.classList.add(ok?'is-open':'is-shake');
    await wait(1200);done();cover.remove();return;
  }
  vtDraw(ctx,'base');
  key.style.left=k.left+'px';key.style.top=k.top+'px';key.style.width=k.width+'px';
  cover.append(key);
  const f=safe.getBoundingClientRect();
  cover.animate([{opacity:0},{opacity:1}],{duration:250});
  safe.animate([{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'none'}],{duration:450,easing:'cubic-bezier(.2,1.4,.4,1)'});
  vtSound(ok,.85);
  await wait(450);
  // 문제 화면의 열쇠가 3D 장면 속 열쇠의 첫 자리와 크기로 날아간 다음, 장면으로 바꿔치기합니다
  const dx=f.left+f.width*VT_START.x-(k.left+k.width/2), dy=f.top+f.height*VT_START.y-(k.top+k.height/2);
  await key.animate([{transform:'none'},{transform:'translate('+dx+'px,'+dy+'px) scale('+f.width*VT_START.w/k.width+')'}],{duration:350,easing:'cubic-bezier(.4,0,.3,1)',fill:'forwards'}).finished;
  vtDraw(ctx,'k00');key.remove();
  await vtPlay(ctx,'k',620,0,16);
  await wait(100);
  if(ok){
    await vtPlay(ctx,'k',330,16,23);
    await wait(80);
    safe.classList.add('is-open');
    await vtPlay(ctx,'o',680,0,14);
    await wait(1250);
  }else{ // 조금 돌다가 걸려서 되돌아옵니다
    for(const [a,b] of [[16,18],[18,16],[16,18],[18,16]])await vtPlay(ctx,'k',110,a,b);
    safe.classList.add('is-shake');
    await wait(950);
  }
  done();
  cover.style.pointerEvents='none';
  await cover.animate([{opacity:1},{opacity:0}],{duration:250,fill:'forwards'}).finished;
  cover.remove();
}
function vault(r){
  // 여섯 장까지는 한 줄, 그보다 많으면 두 줄로 나눕니다. --tall 은 아래의 열쇠와 달리기 순위까지 한 화면에 들어오는 카드 높이입니다.
  const n=r.options.length, cols=n>6?Math.ceil(n/2):n, tall=n>6?'16vh':'25vh';
  const track=rounds.map((_,i)=>'<span class="vt-round'+(i<index?' is-done':'')+(i===index?' is-now':'')+'">'+(i+1)+'R</span>').join('<i aria-hidden="true">◆</i>');
  const rule=r.prompt.split(/\s*·\s*/).map(part=>'<span>'+escapeText(part).replace(/(\d+)/,'<b>$1</b>')+'</span>').join('');
  const cards=r.options.map((item,i)=>'<button data-option="'+i+'" class="vt-card'+(item[1]===2?' is-yellow':'')+(picks.includes(i)?' active':'')+'" aria-pressed="'+picks.includes(i)+'"'+
    ' aria-label="'+item[0]+', '+VT_COLOR[item[1]]+' '+VT_SHAPE[item[2]]+'" style="'+(item[2]===1?'--lift:calc(var(--size) * .14)':'')+'">'+vtShape(item[2],VT_INK[item[1]])+'<b>'+item[0]+'</b></button>');
  const lines=[cards.slice(0,cols),cards.slice(cols)].filter(line=>line.length).map(line=>'<div class="vt-line">'+line.join('')+'</div>').join('');
  board('<div class="vt-top" aria-label="라운드 진행">'+track+'</div><h2 class="vt-rule">'+rule+'</h2>'+
    '<div class="vt-play"><div class="vt-board" role="group" aria-label="카드 '+n+'장" style="--cols:'+cols+';--tall:'+tall+'">'+lines+'</div>'+
    '<div class="vt-keybox"><button class="vt-key'+(picks.length===3?' is-ready':'')+'" id="commit" style="--lit:'+(picks.length/3)+';--key:min(46vw,27vh,240px)" '+(picks.length===3?'':'disabled')+
    ' aria-label="열쇠로 금고 열기 · 세 장 선택 '+picks.length+' / 3">'+VT_KEY+'</button><small>'+(picks.length===3?'열쇠를 눌러 금고를 여세요':'카드 '+picks.length+' / 3')+'</small></div></div>', progress(index,rounds.length,points));
  // 다시 그려도 열쇠 빛은 지난 칸에서부터 왼쪽→오른쪽으로 스르륵 차오릅니다
  const lit=stage.querySelector('.vt-key .lit'), now=picks.length/3;
  if(lit&&lit.animate&&vtLit!==now)lit.animate([{clipPath:'inset(0 '+(1-vtLit)*100+'% 0 0)'},{clipPath:'inset(0 '+(1-now)*100+'% 0 0)'}],{duration:750,easing:'cubic-bezier(.45,0,.2,1)'});
  vtLit=now;
}
function draw(){
  const r=rounds[index];
  const questions=r.questions?'<strong>질문 '+asked.length+' / 3</strong><div class="questions">'+r.questions.map((q,i)=>
    '<button data-ask="'+i+'" '+(asked.includes(i)?'disabled class="known"':asked.length>=3?'disabled':'')+'>'+escapeText(q)+(asked.includes(i)?' · '+r.evidence[i]:'')+'</button>').join('')+'</div>':'';
  const options=r.options.map((item,i)=>{
    const label=multi?'<span style="color:'+['#c4473a','#2f6fae','#d49a1c'][item[1]]+'">'+'●▲■'[item[2]]+'</span><b>'+item[0]+'</b><small>'+['빨강','파랑','노랑'][item[1]]+'</small>':escapeText(item);
    return '<button data-option="'+i+'" class="'+(picks.includes(i)?'active':'')+'" aria-pressed="'+picks.includes(i)+'">'+label+'</button>';
  }).join('');
  if(multi)vault(r);
  else board('<h2>'+escapeText(r.prompt)+'</h2>'+questions+'<div class="'+(multi?'cards':'grid')+'">'+options+'</div>'+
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
    if(multi)vtUnlock(gain>0,()=>reveal(gain));
    else reveal(gain);
  });
  function reveal(gain){
    points+=gain;
    $('score').textContent=progress(index,rounds.length,points);
    stage.querySelectorAll('button').forEach(b=>b.disabled=true);
    stage.querySelectorAll('[data-option]').forEach((b,i)=>{
      if(r.answer.includes(i))b.classList.add('correct');
      if(r.delta.length)b.textContent+='　'+(r.delta[i]>0?'▲ +':r.delta[i]<0?'▼ ':'')+r.delta[i];
    });
    verdict=r.delta.length?(gain>0?'right':gain<0?'wrong':'partial'):(gain>0?'right':'wrong');
    solution={steps:escapeText(r.proof),answer:multi?r.answer.map(i=>r.options[i][0]).join(' · '):
      r.delta.length?r.options[r.answer[0]].split(' · ')[0]:r.options[r.answer[0]]};
    outcome((gain>0?'+':'')+gain+'점 · '+escapeText(r.proof),index===rounds.length-1,()=>{
      if(++index===rounds.length)finish(meta.title+' · '+points+'점',meta.guide);
      else begin();
    });
  }
}
