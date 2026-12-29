// 영어 끝말잇기: 한 화면에서 모둠이 차례로 낱말을 적는다. (규칙은 services/wordchain.py 와 같다)
const basic = new Map(/*BASIC*/.split('\n').filter(line => line && line[0] !== '#').flatMap(line => line.split(', ').map(pair => pair.split('='))));
// 대문자는 바로 앞 낱말과 겹치는 글자 수(A=0, B=1…), 뒤는 나머지 글자.
let before = '';
const common = new Set(/*COMMON*/.match(/[A-Z][a-z]*/g).map(part => before = before.slice(0, part.charCodeAt(0)-65) + part.slice(1)));
// 모습은 scenes/chain.js: office() 매표소, view() 달리는 기차, tick() 시계, hook() 새 칸 연결
let teams=3, seconds=30, links, used, totals, turn, misses, hint, asked, left, timer, message;
const laps = () => teams===1?10:5;
const letter = () => links[links.length-1].word.slice(-1);
const pickOne = list => list[Math.floor(Math.random()*list.length)];

function start(){
  clearInterval(timer);
  board(scene.office(),'시작 준비');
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
    if(left<=0){const who=teamName(turn%teams);miss();if($('train'))flash('wrong','시간 끝',who+' 차례가 지나갔습니다',1500);return;}
    scene.tick();
  },1000);
}
const teamName = n => teams===1?'우리 반':(n+1)+'모둠';
function draw(){
  const typed=$('word')?.value||'';
  board(scene.view(),(Math.floor(turn/teams)+1)+' / '+laps()+' 바퀴　·　'+(links.length)+'낱말'+(teams===1?'　·　'+totals[0]+'점':''));
  scene.tick();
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
  draw();flash('wrong',asked?'사전에 없어요':'다시 한번',asked?'철자를 확인하세요. 맞는 낱말이면 선생님이 인정할 수 있습니다.':message,1700);
}
function link(word){
  const gain=Math.min(10,word.length);
  const got=hint?Math.ceil(gain/2):gain;
  totals[turn%teams]+=got;
  links.push({word,name:teamName(turn%teams)});used.add(word);misses=0;turn++;
  $('word').value='';nextTurn();
  if($('train')){scene.hook();flash('right','+'+got+'점',word+(basic.has(word)?' · '+basic.get(word):''),1200);}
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
  finish(teams===1?'함께 이은 낱말 '+links.filter(l=>l.name).length+'개 · '+best+'점':totals.map((v,t)=>v===best?teamName(t):'').filter(Boolean).join(' · ')+' · '+best+'점','이어진 낱말을 함께 소리 내어 읽어 보세요.',()=>{
    stage.querySelector('.notice').insertAdjacentHTML('afterend','<div class="train is-all">'+links.map(scene.car).join('')+'</div>');
  });
}
