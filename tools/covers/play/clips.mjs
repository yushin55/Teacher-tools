// 게임 소개 영상에 쓰는 실제 플레이. 동작 하나가 frontend/src/arena/rulesScripts.js 의 play 장면 자막 한 줄과 짝입니다.
//   tap 누르기 · point 가리키기 · write 낱말 적기 · txt 글자로 찾기 · d('pick',3) 은 [data-pick="3"]
//   문제가 고정되어 있으므로(seed) 게임 규칙이나 문제를 바꾸면 자막도 함께 확인하세요.
const go = (s, wait = 700) => ({ js: s, wait });
export default {
  vault: { seed: 1, beats: [
    go(`await point(txt('세 수의 합'));await sleep(500);await point(txt('색'));await sleep(400);await point(txt('도형'))`),
    go(`for(const i of [0,2,3]){await point(d('option',i));await sleep(200)}`),
    go(`for(const i of [0,2,3]){await tap(d('option',i));await sleep(450)}`),
    go(`await tap('#commit');away()`, 6200),
  ] },
  case: { seed: 1, beats: [
    go(`await point(txt('창문은 잠겨'))`, 1500),
    go(`await tap(d('ask',1))`, 1300),
    go(`await tap(d('ask',3));await sleep(700);await tap(d('ask',2))`, 1000),
    go(`await tap(d('option',1))`, 900),
    go(`await tap('#commit');away()`, 3600),
  ] },
  market: { seed: 1, beats: [
    go(`await point(txt('연속 폭우'))`, 1500),
    go(`for(const i of [0,1,2]){await point(d('option',i));await sleep(350)}`),
    go(`await tap(d('option',1));await sleep(900);await point(d('option',3))`, 900),
    go(`await tap('#commit');away()`, 4200),
  ] },
  relay: { seed: 1, beats: [
    go(``, 1900),
    go(`for(const t of ['두 수의 합은','두 수의 차는','파란 열쇠가 더']){await point(txt(t));await sleep(450)}`),
    go(`await point(d('option',2));await sleep(500);await point(d('option',3))`, 900),
    go(`await tap(d('option',3));await sleep(700);await tap('#commit');away()`, 300),
    go(``, 3600),
  ] },
  signal: { seed: 1, beats: [
    go(``, 1900),
    go(`await tap(d('clue',0))`, 1500),
    go(`await tap(d('clue',1))`, 1500),
    go(`await tap(d('clue',2))`, 1500),
    go(`await tap(d('num',5));away()`, 3400),
  ] },
  press: { seed: 2, beats: [
    go(`await point(d('pick',1));await sleep(300);await point(d('pick',2))`, 900),
    go(`await point(d('pick',0));await sleep(400);await tap(d('pick',0))`, 1100),
    go(`await tap(d('pick',1));await sleep(700);await tap(d('pick',2))`, 1000),
    go(`await tap(d('pick',3));await sleep(800);await tap('#check');away()`, 300),
    go(``, 3800),
  ] },
  lab: { seed: 1, beats: [
    go(``, 1900),
    go(`await tap(d('test',2))`, 2300),
    go(`await tap(d('test',3))`, 2300),
    go(`await tap(d('test',5))`, 2300),
    go(`await tap(d('answer',2));away()`, 3400),
  ] },
  council: { seed: 1, beats: [
    go(`for(const t of ['교통 위원회','환경 위원회','복지 위원회']){await point(txt(t));await sleep(300)}`),
    go(`await tap(d('project',0))`, 1500),
    go(`await tap(d('project',3));await sleep(800);await tap(d('project',5))`, 1200),
    go(`for(const i of [0,1,2]){await tap(d('vote',i));await sleep(250)}`),
    go(`await tap('#pass');away()`, 3800),
  ] },
  orbit: { seed: 1, beats: [
    go(`for(const i of [0,1,2]){await point(d('route',i));await sleep(300)}`),
    go(`await point(txt('보상 40'));await sleep(500);await point(txt('연료비 5'))`, 900),
    go(`await point(txt('보상 16'));await sleep(500);await point(txt('연료비 4'))`, 900),
    go(`await tap(d('route',2));away()`, 1200),
    go(``, 3800),
  ] },
  coast: { seed: 1, beats: [
    go(``, 2200),
    go(`await tap('#choose');await sleep(500);await tap('#ready');await sleep(600);for(const i of [1,3,5]){await point(d('catch',i));await sleep(200)}`),
    go(`await tap(d('catch',3));await sleep(1200);for(const n of [2,3]){await tap('#ready');await sleep(350);await tap(d('catch',n));await sleep(900)}`, 300),
    go(`await tap('#reveal');away()`, 5200),
  ] },
  drawer: { seed: 1, beats: [
    go(`await point(txt('서랍 안'));await sleep(700);await point(txt('서랍 밖'))`, 900),
    go(`await point(txt('다리가 4개다'))`, 1500),
    go(`for(const i of [3,4]){await tap(d('pick',i));await sleep(500)}`),
    go(`await tap('#commit');away()`, 3600),
  ] },
  words: { seed: 1, beats: [
    go(``, 2200),
    go(`for(const i of [3,4,6]){await point(txt(['rice','cheese','bread'][[3,4,6].indexOf(i)]));await sleep(350)}away()`),
    go(`document.getElementById('skip').click()`, 2200),
    go(`for(const i of [3,4,6]){await tap(d('pick',i));await sleep(350)}`),
    go(`await tap('#commit');away()`, 3400),
  ] },
  forge: { seed: 2, beats: [
    go(`await point(txt('주문받은 수'))`, 1500),
    go(`for(const i of [2,5,0]){await tap(d('pick',i));await sleep(400)}`),
    go(`for(const i of [8,3]){await tap(d('pick',i));await sleep(500)}`, 900),
    go(`await tap('#commit');away()`, 3600),
  ] },
  robot: { seed: 2, beats: [
    go(`await point(txt('공사 중'))`, 1500),
    go(`for(const i of [0,1,2]){await point(d('pick',i));await sleep(400)}`),
    go(`for(const i of [4,5,6,7,3]){await tap(d('pick',i));await sleep(200)}`),
    go(`await tap('#commit');away()`, 5200),
  ] },
  atoll: { seed: 1, beats: [
    go(`await point(d('pick',6))`, 1500),
    go(`await point(txt('에서 3칸'));await sleep(500);await point(d('pick',6));await sleep(300);await point(d('pick',3))`, 700),
    go(`await tap('#hint');await sleep(700);await point(d('pick',3));await sleep(400);await point(d('pick',9))`, 600),
    go(`await tap('#hint');await sleep(900);await tap(d('pick',3))`, 900),
    go(`await tap('#commit');away()`, 3600),
  ] },
  booth: { seed: 1, beats: [
    go(`await tap(d('teams',4))`, 1500),
    go(`await tap('#go');await sleep(500);await tap('#ready');await sleep(500);await point(d('pick',4))`, 900),
    go(`await tap(d('pick',4));for(const i of [4,2,3]){await sleep(500);await tap('#ready');await sleep(300);await tap(d('pick',i))}`, 500),
    go(`await tap('#reveal');away()`, 5200),
  ] },
  marble: { seed: 2, beats: [
    go(`await point(txt('꺼낸 구슬은'))`, 1500),
    go(``, 1800),
    go(`await point(d('pick',0));await sleep(400);await point(d('pick',1));await sleep(400);await tap(d('pick',3))`),
    go(`await tap('#commit');away()`, 3800),
  ] },
  chain: { seed: 1, beats: [
    // 출발 낱말을 apple 로 고정
    go(`document.querySelector(d('teams',3)).click();const l=[...basic.keys()].filter(w=>w.length>=4&&w.length<=6&&'adeghklmnprstw'.includes(w.slice(-1))),old=Math.random;Math.random=()=>(l.indexOf('apple')+.5)/l.length;document.getElementById('go').click();Math.random=old;await sleep(900);await point(txt('apple'))`, 1200),
    go(`await write('elephant');await tap('#form button')`, 2000),
    go(`for(const w of ['tiger','rabbit']){await write(w);await tap('#form button');await sleep(1500)}`, 200),
    go(`await write('tabel');await tap('#form button');await sleep(1600);await write('table');await tap('#form button')`, 1600),
    go(`await tap('#hint');away()`, 2200),
  ] },
  // 화면 하나로 하는 게임. 문제를 고정하고 버튼(마이크 없이)으로 진행합니다
  rhythm: { seed: 1, beats: [
    go(`await point('#mic');await sleep(900);await tap('#tap');rounds[0]={kind:'hole',meter:4,bars:[beats('q ee r q')],hide:[[0,1]],why:'들려준 리듬에서 2번째 박만 비어 있었습니다.'};begin()`, 900),
    go(`await tap('#listen');away();for(let n=0;n<300&&el('#clap').disabled;n++)await sleep(20)`, 300),
    go(`await tap('#clap');await point('#pad')`, 2400),
    go(`const pad=el('#pad'),hit=()=>{pad.dispatchEvent(new PointerEvent('pointerdown'));const h=hand();h.classList.remove('hit');void h.offsetWidth;h.classList.add('hit')};
      for(let n=0;n<400&&!el('.is-hole.is-now');n++)await sleep(8);hit();await sleep(375);hit()`, 4800),
    go(`el('#next').click();away();rounds[1]={kind:'next',meter:4,bars:['q q ee q','ee r q r','q q ee q','ee r q r'].map(beats),hide:[[3,0],[3,1],[3,2],[3,3]],why:rounds[1].why};begin();await sleep(700);for(const i of [1,2,3,4]){await point('.rh-bar:nth-of-type('+(i+1)+')');await sleep(300)}`, 900),
    go(`heard=true;draw();await tap('#clap');await sleep(900);stopPlay();const {cells}=timeline(rounds[1]);check(cells.filter(c=>c.hide).flatMap(c=>HITS[c.k].map(h=>c.at+h*BEAT)));away()`, 3600),
  ] },
  teach: { seed: 1, beats: [
    go(`await point('#order')`, 2400),
    go(`await point(txt('검은 물고기'));await sleep(900);await point(txt('흰 봉지'))`, 1400),
    go(`const c=(k,v)=>'[data-cond="'+k+'"][data-value="'+v+'"]';await tap(c('black',1));await sleep(500);await tap(c('fin',0))`, 1300),
    go(`await tap('#teach');away()`, 2800),
    go(`await tap('#exam');away()`, 4600),
  ] },
  riddle: { seed: 1, beats: [
    go(`await point(txt('물질의 상태 변화'));await sleep(500);for(const i of [0,2,4]){await point(d('option',i));await sleep(150)}`, 500),
    go(`await point(d('ask',1));await sleep(300);await tap(d('ask',1))`, 1500),
    go(`for(const i of [0,1,2,4]){await tap(d('cross',i));await sleep(150)}`),
    go(`await tap(d('ask',2));await sleep(900);await tap(d('cross',5));await sleep(200);await tap(d('option',3))`, 700),
    go(`await tap('#commit');away()`, 3400),
  ] },
  // 판정 문장은 이 답안을 실제 AI(choice.judge)에 물어 받은 것입니다
  choice: { seed: 1, beats: [
    go(`await point('.ch-role b');await sleep(600);await point('.ch-facts')`, 1500),
    go(`await point(d('option',1));await sleep(300);await tap(d('option',0))`, 1300),
    go(`el('#why').scrollIntoView({block:'center'});const w=await point('#why');w.focus({preventScroll:true});for(const c of '관군이 무너져 고향이 위험하다. 마을 사람들이 나를 따르고 산길을 잘 아니 의병을 모아 지킨다.'){w.value+=c;w.dispatchEvent(new Event('input'));await sleep(60)}`),
    go(`const e=await point('#commit');e.click();clearTimeout(waiting);away();await sleep(1600);show({action:'어울림',action_note:'성리학적 의리를 중요하게 여기는 양반 선비로서, 무너진 관군을 대신해 의병을 일으키는 행동은 실제 역사와 교과서 전개에 꼭 맞습니다.',grounds:'충분',grounds_note:'관군의 패배라는 당시 상황과 마을 사람들의 신망, 지리에 밝은 자신의 처지를 정확히 들어서 훌륭한 근거를 썼습니다.',tip:'당시 나라와 임금에 대한 충성심뿐만 아니라 내가 살고 있는 소중한 고향과 백성을 지키겠다는 마음을 함께 떠올리면 더욱 좋습니다.'});el('.ch-judge').scrollIntoView({block:'center'})`, 3200),
    go(`el('.ch-real').scrollIntoView({block:'center',behavior:'smooth'});await sleep(500);await point('.ch-real p')`, 2600),
  ] },
};
