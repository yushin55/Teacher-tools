// 영어 끝말잇기: 한 화면에서 모둠이 차례로 낱말을 적는다. (규칙은 services/wordchain.py 와 같다)
const basic = new Map(/*BASIC*/.split('\n').filter(line => line && line[0] !== '#').flatMap(line => line.split(', ').map(pair => pair.split('='))));
// 대문자는 바로 앞 낱말과 겹치는 글자 수(A=0, B=1…), 뒤는 나머지 글자.
let before = '';
const common = new Set(/*COMMON*/.match(/[A-Z][a-z]*/g).map(part => before = before.slice(0, part.charCodeAt(0)-65) + part.slice(1)));
const style = document.createElement('style');
style.textContent = `
.train{display:flex;flex-wrap:wrap;gap:8px 6px;align-items:stretch;max-height:240px;overflow:auto;padding:2px}
.car{padding:8px 13px;border-radius:9px;background:var(--paper);color:var(--ink);font-weight:800;font-size:19px;line-height:1.25;box-shadow:0 3px 0 #0000004d}
.car b{color:#c4473a}.car small{display:block;font-size:12px;font-weight:600}
.car.open{background:#24362f;color:var(--cream)}.car.open small{color:var(--soft)}.car.open b{color:var(--gold)}
.now{display:flex;align-items:center;gap:18px;flex-wrap:wrap}
.letter{display:grid;place-items:center;width:92px;height:92px;border-radius:16px;background:var(--gold);color:#1b1408;font:900 56px/1 Pretendard,sans-serif}
.now h2{flex:1}
.clock{font-size:38px;font-weight:900;font-variant-numeric:tabular-nums}.clock.urgent{color:#ff9a84}
form{display:flex;gap:10px;flex-wrap:wrap}
form input{flex:1;min-width:0;font:inherit;font-size:26px;font-weight:800;padding:10px 16px;border-radius:12px;border:2px solid var(--gold);background:#0b1210;color:var(--cream)}
.teams{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px}
.teams .is-now{border-color:var(--gold)}
.setup{display:flex;flex-wrap:wrap;gap:10px}
`;
document.head.append(style);

let teams=3, seconds=30, links, used, totals, turn, misses, hint, asked, left, timer, message;
const laps = () => teams===1?10:5;
const letter = () => links[links.length-1].word.slice(-1);
const car = ({word,name}) => '<div class="car'+(name?'':' open')+'">'+word.slice(0,-1)+'<b>'+word.slice(-1)+'</b><small>'+(basic.get(word)||'')+'</small></div>';
const pickOne = list => list[Math.floor(Math.random()*list.length)];

function start(){
  clearInterval(timer);
  const choice=(name,list,value,unit)=>'<strong>'+(name==='teams'?'몇 모둠이 하나요?':'한 차례 시간')+'</strong><div class="setup">'+list.map(n=>'<button data-'+name+'="'+n+'" class="'+(n===value?'active':'')+'" aria-pressed="'+(n===value)+'">'+(name==='teams'&&n===1?'다 함께':n+unit)+'</button>').join('')+'</div>';
  board('<h2>영어 끝말잇기</h2><p>앞 낱말의 마지막 글자로 시작하는 낱말을 이어 가세요. 한 글자에 1점, 한 번에 최대 10점입니다. 이미 나온 낱말은 쓸 수 없습니다.</p>'+
    choice('teams',[1,2,3,4,5,6],teams,'모둠')+choice('seconds',[15,20,30,60],seconds,'초')+'<button class="primary" id="go">출발</button>','시작 준비');
  bind('teams',n=>{teams=n;start();});
  bind('seconds',n=>{seconds=n;start();});
  on('go',()=>{links=[];used=new Set();totals=Array(teams).fill(0);turn=0;openWith();nextTurn();});
}
function openWith(){
  const word=pickOne([...basic.keys()].filter(w=>w.length>=4&&w.length<=6&&'adeghklmnprstw'.includes(w.slice(-1))&&!used.has(w)));
  links.push({word,name:''});used.add(word);misses=0;
}
function nextTurn(){
  hint=null;asked='';message='';left=seconds;
  if(turn>=laps()*teams)return end();
  draw();
  clearInterval(timer);
  timer=setInterval(()=>{
    left--;
    if(left<=0)return miss();
    const clock=$('clock');clock.textContent=left+'초';clock.classList.toggle('urgent',left<=5);
  },1000);
}
const teamName = n => teams===1?'우리 반':(n+1)+'모둠';
function draw(){
  const typed=$('word')?.value||'';
  board('<div class="train" id="train">'+links.map(car).join('')+'</div>'+
    '<div class="now"><div class="letter">'+letter()+'</div><h2>'+teamName(turn%teams)+' 차례<p>‘'+letter()+'’로 시작하는 낱말을 적으세요</p></h2><span class="clock" id="clock">'+left+'초</span></div>'+
    '<form id="form"><input id="word" maxlength="20" autocomplete="off" autocapitalize="none" spellcheck="false" lang="en" aria-label="영어 낱말" placeholder="'+letter()+'…"><button class="primary">잇기</button></form>'+
    (message?'<div class="notice" role="alert">'+escapeText(message)+'</div>':'')+
    (hint?'<div class="notice">힌트　<strong>'+hint.mask+'</strong>　'+hint.meaning+'</div>':'')+
    '<div class="row">'+(asked?'<button id="accept">‘'+asked+'’ 선생님 인정</button>':'')+'<button id="hint" '+(hint?'disabled':'')+'>힌트 보기 (점수 절반)</button><button id="pass">통과</button></div>'+
    (teams>1?'<div class="teams">'+totals.map((sum,n)=>'<div class="tile '+(n===turn%teams?'is-now':'')+'">'+teamName(n)+'<b>'+sum+'점</b></div>').join('')+'</div>':''),
    (Math.floor(turn/teams)+1)+' / '+laps()+' 바퀴　·　'+(links.length)+'낱말'+(teams===1?'　·　'+totals[0]+'점':''));
  $('train').scrollTop=9999;
  $('word').value=typed;$('word').focus({preventScroll:true});
  $('form').onsubmit=event=>{event.preventDefault();say($('word').value.trim().toLowerCase());};
  on('hint',()=>{
    const list=[...basic.keys()].filter(w=>w[0]===letter()&&!used.has(w));
    if(!list.length)message='이 글자에는 준비된 힌트가 없습니다.';
    else{const w=pickOne(list);hint={mask:w[0]+' _'.repeat(w.length-1),meaning:basic.get(w)};}
    draw();
  });
  on('pass',miss);
  if(asked)on('accept',()=>link(asked));
}
function say(word){
  asked='';
  if(/[ㄱ-ㅎㅏ-ㅣ가-힣]/.test(word))message='영어로 적어 주세요. 한/영 키를 확인하세요.';
  else if(!/^[a-z]{3,20}$/.test(word))message='띄어쓰기와 기호 없이 세 글자 이상 적어 주세요.';
  else if(word[0]!==letter())message='‘'+letter()+'’로 시작하는 낱말을 적어 주세요.';
  else if(used.has(word))message='‘'+word+'’은(는) 이미 나온 낱말입니다.';
  else if(!common.has(word)){asked=word;message='‘'+word+'’은(는) 사전에 없습니다. 철자를 확인하세요. 맞는 낱말이면 선생님이 인정할 수 있습니다.';}
  else return link(word);
  draw();
}
function link(word){
  const gain=Math.min(10,word.length);
  totals[turn%teams]+=hint?Math.ceil(gain/2):gain;
  links.push({word,name:teamName(turn%teams)});used.add(word);misses=0;turn++;
  $('word').value='';nextTurn();
}
function miss(){
  misses++;turn++;
  // 같은 글자에서 두 번 이어서 막히면 새 낱말로 시작한다.
  if(misses>=Math.min(2,teams)&&turn<laps()*teams)openWith();
  $('word').value='';nextTurn();
}
function end(){
  clearInterval(timer);
  const best=Math.max(...totals);
  finish(teams===1?'함께 이은 낱말 '+links.filter(l=>l.name).length+'개 · '+best+'점':totals.map((v,t)=>v===best?teamName(t):'').filter(Boolean).join(' · ')+' · '+best+'점','이어진 낱말을 함께 소리 내어 읽어 보세요.');
  stage.querySelector('.notice').insertAdjacentHTML('afterend','<div class="train">'+links.map(car).join('')+'</div>');
}
