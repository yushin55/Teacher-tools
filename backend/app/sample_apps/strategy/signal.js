let round, score, target, clues, opened, misses, numbers;
function start(){ round=score=0; begin(); }
function begin(){
  const base=[0,12,24][round];
  numbers=Array.from({length:12},(_,i)=>base+i+1);
  target=shuffle(numbers)[0];
  opened=[]; misses=[];
  clues = [
    ['홀짝',target%2?'홀수':'짝수', n=>n%2===target%2],
    ['나머지','3으로 나눈 나머지는 '+target%3, n=>n%3===target%3],
    ['범위',target>base+6?(base+6)+'보다 큼':(base+6)+' 이하', n=>(n>base+6)===(target>base+6)],
    ['일의 자리','일의 자리는 '+target%10, n=>n%10===target%10],
  ];
  draw();
}
const price=i=>i===3?4:1; // 단서를 여는 값
const signalPoints=()=>Math.max(1,8-opened.reduce((s,i)=>s+price(i),0)-misses.length*2);
const possible=n=>!misses.includes(n)&&opened.every(i=>clues[i][2](n));
// 모습은 scenes/signal.js: view() 무대, sync() 남은 후보·단서 표시, miss(n) 헛짚음, play(done) 찾음
function draw(){
  board(roundBar(round,3)+scene.view(),progress(round,3,score));
  bind('clue',i=>{opened.push(i);scene.sync();});
  bind('num',n=>{
    if(n===target)return found();
    misses.push(n);scene.sync();scene.miss(n);
    $('status').textContent='이 탑은 조용합니다. 다른 후보를 검토하세요.';
  });
  scene.sync();
}
function found(){
  const points=signalPoints();
  $('status').textContent='';
  freeze();
  scene.play(()=>{
    score+=points;
    $('score').textContent=progress(round,3,score);
    verdict='right';
    outcome('신호탑 '+target+'번 · +'+points+'점<br>'+clues.map(c=>c[1]).join(' · '),round===2,()=>{
      if(++round===3) finish('신호 3개 복구 · '+score+'점','홀짝과 3으로 나눈 나머지가 같으면 6씩 떨어진 수가 남아요. 범위를 더하면 하나만 남습니다.');
      else begin();
    });
  });
}
