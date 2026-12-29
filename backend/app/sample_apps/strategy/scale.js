// 양팔저울 탈출: 양쪽에 같은 일을 해서 x 상자 하나의 무게를 알아냅니다.
//   한쪽 접시는 { x: 상자 수, n: 추의 합 }. n 이 음수이면 위로 끌어 올리는 풍선으로 보여 줍니다
//   상자는 양쪽에 모두 있을 때만 하나씩 빼고, 나머지 없이 나눠질 때만 나눕니다
const pick=(from,to)=>from+Math.floor(Math.random()*(to-from+1));
const weigh=(side,x)=>side.x*x+side.n;
const FORMS=[
  x=>{const a=2,b=pick(1,5);return [{x:a,n:b},{x:0,n:a*x+b}];},              // 2x + 3 = 11
  x=>{const a=3,b=pick(2,5);return [{x:a,n:-b},{x:0,n:a*x-b}];},             // 3x − 4 = 11
  x=>{const c=pick(1,2),a=c+2,b=pick(1,4);return [{x:a,n:b},{x:c,n:(a-c)*x+b}];}, // 3x + 2 = x + 10
  x=>{const c=pick(1,2),a=c+3,b=pick(1,5);return [{x:a,n:-b},{x:c,n:(a-c)*x-b}];}, // 4x − 3 = x + 9
  x=>{const c=pick(2,3),a=c+2,d=pick(1,4),b=2*x-d;return [{x:c,n:b},{x:a,n:-d}];}, // 2x + 9 = 4x − 1 (x 가 오른쪽에 더 많다)
];
// 라운드마다 답이 겹치지 않게 뽑습니다
const makeRounds=()=>{const xs=shuffle([3,4,5,6,7,8]);return FORMS.map((form,i)=>{const x=xs[i],[L,R]=form(x);return {x,L,R};});};
const term=(k)=>k===1?'x':k+'x';
const sideText=s=>s.x?term(s.x)+(s.n>0?' + '+s.n:s.n<0?' − '+(-s.n):''):s.n<0?'−'+(-s.n):String(s.n);
const equation=(L,R)=>sideText(L)+' = '+sideText(R);
const doorPoints=tries=>[10,6,0][tries]; // tries = 틀린 횟수
let round,score,rounds,L,R,log,tries,guess,amount;
function start(){round=score=0;rounds=makeRounds();begin();}
function begin(){
  ({L,R}=rounds[round]); log=[{text:equation(L,R),why:'처음 식'}]; tries=0; guess=1; amount=1;
  board(scene.view(),progress(round,rounds.length,score)); scene.sync();
}
const say=text=>{$('status').textContent=text;};
function step(nextL,nextR,why,kind){
  L=nextL;R=nextR;log.push({text:equation(L,R),why});say('');scene.sync(kind);
}
function addBoth(n){
  if(Math.abs(L.n+n)>60||Math.abs(R.n+n)>60)return say('접시에 더 올릴 자리가 없어요.');
  step({x:L.x,n:L.n+n},{x:R.x,n:R.n+n},n>0?'양쪽에 '+n+' 더하기':'양쪽에서 '+(-n)+' 빼기',n>0?'add':'take');
}
function takeBox(){
  if(!L.x||!R.x)return say((L.x?'오른쪽':'왼쪽')+' 접시에는 뺄 x 상자가 없어요. 한쪽에서만 빼면 저울이 기울어요.');
  step({x:L.x-1,n:L.n},{x:R.x-1,n:R.n},'양쪽에서 x 빼기','take');
}
function divide(k){
  if([L.x,L.n,R.x,R.n].some(v=>v%k))return say('똑같이 '+k+'묶음으로 나눌 수 없는 접시가 있어요. 남는 추부터 정리해 보세요.');
  step({x:L.x/k,n:L.n/k},{x:R.x/k,n:R.n/k},'양쪽을 '+k+(k===3||k===6?'으로':'로')+' 나누기','split');
}
function unlock(){
  const r=rounds[round], ok=guess===r.x, last=ok||tries===1;
  freeze(); say('');
  scene.play(guess,ok,last,()=>{
    if(!last){tries++;thaw();scene.retry();return nope('x = '+guess+'일 때 왼쪽은 '+weigh(r.L,guess)+', 오른쪽은 '+weigh(r.R,guess)+'. 평형이 아니에요. 한 번 더 맞춰 보세요.');}
    const gain=ok?doorPoints(tries):0;
    score+=gain; hud(progress(round,rounds.length,score));
    verdict=ok?'right':'wrong';
    const check=weigh(r.L,r.x);
    solution={answer:'x = '+r.x,steps:equation(r.L,r.R)+'<br>x = '+r.x+'일 때 양쪽이 모두 '+check+'<br>'+(r.L.x&&r.R.x?'양쪽에서 x를 빼 한쪽으로 모은 뒤, ':'')+'수를 정리하고 x의 개수로 나눕니다.'};
    outcome('+'+gain+'점 · x = '+r.x+'일 때 처음 식의 양쪽이 모두 '+check+'입니다.',round===rounds.length-1,()=>{
      if(++round===rounds.length) finish('양팔저울 탈출, '+score+'점','양쪽에 같은 일을 하면 등식은 그대로입니다. 순서가 달라도 해는 하나로 모입니다.');
      else begin();
    });
  });
}
