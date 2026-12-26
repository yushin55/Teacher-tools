// 사라진 한 마디: 리듬을 듣고 빈칸 박자나 이어질 마디를 손뼉으로 친다.
//   마이크는 바깥 화면(frontend/src/arena/clapMic.js)이 듣고 손뼉 친 시각만 보내 준다. 소리 자체는 이 게임에 들어오지 않는다.
//   마이크를 못 쓰면 큰 손뼉 버튼이나 스페이스바로 똑같이 칠 수 있다.
const style=document.createElement('style');
style.textContent=`
.rh-staff{display:grid;gap:14px;justify-items:center}
.rh-line{display:flex;flex-wrap:wrap;gap:16px 24px;justify-content:center;align-items:center;width:100%}
.rh-meter{display:grid;font-size:46px;font-weight:900;line-height:.95;text-align:center}
.rh-bar{position:relative;display:grid;grid-auto-flow:column;grid-auto-columns:var(--w);gap:6px;padding:10px;border-radius:14px;background:#2c1339;--w:104px}
.rh-one .rh-bar{--w:min(210px,19vw)}.rh-two .rh-bar{--w:min(140px,18vw)}
.rh-bar.is-hole{box-shadow:0 0 0 5px var(--gold)}
.rh-beat{position:relative;display:grid;place-items:center;border-radius:8px;background:#fff;color:var(--ink);transition:transform .1s}
.rh-beat svg{display:block;width:100%;height:auto;max-height:230px}
.rh-beat.is-half{grid-column:span 2}
.rh-beat.is-hole{color:var(--gold);background:#532a68}
.rh-beat.is-found{background:#c9f0d8}
.rh-beat.is-now{z-index:1;transform:translateY(-6px);box-shadow:0 0 0 6px var(--gold)}
.rh-beat.is-hole.is-now{color:var(--ink);background:var(--gold)}
.rh-tick{position:absolute;bottom:8px;width:18px;height:18px;margin-left:-9px;border-radius:50%;background:var(--ok);box-shadow:0 0 0 3px #fff}
.rh-tick.is-off{border-radius:3px;background:var(--no);transform:rotate(45deg)}
.rh-say{display:grid;place-items:center;min-height:64px;text-align:center;font-size:24px;font-weight:800}
.rh-count{display:inline-block;font-size:60px;font-weight:900;line-height:1;color:var(--gold)}
.rh-btns{display:flex;flex-wrap:wrap;gap:14px;justify-content:center}.rh-btns button{min-width:200px;min-height:62px;font-size:22px}
.rh-pad{justify-self:center;width:min(560px,100%);min-height:110px;font-size:30px;font-weight:900;color:var(--ink);background:var(--gold);box-shadow:0 8px 0 #a67c00}
.rh-pad:hover:not(:disabled){background:#ffdd61}
.rh-pad.is-hit{transform:translateY(8px);box-shadow:none;background:#fff3c2}
.rh-check{display:grid;gap:20px;justify-items:center;width:min(100%,860px);margin:auto;padding:clamp(22px,3.4vw,44px);border-radius:20px;text-align:center;background:#2c1339}
.rh-lamps{display:flex;gap:16px}.rh-lamps i{display:grid;place-items:center;width:78px;height:78px;border-radius:50%;font:900 32px/1 var(--serif);color:#b99bc9;background:#532a68}
.rh-lamps i.is-on{color:var(--ink);background:var(--gold)}
.rh-level{width:min(460px,100%);height:20px;border-radius:10px;background:#532a68;overflow:hidden}.rh-level i{display:block;height:100%;width:0;background:#4fd08a;transition:width .08s}
.rh-mic{font-size:19px;font-weight:700;color:#fff!important;text-align:center}.rh-mic b{color:#4fd08a}
@media(max-width:700px){.rh-bar{--w:62px;gap:4px;padding:6px}.rh-btns button{min-width:140px}.rh-say{font-size:20px}}
`;
document.head.append(style);
backdrop(art(1600,900,'<rect width="1600" height="900" fill="#6a3684"/><g stroke="#7a4595" stroke-width="7">'+[0,1,2,3,4].map(i=>'<path d="M0 '+(600+i*50)+'Q400 '+(520+i*50)+' 800 '+(610+i*50)+'T1600 '+(580+i*50)+'" fill="none"/>').join('')+'</g><g fill="#7a4595"><ellipse cx="190" cy="690" rx="44" ry="32" transform="rotate(-20 190 690)"/><path d="M222 680V500h14V680Z"/><ellipse cx="1370" cy="700" rx="44" ry="32" transform="rotate(-20 1370 700)"/><ellipse cx="1500" cy="660" rx="44" ry="32" transform="rotate(-20 1500 660)"/><path d="M1402 690V500L1546 462V650H1532V510L1416 540V690Z"/></g>'));


const BEAT=60/80; // 1분에 80박
// 한 박 카드 한 장에서 소리가 나는 자리(박 단위). h 는 두 박을 차지하고 다음 칸은 '-'
const HITS={q:[0],ee:[0,.5],r:[],re:[.5],h:[0],'-':[]};
const SAY={q:'타',ee:'티티',r:'(쉼)',re:'(쉼)티',h:'타아'};
const NAMES={q:'4분음표',ee:'8분음표 두 개',r:'4분쉼표',re:'8분쉼표와 8분음표',h:'2분음표'};
const one=list=>list[Math.floor(Math.random()*list.length)];
const beats=text=>text.split(' ');

// 라운드마다 비슷한 어려움의 리듬 가운데 하나를 뽑는다. hide: [마디, 박]
function makeRounds(){
  const single=one([['q ee r q',1],['ee q q ee',3],['q q ee q',2],['ee r q ee',2],['q ee q q',1],['ee ee q r',2]]);
  const double=one([['q ee r q',[1,2]],['ee r ee q',[1,2]],['q re q ee',[1,3]],['ee q r ee',[2,3]],['q r re q',[2,3]]]);
  const [a,b]=one([['q q ee q','ee r q r'],['q ee q r','ee ee q q'],['ee q ee q','q r ee q'],['q r q r','ee q ee r']]);
  const shift=one([['r q q q','q r q q','q q r q','q q q r','쉼표'],['ee q q q','q ee q q','q q ee q','q q q ee','8분음표 두 개']]);
  const waltz=one([['q ee q','h - q'],['h - q','q h -'],['ee q q','q ee ee'],['q q ee','h - ee']]);
  const grow=one([['q r r r','q q r r','q q q r','q q q q','4분음표가 한 박씩 늘어납니다.'],['ee q q q','ee ee q q','ee ee ee q','ee ee ee ee','8분음표 묶음이 앞에서부터 한 박씩 늘어납니다.'],
    ['q q q q','r q q q','r r q q','r r r q','앞에서부터 한 박씩 쉼표로 바뀝니다.']]);
  const whole=(bar,n)=>Array.from({length:n},(_,i)=>[bar,i]);
  return [
    {kind:'hole',meter:4,bars:[beats(single[0])],hide:[[0,single[1]]],why:'들려준 리듬에서 '+(single[1]+1)+'번째 박만 비어 있었습니다.'},
    {kind:'next',meter:4,bars:[a,b,a,b].map(beats),hide:whole(3,4),why:'가 · 나 · 가 · 나로 두 마디가 번갈아 되풀이됩니다. 네 번째는 두 번째 마디와 같습니다.'},
    {kind:'hole',meter:4,bars:[beats(double[0])],hide:double[1].map(i=>[0,i]),why:'빈칸이 두 개입니다. 쉼표가 있는 박에서는 함께 쉬어야 합니다.'},
    {kind:'next',meter:4,bars:shift.slice(0,4).map(beats),hide:whole(3,4),why:shift[4]+'의 자리가 마디마다 한 박씩 뒤로 옮겨 갑니다.'},
    {kind:'hole',meter:3,bars:waltz.map(beats),hide:whole(1,3),why:'한 마디가 세 박입니다. 2분음표는 한 번 치고 두 박을 기다립니다.'},
    {kind:'next',meter:4,bars:grow.slice(0,4).map(beats),hide:whole(3,4),why:grow[4]},
  ];
}

// ---- 음표 그림 (한 박 = 60×80, 2분음표 = 126×80) ----
const head=(x,open)=>'<ellipse cx="'+x+'" cy="60" rx="8.6" ry="6.4" transform="rotate(-22 '+x+' 60)" '+(open?'fill="none" stroke="currentColor" stroke-width="3.4"':'fill="currentColor"')+'/><path d="M'+(x+7.8)+' 57V17" stroke="currentColor" stroke-width="3" fill="none"/>';
const restQ=x=>'<path transform="translate('+(x-30)+' 0)" d="M25 16 38 33Q28 42 39 56 26 49 31 67 15 54 28 47L20 36Q31 28 25 16Z" fill="currentColor"/>';
const NOTE={
  q:head(28),ee:head(15)+head(42)+'<path d="M21.3 20H51.3" stroke="currentColor" stroke-width="8"/>',r:restQ(30),h:head(28,true),
  re:'<circle cx="13" cy="33" r="4.6" fill="currentColor"/><path d="M12 36Q21 37 25 29L15 60" stroke="currentColor" stroke-width="3" fill="none"/>'+head(40)+'<path d="M47.8 17q3 11 9 15 3 8-2 15 2-10-7-15z" fill="currentColor"/>',
};
const noteSvg=k=>'<svg viewBox="0 0 '+(k==='h'?126:60)+' 80" aria-hidden="true"><path d="M4 60H'+(k==='h'?122:56)+'" stroke="currentColor" stroke-width="1" opacity=".25"/>'+NOTE[k]+'</svg>';
const holeSvg='<svg viewBox="0 0 60 80" aria-hidden="true"><text x="30" y="56" text-anchor="middle" font-size="44" font-weight="900" fill="currentColor">?</text></svg>';

// ---- 손뼉 받기 ----
let mic='',mode='',sense=1,claps=[],listening=false,onClap=null; // mic: '' asking on denied missing blocked none / mode: mic | tap
const nowMs=()=>performance.now();
function clapAt(ms){ if(listening)claps.push(ms); if(onClap)onClap(ms); }
addEventListener('message',e=>{
  const d=e.data;
  if(e.source!==parent||!d)return;
  if(d.ssam==='mic-state'){mic=d.state;if(!mode)micCheck();else if(mic!=='on'&&mode==='mic'&&mic!=='asking'){mode='tap';if(!playing)draw();}}
  if(d.ssam==='mic-level'){const bar=$('rh-level');if(bar)bar.style.width=Math.round(d.level*100)+'%';}
  if(d.ssam==='clap'&&mode!=='tap')clapAt(d.at-performance.timeOrigin);
});
function clapPad(){ const pad=$('pad'); if(pad){pad.classList.add('is-hit');setTimeout(()=>pad.classList.remove('is-hit'),90);} clapAt(nowMs()); }
addEventListener('keydown',e=>{ if(e.code==='Space'&&mode==='tap'&&playing){e.preventDefault();if(!e.repeat)clapPad();} });

// ---- 소리: 부드럽게 시작하는 낮은 소리만 써서 스피커 소리가 손뼉으로 들리지 않게 한다 ----
let rhAudio;
function tone(at,hz,len,vol,type){
  const o=rhAudio.createOscillator(),g=rhAudio.createGain();
  o.type=type||'sine';o.frequency.value=hz;
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,at+.008);g.gain.exponentialRampToValueAtTime(.0008,at+len);
  o.connect(g).connect(rhAudio.destination);o.start(at);o.stop(at+len+.02);
}

// ---- 진행 ----
let rounds,index,points,tries,playing=null,found,last,heard;
function start(){
  stopPlay();rounds=makeRounds();index=points=0;
  if(mode)begin();
  else{ssam('opening');micCheck();}
}
function begin(){tries=2;found=false;last=null;heard=false;draw();}

function micCheck(){
  const why={denied:'마이크 사용이 막혀 있습니다. 주소창 옆 설정에서 마이크를 허용한 뒤 다시 눌러 주세요.',missing:'마이크를 찾지 못했습니다. 연결을 확인한 뒤 다시 눌러 주세요.',
    blocked:'이 주소에서는 브라우저가 마이크를 막습니다. https 주소나 이 컴퓨터(localhost)에서 열어 주세요.',none:'이 화면에서는 마이크를 쓸 수 없습니다. 손뼉 버튼으로 진행해 주세요.'}[mic];
  const ready=mic==='on';
  board('<div class="rh-check"><h2>'+(ready?'손뼉을 세 번 쳐 보세요':'손뼉으로 박자를 맞추는 게임입니다')+'</h2>'+
    (ready?'<div class="rh-lamps" role="status" aria-label="들린 손뼉"><i>1</i><i>2</i><i>3</i></div><div class="rh-level"><i id="rh-level"></i></div>'+
        '<p>불이 안 켜지면 ‘잘 들리게’, 말소리에도 켜지면 ‘둔하게’를 누르세요.</p>'+
        '<div class="rh-btns" role="group" aria-label="마이크 민감도">'+['둔하게','보통','잘 들리게'].map((t,i)=>'<button data-sense="'+i+'" aria-pressed="'+(sense===i)+'" class="'+(sense===i?'active':'')+'">'+t+'</button>').join('')+'</div>'+
        '<button id="go" class="primary">게임 시작</button>'
      :'<p>마이크가 손뼉 소리의 시각만 확인합니다. 소리를 녹음하거나 밖으로 보내지 않습니다.</p>'+(why?'<div class="notice">'+why+'</div>':'')+
        '<div class="rh-btns"><button id="mic" class="primary" '+(mic==='asking'?'disabled':'')+'>'+(mic==='asking'?'마이크 허용을 기다리는 중…':'마이크 켜기')+'</button><button id="tap">마이크 없이 버튼으로 하기</button></div>')+'</div>','');
  let lit=0;
  onClap=ready?()=>{const lamps=stage.querySelectorAll('.rh-lamps i');if(lit>=lamps.length){lamps.forEach(l=>l.classList.remove('is-on'));lit=0;}lamps[lit++]?.classList.add('is-on');}:null;
  bind('sense',i=>{sense=i;ssam('mic',{on:true,sense});micCheck();});
  const play=m=>{mode=m;onClap=null;ssam('start');begin();};
  if($('go'))on('go',()=>play('mic'));
  if($('tap'))on('tap',()=>{ssam('mic',{on:false});play('tap');});
  if($('mic'))on('mic',()=>{
    mic='asking';ssam('mic',{on:true,sense});micCheck();
    setTimeout(()=>{if(mic==='asking'&&!answered()){mic='none';micCheck();}},1200);
  });
}
// 바깥 화면이 요청을 받으면 곧바로 'asking' 을 돌려준다. 그 답조차 없으면 마이크를 다룰 화면이 없는 것이다
let replied=false;const answered=()=>replied;
addEventListener('message',e=>{if(e.source===parent&&e.data?.ssam==='mic-state')replied=true;});

const hidden=(r,bar,i)=>r.hide.some(([b,n])=>b===bar&&n===i);
function draw(){
  const r=rounds[index],hole=r.kind==='hole';
  const bars=r.bars.map((bar,b)=>{
    const all=bar.every((_,i)=>hidden(r,b,i));
    return '<div class="rh-bar'+(all&&!found?' is-hole':'')+'" aria-label="'+(b+1)+'번째 마디">'+bar.map((k,i)=>{
      const hide=hidden(r,b,i),show=!hide||found;
      if(show&&k==='-')return '';
      const marks=!last?'':last.marks.filter(m=>m.bar===b&&m.beat>=i&&m.beat<i+(show&&k==='h'?2:1)).map(m=>'<span class="rh-tick'+(m.ok?'':' is-off')+'" style="left:'+(8+84*(m.beat-i)/(show&&k==='h'?2:1))+'%"></span>').join('');
      return '<div class="rh-beat'+(show&&k==='h'?' is-half':'')+(hide?found?' is-found':' is-hole':'')+'" data-cell="'+b+'-'+i+'">'+(show?noteSvg(k):holeSvg)+marks+'</div>';
    }).join('')+'</div>';
  }).join('');
  board('<h2>'+(hole?'빈칸에 들어갈 박자를 손뼉으로 채우세요':'마지막 마디에 이어질 박자를 손뼉으로 치세요')+'</h2>'+
    '<div class="rh-staff '+(r.bars.length===1?'rh-one':r.bars.length===2?'rh-two':'')+'"><div class="rh-line"><div class="rh-meter" aria-label="4분의 '+r.meter+'박자"><span>'+r.meter+'</span><span>4</span></div>'+bars+'</div></div>'+
    '<div class="rh-say" id="say" role="status">'+(last?last.text:hole?'먼저 전체 리듬을 듣고, 빈칸의 박자를 기억하세요.':'앞 세 마디를 듣고 어떤 규칙으로 이어지는지 찾으세요.')+'</div>'+
    '<div class="rh-btns"><button id="listen">▶ '+(heard?'다시 듣기':'들어 보기')+'</button><button id="clap" class="primary" '+(heard?'':'disabled')+'>'+(last?'한 번 더 치기':'손뼉 치기')+'</button>'+(last?'<button id="show">정답 보기</button>':'')+'</div>'+
    (mode==='tap'?'<button id="pad" class="rh-pad" aria-label="손뼉">손뼉 (스페이스바)</button>':'<p class="rh-mic">마이크가 손뼉을 듣고 있습니다 · 남은 기회 '+tries+'번</p>'),progress(index,rounds.length,points));
  on('listen',()=>play(false));
  on('clap',()=>play(true));
  if($('show'))on('show',()=>reveal());
  if($('pad'))$('pad').onpointerdown=e=>{e.preventDefault();clapPad();};
}

// 마디·박마다 시작 시각(초)과 소리 나는 자리
function timeline(r){
  const cells=r.bars.flatMap((bar,b)=>bar.map((k,i)=>({bar:b,beat:i,k,at:(b*r.meter+i)*BEAT,hide:hidden(r,b,i)})));
  return {cells,length:cells.length*BEAT};
}
function stopPlay(){ if(playing){cancelAnimationFrame(playing.raf);clearTimeout(playing.timer);playing=null;} listening=false; if(rhAudio){rhAudio.close();rhAudio=null;} }

async function play(perform){
  stopPlay();
  const r=rounds[index],{cells,length}=timeline(r),lead=perform?r.meter*BEAT:0;
  const run=playing={};
  stage.querySelectorAll('.rh-btns button').forEach(b=>b.disabled=true);
  stage.querySelectorAll('.rh-tick').forEach(t=>t.remove());
  rhAudio=new (window.AudioContext||window.webkitAudioContext)();
  const ctx=rhAudio;
  await Promise.race([ctx.resume(),new Promise(f=>setTimeout(f,600))]);
  if(playing!==run)return;
  const base=ctx.currentTime+.2,zero=nowMs()+200+(ctx.outputLatency||0)*1000; // zero: 첫 박이 들리는 시각
  for(let i=0;i<(perform?r.meter:0);i++)tone(base+i*BEAT,i?392:523,.12,.35);
  const until=!perform&&r.kind==='next'?r.meter*BEAT*(r.bars.length-1):length;
  cells.filter(c=>c.at<until-.001).forEach(c=>{
    tone(base+lead+c.at,c.beat?110:147,.1,.22); // 박을 짚는 낮은 북소리
    if(!perform||!c.hide)HITS[c.k].forEach(h=>tone(base+lead+c.at+h*BEAT,440,.16,.55,'triangle'));
  });
  claps=[];listening=perform;
  const end=(lead+until)*1000+(perform?320:120);
  let shown='';
  const say=$('say');
  (function frame(){
    if(playing!==run)return;
    const t=(nowMs()-zero)/1000-lead;
    let key='',text='';
    if(t<0){const n=Math.floor((t+lead)/BEAT);if(n>=0&&perform){key='c'+n;text='<span class="rh-count">'+(n+1)+'</span>';}}
    else{const c=cells.find(x=>t>=x.at&&t<x.at+BEAT&&x.at<until-.001);if(c){key=c.bar+'-'+c.beat;text=perform&&c.hide?'지금 손뼉!':perform?'잘 들으며 기다리세요':'들어 보세요';}}
    if(key!==shown){
      shown=key;
      stage.querySelectorAll('.rh-beat').forEach(el=>el.classList.toggle('is-now',el.dataset.cell===key||el.classList.contains('is-half')&&el.dataset.cell===key.replace(/\d+$/,n=>n-1)));
      if(text)say.innerHTML=text;
    }
    run.raf=requestAnimationFrame(frame);
  })();
  run.timer=setTimeout(()=>{
    const got=claps.map(ms=>(ms-zero)/1000-lead);
    stopPlay();
    if(perform)check(got);else{heard=true;draw();$('clap').focus({preventScroll:true});}
  },zero-nowMs()+end);
}

// 빈칸 구간에 들어온 손뼉만 본다. 스피커·마이크 때문에 생기는 일정한 늦음은 함께 밀어 맞추되, 반 박(0.375초) 밀려 치면 틀린 것이 되게 0.16초까지만 민다.
function judge(r,got){
  const {cells}=timeline(r),holes=cells.filter(c=>c.hide);
  const want=holes.flatMap(c=>HITS[c.k].map(h=>c.at+h*BEAT)),near=.15;
  const at=t=>holes.find(x=>t>=x.at-near&&t<x.at+BEAT-near);
  let best=null;
  for(let shift=-.08;shift<=.161;shift+=.01){
    const free=want.map(()=>true),marks=[];
    [...got].sort((a,b)=>a-b).forEach(raw=>{
      const t=raw-shift,c=at(t),usual=at(raw-.06);
      if(!c){ // 밀어 맞추느라 빈칸 밖으로 나간 손뼉도 빗나간 것으로 센다 (안 그러면 쉴 자리에 친 손뼉이 사라진다)
        if(usual)marks.push({bar:usual.bar,beat:Math.max(usual.beat,usual.beat+(raw-.06-usual.at)/BEAT),ok:false});
        return;
      }
      let k=-1;want.forEach((w,i)=>{if(free[i]&&Math.abs(w-t)<=near&&(k<0||Math.abs(w-t)<Math.abs(want[k]-t)))k=i;});
      if(k<0&&want.some(w=>Math.abs(w-t)<=near))return; // 여럿이 조금 어긋나게 친 손뼉은 한 번으로 본다
      if(k>=0)free[k]=false;
      marks.push({bar:c.bar,beat:Math.max(c.beat,c.beat+(t-c.at)/BEAT),ok:k>=0});
    });
    const hits=free.filter(f=>!f).length,extra=marks.filter(m=>!m.ok).length,value=hits*2-extra*1.5-Math.abs(shift-.06)*.4;
    if(!best||value>best.value)best={value,hits,extra,marks,shift};
  }
  return {...best,want:want.length};
}
function check(got){
  const res=judge(rounds[index],got);tries--;
  const perfect=res.hits===res.want&&!res.extra;
  last={...res,text:perfect?'딱 맞았습니다!':!res.hits&&!res.extra?'손뼉 소리가 들리지 않았습니다. 빈칸이 빛날 때 크게 쳐 주세요.':'맞은 소리 '+res.hits+' / '+res.want+(res.extra?' · 빗나간 손뼉 '+res.extra+'번':' · 더 쳐야 할 소리가 있어요')};
  if(perfect){reveal(tries?10:7);return;}
  if(tries<=0){reveal();return;}
  draw();
}
function reveal(gain){
  const r=rounds[index],near=last&&last.hits/last.want>=.5&&last.extra<2;
  gain=gain||(near?4:0);points+=gain;found=true;draw();
  stage.querySelectorAll('button').forEach(b=>b.disabled=true);
  const shown=r.hide.map(([b,i])=>r.bars[b][i]).filter(k=>k!=='-');
  verdict=gain>=7?'right':gain?'partial':'wrong';
  solution={answer:shown.map(k=>SAY[k]).join(' '),steps:escapeText(shown.map(k=>NAMES[k]).join(', '))+'<br>'+r.why+(last?'<br>'+last.text:'')};
  const end=()=>outcome('+'+gain+'점 · '+solution.answer+'<br>'+solution.steps,index===rounds.length-1,()=>{
    if(++index===rounds.length){ssam('mic',{on:false});mode='';mic='';finish('리듬 복원 완료 · '+points+'점',meta.guide);}
    else begin();
  });
  setTimeout(end,1400); // 어디서 맞고 어디서 빗나갔는지 잠깐 보고 나서 결과로
}
