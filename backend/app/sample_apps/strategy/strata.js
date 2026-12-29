// 절벽의 증언: 절벽에 남은 흔적으로 어떤 일이 먼저 일어났는지 차례를 정합니다(지사학의 법칙).
//   절벽 그림은 따로 그려 두지 않고, 일어난 일을 차례대로 겪게 해서 만듭니다(happen). 학생이 정한 차례대로 다시 겪게 하면 다른 절벽이 됩니다
//   op: dep 쌓임(rock, th 두께) · dike 뚫고 들어옴(rock, x 아래쪽 자리, lean 기운 정도, w 폭) · fault 단층(x, lean, drop 내려앉은 높이)
//       cut 솟아서 깎임(d 깊이) · bend 휨(amp) · tilt 기울어짐(k)      길이는 60 × 33 칸
const CLIFFS=[
  [{ev:[{op:'dep',rock:'셰일',th:8},{op:'dep',rock:'사암',th:7},{op:'dep',rock:'석회암',th:7},{op:'fault',x:26,lean:10,drop:4}],
    why:['지층은 아래에서 위로 쌓이므로 셰일, 사암, 석회암의 차례입니다.','단층 f가 세 지층을 모두 끊었으므로 가장 나중입니다.']},
   {ev:[{op:'dep',rock:'사암',th:8},{op:'dep',rock:'역암',th:7},{op:'dep',rock:'셰일',th:7},{op:'dike',rock:'현무암',x:26,lean:12,w:3}],
    why:['지층은 아래에서 위로 쌓이므로 사암, 역암, 셰일의 차례입니다.','현무암이 세 지층을 모두 뚫었으므로 가장 나중입니다.']}],
  [{ev:[{op:'dep',rock:'석회암',th:9},{op:'dep',rock:'셰일',th:11},{op:'dike',rock:'현무암',x:24,lean:10,w:3},{op:'cut',d:5},{op:'dep',rock:'사암',th:8}],
    why:['현무암이 석회암과 셰일을 뚫었으므로 두 지층보다 나중입니다.','현무암의 윗부분이 침식면 u에서 잘렸고 사암은 뚫리지 않았으므로, 깎인 다음에 사암이 쌓였습니다.']},
   {ev:[{op:'dep',rock:'역암',th:9},{op:'dep',rock:'사암',th:11},{op:'fault',x:24,lean:10,drop:4},{op:'cut',d:6},{op:'dep',rock:'셰일',th:8}],
    why:['단층 f가 역암과 사암을 끊었으므로 두 지층보다 나중입니다.','침식면 u와 셰일은 끊기지 않았으므로 단층보다 나중입니다.']}],
  [{ev:[{op:'dep',rock:'셰일',th:10},{op:'dep',rock:'석회암',th:12},{op:'dike',rock:'현무암',x:40,lean:-14,w:3},{op:'fault',x:20,lean:14,drop:4},{op:'cut',d:9},{op:'dep',rock:'사암',th:8}],
    why:['현무암도 단층 f를 따라 끊겨 어긋났으므로 현무암이 단층보다 먼저입니다.','침식면 u와 사암은 끊기지도 뚫리지도 않았으므로 가장 나중입니다.']},
   {ev:[{op:'dep',rock:'사암',th:10},{op:'dep',rock:'셰일',th:12},{op:'fault',x:20,lean:14,drop:4},{op:'dike',rock:'현무암',x:40,lean:-14,w:3},{op:'cut',d:9},{op:'dep',rock:'역암',th:8}],
    why:['현무암은 단층 f를 가로지르면서도 끊기지 않았으므로 단층보다 나중입니다.','현무암의 윗부분이 침식면 u에서 잘렸으므로, 깎인 다음에 역암이 쌓였습니다.']}],
  [{ev:[{op:'dep',rock:'셰일',th:10},{op:'dep',rock:'사암',th:10},{op:'bend',amp:3.2},{op:'cut',d:7},{op:'dep',rock:'석회암',th:8},{op:'dike',rock:'현무암',x:22,lean:14,w:3}],
    why:['셰일과 사암은 층 안의 줄무늬까지 휘었지만 침식면 u와 석회암은 평평하므로, 휜 다음에 깎이고 석회암이 쌓였습니다.','현무암이 석회암까지 모두 뚫었으므로 가장 나중입니다.']},
   {ev:[{op:'dep',rock:'석회암',th:11},{op:'dep',rock:'역암',th:10},{op:'tilt',k:.17},{op:'cut',d:9},{op:'dep',rock:'셰일',th:8},{op:'fault',x:24,lean:12,drop:4}],
    why:['석회암과 역암은 층 안의 줄무늬까지 기울었지만 셰일은 수평이므로, 기울어진 다음에 깎이고 셰일이 쌓였습니다.','단층 f가 셰일과 침식면까지 끊었으므로 가장 나중입니다.']}],
  [{ev:[{op:'dep',rock:'셰일',th:10},{op:'dep',rock:'사암',th:10},{op:'bend',amp:3.2},{op:'dike',rock:'현무암',x:58,lean:-12,w:3},{op:'cut',d:7},{op:'dep',rock:'역암',th:8},{op:'fault',x:19,lean:12,drop:4}],
    why:['셰일과 사암은 줄무늬까지 휘었지만 현무암은 곧으므로, 두 지층이 휜 다음에 현무암이 뚫고 들어왔습니다.','현무암은 침식면 u에서 잘렸고, 단층 f는 역암까지 끊었으므로 단층이 가장 나중입니다.']},
   {ev:[{op:'dep',rock:'석회암',th:10},{op:'dep',rock:'셰일',th:12},{op:'fault',x:16,lean:12,drop:4},{op:'dike',rock:'현무암',x:33,lean:-12,w:3},{op:'cut',d:9},{op:'dep',rock:'사암',th:8},{op:'dike',rock:'화강암',x:43,lean:7,w:4}],
    why:['현무암은 단층 f를 가로지르면서도 끊기지 않았으므로 단층보다 나중입니다.','현무암은 침식면 u에서 잘렸고, 화강암은 사암까지 뚫었으므로 화강암이 가장 나중입니다.']}],
];
const ROCKS=['','셰일','사암','석회암','역암','현무암','화강암'];
const eventText=e=>({dep:()=>e.rock+'층이 쌓였다',dike:()=>josa(e.rock,'이','가')+' 뚫고 들어왔다',fault:()=>'단층 f가 생겼다',cut:()=>'땅이 솟아 깎였다 (u)',bend:()=>'지층이 휘어졌다',tilt:()=>'지층이 기울어졌다'})[e.op]();
// 절벽의 단면. mat 암석 번호(0은 하늘), tu·tv 쌓일 때의 자리(무늬가 함께 휘고 끊기게), ln 1 단층선 2 침식면 3 구워진 자리. 줄은 아래에서 위로
function blank(scale=12){
  const w=Math.round(60*scale), h=Math.round(33*scale), n=w*h;
  return {w,h,scale,mat:new Uint8Array(n),tu:new Int16Array(n),tv:new Int16Array(n),ln:new Uint8Array(n)};
}
const surface=(g,i)=>{for(let j=g.h-1;j>=0;j--)if(g.mat[j*g.w+i])return j+1;return 0;};
const highest=g=>{let top=0;for(let i=0;i<g.w;i++)top=Math.max(top,surface(g,i));return top;};
// 모든 칸을 다른 자리에서 옮겨 옵니다(휨·기울어짐·단층)
function moved(g,from){
  const out=blank(g.scale), {w,h}=g;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    let [a,b]=from(i,j); a=Math.max(0,Math.min(w-1,Math.round(a))); b=Math.max(0,Math.round(b)); if(b>=h)continue;
    const p=j*w+i, q=b*w+a; out.mat[p]=g.mat[q]; out.tu[p]=g.tu[q]; out.tv[p]=g.tv[q]; out.ln[p]=g.ln[q];
  }
  return out;
}
function happen(g,e){
  const {w,h,scale:s}=g;
  if(e.op==='bend')return moved(g,(i,j)=>[i,j-e.amp*s*Math.sin(i/w*Math.PI*2.6+.4)]);
  if(e.op==='tilt')return moved(g,(i,j)=>[i,j-e.k*(i-w/2)]);
  if(e.op==='fault'){
    const drop=e.drop*s, side=(i,j)=>i>e.x*s+e.lean*s*j/h;
    const out=moved(g,(i,j)=>side(i,j)?[i+e.lean*s*drop/h,j+drop]:[i,j]);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(out.mat[j*w+i]&&Math.abs(i-(e.x*s+e.lean*s*j/h))<Math.max(.6,.17*s))out.ln[j*w+i]=1;
    return out;
  }
  const out={...g,mat:g.mat.slice(),tu:g.tu.slice(),tv:g.tv.slice(),ln:g.ln.slice()}, put=(i,j,id)=>{const p=j*w+i;out.mat[p]=id;out.tu[p]=i/s*12;out.tv[p]=j/s*12;out.ln[p]=0;};
  if(e.op==='dep'){const top=Math.min(h,Math.round(highest(g)+e.th*s));for(let i=0;i<w;i++)for(let j=surface(g,i);j<top;j++)put(i,j,ROCKS.indexOf(e.rock));}
  if(e.op==='cut'){const top=highest(g)-e.d*s;for(let i=0;i<w;i++){const y=Math.round(top+s*(.55*Math.sin(i/s*.5)+.35*Math.sin(i/s*1.17+1)));for(let j=0;j<h;j++){const p=j*w+i;if(j>=y){out.mat[p]=0;out.ln[p]=0;}else if(j>=y-Math.max(1,.22*s)&&out.mat[p])out.ln[p]=2;}}}
  // 땅 위까지는 올라오지 못하고 3칸 아래에서 끝이 뾰족해집니다. 그래서 윗부분이 침식면에서 잘렸으면 깎이기 전에 들어온 것입니다
  if(e.op==='dike')for(let i=0;i<w;i++){const top=surface(g,i)-3*s;for(let j=0;j<top;j++){
    const off=Math.abs(i-(e.x*s+e.lean*s*j/h))/s-.16*Math.sin(j/s*1.9), half=e.w/2*Math.min(1,(top-j)/(2*s));
    if(off<half)put(i,j,ROCKS.indexOf(e.rock));else if(off<half+.75&&!out.ln[j*w+i])out.ln[j*w+i]=3;
  }}
  return out;
}
const history=(list,scale)=>list.reduce(happen,blank(scale));
// 두 절벽이 다른 만큼(0~1). 암석과 단층선, 층 안의 줄무늬(tv)까지 견줍니다
const sameCliff=(a,b)=>{let d=0;for(let p=0;p<a.mat.length;p++)if(a.mat[p]!==b.mat[p]||(a.ln[p]===1)!==(b.ln[p]===1)||Math.abs(a.tv[p]-b.tv[p])>8)d++;return d/a.mat.length;};
const cliffPoints=(wrongAt,n,tries)=>wrongAt<0?[10,6][tries]:wrongAt>=n-2?3:0;
let round,score,cliffs,cliff,cards,order,tries;
function start(){round=score=0;cliffs=CLIFFS.map(list=>shuffle(list)[0]);begin();}
function begin(){
  cliff=cliffs[round]; order=[]; tries=0; cards=shuffle(cliff.ev.map((_,i)=>i));
  board(scene.view(),progress(round,cliffs.length,score)); scene.sync();
}
// 카드를 누르면 다음 번호가 붙고, 다시 누르면 빠집니다
function number(i){order=order.includes(i)?order.filter(x=>x!==i):[...order,i];scene.sync(true);}
function replay(){
  const n=cliff.ev.length, wrongAt=order.findIndex((x,i)=>x!==i), ok=wrongAt<0, last=ok||tries===1;
  freeze(); $('status').textContent='';
  scene.play(ok,()=>{
    if(!last){tries++;thaw();scene.retry();nope(wrongAt?'앞의 '+wrongAt+'개까지는 맞았어요. 그다음부터 다른 절벽이 되었어요.':'처음부터 다른 절벽이 되었어요. 가장 아래에 있는 지층부터 시작해 보세요.');return;}
    const gain=cliffPoints(wrongAt,n,tries); score+=gain; hud(progress(round,cliffs.length,score));
    verdict=ok?'right':gain?'partial':'wrong';
    solution={answer:cliff.ev.map(eventText).join(' → '),steps:cliff.why.join('<br>')};
    outcome('+'+gain+'점 · '+cliff.why.join('<br>'),round===cliffs.length-1,()=>{
      if(++round===cliffs.length) finish('조사 완료 · '+score+'점','끊긴 것이 끊은 것보다 먼저이고, 뚫린 것이 뚫은 것보다 먼저입니다. 울퉁불퉁한 침식면은 그 사이에 긴 시간이 비어 있다는 표시입니다.');
      else begin();
    });
  });
}
