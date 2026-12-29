// 소리 교환국: 적힌 말이 들리는 소리가 되기까지 거친 음운 변동을 모두 찾아 코드를 꽂습니다.
//   path 는 [규칙, 그 규칙을 거친 소리]를 일어나는 차례대로 적은 것입니다. 마지막 소리가 표준 발음입니다
//   (표준 발음법 8~10항 끝소리와 겹받침, 12항 거센소리, 17항 구개음화, 18항 비음화, 20항 유음화, 23항 된소리, 29항 ㄴ 첨가)
const RULES=[
  ['음절의 끝소리','받침을 대표 소리로','받침은 일곱 소리로만 납니다. ㄲ·ㅋ은 ㄱ, ㅅ·ㅈ·ㅊ·ㅌ은 ㄷ, ㅍ은 ㅂ이 됩니다'],
  ['자음군 단순화','겹받침은 하나만','겹받침 가운데 하나만 소리 납니다'],
  ['비음화','ㄱ·ㄷ·ㅂ → ㅇ·ㄴ·ㅁ','ㄱ·ㄷ·ㅂ이 뒤에 오는 ㄴ·ㅁ을 닮아 ㅇ·ㄴ·ㅁ으로 바뀝니다'],
  ['유음화','ㄴ → ㄹ','ㄴ이 앞이나 뒤의 ㄹ을 닮아 ㄹ로 바뀝니다'],
  ['구개음화','ㄷ·ㅌ → ㅈ·ㅊ','받침 ㄷ·ㅌ이 모음 ㅣ로 시작하는 형식 형태소를 만나 ㅈ·ㅊ으로 바뀝니다'],
  ['된소리되기','ㄱ·ㄷ·ㅂ·ㅅ·ㅈ → ㄲ·ㄸ·ㅃ·ㅆ·ㅉ','예사소리가 앞의 받침 때문에 된소리로 바뀝니다'],
  ['거센소리되기','ㄱ·ㄷ·ㅂ·ㅈ + ㅎ → ㅋ·ㅌ·ㅍ·ㅊ','예사소리와 ㅎ이 합쳐져 거센소리가 됩니다'],
  ['ㄴ 첨가','받침 + 이·야·여·요·유','앞말의 받침과 뒷말의 이·야·여·요·유 사이에 ㄴ이 새로 생깁니다'],
];
const CALLS=[
  [{word:'국물',path:[[2,'궁물']]},{word:'신라',path:[[3,'실라']]},{word:'국밥',path:[[5,'국빱']]}],
  [{word:'굳이',path:[[4,'구지']]},{word:'축하',path:[[6,'추카']]},{word:'솜이불',path:[[7,'솜니불']]}],
  [{word:'앞날',path:[[0,'압날'],[2,'암날']]},{word:'색연필',path:[[7,'색년필'],[2,'생년필']]},{word:'서울역',path:[[7,'서울녁'],[3,'서울력']]}],
  [{word:'읽는',path:[[1,'익는'],[2,'잉는']]},{word:'닫히다',path:[[6,'다티다'],[4,'다치다']]},{word:'값하다',path:[[1,'갑하다'],[6,'가파다']]},{word:'넓다',path:[[1,'널다'],[5,'널따']]}],
  [{word:'꽃잎',path:[[0,'꼳잎'],[7,'꼳닙'],[2,'꼰닙']]},{word:'홑이불',path:[[0,'혿이불'],[7,'혿니불'],[2,'혼니불']]},{word:'옷맵시',path:[[0,'옫맵시'],[2,'온맵시'],[5,'온맵씨']]},{word:'앞일',path:[[0,'압일'],[7,'압닐'],[2,'암닐']]}],
];
const CORDS=3, TOLD=3; // 코드는 세 개까지. 앞의 세 라운드는 몇 개가 필요한지 알려 줍니다
const soundOf=call=>call.path.at(-1)[1];
const cordPoints=tries=>[10,6,0][tries];
// 꽂은 코드 가운데 맞은 개수로만 알려 줍니다. 모두 맞으면 빈 글자
function cordFault(call,plugs){
  const need=call.path.map(p=>p[0]), hit=plugs.filter(i=>need.includes(i)).length;
  if(hit===need.length&&plugs.length===need.length)return '';
  if(hit===need.length)return '필요한 규칙은 모두 꽂혀 있어요. 그런데 일어나지 않은 규칙도 꽂혀 있어요.';
  if(hit===plugs.length)return '꽂은 규칙은 모두 맞아요. 하지만 소리가 아직 다 바뀌지 않았어요.';
  return '꽂은 코드 '+plugs.length+'개 가운데 '+(hit?hit+'개가 맞아요.':'맞는 것이 없어요.');
}
let round,score,calls,call,plugs,tries;
function start(){round=score=0;calls=CALLS.map(list=>shuffle(list)[0]);begin();}
function begin(){
  call=calls[round]; plugs=[]; tries=0;
  board(scene.view(),progress(round,calls.length,score)); scene.sync();
}
function plug(i){
  const max=round<TOLD?call.path.length:CORDS;
  if(plugs.includes(i)) plugs=plugs.filter(x=>x!==i);
  else { if(plugs.length===max) plugs=plugs.slice(1); plugs=[...plugs,i]; } // 코드가 모자라면 가장 먼저 꽂은 것을 옮깁니다
  scene.sync(i);
}
function connect(){
  const why=cordFault(call,plugs), last=!why||tries===1;
  freeze(); $('status').textContent='';
  scene.play(!why,last,()=>{
    if(!last){tries++;thaw();scene.retry();nope(why+' 다시 꽂아 보세요.');return;}
    const gain=why?0:cordPoints(tries); score+=gain; hud(progress(round,calls.length,score));
    verdict=why?'wrong':'right';
    const names=call.path.map(p=>RULES[p[0]][0]).join(' + ');
    solution={answer:names,label:josa(call.word,'이','가')+' ['+soundOf(call)+']로 소리 나는 까닭은',steps:call.path.map(([r,to])=>'<b>'+RULES[r][0]+'</b> ['+to+']<br>'+RULES[r][2]+'.').join('<br>')};
    outcome('+'+gain+'점 · '+call.word+' → '+call.path.map(p=>'['+p[1]+']').join(' → ')+'<br>'+(call.path.length===1?RULES[call.path[0][0]][2]:josa(names.replaceAll(' + ',', '),'이','가')+' 차례로 일어났습니다')+'.',round===calls.length-1,()=>{
      if(++round===calls.length) finish('소리 교환국 근무 끝 · '+score+'점','글자는 그대로인데 소리가 바뀌는 데에는 규칙이 있습니다. 받침에서 시작해 이웃한 소리끼리 서로 닮거나, 합쳐지거나, 새로 생겨납니다.');
      else begin();
    });
  });
}
