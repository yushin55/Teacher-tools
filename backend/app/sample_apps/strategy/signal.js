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
function draw(done=false){
  const points=Math.max(1,8-opened.reduce((s,i)=>s+(i===3?4:1),0)-misses.length*2);
  const possible=n=>!misses.includes(n)&&opened.every(i=>clues[i][2](n));
  board('<h2>어느 탑이 신호를 보냈을까요?</h2><p>단서를 골라 후보를 좁히고 번호를 누르세요. 오답은 2점 차감, 정답은 최소 1점입니다.</p>'+
    '<div class="grid">'+clues.map(([name,answer],i)=>'<button data-clue="'+i+'" '+(opened.includes(i)?'class="active" disabled':done?'disabled':'')+'>'+name+'<small>'+(opened.includes(i)?answer:'열기 −'+(i===3?4:1)+'점')+'</small></button>').join('')+'</div>'+
    '<div class="spread"><strong>남은 후보 '+numbers.filter(possible).length+'개</strong><span>이번 신호 '+points+'점</span></div>'+
    '<div class="grid numbers">'+numbers.map(n=>'<button data-num="'+n+'" '+(done&&n===target?'class="active" ':'')+(!possible(n)||done?'disabled':'')+'>'+n+'</button>').join('')+'</div>',progress(round,3,score));
  if(done){
    score+=points;
    $('score').textContent=progress(round,3,score);
    verdict='right';
    outcome('신호탑 '+target+'번 · +'+points+'점<br>'+clues.map(c=>c[1]).join(' · '),round===2,()=>{
      if(++round===3) finish('신호 3개 복구 · '+score+'점','홀짝과 3으로 나눈 나머지가 같으면 6씩 떨어진 수가 남아요. 범위를 더하면 하나만 남습니다.');
      else begin();
    });
    return;
  }
  bind('clue',i=>{opened.push(i);draw();});
  bind('num',n=>{
    if(n===target) draw(true);
    else { misses.push(n);draw();$('status').textContent='이 탑은 조용합니다. 다른 후보를 검토하세요.'; }
  });
}
