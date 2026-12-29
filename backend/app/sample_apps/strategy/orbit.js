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
// 모습은 scenes/orbit.js: view() 관제실, play(i,성공,수익,done) 발사, reveal(i,최대 기댓값) 풀이
function begin(){
  options=shuffle(missions[round]);
  board(scene.view(),progress(round,missions.length,score));
  bind('route',i=>{
    const [a,b,r,c]=options[i];
    const best=Math.max(...options.map(expected));
    const success=Math.random()<a/b;
    const gain=(success?r:0)-c;
    const optimal=Math.abs(expected(options[i])-best)<1e-9;
    freeze();
    scene.play(i,success,gain,()=>{
      if(optimal)score+=3;
      net+=gain;
      hud(progress(round,missions.length,score));
      ssam('score',{text:progress(round,missions.length,score)});
      scene.reveal(i,success,gain,best);
      verdict=optimal?'right':'wrong';
      const top=options.map((route,k)=>Math.abs(expected(route)-best)<1e-9?'항로 '+('ABC'[k]):'').filter(Boolean);
      solution={answer:top.join(', '),steps:'성공 확률 × 보상 − 연료비<br>'+options.map((route,k)=>
        '항로 '+('ABC'[k])+' · '+route[0]+'/'+route[1]+' × '+route[2]+' − '+route[3]+' = '+fmt(expected(route))).join('<br>')};
      outcome(optimal?'+3점 · 기댓값 '+fmt(best)+', 세 항로 가운데 가장 큽니다.':'0점 · 고른 항로 '+'ABC'[i]+'의 기댓값은 '+fmt(expected(options[i]))+', 가장 큰 기댓값은 '+fmt(best)+'입니다.<br>탐사가 성공했는지는 점수에 들어가지 않습니다.',round===missions.length-1,()=>{
        if(++round===missions.length)finish('탐사 종료 · '+score+' / '+missions.length*3+'점','누적 실제 수익 '+net+'입니다. 기댓값은 같은 조건을 여러 번 반복했을 때의 장기 평균입니다.');
        else begin();
      });
    });
  });
}
