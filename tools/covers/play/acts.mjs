// 게임별로 '핵심 장면'을 만드는 동작. 각 값은 페이지 안에서 실행됩니다.
const P = `
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const btns=()=>[...document.querySelectorAll('#stage button')].filter(b=>!b.disabled);
const opts=()=>btns().filter(b=>!b.classList.contains('primary')&&!b.id);
const pick=async(...ix)=>{for(const i of ix){const o=opts();if(o[i]){o[i].click();await sleep(150);}}};
const text=async t=>{const b=btns().find(b=>b.textContent.includes(t));if(b){b.click();await sleep(200);}return !!b;};
const id=async i=>{const b=document.getElementById(i);if(b){b.click();await sleep(200);}};
`;
const a = (s) => P + s;
export default {
  vault: a(`await pick(1);await pick(3);await pick(5);`),
  atoll: a(`await id('hint');await pick(12);`),
  booth: a(`await text('4모둠');await sleep(300);`),
  case: a(`await pick(0);await pick(2);await pick(6);`),
  choice: a(`document.querySelector('[data-option="0"]').click();await sleep(150);const t=document.getElementById('why');t.value='관군이 무너져 고향이 위험하다. 마을 사람들이 나를 따르고 산길을 잘 아니 의병을 모아 지킨다.';t.dispatchEvent(new Event('input'));`),
  riddle: a(`const q=i=>document.querySelector('[data-ask="'+i+'"]').click();q(1);await sleep(150);q(2);await sleep(150);
    for(const i of [0,1,2,4])document.querySelector('[data-cross="'+i+'"]').click(),await sleep(80);document.querySelector('[data-option="3"]').click();`),
  chain: a(`await text('3모둠');await id('go');await sleep(300);
    for(let k=0;k<5;k++){const l=document.querySelector('.letter').textContent;const w=[...basic.keys()].find(w=>w[0]===l&&w.length>=4&&!used.has(w));if(!w)break;
      document.getElementById('word').value=w;document.getElementById('form').requestSubmit();await sleep(400);}
    const l=document.querySelector('.letter').textContent;document.getElementById('word').value=l;`),
  rhythm: a(`mode='tap';begin();index=2;rounds[2]=makeRounds()[2];while(rounds[2].bars[0].join()!=='q,ee,r,q')rounds[2]=makeRounds()[2];
    begin();heard=true;points=17;draw();$('pad').remove();$('say').innerHTML='👏 지금 손뼉!';document.querySelector('[data-cell="0-1"]').classList.add('is-now');`),
  teach: a(`document.querySelectorAll('.tc-rows,.tc-join,.tc-go').forEach(e=>e.remove());document.querySelector('.tc').prepend(document.querySelector('.tc-panel'));await sleep(800);`),
  coast: a(``),
  council: a(`await pick(0);await pick(5);`),
  drawer: a(`await pick(1);await pick(3);`),
  forge: a(`await pick(0);await pick(5);await pick(1);`),
  lab: a(`await pick(0);await sleep(200);await pick(2);await sleep(200);`),
  marble: a(`await pick(13);`),
  market: a(`await pick(1);`),
  orbit: a(``),
  press: a(`await pick(2);await pick(0);`),
  relay: a(`await pick(2);`),
  robot: a(`await pick(0);await pick(1);`),
  signal: a(`await pick(0);await sleep(200);await pick(3);await pick(4);`),
  words: a(`await id('skip');await sleep(400);await pick(0);await pick(2);`),
};
