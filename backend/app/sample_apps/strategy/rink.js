// 빙판 위의 충돌: 두 스톤의 운동량을 더해 부딪친 뒤의 속도를 구하고, 1초 뒤에 스톤이 있을 자리에 깃발을 꽂습니다.
//   kind stick 붙어서 함께 움직임 · bounce 튕김(after 부딪친 뒤 빨간 스톤의 속도) · burst 붙어 있다가 서로 밀어냄(v1 = v2)
//   질량 kg, 속도 m/s, 오른쪽이 +. 얼음판이라 마찰은 없다고 약속합니다
const HITS=[
  [{kind:'stick',m1:3,v1:4,m2:1,v2:0},{kind:'stick',m1:2,v1:6,m2:4,v2:0}],
  [{kind:'stick',m1:2,v1:5,m2:3,v2:-5},{kind:'stick',m1:4,v1:3,m2:2,v2:-3}],
  [{kind:'bounce',m1:2,v1:4,m2:1,v2:0,after:2},{kind:'bounce',m1:3,v1:4,m2:1,v2:0,after:2}],
  [{kind:'bounce',m1:1,v1:6,m2:2,v2:-2,after:-4},{kind:'bounce',m1:2,v1:4,m2:4,v2:-1,after:-2}],
  [{kind:'burst',m1:3,v1:0,m2:2,v2:0,after:-4},{kind:'burst',m1:2,v1:1,m2:2,v2:1,after:-2}],
];
const signed=v=>v>0?'+'+v:v<0?'−'+(-v):'0';
const momentum=h=>h.m1*h.v1+h.m2*h.v2;
const speedAfter=h=>h.kind==='stick'?momentum(h)/(h.m1+h.m2):(momentum(h)-h.m1*h.after)/h.m2;
const rinkPoints=(sumOk,flagOk,tries)=>sumOk&&flagOk?[10,6][tries]:sumOk||flagOk?3:0;
function rinkFault(h,sum,flag){
  if(sum!==momentum(h))return h.kind==='burst'&&!h.v1?'두 스톤이 모두 멈춰 있을 때의 운동량을 생각해 보세요.':'오른쪽을 +, 왼쪽을 −로 두고 질량 × 속도를 더해 보세요.';
  if(flag!==speedAfter(h))return h.kind==='stick'?'운동량의 합은 맞았어요. 붙은 뒤에는 두 스톤의 질량을 합친 한 덩어리로 움직여요.':'운동량의 합은 맞았어요. 거기서 빨간 스톤이 가져간 운동량을 빼 보세요.';
  return '';
}
let round,score,hits,hit,sum,flag,tries;
function start(){round=score=0;hits=HITS.map(list=>shuffle(list)[0]);begin();}
function begin(){
  hit=hits[round]; sum=0; flag=null; tries=0;
  board(scene.view(),progress(round,hits.length,score)); scene.sync();
}
function turnSum(by){const v=sum+by;if(Math.abs(v)>40)return;sum=v;scene.sync('dial');}
function slide(){
  const why=rinkFault(hit,sum,flag), last=!why||tries===1, total=momentum(hit), v=speedAfter(hit), blue=hit.kind==='stick'?'붙은 두 스톤':'파란 스톤';
  freeze(); $('status').textContent='';
  scene.play(!why,last,()=>{
    if(!last){tries++;thaw();scene.retry();nope(why);return;}
    const gain=why?rinkPoints(sum===total,flag===v,1)===3?3:0:[10,6][tries]; score+=gain; hud(progress(round,hits.length,score));
    verdict=why?gain?'partial':'wrong':'right';
    const add=h=>'('+h.m1+' × '+signed(h.v1)+') + ('+h.m2+' × '+signed(h.v2)+') = '+signed(total);
    const steps='처음 운동량의 합: '+add(hit)+' kg·m/s<br>'+(hit.kind==='stick'?'붙은 뒤: ('+hit.m1+' + '+hit.m2+') × v = '+signed(total):'나중 운동량의 합: ('+hit.m1+' × '+signed(hit.after)+') + ('+hit.m2+' × v) = '+signed(total))+'<br>v = '+signed(v)+' m/s';
    solution={answer:'운동량의 합 '+signed(total)+' kg·m/s, '+signed(v)+' m 자리',steps};
    outcome('+'+gain+'점 · '+blue+'의 속도는 '+signed(v)+' m/s라서 1초 뒤 '+signed(v)+' m 자리에 있습니다.<br>'+(hit.kind==='burst'?'서로 밀어낸 뒤에도 운동량의 합은 '+signed(total)+' 그대로입니다.':'부딪치기 전과 후에 운동량의 합은 '+signed(total)+'로 같습니다.'),round===hits.length-1,()=>{
      if(++round===hits.length) finish('경기 종료 · '+score+'점','서로 힘을 주고받아도 밖에서 다른 힘이 끼어들지 않으면 운동량의 합은 그대로입니다. 방향을 부호로 나타내는 것이 핵심입니다.');
      else begin();
    });
  });
}
