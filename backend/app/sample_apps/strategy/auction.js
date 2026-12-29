// 새벽 경매장: 소식을 읽고 수요와 공급 가운데 무엇이 움직였는지, 그래서 가격과 거래량이 어떻게 될지 정합니다.
//   d 수요, s 공급: 1 늘었다 · 0 그대로 · -1 줄었다.  가격과 거래량은 적어 두지 않고 구합니다(priceOf, dealsOf). 9 는 알 수 없다
const NEWS=[
  [{item:'고등어',news:['어젯밤 방송에서 고등어가 몸에 좋다고 소개되어, 사려는 사람이 부쩍 늘었습니다.'],d:1,s:0,why:'고등어를 더 좋아하게 되어 수요가 늘었습니다'},
   {item:'조기',news:['명절이 끝나자 조기를 찾는 손님이 크게 줄었습니다.'],d:-1,s:0,why:'조기를 찾는 사람이 줄어 수요가 줄었습니다'}],
  [{item:'오징어',news:['태풍으로 배가 나가지 못해 오징어가 조금밖에 들어오지 않았습니다.'],d:0,s:-1,why:'들어온 오징어가 적어 공급이 줄었습니다'},
   {item:'새우',news:['새우 양식장이 두 배로 늘어, 오늘부터 새우가 많이 나옵니다.'],d:0,s:1,why:'새우를 기르는 곳이 많아져 공급이 늘었습니다'}],
  [{item:'연어',news:['소고기 값이 크게 올랐습니다. 소고기를 사려던 손님들이 연어 앞으로 몰려듭니다.'],d:1,s:0,why:'소고기 대신 살 수 있는 연어(대체재)의 수요가 늘었습니다'},
   {item:'갈치',news:['고깃배에 넣는 기름값이 크게 내렸습니다. 갈치를 잡으러 나가는 배가 많아졌습니다.'],d:0,s:1,why:'갈치를 잡는 비용이 줄어 공급이 늘었습니다'}],
  [{item:'꽃게',news:['꽃게 축제가 열려 손님이 몰려왔습니다.','같은 날 꽃게 잡는 것을 금지하는 기간이 시작되어 들어온 꽃게가 줄었습니다.'],d:1,s:-1,why:'수요는 늘고 공급은 줄었습니다'},
   {item:'굴',news:['식중독 소식에 굴을 찾는 손님이 줄었습니다.','올해 굴 농사는 풍년이라 나온 굴이 늘었습니다.'],d:-1,s:1,why:'수요는 줄고 공급은 늘었습니다'}],
  [{item:'김',news:['김밥이 외국에서 인기를 끌면서 김을 사려는 곳이 늘었습니다.','새 양식장에서 김이 쏟아져 나옵니다.'],d:1,s:1,why:'수요와 공급이 모두 늘었습니다'},
   {item:'전복',news:['경기가 나빠져 비싼 전복을 찾는 손님이 줄었습니다.','바닷물이 뜨거워져 전복이 많이 죽었습니다.'],d:-1,s:-1,why:'수요와 공급이 모두 줄었습니다'}],
];
const both=(x,y)=>x===y||!y?x:!x?y:9;
const priceOf=n=>both(n.d,-n.s||0), dealsOf=n=>both(n.d,n.s);
const ASKS=[
  {key:'d',name:'수요',say:{1:'늘었다',0:'그대로',"-1":'줄었다'}}, {key:'s',name:'공급',say:{1:'늘었다',0:'그대로',"-1":'줄었다'}},
  {key:'p',name:'가격',say:{1:'오른다',"-1":'내린다',9:'알 수 없다'}}, {key:'q',name:'거래량',say:{1:'늘어난다',"-1":'줄어든다',9:'알 수 없다'}},
];
const optionsOf=a=>Object.keys(a.say).map(Number).sort((x,y)=>x===9?1:y===9?-1:y-x);
const truth=n=>({d:n.d,s:n.s,p:priceOf(n),q:dealsOf(n)});
const auctionPoints=(right,tries)=>right===4?[10,6][tries]:right===3?3:0;
function reason(n){
  const p=priceOf(n), q=dealsOf(n);
  if(p===9)return '수요와 공급이 같은 쪽으로 움직이면 거래량은 정해지지만, 가격은 어느 쪽이 더 크게 움직였는지 알아야 합니다';
  if(q===9)return '가격은 두 변화가 모두 '+(p>0?'올리는':'내리는')+' 쪽이지만, 거래량은 어느 쪽이 더 크게 움직였는지 알아야 합니다';
  return n.d?'수요가 '+(n.d>0?'늘면 가격도 거래량도 올라갑니다':'줄면 가격도 거래량도 내려갑니다'):'공급이 '+(n.s>0?'늘면 가격은 내리고 거래량은 늘어납니다':'줄면 가격은 오르고 거래량은 줄어듭니다');
}
let round,score,days,day,picks,tries;
function start(){round=score=0;days=NEWS.map(list=>shuffle(list)[0]);begin();}
function begin(){
  day=days[round]; picks={}; tries=0;
  board(scene.view(),progress(round,days.length,score)); scene.sync();
}
function strike(){
  const t=truth(day), ok=ASKS.map(a=>picks[a.key]===t[a.key]), right=ok.filter(Boolean).length, last=right===4||tries===1;
  freeze(); $('status').textContent='';
  scene.play(ok,last,()=>{
    if(!last){tries++;thaw();scene.retry();nope(!ok[0]||!ok[1]?'소식이 사려는 사람 이야기인지, 나온 물건 이야기인지부터 나누어 보세요.':'수요와 공급은 맞았어요. 칠판에서 두 선이 만나는 점이 어디로 가는지 다시 보세요.');return;}
    const gain=auctionPoints(right,tries); score+=gain; hud(progress(round,days.length,score));
    verdict=right===4?'right':gain?'partial':'wrong';
    solution={answer:ASKS.map(a=>a.name+' '+a.say[t[a.key]]).join(', '),steps:day.why+'.<br>'+reason(day)+'.'};
    outcome('+'+gain+'점 · '+day.why+'.<br>'+reason(day)+'.',round===days.length-1,()=>{
      if(++round===days.length) finish('경매 마감 · '+score+'점','소식이 수요를 움직였는지 공급을 움직였는지 먼저 가르세요. 둘이 함께 움직이면 가격이나 거래량 가운데 하나는 얼마나 움직였는지 알아야 정해집니다.');
      else begin();
    });
  });
}
