// 네 글자 해결사: 대화 속 상황을 읽고 한자 도장 여덟 개 가운데 네 개를 골라 순서대로 찍습니다.
//   chars·extra 는 [한자, 뜻, 음]. extra 는 섞어 넣는 다른 글자이고, 답으로도 읽힐 수 있는 글자는 넣지 않습니다
//   talk 의 ____ 자리에 완성한 성어의 음이 들어갑니다. level 1 → 3 으로 어려워집니다
const IDIOMS=[
  {level:1,chars:[['一','한','일'],['石','돌','석'],['二','두','이'],['鳥','새','조']],extra:[['三','석','삼'],['山','메','산'],['魚','물고기','어'],['月','달','월']],
    talk:['요즘 학교까지 걸어서 다녀. 운동도 되고 버스비도 아꼈어.','한 가지 일로 두 가지를 얻었네. 그야말로 ____야!'],literal:'돌 하나로 새 두 마리를 잡는다',mean:'한 가지 일로 두 가지 이익을 얻음'},
  {level:1,chars:[['十','열','십'],['中','가운데','중'],['八','여덟','팔'],['九','아홉','구']],extra:[['百','일백','백'],['上','윗','상'],['七','일곱','칠'],['五','다섯','오']],
    talk:['먹구름이 몰려오고 바람도 세졌어. 비가 올까?','이런 날은 거의 틀림없지. ____ 비가 와.'],literal:'열 가운데 여덟이나 아홉',mean:'거의 예외 없이 그러함'},
  {level:1,chars:[['馬','말','마'],['耳','귀','이'],['東','동녘','동'],['風','바람','풍']],extra:[['牛','소','우'],['目','눈','목'],['西','서녘','서'],['雨','비','우']],
    talk:['복도에서 뛰지 말라고 세 번이나 말했는데 또 뛰어갔어.','들은 척도 안 하네. 네 말이 ____이구나.'],literal:'말의 귀에 동쪽 바람이 스친다',mean:'남의 말을 귀담아듣지 않고 흘려버림'},
  {level:2,chars:[['溫','익힐','온'],['故','옛','고'],['知','알','지'],['新','새','신']],extra:[['讀','읽을','독'],['書','글','서'],['心','마음','심'],['明','밝을','명']],
    talk:['지난 학기 공책을 다시 읽다가 이번 문제 푸는 법을 알아냈어.','예전에 배운 것에서 새것을 찾았구나. ____이네.'],literal:'옛것을 익혀서 새것을 안다',mean:'지난 것을 되새겨 새로운 것을 깨달음'},
  {level:2,chars:[['有','있을','유'],['備','갖출','비'],['無','없을','무'],['患','근심','환']],extra:[['不','아닐','불'],['心','마음','심'],['病','병','병'],['雨','비','우']],
    talk:['발표 자료를 따로 저장해 둔 덕분에 컴퓨터가 멈췄는데도 무사히 마쳤어.','미리 준비하니 걱정이 없었네. 역시 ____이야.'],literal:'갖춤이 있으면 근심이 없다',mean:'미리 준비해 두면 걱정할 일이 없음'},
  {level:2,chars:[['竹','대','죽'],['馬','말','마'],['故','옛','고'],['友','벗','우']],extra:[['木','나무','목'],['牛','소','우'],['新','새','신'],['手','손','수']],
    talk:['저 할아버지 두 분은 여섯 살 때부터 한동네에서 함께 노셨대.','어린 시절을 같이 보낸 ____시구나.'],literal:'대나무 말을 함께 타던 옛 벗',mean:'어릴 때부터 함께 놀며 자란 친구'},
  {level:2,chars:[['苦','쓸','고'],['盡','다할','진'],['甘','달','감'],['來','올','래']],extra:[['樂','즐길','락'],['去','갈','거'],['食','먹을','식'],['生','날','생']],
    talk:['석 달 동안 새벽마다 연습하더니 드디어 대회에서 상을 받았어!','힘든 시간 끝에 좋은 날이 왔네. ____야.'],literal:'쓴 것이 다하면 단 것이 온다',mean:'고생 끝에 즐거움이 옴'},
  {level:3,chars:[['漁','고기 잡을','어'],['夫','지아비','부'],['之','어조사','지'],['利','이로울','리']],extra:[['魚','물고기','어'],['鳥','새','조'],['水','물','수'],['火','불','화']],
    talk:['둘이 마지막 빵을 서로 먹겠다고 다투는 사이에 동생이 먹어 버렸어.','싸우던 둘은 못 먹고 동생만 이득을 봤네. ____구나.'],literal:'어부가 얻은 이익',mean:'둘이 다투는 사이 다른 사람이 이익을 얻음'},
  {level:3,chars:[['大','큰','대'],['器','그릇','기'],['晩','늦을','만'],['成','이룰','성']],extra:[['小','작을','소'],['早','이를','조'],['人','사람','인'],['天','하늘','천']],
    talk:['저 작가는 쉰 살이 넘어서야 첫 책으로 이름을 알렸대.','크게 될 사람은 늦게 빛나기도 해. ____이지.'],literal:'큰 그릇은 늦게 이루어진다',mean:'크게 될 사람은 늦게라도 이룸'},
  {level:3,chars:[['塞','변방','새'],['翁','늙은이','옹'],['之','어조사','지'],['馬','말','마']],extra:[['老','늙을','로'],['牛','소','우'],['福','복','복'],['家','집','가']],
    talk:['비가 와서 소풍이 미뤄졌는데, 덕분에 새로 전학 온 친구도 함께 가게 됐어.','나쁜 일이 좋은 일이 되기도 하네. ____야.'],literal:'변방에 사는 늙은이의 말',mean:'좋은 일과 나쁜 일은 미리 헤아리기 어려움'},
];
const LEVELS=[1,1,2,2,3], HIDE=2; // 3라운드부터 음과 뜻을 가립니다
const pickSet=()=>{const pool=shuffle(IDIOMS);return LEVELS.map(level=>pool.splice(pool.findIndex(q=>q.level===level),1)[0]);};
const sounds=q=>q.chars.map(c=>c[2]).join('');
const sealPoints=(tries,peeked)=>[10,6][tries]-(peeked?2:0);
let round,score,set,q,tiles,picks,tries,peeked;
function start(){round=score=0;set=pickSet();begin();}
function begin(){
  q=set[round]; tiles=shuffle([...q.chars,...q.extra]); picks=[]; tries=0; peeked=false;
  board(scene.view(),progress(round,set.length,score)); scene.sync();
}
function pickTile(i){ if(picks.length===4||picks.includes(i))return; picks.push(i); scene.sync('pick'); }
function undo(k){ if(k>=picks.length)return; picks.splice(k,1); scene.sync('undo'); }
function stamp(){
  const right=picks.map((i,k)=>tiles[i]===q.chars[k]), ok=right.every(Boolean), last=ok||tries===1;
  freeze(); $('status').textContent='';
  scene.play(right,ok,()=>{
    if(!last){
      tries++; const near=right.filter(Boolean).length, all=picks.every(i=>q.chars.includes(tiles[i]));
      picks=picks.filter((_,k)=>right.slice(0,k+1).every(Boolean)); thaw(); scene.retry();
      nope(all?'글자는 모두 맞았어요. 순서만 다시 놓아 보세요.':'제자리에 놓인 글자는 '+near+'개예요. 뜻을 다시 이어 보세요.'); return;
    }
    const gain=ok?sealPoints(tries,peeked):0;
    score+=gain; hud(progress(round,set.length,score));
    verdict=ok?'right':'wrong';
    solution={answer:q.chars.map(c=>c[0]).join('')+' ('+sounds(q)+')',steps:q.chars.map(c=>c[0]+' '+c[1]+' '+c[2]).join(', ')+'<br>'+q.literal+' → '+q.mean};
    outcome('+'+gain+'점 · '+(ok?solution.answer+'<br>':'')+'뜻: '+q.mean+'<br>글자대로 풀면: '+q.literal,round===set.length-1,()=>{
      if(++round===set.length) finish('의뢰 해결 · '+score+'점','글자마다 뜻을 새긴 다음, 그 말이 빗대어 가리키는 속뜻을 찾으면 처음 보는 성어도 풀 수 있습니다.');
      else begin();
    });
  });
}
