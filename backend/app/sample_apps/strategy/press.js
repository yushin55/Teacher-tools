const stories=[
  ['화단의 흙이 바싹 말랐다.','그래서 우리 반은 빗물을 모으기로 했다.','그 결정을 실천하려고 운동장에 빈 통을 두었다.','다음 날 통에 고인 물을 화단에 주었다.'],
  ['도서관에서 낡은 지도를 발견했다.','그 지도 뒷면에는 짧은 암호가 있었다.','암호를 풀자 종탑을 가리키는 문장이 나왔다.','그 문장을 따라 종탑에 가니 편지가 놓여 있었다.'],
  ['강에 떠다니는 쓰레기가 늘었다.','이를 조사하려고 학생들이 강변을 걸었다.','조사 결과 가장 많은 쓰레기는 음료수 병이었다.','이 결과를 바탕으로 학교에 병 수거함을 설치했다.']
];
let round,score,order,picked,attempts;
function start(){round=score=0;begin();}
function begin(){
  order=shuffle(stories[round].map((_,i)=>i));
  if(order.every((v,i)=>v===i)) order.reverse();
  attempts=0; picked=[]; draw();
}
function draw(){
  const lines=stories[round];
  board('<h2>기사를 읽을 순서대로 선택하세요</h2><p>위에서 문장을 골라 아래에 이어 붙이세요. 아래 문장을 누르면 선택이 취소됩니다. 첫 시도 3점, 재시도마다 1점 차감, 최소 1점입니다.</p>'+
    '<div class="stack">'+order.map(i=>'<button data-pick="'+i+'" '+(picked.includes(i)?'disabled':'')+'>'+escapeText(lines[i])+'</button>').join('')+'</div>'+
    '<strong>편집한 기사 · '+picked.length+' / '+lines.length+'</strong><div class="stack">'+picked.map((i,k)=>'<button class="active" data-undo="'+k+'">'+(k+1)+'. '+escapeText(lines[i])+'</button>').join('')+'</div>'+
    '<button class="primary" id="check" '+(picked.length===lines.length?'':'disabled')+'>순서 확인</button>',progress(round,stories.length,score));
  bind('pick',i=>{picked.push(i);draw();});
  bind('undo',i=>{picked.splice(i,1);draw();});
  on('check',()=>{
    const wrong=picked.findIndex((v,i)=>v!==i);
    if(wrong!==-1){
      attempts++;
      $('status').textContent=(wrong+1)+'번째 문장부터 원래 순서와 달라요. 앞 문장과 이어지는 표현을 찾아보세요.';
      $('check').disabled=true;
      return;
    }
    const gain=Math.max(1,3-attempts);score+=gain;
    stage.querySelectorAll('button').forEach(b=>b.disabled=true);
    $('score').textContent=progress(round,stories.length,score);
    verdict='right';
    outcome('기사 복원 성공 · +'+gain+'점. 앞 문장과 다음 문장을 이어 주는 단어를 말해 보세요.',round===stories.length-1,()=>{
      if(++round===stories.length) finish('호외 발행 · '+score+'점','사건의 원인과 결과, 앞 문장의 내용을 대신하는 말, 시간을 나타내는 표현을 살펴보세요.');
      else begin();
    });
  });
}
