const missions=[
  [[1,2,20,3],[3,4,16,4],[1,4,40,5]],
  [[2,3,24,6],[1,3,45,3],[5,6,18,5]],
  [[1,5,80,6],[3,5,25,4],[4,5,20,3]],
  [[3,8,48,4],[1,2,34,2],[7,8,24,7]]
];
const expected=([a,b,reward,cost])=>a*reward/b-cost;
const fmt=n=>Number(n.toFixed(2));
let round,score,net,options;
function start(){round=score=net=0;begin();}
function begin(){
  options=shuffle(missions[round]);
  board('<h2>기대 순이익이 가장 큰 항로를 고르세요</h2><p>탐사에 성공하면 보상을 얻고 실패하면 보상은 0입니다. 연료비는 항상 냅니다. 최적 경로를 고르면 3점, 실제 수익은 따로 기록됩니다.</p>'+
    '<div class="grid">'+options.map(([a,b,reward,cost],i)=>'<button data-route="'+i+'">항로 '+('ABC'[i])+'<b>'+a+'/'+b+'</b>성공 확률<div class="meter"><i style="width:'+a/b*100+'%"></i></div><br>보상 '+reward+' · 연료비 '+cost+'</button>').join('')+'</div>'+
    '<div class="spread"><span>기대 순이익 = 성공 확률 × 보상 − 연료비</span><strong>누적 실제 수익 '+net+'</strong></div>',progress(round,missions.length,score));
  bind('route',i=>{
    const [a,b,r,c]=options[i];
    const best=Math.max(...options.map(expected));
    const success=Math.random()<a/b;
    const gain=(success?r:0)-c;
    const optimal=Math.abs(expected(options[i])-best)<1e-9;
    if(optimal)score+=3;
    net+=gain;
    board('<h2>항로 '+('ABC'[i])+' · 탐사 '+(success?'성공':'실패')+'</h2><p>이번 실제 수익 '+gain+' · 누적 실제 수익 '+net+'</p>'+
      options.map((route,k)=>'<div class="tile">항로 '+('ABC'[k])+' · '+route[0]+'/'+route[1]+' × '+route[2]+' − '+route[3]+' = '+fmt(expected(route))+(Math.abs(expected(route)-best)<1e-9?' <strong>최적</strong>':'')+'</div>').join(''),progress(round,missions.length,score));
    verdict=optimal?'right':'wrong';
    const top=options.map((route,k)=>Math.abs(expected(route)-best)<1e-9?'항로 '+('ABC'[k]):'').filter(Boolean);
    solution={answer:top.join(', '),steps:'성공 확률 × 보상 − 연료비<br>'+options.map((route,k)=>
      '항로 '+('ABC'[k])+' · '+route[0]+'/'+route[1]+' × '+route[2]+' − '+route[3]+' = '+fmt(expected(route))).join('<br>')};
    outcome(optimal?'최대 기댓값을 찾았습니다. +3점':'실제 성공 여부와 별개로 기댓값이 가장 큰 항로를 확인하세요.',round===missions.length-1,()=>{
      if(++round===missions.length)finish('탐사 종료 · '+score+' / '+missions.length*3+'점','누적 실제 수익 '+net+'입니다. 기댓값은 같은 조건을 여러 번 반복했을 때의 장기 평균입니다.');
      else begin();
    });
  });
}
