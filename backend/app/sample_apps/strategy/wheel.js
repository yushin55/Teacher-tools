// 멈춘 관람차: 높이 기록지를 읽어 관람차의 반지름, 중심 높이, 도는 빠르기를 맞춥니다. h(t) = c + a·sin(bt) 꼴의 그래프입니다.
//   a 반지름(진폭) · c 중심 높이 · T 한 바퀴 도는 시간(분) · kind 출발한 자리: sin 중간에서 위로, cos 맨 위, -cos 맨 아래, -sin 중간에서 아래로
//   torn 이면 기록지가 찢어져 앞부분만 보입니다. 고를 값은 choicesOf 가 헷갈리기 쉬운 값(지름, 최댓값, 주기를 그대로 쓴 값)을 넣어 만듭니다
const RIDES=[
  [{a:6,c:8,T:4,kind:'sin'},{a:5,c:7,T:6,kind:'sin'}],
  [{a:8,c:10,T:8,kind:'sin'},{a:7,c:9,T:12,kind:'sin'}],
  [{a:6,c:9,T:6,kind:'cos'},{a:9,c:11,T:8,kind:'cos'}],
  [{a:8,c:9,T:12,kind:'-cos'},{a:7,c:10,T:10,kind:'-cos'}],
  [{a:9,c:12,T:8,kind:'-cos',torn:true},{a:6,c:10,T:12,kind:'-sin',torn:true}],
];
const RATES={3:'2π/3',4:'π/2',5:'2π/5',6:'π/3',8:'π/4',10:'π/5',12:'π/6',16:'π/8',20:'π/10',24:'π/12'};
const wave=(kind,x)=>({sin:Math.sin(x),cos:Math.cos(x),'-cos':-Math.cos(x),'-sin':-Math.sin(x)})[kind];
const heightAt=(ride,t)=>ride.c+ride.a*wave(ride.kind,2*Math.PI*t/ride.T);
const uniq=list=>[...new Set(list)];
function choicesOf(ride){
  const {a,c,T}=ride, near=(list,v)=>uniq([v,...list]).filter(x=>x>0).slice(0,4).sort((x,y)=>x-y);
  return {a:near([2*a,c+a,a-2,a+2],a),c:near([c+a,c-a,c+2,c-3],c),T:uniq([T,T*2,T/2,T===4?6:T===12?8:T===10?5:4,12,8]).filter(x=>RATES[x]).slice(0,4).sort((x,y)=>x-y)};
}
const START_TEXT={sin:'중간 높이에서 위로',cos:'맨 위에서',"-cos":'맨 아래에서',"-sin":'중간 높이에서 아래로'};
const FORM={sin:['+','sin'],cos:['+','cos'],'-cos':['−','cos'],'-sin':['−','sin']};
const formula=(ride,a,c,b)=>'h(t) = '+c+' '+FORM[ride.kind][0]+' '+a+' '+FORM[ride.kind][1]+' '+b+' t';
const ridePoints=(right,tries)=>right===3?[10,6][tries]:right===2?3:0;
let round,score,rides,ride,opts,set,tries;
function start(){round=score=0;rides=RIDES.map(list=>shuffle(list)[0]);begin();}
function begin(){
  ride=rides[round]; opts=choicesOf(ride); set={a:0,c:0,T:0}; tries=0;
  board(scene.view(),progress(round,rides.length,score)); scene.sync();
}
// 처음으로 틀린 값에 대한 도움말
function rideFault(){
  if(set.a!==ride.a)return set.a===2*ride.a?'가장 높은 곳과 가장 낮은 곳의 차이는 지름이에요. 반지름은 그 절반이에요.':'반지름은 가장 높은 값과 가장 낮은 값의 차이를 2로 나눈 값이에요.';
  if(set.c!==ride.c)return set.c===ride.c+ride.a?'그건 가장 높은 곳의 높이예요. 중심은 가장 높은 곳과 가장 낮은 곳의 한가운데예요.':'중심 높이는 가장 높은 값과 가장 낮은 값의 평균이에요.';
  return set.T!==ride.T?'한 바퀴 도는 데 걸린 시간을 다시 읽어 보세요. 그 시간 동안 b × t가 2π가 되어야 해요.':'';
}
function spin(){
  const ok=['a','c','T'].map(k=>set[k]===ride[k]), right=ok.filter(Boolean).length, last=right===3||tries===1;
  freeze(); $('status').textContent='';
  scene.play(right===3,last,()=>{
    if(!last){tries++;const why=rideFault();thaw();scene.retry();nope(why);return;}
    const gain=ridePoints(right,tries), {a,c,T}=ride; score+=gain; hud(progress(round,rides.length,score));
    verdict=right===3?'right':gain?'partial':'wrong';
    solution={answer:'반지름 '+a+' m, 중심 높이 '+c+' m, b = '+RATES[T],steps:'가장 높은 곳 '+(c+a)+' m, 가장 낮은 곳 '+(c-a)+' m<br>반지름 = ('+(c+a)+' − '+(c-a)+') ÷ 2 = '+a+'<br>중심 높이 = ('+(c+a)+' + '+(c-a)+') ÷ 2 = '+c+'<br>한 바퀴 '+T+'분이므로 b = 2π ÷ '+T+' = '+RATES[T]+'<br>'+formula(ride,a,c,RATES[T])};
    outcome('+'+gain+'점 · 가장 높은 '+(c+a)+' m와 가장 낮은 '+(c-a)+' m의 차이를 반으로 나누면 반지름, 한가운데가 중심 높이입니다.<br>한 바퀴에 '+T+'분이 걸리므로 b = 2π ÷ '+T+' = '+RATES[T]+'입니다.',round===rides.length-1,()=>{
      if(++round===rides.length) finish('놀이공원에 불이 켜졌습니다 · '+score+'점','돌고 도는 움직임의 높이는 삼각함수의 그래프가 됩니다. 진폭은 반지름, 주기는 한 바퀴 도는 시간입니다.');
      else begin();
    });
  });
}
