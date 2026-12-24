const stories=[
  ['화단의 흙이 바싹 말랐다.','그래서 우리 반은 빗물을 모으기로 했다.','그 결정을 실천하려고 운동장에 빈 통을 두었다.','다음 날 통에 고인 물을 화단에 주었다.'],
  ['도서관에서 낡은 지도를 발견했다.','그 지도 뒷면에는 짧은 암호가 있었다.','암호를 풀자 종탑을 가리키는 문장이 나왔다.','그 문장을 따라 종탑에 가니 편지가 놓여 있었다.'],
  ['강에 떠다니는 쓰레기가 늘었다.','이를 조사하려고 학생들이 강변을 걸었다.','조사 결과 가장 많은 쓰레기는 음료수 병이었다.','이 결과를 바탕으로 학교에 병 수거함을 설치했다.']
];
let round,score,order,picked,attempts;
const pressPoints=()=>Math.max(1,3-attempts); // 첫 시도 3점, 다시 할 때마다 1점씩, 최소 1점
function start(){round=score=0;begin();}
function begin(){
  order=shuffle(stories[round].map((_,i)=>i));
  if(order.every((v,i)=>v===i)) order.reverse();
  attempts=0; picked=[]; draw();
}
// 모습은 scenes/press.js: view(lines) 편집실, sync() 고른 문장 표시, wrong(k) 교정, play(done) 인쇄
function draw(){
  const lines=stories[round];
  board(roundBar(round,stories.length)+scene.view(lines),progress(round,stories.length,score));
  const edit=()=>{$('status').textContent='';scene.sync(lines);$('check').disabled=picked.length!==lines.length;};
  bind('pick',i=>{picked.push(i);edit();});
  bind('undo',k=>{picked.splice(k,1);edit();});
  on('check',()=>{
    const wrong=picked.findIndex((v,i)=>v!==i);
    if(wrong!==-1){
      attempts++;
      scene.wrong(wrong);
      $('status').textContent=(wrong+1)+'번째 문장부터 원래 순서와 달라요. 앞 문장과 이어지는 표현을 찾아보세요.';
      $('check').disabled=true;
      return;
    }
    const gain=pressPoints();
    freeze();
    scene.play(()=>{
      score+=gain;
      $('score').textContent=progress(round,stories.length,score);
      verdict='right';
      outcome('기사 복원 성공 · +'+gain+'점. 앞 문장과 다음 문장을 이어 주는 단어를 말해 보세요.',round===stories.length-1,()=>{
        if(++round===stories.length) finish('호외 발행 · '+score+'점','사건의 원인과 결과, 앞 문장의 내용을 대신하는 말, 시간을 나타내는 표현을 살펴보세요.');
        else begin();
      });
    });
  });
  edit();
}
