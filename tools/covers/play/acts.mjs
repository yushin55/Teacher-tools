// 게임별 표지: 그 게임의 핵심 순간을 만드는 동작과, 화면(1440×900)에서 담을 자리 rect [왼쪽, 위, 너비] (비율은 16:10 고정).
//   목록 카드는 표지 아래쪽 40%쯤에 제목이 겹치므로, 중요한 것은 위쪽에 오게 잡습니다.
//   동작에서 쓰는 이름(tap, d, write …)은 stage.mjs 에 있습니다.
const picks = (name, list) => `for(const i of [${list}]){await tap(d('${name}',i));await sleep(250)}`;
export default {
  vault: { act: picks('option', [0, 2, 3]) + `await tap('#commit')`, wait: 2600, rect: [250, 62, 1000] },
  case: { act: picks('ask', [1, 3, 2]) + `await tap(d('option',1))`, rect: [140, 110, 900] },
  market: { act: `await tap(d('option',1));await tap('#commit')`, wait: 3200, rect: [120, 90, 1000] },
  relay: { act: `await tap(d('option',3));await tap('#commit')`, wait: 3200, rect: [60, 105, 900] },
  signal: { act: picks('clue', [0, 1]) + `await tap(d('num',5))`, wait: 1500, rect: [560, 40, 860] },
  press: { seed: 2, act: picks('pick', [0, 1, 2, 3]) + `await tap('#check')`, wait: 3200, rect: [560, 85, 860] },
  lab: { act: `await tap(d('test',2));await sleep(1900);await tap(d('test',3))`, wait: 2000, rect: [130, 100, 1000] },
  council: { act: picks('project', [0, 3, 5]) + picks('vote', [0, 1]), rect: [110, 165, 1000] },
  orbit: { act: `await tap(d('route',2))`, wait: 700, rect: [560, 150, 800] },
  coast: { act: `await tap('#choose');for(const n of [3,2,3]){await tap('#ready');await sleep(300);await tap(d('catch',n));await sleep(1100)}await tap('#reveal')`, wait: 2600, rect: [180, 168, 1000] },
  drawer: { act: picks('pick', [3, 4]), rect: [130, 105, 1000] },
  words: { act: `document.getElementById('skip').click();await sleep(1200);` + picks('pick', [3, 4, 6]) + `await tap('#commit')`, wait: 3000, rect: [130, 90, 1200] },
  forge: { seed: 2, act: picks('pick', [2, 5, 0, 8, 3]), rect: [110, 60, 1160] },
  robot: { seed: 2, act: picks('pick', [4, 5, 6]), rect: [130, 80, 900] },
  atoll: { act: `await tap('#hint');await sleep(500);await tap(d('pick',3))`, rect: [120, 110, 900] },
  booth: { act: `await tap(d('teams',4));await sleep(400);await tap('#go');for(const i of [4,4,2,3]){await tap('#ready');await sleep(200);await tap(d('pick',i));await sleep(300)}await tap('#reveal')`, wait: 3500, rect: [440, 60, 950] },
  marble: { seed: 2, act: `await tap(d('pick',3))`, rect: [150, 95, 1000] },
  chain: { act: `document.querySelector(d('teams',3)).click();const l=[...basic.keys()].filter(w=>w.length>=4&&w.length<=6&&'adeghklmnprstw'.includes(w.slice(-1))),old=Math.random;Math.random=()=>(l.indexOf('apple')+.5)/l.length;document.getElementById('go').click();Math.random=old;await sleep(400);for(const w of ['elephant','tiger','rabbit','table']){document.getElementById('word').value=w;document.getElementById('form').requestSubmit();await sleep(900)}`, wait: 900, rect: [100, 0, 1000] },
  rhythm: { act: `mode='tap';begin();index=2;rounds[2]={kind:'hole',meter:4,bars:[beats('q ee r q')],hide:[[0,1],[0,2]],why:''};begin();heard=true;points=17;draw();$('pad').remove();$('say').innerHTML='👏 지금 손뼉!';document.querySelector('[data-cell="0-1"]').classList.add('is-now')`, rect: [220, 50, 1000] },
  teach: { act: `document.querySelectorAll('.tc-rows,.tc-join,.tc-go').forEach(e=>e.remove());document.querySelector('.tc').prepend(document.querySelector('.tc-panel'));await sleep(800)`, rect: [100, 30, 1240] },
  riddle: { act: picks('ask', [1, 2]) + picks('cross', [0, 1, 2, 4]) + `await tap(d('option',3))`, rect: [100, 30, 1240] },
  choice: { act: `await tap(d('option',0));const w=el('#why');w.value='관군이 무너져 고향이 위험하다. 마을 사람들이 나를 따르고 산길을 잘 아니 의병을 모아 지킨다.';w.dispatchEvent(new Event('input'))`, rect: [100, 30, 1240] },
};
