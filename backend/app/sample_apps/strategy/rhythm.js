// 사라진 한 마디: 리듬을 듣고 빈칸 박자나 이어질 마디를 손뼉으로 친다.
//   마이크는 바깥 화면(frontend/src/arena/clapMic.js)이 듣고 손뼉 친 시각만 보내 준다. 소리 자체는 이 게임에 들어오지 않는다.
//   마이크를 못 쓰면 큰 손뼉 버튼이나 스페이스바로 똑같이 칠 수 있다.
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

// ---- 손뼉 받기 ----
let mic='',mode='',sense=1,claps=[],listening=false,onClap=null; // mic: '' asking on denied missing blocked none / mode: mic | tap
const nowMs=()=>performance.now();
function clapAt(ms){ scene.hit(); if(listening)claps.push(ms); if(onClap)onClap(ms); }
addEventListener('message',e=>{
  const d=e.data;
  if(e.source!==parent||!d)return;
  if(d.ssam==='mic-state'){mic=d.state;if(!mode)micCheck();else if(mic!=='on'&&mode==='mic'&&mic!=='asking'){mode='tap';if(!playing)draw();}}
  if(d.ssam==='mic-level')scene.level(d.level);
  if(d.ssam==='clap'&&mode!=='tap')clapAt(d.at-performance.timeOrigin);
});
const clapPad=()=>clapAt(nowMs());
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
  board(scene.mic(ready,why),''); scene.idle();
  let lit=0;
  onClap=ready?()=>{lit=lit%3+1;scene.lamps(lit);}:null;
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
  board(scene.view(rounds[index]),progress(index,rounds.length,points)); scene.idle();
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
  scene.ready(perform);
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
  (function frame(){
    if(playing!==run)return;
    const t=(nowMs()-zero)/1000-lead;
    if(t<0){const n=Math.floor((t+lead)/BEAT);if(n>=0&&perform&&shown!=='c'+n){shown='c'+n;scene.count(n+1);}}
    else{
      const c=cells.find(x=>t>=x.at&&t<x.at+BEAT&&x.at<until-.001),key=c?c.bar+'-'+c.beat:'';
      if(key!==shown){shown=key;scene.beat(key,!!c&&perform&&c.hide,perform);}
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
  draw();nope(last.text+' 한 번 더 할 수 있어요.');
}
function reveal(gain){
  const r=rounds[index],near=last&&last.hits/last.want>=.5&&last.extra<2;
  gain=gain||(near?4:0);points+=gain;found=true;draw();
  freeze();
  const shown=r.hide.map(([b,i])=>r.bars[b][i]).filter(k=>k!=='-');
  verdict=gain>=7?'right':gain?'partial':'wrong';
  solution={answer:shown.map(k=>SAY[k]).join(' '),steps:escapeText(shown.map(k=>NAMES[k]).join(', '))+'<br>'+r.why+(last?'<br>'+last.text:'')};
  const end=()=>outcome('+'+gain+'점 · '+(gain>=7?solution.answer+'<br>':'')+solution.steps,index===rounds.length-1,()=>{
    if(++index===rounds.length){ssam('mic',{on:false});mode='';mic='';finish('리듬 복원 완료 · '+points+'점',meta.guide);}
    else begin();
  });
  setTimeout(end,1400); // 어디서 맞고 어디서 빗나갔는지 잠깐 보고 나서 결과로
}
