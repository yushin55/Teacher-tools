// 분류기를 가르쳐라: AI 에게 내릴 분류 명령을 고쳐 가며 정확한 기준을 찾는다.
//   라운드마다 허술한 명령이 먼저 들어 있다. 연습 자료로 어디서 틀리는지 보고 고친 뒤, 처음 보는 자료 10개로 시험한다.
// ---- 라운드 ----
// 조건: [표시, 그렇다, 아니다, 있음·맞음 버튼, 카드에 적는 말]. 뒤에 고·거나·(으)면이 붙는다. 여섯째 칸이 있으면 AI 가 알아듣지 못하는 말
const C={
  black:['검은색','검은색이','검은색이 아니',1,'검은색'],long:['모양이 길쭉함','길쭉하','길쭉하지 않',1,'길쭉함'],
  eye:['눈','눈이 있','눈이 없',0,'눈'],fin:['지느러미','지느러미가 있','지느러미가 없',0,'지느러미'],text:['글자나 상표','글자가 있','글자가 없',0,'글자'],
  clear:['투명함','투명하','투명하지 않',1,'투명'],soft:['누르면 찌그러짐','누르면 찌그러지','눌러도 찌그러지지 않',1,'찌그러짐'],metal:['금속처럼 반짝임','금속처럼 반짝이','금속처럼 반짝이지 않',1,'금속 광택'],
  free:['‘무료’라는 말','‘무료’라는 말이 있','‘무료’라는 말이 없',0,'무료'],link:['링크','링크가 있','링크가 없',0,'링크'],stranger:['모르는 번호','모르는 번호이','모르는 번호가 아니',1,'모르는 번호'],
  ask:['돈이나 비밀번호 요구','돈이나 비밀번호를 달라고 하','돈이나 비밀번호를 달라고 하지 않',1,'돈·비밀번호 요구'],bang:['느낌표가 여러 개','느낌표가 여러 개이','느낌표가 여러 개가 아니',1,'느낌표 여러 개'],
  move:['스스로 움직임','스스로 움직이','스스로 움직이지 않',1,'움직임'],seam:['이음매나 나사','이음매가 있','이음매가 없',0,'이음매'],
  dirty:['지저분해 보임','지저분해 보이','지저분해 보이지 않',1,'','지저분하다'],odd:['이상하게 생김','이상하게 생겼','이상하게 생기지 않았',1,'','이상하다'],risky:['수상한 느낌','수상한 느낌이','수상한 느낌이 아니',1,'','수상하다'],
};
// 자료: [이름, 그림 이름(art/teach, 문자는 내용), 특징, 1이면 첫째 이름표]
const TASKS=[
  {goal:'바다 청소 로봇이 쓰레기만 건지게 하세요',names:['쓰레기','물고기'],conds:['black','eye','fin','text','long','dirty'],first:{black:1},best:{fin:0},
    why:'색은 쓰레기와 물고기를 가르는 기준이 아닙니다. 물고기라면 모두 갖고 있는 특징으로 말해야 합니다.',
    train:[['주황 물고기','fishO','eye fin',0],['검은 물고기','fishK','black eye fin',0],['파란 물고기','fishB','eye fin',0],['줄무늬 물고기','fishY','eye fin',0],['검은 봉지','bagK','black',1],['흰 봉지','bagW','',1],['폐타이어','tire','black',1],['물병','bottle','long text',1]],
    test:[['검은 장어','eelK','black long eye fin',0],['가오리','ray','eye fin',0],['복어','puffer','eye fin',0],['검은 물고기','fishK','black eye fin',0],['빨간 물고기','fishR','eye fin',0],['곰 인형','doll','eye',1],['음료 캔','can','text',1],['빨대','straw','long',1],['장화','boot','black',1],['투명 봉지','bagC','',1]]},
  {goal:'긴 물고기와 장난감도 헷갈리지 않게 가르치세요',names:['쓰레기','물고기'],conds:['long','eye','fin','text','black','odd'],first:{long:1},best:{fin:0,text:1},any:true,
    why:'지느러미가 없는 쓰레기도 있고, 물고기 모양을 한 쓰레기도 있습니다. 두 경우를 ‘하나라도 맞으면’으로 묶어야 모두 걸러집니다.',
    train:[['장어','eelG','long eye fin',0],['갈치','eelS','long eye fin',0],['복어','puffer','eye fin',0],['은빛 물고기','fishS','eye fin',0],['빨대','straw','long',1],['밧줄','rope','long',1],['물병','bottle','long text',1],['장난감 물고기','toyfish','eye fin text',1]],
    test:[['곰치','eelK','black long eye fin',0],['가오리','ray','eye fin',0],['주황 물고기','fishO','eye fin',0],['갈치','eelS','long eye fin',0],['과자 봉지','snack','eye fin text',1],['가짜 미끼','lure','long eye fin text',1],['칫솔','brush','long',1],['고무장갑','glove','',1],['곰 인형','doll','eye',1],['음료 캔','can','text',1]]},
  {goal:'분리수거 로봇에게 플라스틱을 가르치세요',names:['플라스틱','그 밖'],conds:['clear','soft','metal','text','black','odd'],first:{clear:1},best:{soft:1,metal:0},
    why:'투명한 유리도 있고 색이 있는 플라스틱도 있습니다. 재질이 드러나는 특징 두 가지를 함께 말해야 합니다.',
    train:[['투명 페트병','bottleC','clear soft',1],['초록 페트병','bottleG','soft',1],['요구르트 컵','yogurt','soft text',1],['샴푸 통','shampoo','soft text',1],['투명 유리병','glassC','clear',0],['초록 유리병','glassG','',0],['알루미늄 캔','canS','soft metal',0],['통조림 캔','tin','metal',0]],
    test:[['갈색 페트병','bottleB','soft',1],['투명 컵','cupC','clear soft',1],['물병','bottle','clear soft text',1],['투명 봉지','bagC','clear soft',1],['검은 봉지','bagK','black soft',1],['유리컵','glassCup','clear',0],['잼 병','jar','clear',0],['갈색 유리병','glassB','',0],['음료 캔','can','soft metal text',0],['초록 캔','canG','soft metal',0]]},
  {goal:'스팸 문자만 골라내게 가르치세요',names:['스팸','보통 문자'],text:true,conds:['free','link','stranger','ask','bang','risky'],first:{free:1},best:{stranger:1,ask:1},
    why:'‘무료’는 급식 이야기에도 나옵니다. 낱말 하나가 아니라 누가 무엇을 요구하는지를 함께 보아야 합니다.',
    train:[['친구','오늘 급식 아이스크림 무료래!!!','free bang',0],['엄마','학원 준비물 값 보내 줄게. 얼마니?','',0],['친구','어제 떡볶이값 3천 원 보내 줘','ask',0],['모르는 번호','택배를 문 앞에 두었습니다.','stranger',0],['모르는 번호','무료 쿠폰 당첨!!! 비밀번호를 넣으세요 [링크]','free link stranger ask bang',1],['모르는 번호','계정이 잠겼습니다. 비밀번호 확인 [링크]','link stranger ask',1],['모르는 번호','나 지금 급해. 돈 좀 보내 줘','stranger ask',1],['담임 선생님','현장 체험 안내문입니다 [링크]','link',0]],
    test:[['도서관','무료 강연에 초대합니다 [링크]','free link stranger',0],['동생','형!!! 내 게임기 어디 있어!!!','bang',0],['친구','단체 티셔츠값 만 원 보내 줘','ask',0],['모르는 번호','주문한 책이 도착했습니다 [링크]','link stranger',0],['모르는 번호','옆 반 민준이야. 숙제가 뭐야?','stranger',0],['모르는 번호','벌금이 있습니다. 오늘까지 보내세요','stranger ask',1],['모르는 번호','무료 게임 머니! 비밀번호만 알려 줘','free stranger ask',1],['모르는 번호','통장 비밀번호를 확인해 주세요 [링크]','link stranger ask',1],['모르는 번호','선물 도착!!! 배송비를 먼저 보내세요','stranger ask bang',1],['모르는 번호','휴대폰이 고장 났어. 돈부터 보내 줘','stranger ask',1]]},
  {goal:'물고기가 아닌 바다 생물도 지키게 가르치세요',names:['쓰레기','바다 생물'],conds:['fin','eye','move','seam','clear','dirty'],first:{fin:0},best:{move:0,seam:1},any:true,
    why:'첫 라운드에서 통하던 ‘지느러미’ 명령이 해파리와 게에게는 통하지 않습니다. 가르는 대상이 달라지면 기준도 다시 세워야 합니다.',
    train:[['해파리','jelly','clear move',0],['꽃게','crab','eye move',0],['문어','octo','eye move',0],['주황 물고기','fishO','eye fin move',0],['투명 봉지','bagC','clear',1],['유리 조각','shard','clear',1],['곰 인형','doll','eye seam',1],['태엽 물고기','windfish','eye fin move seam',1]],
    test:[['불가사리','star','move',0],['바다거북','turtle','eye move',0],['해파리','jelly','clear move',0],['가오리','ray','eye fin move',0],['장어','eelG','eye fin move',0],['장난감 배','boat','move seam',1],['그물','net','',1],['장난감 물고기','toyfish','eye fin seam',1],['물병','bottleC','clear seam',1],['장화','boot','seam',1]]},
];

let index,points,tries,picks,any,to,shown,tested; // shown: 지금 화면의 분류 결과를 만든 명령
const has=(item,k)=>item[2].split(' ').includes(k);
// 뜻이 모호한 말은 AI 가 자료마다 제멋대로 받아들인다 (같은 자료에는 늘 같게)
const guess=(item,k)=>[...item[0]+item[1]+k].reduce((s,c)=>(s*31+c.charCodeAt(0))%997,7)%2===0;
function sorts(item,cmd){
  const list=Object.entries(cmd.picks).map(([k,v])=>(C[k][5]?guess(item,k):has(item,k))===!!v);
  const met=list.length>0&&(cmd.any?list.some(Boolean):list.every(Boolean));
  return (met?cmd.to:1-cmd.to)===1; // true: 첫째 이름표로 분류
}
const wrongs=(items,cmd)=>items.filter(it=>sorts(it,cmd)!==!!it[3]);
const command=()=>({picks:{...picks},any,to});
const ending=(stem,join)=>{
  const batchim=(stem.charCodeAt(stem.length-1)-0xac00)%28>0;
  return stem+(join==='if'?(batchim?'으면':'면'):join);
};
function sentence(cmd){
  const t=TASKS[index],keys=Object.keys(cmd.picks);
  if(!keys.length)return '조건을 골라 명령을 만드세요.';
  const words=keys.map((k,i)=>{const w=ending(C[k][cmd.picks[k]?1:2],i===keys.length-1?'if':cmd.any?'거나':'고');return C[k][5]?'<em>'+w+'</em>':'<b>'+w+'</b>';});
  return words.join(' ')+' '+roTo(t.names[1-cmd.to])+' 분류해. 나머지는 '+t.names[cmd.to]+'.';
}
const eunNeun=name=>name+((name.charCodeAt(name.length-1)-0xac00)%28>0?'은':'는');
const roTo=name=>{const r=(name.charCodeAt(name.length-1)-0xac00)%28;return name+(r===0||r===8?'로':'으로');};

function start(){index=points=0;begin();}
function begin(){
  const t=TASKS[index];
  tries=3;picks={...t.first};any=false;to=1;tested=false;
  t.train=shuffle(t.train);t.test=shuffle(t.test);
  shown=command();
  board(scene.view(t),progress(index,TASKS.length,points)); scene.sync('begin');
}
// AI 가 왜 틀렸는지 스스로 말한다
function speech(items,cmd){
  const t=TASKS[index],bad=wrongs(items,cmd),vague=Object.keys(cmd.picks).find(k=>C[k][5]);
  if(vague)return '‘'+C[vague][5]+'’가 정확히 무슨 뜻인지 몰라서 제 마음대로 골랐어요.';
  if(!bad.length)return items===t.test?'처음 보는 자료도 모두 맞혔어요!':'연습 자료를 모두 맞혔어요. 처음 보는 자료도 맞힐 수 있을까요?';
  const it=bad.find(x=>(sorts(x,cmd)?1:0)===cmd.to)||bad[0],name=t.text?'‘'+it[1].slice(0,14)+(it[1].length>14?'…':'')+'’ 문자':it[0];
  const met=(sorts(it,cmd)?1:0)===cmd.to,k=Object.keys(cmd.picks).find(x=>has(it,x)===!!cmd.picks[x]);
  const put=roTo(t.names[sorts(it,cmd)?0:1]);
  const label=t.names[1-cmd.to],rago=(label.charCodeAt(label.length-1)-0xac00)%28>0?'이라고':'라고';
  return met?'‘'+ending(C[k][cmd.picks[k]?1:2],'if').replace(/[‘’]/g,'')+' '+label+'’'+rago+' 배워서 '+name+'도 '+put+' 보냈어요.':eunNeun(name)+' 배운 조건에 안 맞아서 '+put+' 보냈어요.';
}
// 조건은 세 개까지. 고른 것을 다시 누르면 빠집니다
function setCond(k,v){ if(picks[k]===v)delete picks[k];else if(picks[k]!==undefined||Object.keys(picks).length<3)picks[k]=v; scene.sync('card'); }
function practice(){ tries--;shown=command();scene.sync('sort'); }
function exam(){
  const t=TASKS[index];
  shown=command();tested=true;
  const bad=wrongs(t.test,shown),gain=t.test.length-bad.length;
  scene.sync('sort');
  // 새 자료를 어떻게 나눴는지 잠깐 보고 나서 결과로
  after(2600,()=>{
    points+=gain; hud(progress(index,TASKS.length,points));
    verdict=gain>=9?'right':gain?'partial':'wrong';
    solution={answer:sentence({picks:t.best,any:!!t.any,to:1}).replace(/<[^>]+>/g,''),steps:t.why+(bad.length?'<br>이번 명령이 틀린 자료: '+bad.map(it=>t.text?'‘'+it[1]+'’':it[0]).join(', '):'')};
    outcome('+'+gain+'점 · 시험 자료 '+t.test.length+'개 '+(bad.length?'가운데 '+gain+'개를':'모두')+' 맞게 분류했습니다.<br>'+t.why,index===TASKS.length-1,()=>{
      if(++index===TASKS.length)finish('AI 학습 완료 · '+points+' / '+TASKS.length*10+'점',meta.guide);
      else begin();
    });
  });
}
