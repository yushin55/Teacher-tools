// 기울어진 플라스크: 평형 상태인 반응을 원하는 쪽으로 옮기려면 조건을 어떻게 바꿔야 하는지 정합니다(르샤틀리에 원리).
//   left, right 반응식 양쪽 · exo 정반응이 발열이면 true · gas [왼쪽, 오른쪽] 기체의 계수 합 · to 옮기려는 쪽
//   knobs 손잡이 셋: temp 온도 / vol 부피 / cat 촉매 / { add 물질, side 있는 쪽, solid 고체 }
//   답은 적어 두지 않고 원리대로 구합니다(answerFor)
const RX=[
  [{left:'2NO₂',right:'N₂O₄',names:['이산화 질소','사산화 이질소'],tint:['#a4501c','#efe6d2'],exo:true,gas:[2,1],to:'left',want:'갈색 기체인 이산화 질소',knobs:['temp','vol',{add:'N₂O₄',side:'right'}]},
   {left:'2NO₂',right:'N₂O₄',names:['이산화 질소','사산화 이질소'],tint:['#a4501c','#efe6d2'],exo:true,gas:[2,1],to:'right',want:'색이 없는 사산화 이질소',knobs:['temp','vol',{add:'NO₂',side:'left'}]}],
  [{left:'Fe³⁺ + SCN⁻',right:'FeSCN²⁺',names:['철 이온과 싸이오사이안산 이온','붉은색 착이온'],tint:['#e3b468','#a3140f'],exo:true,to:'right',want:'붉은색을 띠는 FeSCN²⁺',knobs:['temp',{add:'Fe³⁺',side:'left'},{add:'SCN⁻',side:'left'}]},
   {left:'[Co(H₂O)₆]²⁺ + 4Cl⁻',right:'[CoCl₄]²⁻ + 6H₂O',names:['분홍색 이온','파란색 이온'],tint:['#e58aa0','#2458c4'],exo:false,to:'right',want:'파란색을 띠는 [CoCl₄]²⁻',knobs:['temp',{add:'Cl⁻',side:'left'},{add:'H₂O',side:'right'}]}],
  [{left:'N₂ + 3H₂',right:'2NH₃',names:['질소와 수소','암모니아'],tint:['#9fb7c4','#5fb8a8'],exo:true,gas:[4,2],to:'right',want:'비료의 원료인 암모니아',knobs:['temp','vol','cat']},
   {left:'2SO₂ + O₂',right:'2SO₃',names:['이산화 황과 산소','삼산화 황'],tint:['#b8b48f','#d9c25a'],exo:true,gas:[3,2],to:'right',want:'황산의 원료인 삼산화 황',knobs:['temp','vol','cat']}],
  [{left:'H₂ + I₂',right:'2HI',names:['수소와 아이오딘','아이오딘화 수소'],tint:['#6d3aa0','#d9d2e4'],exo:true,gas:[2,2],to:'left',want:'보라색 기체인 아이오딘',knobs:['temp','vol',{add:'HI',side:'right'}]},
   {left:'N₂ + O₂',right:'2NO',names:['질소와 산소','일산화 질소'],tint:['#9fc3d9','#c98a5a'],exo:false,gas:[2,2],to:'left',want:'질소와 산소(일산화 질소를 줄이기)',knobs:['temp','vol',{add:'NO',side:'right'}]}],
  [{left:'CaCO₃(s)',right:'CaO(s) + CO₂(g)',names:['탄산 칼슘','산화 칼슘과 이산화 탄소'],tint:['#e8e2d4','#c9b48a'],exo:false,gas:[0,1],to:'right',want:'시멘트의 원료인 산화 칼슘',knobs:['temp','vol',{add:'CaCO₃',side:'left',solid:true}]},
   {left:'C(s) + H₂O(g)',right:'CO(g) + H₂(g)',names:['탄소와 수증기','일산화 탄소와 수소'],tint:['#3a3a40','#8fb7d9'],exo:false,gas:[1,2],to:'right',want:'연료로 쓰는 수소',knobs:['temp','vol',{add:'C',side:'left',solid:true}]}],
];
const NONE='소용없다';
const knobName=k=>k==='temp'?'온도를':k==='vol'?'용기의 부피를':k==='cat'?'촉매를':josa(k.add,'을','를')+(k.solid?' (고체)':'');
const knobOptions=k=>k==='temp'?['올린다','내린다',NONE]:k==='vol'?['늘린다','줄인다',NONE]:['더 넣는다','뺀다',NONE];
function answerFor(rx,k){
  const right=rx.to==='right';
  if(k==='temp')return rx.exo===right?'내린다':'올린다';
  if(k==='vol')return rx.gas[0]===rx.gas[1]?NONE:(rx.gas[1]>rx.gas[0])===right?'늘린다':'줄인다';
  if(k==='cat'||k.solid)return NONE;
  return (k.side==='left')===right?'더 넣는다':'뺀다';
}
function whyFor(rx,k){
  const side=rx.to==='right'?'정반응':'역반응';
  if(k==='temp')return side+'이 '+(rx.exo===(rx.to==='right')?'열을 내놓으므로 온도를 내려야':'열을 흡수하므로 온도를 올려야')+' 그쪽으로 움직입니다';
  if(k==='vol')return rx.gas[0]===rx.gas[1]?'반응 전과 후에 기체의 계수 합이 같아서 부피를 바꾸어도 평형은 움직이지 않습니다':'기체의 계수 합이 '+rx.gas[0]+'에서 '+rx.gas[1]+'로 바뀌므로, 부피를 '+(answerFor(rx,k)==='늘린다'?'늘리면(압력을 낮추면) 기체가 많아지는':'줄이면(압력을 높이면) 기체가 적어지는')+' 쪽으로 움직입니다';
  if(k==='cat')return '촉매는 정반응과 역반응을 똑같이 빠르게 할 뿐, 평형을 옮기지 않습니다';
  if(k.solid)return '고체는 양을 바꾸어도 농도가 달라지지 않아 평형이 움직이지 않습니다';
  return answerFor(rx,k)==='뺀다'?josa(k.add,'을','를')+' 빼면 줄어든 만큼 다시 만드는 쪽으로 움직입니다':josa(k.add,'을','를')+' 넣으면 늘어난 만큼 없애는 쪽으로 움직입니다';
}
const flaskPoints=(right,tries)=>right===3?[10,6][tries]:right===2?3:0;
let round,score,runs,rx,turns,tries;
function start(){round=score=0;runs=RX.map(list=>shuffle(list)[0]);begin();}
function begin(){
  rx=runs[round]; turns=['','','']; tries=0;
  board(scene.view(),progress(round,runs.length,score)); scene.sync();
}
function react(){
  const ok=rx.knobs.map((k,i)=>turns[i]===answerFor(rx,k)), right=ok.filter(Boolean).length, last=right===3||tries===1;
  freeze(); $('status').textContent='';
  scene.play(ok,last,()=>{
    if(!last){tries++;thaw();scene.retry();nope(right?'손잡이 '+right+'개만 맞았어요. 바꾼 조건을 줄이는 쪽으로 반응이 움직인다는 것을 떠올려 보세요.':'모두 달라요. 평형은 우리가 바꾼 조건을 줄이는 쪽으로 움직여요.');return;}
    const gain=flaskPoints(right,tries), miss=ok.findIndex(x=>!x); score+=gain; hud(progress(round,runs.length,score));
    verdict=right===3?'right':gain?'partial':'wrong';
    solution={answer:rx.knobs.map(k=>knobName(k)+' '+answerFor(rx,k)).join(', '),steps:rx.knobs.map(k=>whyFor(rx,k)+'.').join('<br>')};
    outcome('+'+gain+'점 · '+whyFor(rx,rx.knobs[miss<0?rx.knobs.findIndex(k=>answerFor(rx,k)===NONE)<0?0:rx.knobs.findIndex(k=>answerFor(rx,k)===NONE):miss])+'.',round===runs.length-1,()=>{
      if(++round===runs.length) finish('실험 종료 · '+score+'점','평형은 우리가 바꾼 조건을 줄이는 쪽으로 움직입니다. 촉매와 고체의 양, 계수 합이 같은 반응의 부피는 평형을 옮기지 못합니다.');
      else begin();
    });
  });
}
