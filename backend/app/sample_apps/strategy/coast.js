const villages=['솔섬','달섬','별섬'];
let season,stock,earnings,orders,history;
function start(){season=1;stock=30;earnings=[0,0,0];history=[];council();}
function report(){
  return '<div class="grid">'+villages.map((v,i)=>'<div class="tile">'+v+' 소득<b>'+earnings[i]+' / 12</b></div>').join('')+'</div>'+
    '<div class="tile">어장 자원 '+stock+' / 40<div class="meter"><i style="width:'+stock/40*100+'%"></i></div></div>'+
    (history.length?'<details><summary>지난 계절 기록</summary>'+history.join('')+'</details>':'');
}
function council(){
  orders=[];
  board('<h2>어촌 회의</h2>'+report()+
    '<p>5계절 뒤 자원 15 이상, 각 마을 소득 12 이상이 공동 목표입니다. 마을마다 1~5마리를 잡고 한 마리당 소득 1을 얻습니다.</p>'+
    '<div class="notice">남은 물고기가 10마리 이상이면 8마리, 그보다 적으면 2마리가 늘어납니다. 한 마리도 남지 않으면 어장이 닫힙니다. 최대 40마리입니다.</div>'+
    '<button id="choose" class="primary">협상 마치고 비공개 선택</button>',season+' / 5 계절');
  on('choose',handoff);
}
function handoff(){
  const i=orders.length;
  board('<h2>'+villages[i]+' 모둠이 기기를 받으세요</h2><p>다른 모둠은 화면을 보지 마세요. 선택은 세 마을이 모두 결정한 뒤 공개합니다.</p>'+
    '<button class="primary" id="ready">준비됐어요</button>',season+' / 5 계절');
  on('ready',()=>{
    board('<h2>'+villages[i]+'의 어획량 선택</h2><p>현재 자원 '+stock+'마리 · 우리 마을 소득 '+earnings[i]+' · 남은 계절 '+(6-season)+'</p>'+
      '<div class="grid">'+[1,2,3,4,5].map(n=>'<button data-catch="'+n+'">'+n+'마리</button>').join('')+'</div>',season+' / 5 계절');
    bind('catch',n=>{
      orders.push(n);
      if(orders.length<3)handoff();
      else {
        board('<h2>세 모둠의 결정이 끝났습니다</h2><button class="primary" id="reveal">함께 결과 보기</button>',season+' / 5 계절');
        on('reveal',resolveSeason);
      }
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
  board('<h2>어획량 공개</h2>'+report(),season+' / 5 계절');
  outcome(message,season===5||stock===0,()=>{
    if(stock===0||season===5){
      const won=stock>=15&&earnings.every(v=>v>=12);
      finish(won?'공동 목표 달성':'다음 협상에서 바꿀 점은?',report()+'<p>한 계절에 세 마을이 3마리씩 잡으면 총 9마리를 잡고 8마리가 늘어납니다. 이 협약을 5번 지키면 자원은 25마리, 각 소득은 15가 됩니다.</p>');
    }else{season++;council();}
  });
}
