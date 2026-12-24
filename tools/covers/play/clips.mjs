// 게임 소개 영상에 쓰는 실제 플레이. 동작 하나가 frontend/src/arena/rulesScripts.js 의 play 장면 자막 한 줄과 짝입니다.
//   tap 누르기 · point 가리키기 · write 낱말 적기 · txt 글자로 찾기 · d('pick',3) 은 [data-pick="3"]
//   문제가 고정되어 있으므로(seed) 게임 규칙이나 문제를 바꾸면 자막도 함께 확인하세요.
const go = (s, wait = 700) => ({ js: s, wait });
export default {
  vault: { seed: 1, beats: [
    go(`await point(txt('세 수의 합'));await sleep(500);await point(txt('색'));await sleep(400);await point(txt('도형'))`),
    go(`for(const i of [0,2,3]){await point(d('option',i));await sleep(200)}`),
    go(`for(const i of [0,2,3]){await tap(d('option',i));await sleep(350)}`),
    go(`await tap('#commit');away()`, 3600),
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
};
