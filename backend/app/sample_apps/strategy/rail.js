// 직선 레일 설계: 레일 하나로 별을 가장 많이 지나는 일차함수의 식을 찾습니다.
//   식은 y = (p/q)x + b. p 는 y 의 변화, q 는 x 의 변화(1 이상)입니다. 별과 함정은 모눈 안의 정수 좌표이고,
//   y절편이 거저 보이지 않도록 축 위에는 두지 않습니다. 함정 하나를 밟으면 별 두 개를 잃습니다.
//   rail 이 있으면 그 레일과 평행해야 합니다. 답(p, q, b)은 놓을 수 있는 모든 직선 가운데 하나뿐입니다 (newGames.test.js)
const VIEW={x:[-5,5],y:[-4,6]};
const TRACKS=[
  [{stars:[[-5,6],[-4,-4],[-3,4],[-2,2],[1,5],[2,6]],p:1,q:1,b:4},{stars:[[-5,4],[2,1],[3,-3],[3,2],[3,3],[4,5]],p:2,q:1,b:-3}],
  [{stars:[[-4,6],[-2,2],[-2,4],[1,1],[2,1],[5,-3],[5,-2]],p:-1,q:1,b:2},{stars:[[-5,-3],[-5,4],[-3,2],[1,2],[3,-2],[4,-4],[5,-3]],p:-2,q:1,b:4}],
  [{stars:[[-5,6],[-2,3],[1,3],[2,5],[3,4],[4,-4],[4,6]],p:1,q:2,b:4},{stars:[[-4,4],[-3,3],[-2,3],[-2,6],[2,1],[2,2],[4,-2]],p:-1,q:2,b:2}],
  [{stars:[[-5,-2],[-2,-2],[1,-2],[1,4],[3,2],[4,-2],[4,1]],traps:[[-3,-2]],p:-1,q:1,b:5},{stars:[[-2,-3],[-2,-2],[1,-2],[1,3],[2,5],[3,-2],[4,-2]],traps:[[-5,-2]],p:2,q:1,b:1}],
  [{stars:[[-4,2],[-2,3],[1,-3],[2,-2],[2,5],[4,6],[5,1],[5,5]],p:1,q:1,b:-4,rail:{p:1,q:1,b:-2}},{stars:[[-5,1],[-4,1],[-3,6],[-2,4],[1,-2],[2,-4],[2,-2],[4,-3]],p:-1,q:2,b:-1,rail:{p:-1,q:2,b:5}}],
];
const LIMIT={p:[-6,6],q:[1,4],b:[-6,6]}, TRAP=2;
const height=(line,x)=>line.p*x/line.q+line.b;
const onLine=(line,[x,y])=>line.p*x+line.b*line.q===y*line.q;
const parallel=(a,b)=>a.p*b.q===b.p*a.q;
const hits=(line,list=[])=>list.filter(s=>onLine(line,s));
const worth=(track,line)=>hits(line,track.stars).length-TRAP*hits(line,track.traps).length;
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const num=v=>v<0?'−'+(-v):String(v);
const at=s=>'('+s.map(num).join(', ')+')';
const slopeText=(p,q)=>{const g=gcd(p,q)||1;p/=g;q/=g;return q===1?num(p):(p<0?'−':'')+Math.abs(p)+'/'+q;};
const lineText=({p,q,b})=>{const s=slopeText(p,q),x=p===0?'':s==='1'?'x':s==='−1'?'−x':(s.includes('/')?s.replace(/(\d+\/\d+)/,'($1)'):s)+'x';return 'y = '+(x?x+(b>0?' + '+b:b<0?' − '+(-b):''):num(b));};
// 가장 좋은 레일이 아니면 까닭 한 문장. 가장 좋으면 빈 글자
function fault(track,line){
  const got=hits(line,track.stars).length, best=worth(track,track);
  if(track.rail&&!parallel(track.rail,line))return '기울기가 달라 파란 레일과 부딪혀요. 평행한 두 직선은 기울기가 같아요.';
  if(hits(line,track.traps).length)return '별 '+got+'개를 지나지만 함정도 밟아 별 '+TRAP+'개를 잃어요.';
  if(got<best)return (got?'이 레일은 별 '+got+'개를 지나요. ':'이 레일은 별을 하나도 지나지 않아요. ')+best+'개를 지나는 레일이 있어요.';
  return '';
}
const RETRY='별을 둘씩 골라 기울기를 견주어 보세요.';
function railPoints(track,line,tries){
  if(!fault(track,line))return [10,6][tries];
  return worth(track,line)>=2&&!(track.rail&&!parallel(track.rail,line))?3:0;
}
let round,score,course,track,line,tries,moved;
function start(){round=score=0;course=TRACKS.map(list=>shuffle(list)[0]);begin();}
function begin(){
  track=course[round]; line={p:0,q:1,b:0}; tries=0; moved=false;
  board(scene.view(),progress(round,course.length,score)); scene.sync();
}
function turnKnob(name,by){
  const [lo,hi]=LIMIT[name], v=line[name]+by;
  if(v<lo||v>hi)return;
  line={...line,[name]:v}; moved=true; scene.sync(true);
}
function roll(){
  const why=fault(track,line), last=!why||tries===1;
  freeze(); $('status').textContent='';
  scene.play(!why,()=>{
    if(!last){tries++;thaw();scene.retry();nope(track.rail&&!parallel(track.rail,line)?why:why+' '+RETRY);return;}
    const gain=railPoints(track,line,tries), text=lineText(track), on=hits(track,track.stars), [a,b]=on;
    score+=gain; hud(progress(round,course.length,score));
    verdict=why?(gain?'partial':'wrong'):'right';
    const how='기울기 = ('+num(b[1])+' − '+(a[1]<0?at([a[1]]):a[1])+') ÷ ('+num(b[0])+' − '+(a[0]<0?at([a[0]]):a[0])+') = '+slopeText(track.p,track.q);
    solution={answer:text,steps:on.map(at).join(', ')+' 가운데 어느 둘을 골라도 기울기가 '+slopeText(track.p,track.q)+'(으)로 같습니다.<br>'+how+'<br>x = '+num(a[0])+'일 때 y = '+num(a[1])+'이어야 하므로 y절편은 '+num(track.b)+'입니다.'};
    outcome('+'+gain+'점 · '+(why||'별 '+on.length+'개를 모두 지났습니다. '+text)+'<br>'+how,round===course.length-1,()=>{
      if(++round===course.length) finish('별빛 레일 개장 · '+score+'점','두 점씩 구한 기울기가 같으면 그 점들은 한 직선 위에 있습니다. 그림이 없어도 식으로 확인할 수 있습니다.');
      else begin();
    });
  });
}
