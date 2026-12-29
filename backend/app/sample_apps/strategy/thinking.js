const pools = /*POOLS*/;
const key = meta.key;
let index, points, picks, used, r, timer;
const has = i => picks.includes(i);
const single = ['atoll','marble'].includes(key);

function start(){
  if(key==='booth'){boothSetup();return;}
  index=0;points=0;begin();
}
function begin(){
  clearInterval(timer);
  r=shuffle(pools[index])[0];
  picks=[];used=1;
  if(key==='words')study(); else draw();
}
const label = () => progress(index,pools.length,points);
function study(){
  let left=15;
  const flip=()=>{clearInterval(timer);draw();};
  board(scene.study(),label());
  scene.tick(left);
  on('skip',flip);
  timer=setInterval(()=>{left--;if(left<=0)flip();else scene.tick(left);},1000);
}

// 곱셈과 나눗셈을 먼저 계산한다.
function evaluate(t){
  const [a,p,b,q,c]=[Number(t[0]),t[1],Number(t[2]),t[3],Number(t[4])];
  const go={'+':(x,y)=>x+y,'−':(x,y)=>x-y,'×':(x,y)=>x*y,'÷':(x,y)=>x/y};
  return '×÷'.includes(q)&&'+−'.includes(p)?go[p](a,go[q](b,c)):go[q](go[p](a,b),c);
}
function near(a,b){
  const [x,y,m,n]=[a%r.cols,Math.floor(a/r.cols),b%r.cols,Math.floor(b/r.cols)];
  return Math.abs(x-m)+Math.abs(y-n)===1;
}
const minutes = path => path.reduce((sum,i)=>sum+r.options[i],0);
const ready = () => key==='drawer'?picks.length>0:key==='words'?picks.length===3:key==='forge'?picks.length===5:
  key==='robot'?picks[picks.length-1]===r.goal:picks.length===1;

// 모습은 scenes/<게임>.js 의 scene 이 그립니다. 한 라운드에 한 번만 그리고, 고를 때마다 바뀐 곳만 고칩니다.
//   scene.view()            한 라운드의 무대. 고를 것은 data-pick="번호", 확정 버튼은 id="commit"
//   scene.sync(i)           i번을 누른 뒤 (고른 표시와 확정 버튼은 아래 sync 가 이미 맞춰 둔 상태)
//   scene.play(점수, done)  확정한 뒤의 연출과 정답 표시. 끝나면 done()
//   words: study() 외우기 · tick(남은 초)   atoll: hint() 단서 하나 더 열기   booth: 맨 아래 참고
function draw(){
  board(scene.view(),label());
  bind('pick',i=>{
    if(single)picks=[i];
    else if(has(i))picks=key==='robot'?picks.slice(0,picks.indexOf(i)):picks.filter(v=>v!==i);
    else if(key!=='words'||picks.length<3)picks.push(i);
    sync(i);
  });
  if($('hint'))on('hint',()=>{used++;scene.hint();});
  on('commit',judge);
  sync();
}
function sync(last){
  stage.querySelectorAll('[data-pick]').forEach(b=>{const on=has(Number(b.dataset.pick));b.classList.toggle('active',on);b.setAttribute('aria-pressed',on);});
  $('commit').disabled=!ready();
  if(scene.sync)scene.sync(last);
}
function grade(){
  const hits=picks.filter(i=>r.answer.includes(i)).length, perfect=hits===r.answer.length&&picks.length===hits;
  if(key==='drawer')return [perfect?10:Math.max(0,2*hits-2*(picks.length-hits)),perfect?'':(hits?'맞는 카드 '+r.answer.length+'장 가운데 '+hits+'장을 골랐습니다.'+(picks.length>hits?' 틀린 카드도 '+(picks.length-hits)+'장 있습니다.':''):'고른 카드 가운데 맞는 카드가 없습니다.')+'<br>'];
  if(key==='words')return [perfect?10:3*hits,perfect?'':(hits?'고른 카드 3장 가운데 '+hits+'장이 맞았습니다.':'고른 카드 가운데 맞는 카드가 없습니다.')+'<br>'];
  if(key==='forge'){
    const tiles=picks.map(i=>r.options[i]), value=evaluate(tiles), gap=Math.abs(value-r.target);
    return [gap<1e-9?10:gap<=2?6:gap<=5?3:1,'우리 식 '+tiles.join(' ')+' = '+Math.round(value*100)/100+'<br>'];
  }
  if(key==='robot'){
    const gap=minutes(picks)-minutes(r.answer);
    return [gap===0?10:gap<=2?7:gap<=5?4:2,'우리 길 '+minutes(picks)+'분<br>'];
  }
  if(key==='atoll')return [perfect?12-2*used:0,perfect?'':'고른 곳은 '+r.options[picks[0]]+'였습니다.<br>'];
  return [perfect?10:0,'전체 확률이 아니라 조건에 맞는 구슬 안에서 비교합니다: '+r.fractions.map((f,i)=>'ABCD'[i]+' '+f).join(' · ')+'<br>'];
}
function judge(){
  const [gain,mine]=grade();
  freeze();
  scene.play(gain,()=>{
    points+=gain;
    hud(label());
    const right=r.answer.map(i=>r.options[i]);
    solution={steps:mine+escapeText(r.note),answer:key==='forge'?right.join(' ')+' = '+r.target:
      key==='robot'?'가장 빠른 길 '+minutes(r.answer)+'분':key==='marble'?'ABCD'[r.answer[0]]+'. '+right[0]:right.join(' · ')};
    verdict=gain>=10||gain>0&&key==='atoll'?'right':gain>0?'partial':'wrong';
    outcome('+'+gain+'점 · '+mine+escapeText(r.note),index===pools.length-1,()=>{
      if(++index===pools.length)finish(meta.title+' · '+points+'점',meta.guide);
      else begin();
    });
  });
}

// 축제 거리의 빈자리: 한 기기를 돌려 쓰며 비공개로 부스를 고른다.
//   scene.setup() 모둠 수 · street() 거리 · handoff(모둠) 넘겨받기 · choose(모둠) 고르기 · gather() 모두 고름 · reveal(점수) 공개 · play(done)
let teams, totals, orders;
function boothSetup(){
  board(scene.setup(),'시작 준비');
  bind('teams',n=>{teams=n;totals=Array(n).fill(0);index=0;boothRound();});
}
const street = html => board(html,(index+1)+' / '+pools.length+' 라운드');
function boothRound(){
  r=shuffle(pools[index])[0];orders=[];
  street(scene.street());
  on('go',pass);
}
function pass(){
  const team=orders.length+1;
  street(scene.handoff(team));
  on('ready',()=>{
    street(scene.choose(team));
    bind('pick',i=>{
      orders.push(i);
      if(orders.length<teams)return pass();
      street(scene.gather());
      on('reveal',boothReveal);
    });
  });
}
function boothReveal(){
  const gains=orders.map(i=>Math.floor(r.crowd[i]/orders.filter(o=>o===i).length));
  gains.forEach((g,t)=>totals[t]+=g);
  street(scene.reveal(gains));
  const empty=r.options.filter((_,i)=>!orders.includes(i));
  scene.play(()=>outcome(empty.length?'아무도 고르지 않은 부스: '+empty.map(v=>v+'(손님 '+r.crowd[r.options.indexOf(v)]+'명)').join(', '):'모든 부스에 모둠이 찾아갔습니다.',index===pools.length-1,()=>{
    if(++index<pools.length)return boothRound();
    const best=Math.max(...totals);
    finish(totals.map((v,t)=>v===best?(t+1)+'모둠':'').filter(Boolean).join(' · ')+' · '+best+'점',meta.guide);
  }));
}
