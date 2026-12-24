const villages=['솔섬','달섬','별섬'];
let season,stock,earnings,orders,history;
function start(){season=1;stock=30;earnings=[0,0,0];history=[];council();}
const calendar=()=>season+' / 5 계절', seasons=()=>roundBar(season-1,5,'계절');
// 모습은 scenes/coast.js. 끝난 뒤의 정리 화면에만 이 표를 씁니다
function report(){
  return '<div class="grid">'+villages.map((v,i)=>'<div class="tile">'+v+' 소득<b>'+earnings[i]+' / 12</b></div>').join('')+'</div>'+
    '<div class="tile">어장 자원 '+stock+' / 40<div class="meter"><i style="width:'+stock/40*100+'%"></i></div></div>'+
    (history.length?'<details><summary>지난 계절 기록</summary>'+history.join('')+'</details>':'');
}
function council(){
  orders=[];
  board(seasons()+scene.council(),calendar());
  on('choose',handoff);
}
function handoff(){
  const i=orders.length;
  board(seasons()+scene.handoff(i),calendar());
  on('ready',()=>{
    board(seasons()+scene.choose(i),calendar());
    bind('catch',n=>{
      freeze();
      scene.sealed(n,()=>{
        orders.push(n);
        if(orders.length<3)return handoff();
        board(seasons()+scene.gather(),calendar());
        on('reveal',resolveSeason);
      });
    });
  });
}
function resolveSeason(){
  const total=orders.reduce((a,b)=>a+b,0);
  const before=stock;
  const left=Math.max(0,stock-total);
  const growth=left===0?0:left<10?2:Math.min(8,40-left);
  stock=left+growth;
  if(total<=before) earnings=earnings.map((v,i)=>v+orders[i]);
  const message=villages.map((v,i)=>v+' '+orders[i]).join(' · ')+'<br>'+
    (total>before?'요청량이 자원을 초과해 이번 소득은 모두 0입니다. 어장이 닫혔습니다.':
    '자원 '+before+' − 어획 '+total+' + 회복 '+growth+' = '+stock);
  history.push('<p>'+season+'계절 · '+message+'</p>');
  board(seasons()+scene.haul(before,total),calendar());
  scene.play(before,left,growth,()=>outcome(message,season===5||stock===0,()=>{
    if(stock===0||season===5){
      const won=stock>=15&&earnings.every(v=>v>=12);
      finish(won?'공동 목표 달성':'다음 협상에서 바꿀 점은?',report()+'<p>한 계절에 세 마을이 3마리씩 잡으면 총 9마리를 잡고 8마리가 늘어납니다. 이 협약을 5번 지키면 자원은 25마리, 각 소득은 15가 됩니다.</p>');
    }else{season++;council();}
  }));
}
