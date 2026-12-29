// 깊이를 잃은 잠수정: 속도 기록만 보고 가장 깊이 내려간 순간과 그때의 깊이를 구합니다. (미적분: 속도와 거리)
//   v > 0 이면 내려가는 중, v < 0 이면 올라오는 중. 깊이는 속도를 0초부터 더한 값(정적분)입니다
//   pts 가 있으면 꺾은선 기록, poly 가 있으면 v = poly[0] + poly[1]t + poly[2]t² 입니다
//   ask 'deep' 가장 깊은 순간과 그때의 깊이 · 'back' 처음 깊이로 돌아온 순간과 그때까지 움직인 거리
const LOGS=[
  [{ask:'deep',end:8,pts:[[0,0],[2,4],[4,0],[6,-2],[8,0]]},{ask:'deep',end:8,pts:[[0,0],[3,4],[6,0],[8,-3]]},{ask:'deep',end:8,pts:[[0,4],[4,0],[7,-3],[8,-3]]}],
  [{ask:'deep',end:8,pts:[[0,0],[1,3],[4,3],[5,0],[7,-3],[8,-3]]},{ask:'deep',end:9,pts:[[0,2],[4,2],[6,0],[9,-3]]},{ask:'deep',end:9,pts:[[0,0],[2,4],[5,4],[7,0],[9,-3]]}],
  [{ask:'deep',end:10,pts:[[0,6],[3,0],[4,-2],[5,0],[7,4],[8,0],[10,-3]]},{ask:'deep',end:10,pts:[[0,4],[2,0],[3,-2],[4,0],[6,4],[8,0],[10,-3]]},{ask:'deep',end:10,pts:[[0,0],[2,6],[4,0],[6,-4],[8,0],[9,2],[10,0]]}],
  [{ask:'deep',end:8,poly:[0,6,-1]},{ask:'deep',end:5,poly:[0,12,-3]},{ask:'deep',end:4,poly:[9,0,-1]}],
  [{ask:'back',end:4,poly:[9,-12,3]},{ask:'back',end:4,poly:[0,6,-3]},{ask:'back',end:5,poly:[12,-6,0]}],
];
const speed=(log,t)=>{
  if(log.poly)return log.poly.reduce((s,c,i)=>s+c*t**i,0);
  const k=Math.max(1,log.pts.findIndex(p=>p[0]>=t)), [a,b]=log.pts[k-1], [c,d]=log.pts[k];
  return b+(d-b)*(t-a)/(c-a);
};
// 0초부터 t초까지 속도를 더한 값(깊이). all 이면 방향을 따지지 않은 거리
function depthAt(log,t,all=false){
  let sum=0; const step=1/240; // 꺾이는 곳과 0이 되는 곳이 모두 눈금 위에 있어 사다리꼴로 더하면 어긋나지 않습니다
  if(log.poly&&!all)return log.poly.reduce((s,c,i)=>s+c*t**(i+1)/(i+1),0);
  if(log.poly){const zero=[];for(let k=1;k<t;k++)if(Math.abs(speed(log,k))<1e-9)zero.push(k);const cuts=[0,...zero,t];return cuts.slice(1).reduce((s,b,i)=>s+Math.abs(depthAt(log,b)-depthAt(log,cuts[i])),0);}
  for(let k=0;k<Math.round(t/step);k++){const v=(speed(log,k*step)+speed(log,(k+1)*step))/2*step;sum+=all?Math.abs(v):v;}
  return Math.round(sum*1e6)/1e6;
}
const ticks=log=>Array.from({length:log.end+1},(_,i)=>i);
function answerOf(log){
  if(log.ask==='back'){const at=ticks(log).find(t=>t>0&&Math.abs(depthAt(log,t))<1e-9);return {at,value:depthAt(log,at,true)};}
  const at=ticks(log).reduce((best,t)=>depthAt(log,t)>depthAt(log,best)+1e-9?t:best,0);return {at,value:depthAt(log,at)};
}
const minus=v=>v<0?'−'+(-v):String(v);
const speedText=({poly:[c,b,a]})=>{const part=(k,x)=>k?(k<0?' − ':' + ')+(Math.abs(k)===1&&x?'':Math.abs(k))+x:'';return 'v(t) = '+(part(a,'t²')+part(b,'t')+part(c,'')).replace(/^ \+ /,'').replace(/^ − /,'−');};
const divePoints=tries=>[10,6,0][tries];
// 틀린 까닭 한 문장. 모두 맞으면 빈 글자
function diveFault(log,t,value){
  const {at,value:right}=answerOf(log), v=speed(log,t);
  if(t===at)return value===right?'':log.ask==='back'?'순간은 맞았어요. 내려간 거리와 올라온 거리를 모두 더해 보세요.':'순간은 맞았어요. 그래프와 가로축 사이의 넓이를 다시 구해 보세요.';
  if(log.ask==='back')return t+'초에는 처음 깊이보다 '+(depthAt(log,t)>0?'아래에':depthAt(log,t)<0?'위에':'')+' 있어요. 내려간 만큼 다시 올라와야 해요.';
  return v>1e-9?t+'초에는 속도가 0보다 커서 아직 내려가는 중이에요.':v<-1e-9?t+'초에는 속도가 0보다 작아서 이미 올라오는 중이에요.':t<at?t+'초 뒤에 다시 더 깊이 내려갔어요.':t+'초보다 더 깊었던 순간이 앞에 있어요.';
}
let round,score,logs,log,mark0,dial,tries;
function start(){round=score=0;logs=LOGS.map(list=>shuffle(list)[0]);begin();}
function begin(){
  log=logs[round]; mark0=-1; dial=0; tries=0;
  board(scene.view(),progress(round,logs.length,score)); scene.sync();
}
function turnDial(by){ const v=dial+by; if(v<0||v>99)return; dial=v; scene.sync('dial'); }
function dive(){
  const why=diveFault(log,mark0,dial), last=!why||tries===1, {at,value}=answerOf(log);
  freeze(); $('status').textContent='';
  scene.play(!why,last,()=>{
    if(!last){tries++;thaw();scene.retry();nope(why);return;}
    const half=why&&mark0===at, gain=why?half?3:0:divePoints(tries); score+=gain; hud(progress(round,logs.length,score));
    verdict=why?half?'partial':'wrong':'right';
    const how=log.ask==='back'
      ?'깊이 x(t)는 속도를 적분한 값입니다. x('+at+') = 0이므로 '+at+'초에 돌아왔고, 움직인 거리는 방향이 바뀐 곳에서 나누어 더합니다.'
      :'속도가 0보다 큰 동안은 계속 내려갑니다. '+(log.poly?'v(t) = 0이 되는 '+at+'초에 가장 깊습니다.':at+'초를 지나면 속도가 0보다 작아집니다.');
    const cuts=[0,...ticks(log).filter(t=>t>0&&t<at&&Math.abs(speed(log,t))<1e-9),at];
    const parts=cuts.slice(1).map((b,i)=>cuts[i]+'초~'+b+'초: '+(Number.isInteger(depthAt(log,b)-depthAt(log,cuts[i]))?minus(depthAt(log,b)-depthAt(log,cuts[i])):minus(+(depthAt(log,b)-depthAt(log,cuts[i])).toFixed(1)))+' m').join('<br>');
    solution={answer:at+'초, '+value+' m',steps:how+'<br>'+(log.poly?speedText(log)+'<br>':'')+'구간마다 깊이가 달라진 만큼<br>'+parts};
    outcome('+'+gain+'점 · '+(why||(log.ask==='back'?at+'초에 처음 깊이로 돌아왔고, 그동안 '+value+' m를 움직였습니다':at+'초에 '+value+' m까지 내려갔습니다'))+'<br>'+how,round===logs.length-1,()=>{
      if(++round===logs.length) finish('무사히 떠올랐습니다 · '+score+'점','속도가 가장 큰 순간이 가장 깊은 순간은 아닙니다. 속도의 부호가 바뀌는 순간에 방향이 바뀌고, 그래프와 가로축 사이의 넓이가 움직인 거리입니다.');
      else begin();
    });
  });
}
