const pools = /*POOLS*/;
const key = meta.key;
const style = document.createElement('style');
style.textContent = `
.three{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.five{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}
.four{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
.stage-big button{font-size:22px;min-height:70px}
.drawers{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.drawers .tile b{font-size:20px;color:var(--cream)}
.drawers .tile:first-child{border-color:var(--gold)}
.mission{padding:14px 18px;border-left:4px solid var(--gold);background:#0d1613;border-radius:0 10px 10px 0;font-size:19px;font-weight:800}
.mission b{font-size:32px;color:var(--gold);margin-left:8px}
.formula{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.formula span{min-width:58px;padding:10px;text-align:center;border-radius:10px;border:2px dashed #f3eee34d;font-size:28px;font-weight:900;min-height:64px}
.formula .on{background:var(--paper);color:var(--ink);border-color:transparent}
button.op{background:#1f2622;color:var(--gold);border-color:#e6b85c66}
button.op:hover:not(:disabled){background:#2b3530;border-color:var(--gold)}
button.wall:disabled{opacity:1;color:#b9c3bd;background:repeating-linear-gradient(135deg,#1a2a25 0 8px,#24362f 8px 16px);box-shadow:none}
button.port:disabled{opacity:1;background:#6fbf8f;color:#10201a}
button.beacon{background:#74b3d6}
.atoll button{font-size:16px;min-height:54px;padding:6px 2px}
.balls{display:grid;grid-template-columns:repeat(12,1fr);gap:8px}
.balls i{display:grid;place-items:center;aspect-ratio:1;border-radius:50%;color:#fff;font-style:normal;font-weight:900}
.balls .c0{background:#c4473a}.balls .c1{background:#2f6fae}.balls .c2{background:#d49a1c;color:#241905}
button.right:disabled{opacity:1;background:#e6b85c;border-color:#1f2622;color:#1b1408}
button[data-pick].active{outline:3px solid var(--gold);outline-offset:-3px}
button[data-pick] small{display:block;font-size:13px}
button.back{font-family:"Noto Serif KR",serif;font-size:26px}
@media(max-width:550px){.balls{grid-template-columns:repeat(6,1fr)}.atoll button{font-size:12px}.drawers{grid-template-columns:1fr}.stage-big button{font-size:17px}}
`;
document.head.append(style);

let index, points, picks, used, r, timer;
const has = i => picks.includes(i);
const pressed = i => 'aria-pressed="'+has(i)+'"'+(has(i)?' class="active"':'');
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
function study(){
  let left=15;
  const show=()=>{
    board('<h2>낱말 카드의 자리를 외우세요</h2><p>'+left+'초 뒤에 카드가 뒤집히고 문제가 나옵니다.</p>'+
      '<div class="three stage-big">'+r.options.map(w=>'<button disabled style="opacity:1">'+escapeText(w)+'</button>').join('')+'</div>'+
      '<button class="primary" id="skip">다 외웠어요</button>',progress(index,pools.length,points));
    on('skip',flip);
  };
  const flip=()=>{clearInterval(timer);draw();};
  show();
  timer=setInterval(()=>{left--;if(left<=0)flip();else show();},1000);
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

const views = {
  drawer:()=>'<h2>같은 서랍에 들어갈 카드를 모두 고르세요</h2>'+
    '<div class="drawers"><div class="tile">서랍 안<b>'+escapeText(r.inside.join(' · '))+'</b></div><div class="tile">서랍 밖<b>'+escapeText(r.outside.join(' · '))+'</b></div></div>'+
    '<p>기준은 이 중 하나입니다: '+escapeText(r.rules.join(' / '))+'</p>'+
    '<div class="three stage-big">'+r.options.map((n,i)=>'<button data-pick="'+i+'" '+pressed(i)+'>'+escapeText(n)+'</button>').join('')+'</div>',
  words:()=>'<div class="mission">'+escapeText(r.prompt)+'</div>'+
    '<div class="three stage-big">'+r.options.map((_,i)=>'<button data-pick="'+i+'" '+pressed(i)+' aria-label="'+(i+1)+'번 카드"><span class="back">'+(i+1)+'</span></button>').join('')+'</div>',
  forge:()=>{
    const turn=picks.length%2;
    return '<div class="mission">주문받은 수<b>'+r.target+'</b></div><p>곱셈과 나눗셈을 먼저 계산합니다. 마지막에 누른 것을 다시 누르면 취소됩니다.</p>'+
      '<div class="formula" aria-label="만든 식">'+[0,1,2,3,4].map(n=>'<span class="'+(picks[n]===undefined?'':'on')+'">'+(picks[n]===undefined?'':r.options[picks[n]])+'</span>').join('')+'</div>'+
      ['five','four'].map((row,part)=>'<div class="'+row+' stage-big">'+r.options.map((v,i)=>[v,i]).filter(([,i])=>(i>=5)===(part===1)).map(([v,i])=>{
        const last=picks[picks.length-1]===i, off=has(i)?!last:picks.length===5||(i>=5)!==(turn===1);
        return '<button data-pick="'+i+'" aria-pressed="'+has(i)+'" class="'+(part?'op ':'')+(has(i)?'active':'')+'" '+(off?'disabled':'')+'>'+v+'</button>';
      }).join('')+'</div>').join('');
  },
  robot:()=>{
    const at=picks.length?picks[picks.length-1]:r.start;
    return '<h2>출발에서 도착까지 가장 빠른 길을 이으세요</h2><p>이어진 칸을 차례로 누릅니다. 최대 7칸, 지나온 칸을 다시 누르면 그 칸부터 지워집니다.</p>'+
      '<div class="four stage-big">'+r.options.map((v,i)=>{
        if(i===r.start)return '<button class="port" disabled>출발</button>';
        if(v===null)return '<button class="wall" disabled>공사 중</button>';
        const ok=has(i)||(at!==r.goal&&picks.length<7&&near(at,i));
        return '<button data-pick="'+i+'" '+pressed(i)+' '+(ok?'':'disabled')+'>'+(i===r.goal?'도착 · ':'')+v+'분'+(has(i)?'<small>'+(picks.indexOf(i)+1)+'번째</small>':'')+'</button>';
      }).join('')+'</div><strong>지금까지 '+minutes(picks)+'분</strong>';
  },
  atoll:()=>'<h2>보물이 묻힌 점을 찾으세요</h2><p>거리는 가로와 세로로 움직인 칸 수의 합입니다. 단서 1개 10점, 2개 8점, 3개 6점.</p>'+
    '<div class="three">'+[0,1,2].map(i=>i<used?'<div class="notice">'+r.hints[i]+'</div>':'<button id="'+(i===used?'hint':'')+'" '+(i===used?'':'disabled')+'>단서 '+(i+1)+' 열기</button>').join('')+'</div>'+
    '<div class="five atoll">'+r.options.map((v,i)=>'<button data-pick="'+i+'" aria-pressed="'+has(i)+'" class="'+(has(i)?'active':r.beacons.slice(0,used).includes(i)?'beacon':'')+'">'+v+'</button>').join('')+'</div>',
  marble:()=>'<div class="balls">'+r.marbles.map(([n,c])=>'<i class="c'+c+'" aria-label="'+['빨강','파랑','노랑'][c]+' '+n+'">'+n+'</i>').join('')+'</div>'+
    '<div class="mission">'+r.prompt+'</div>'+
    '<div class="stack">'+r.options.map((v,i)=>'<button data-pick="'+i+'" '+pressed(i)+'>'+'ABCD'[i]+'. '+v+'</button>').join('')+'</div>',
};
const ready = () => key==='drawer'?picks.length>0:key==='words'?picks.length===3:key==='forge'?picks.length===5:
  key==='robot'?picks[picks.length-1]===r.goal:picks.length===1;

function draw(){
  board(views[key]()+'<button class="primary" id="commit" '+(ready()?'':'disabled')+'>선택 확정</button>',progress(index,pools.length,points));
  bind('pick',i=>{
    if(single)picks=[i];
    else if(has(i))picks=key==='robot'?picks.slice(0,picks.indexOf(i)):picks.filter(v=>v!==i);
    else if(key!=='words'||picks.length<3)picks.push(i);
    draw();
  });
  if($('hint'))on('hint',()=>{used++;draw();});
  on('commit',judge);
}
function grade(){
  const hits=picks.filter(i=>r.answer.includes(i)).length, perfect=hits===r.answer.length&&picks.length===hits;
  if(key==='drawer')return [perfect?10:Math.max(0,2*hits-2*(picks.length-hits)),''];
  if(key==='words')return [perfect?10:3*hits,''];
  if(key==='forge'){
    const tiles=picks.map(i=>r.options[i]), value=evaluate(tiles), gap=Math.abs(value-r.target);
    return [gap<1e-9?10:gap<=2?6:gap<=5?3:1,'우리 식 '+tiles.join(' ')+' = '+Math.round(value*100)/100+'<br>'];
  }
  if(key==='robot'){
    const gap=minutes(picks)-minutes(r.answer);
    return [gap===0?10:gap<=2?7:gap<=5?4:2,'우리 길 '+minutes(picks)+'분<br>'];
  }
  if(key==='atoll')return [perfect?12-2*used:0,''];
  return [perfect?10:0,'전체 확률이 아니라 조건에 맞는 구슬 안에서 비교합니다: '+r.fractions.map((f,i)=>'ABCD'[i]+' '+f).join(' · ')+'<br>'];
}
function judge(){
  const [gain,mine]=grade();
  points+=gain;
  $('score').textContent=progress(index,pools.length,points);
  $('commit').remove();
  stage.querySelectorAll('button').forEach(b=>b.disabled=true);
  stage.querySelectorAll('[data-pick]').forEach(b=>{
    const i=Number(b.dataset.pick);
    if(key==='words')b.textContent=r.options[i];
    if(r.answer.includes(i)&&key!=='forge')b.className='right';
  });
  const right=r.answer.map(i=>r.options[i]);
  solution={steps:mine+escapeText(r.note),answer:key==='forge'?right.join(' ')+' = '+r.target:
    key==='robot'?'가장 빠른 길 '+minutes(r.answer)+'분':key==='marble'?'ABCD'[r.answer[0]]+'. '+right[0]:right.join(' · ')};
  verdict=gain>=10?'right':gain>0?'partial':'wrong';
  outcome('+'+gain+'점 · '+mine+escapeText(r.note),index===pools.length-1,()=>{
    if(++index===pools.length)finish(meta.title+' · '+points+'점',meta.guide);
    else begin();
  });
}

// 축제 거리의 빈자리: 한 기기를 돌려 쓰며 비공개로 부스를 고른다.
let teams, totals, orders;
function boothSetup(){
  board('<h2>몇 모둠이 참여하나요?</h2><p>한 기기를 돌려 쓰며 부스를 비공개로 고릅니다. 같은 부스를 고른 모둠끼리 손님을 똑같이 나눕니다.</p>'+
    '<div class="four stage-big">'+[3,4,5,6].map(n=>'<button data-teams="'+n+'">'+n+'모둠</button>').join('')+'</div>','시작 준비');
  bind('teams',n=>{teams=n;totals=Array(n).fill(0);index=0;boothRound();});
}
const booths = pick => '<div class="grid stage-big">'+r.options.map((v,i)=>'<'+(pick?'button data-pick="'+i+'"':'div class="tile"')+'>'+v+'<b>손님 '+r.crowd[i]+'명</b></'+(pick?'button':'div')+'>').join('')+'</div>';
function boothRound(){
  r=shuffle(pools[index])[0];orders=[];
  board('<h2>오늘의 축제 거리</h2>'+booths(false)+'<p>먼저 이야기를 나누세요. 약속을 지킬지는 각 모둠의 선택입니다.</p><button class="primary" id="go">비공개로 고르기</button>',(index+1)+' / '+pools.length+' 라운드');
  on('go',pass);
}
function pass(){
  const label=(index+1)+' / '+pools.length+' 라운드', team=orders.length+1;
  board('<h2>'+team+'모둠이 기기를 받으세요</h2><p>다른 모둠은 화면을 보지 마세요.</p><button class="primary" id="ready">준비됐어요</button>',label);
  on('ready',()=>{
    board('<h2>'+team+'모둠의 부스를 고르세요</h2>'+booths(true),label);
    bind('pick',i=>{
      orders.push(i);
      if(orders.length<teams)return pass();
      board('<h2>모든 모둠이 골랐습니다</h2><button class="primary" id="reveal">함께 결과 보기</button>',label);
      on('reveal',boothReveal);
    });
  });
}
function boothReveal(){
  const gains=orders.map(i=>Math.floor(r.crowd[i]/orders.filter(o=>o===i).length));
  gains.forEach((g,t)=>totals[t]+=g);
  const table=totals.map((sum,t)=>'<div class="tile">'+(t+1)+'모둠 · '+r.options[orders[t]]+'<b>+'+gains[t]+'점</b>합계 '+sum+'점</div>').join('');
  board('<h2>부스 공개</h2><div class="grid">'+table+'</div>',(index+1)+' / '+pools.length+' 라운드');
  const empty=r.options.filter((_,i)=>!orders.includes(i));
  outcome('비어 있던 부스: '+(empty.map(v=>v+' '+r.crowd[r.options.indexOf(v)]+'명').join(', ')||'없음'),index===pools.length-1,()=>{
    if(++index<pools.length)return boothRound();
    const best=Math.max(...totals);
    finish(totals.map((v,t)=>v===best?(t+1)+'모둠':'').filter(Boolean).join(' · ')+' · '+best+'점',meta.guide);
  });
}
