// 안개 속 구슬: 검은 벨벳 위에 번호와 색이 다른 유리구슬 열두 개를 번호대로 늘어놓았습니다. 조건에 맞지 않는 구슬이 안개에 묻히면, 남은 구슬만으로 분수를 셉니다.
css(`
:root{--bg:#050507;--light:#2b2f3c;--lx:28%;--ly:46%;--key:#dfe7f5;--field:#0d0e13;--go:#eef2fa;--go-ink:#0b0d12;--pick:#eef2fa;--pick-ink:#0b0d12;--light-ok:#1f4a38}
/* 검은 벨벳 위의 유리구슬. 공개하면 차가운 안개가 판을 쓸고 지나갑니다 */
.mb::before{content:"";position:absolute;left:calc((100vw - var(--u)*100)/-2);width:calc((100vw - var(--u)*100)/2 + var(--u)*53);top:-60vh;bottom:-60vh;z-index:-2;background:linear-gradient(#0000 60vh,#ffffff40 0 calc(100% - 60vh),#0000 0) 100% 0/1px 100% no-repeat,radial-gradient(ellipse 34vw 46vh at 56% 50%,#23262f,#0000)}
.mb::after{content:"";position:absolute;left:-50vw;width:60vw;top:-60vh;bottom:-60vh;z-index:5;pointer-events:none;opacity:0;background:radial-gradient(ellipse 22vw 34vh at 50% 46%,#dfe8f5d9,#0000),radial-gradient(ellipse 26vw 30vh at 40% 62%,#b9c6d8b3,#0000)}
.mb.is-fog::after{animation:mb-fog 1.25s ease-in-out}@keyframes mb-fog{0%{opacity:0;transform:none}45%{opacity:1}100%{opacity:0;transform:translateX(75vw)}}
.mb-balls{position:absolute;left:0;top:calc(var(--u)*.6);width:calc(var(--u)*50);display:grid;grid-template-columns:repeat(4,1fr);gap:calc(var(--u)*1.5) calc(var(--u)*1.6)}
.mb-ball{position:relative;display:grid;place-items:center;padding-top:.12em;height:calc(var(--u)*11.2);width:calc(var(--u)*11.2);border-radius:50%;color:#fff;font:800 calc(var(--u)*5.2)/1 var(--sign);text-shadow:0 calc(var(--u)*.15) calc(var(--u)*.5) #0009;background:radial-gradient(circle at 50% 92%,#ffffff73,#0000 34%),radial-gradient(circle at 34% 28%,color-mix(in srgb,var(--c),#fff 45%),var(--c) 42%,color-mix(in srgb,var(--c),#000 62%) 84%,color-mix(in srgb,var(--c),#000 40%));box-shadow:0 calc(var(--u)*1.1) calc(var(--u)*1.6) #000c,0 calc(var(--u)*1.2) calc(var(--u)*3) color-mix(in srgb,var(--c),#0000 60%);transition:opacity .7s,filter .7s,box-shadow .5s}
.mb-ball::before{content:"";position:absolute;left:20%;top:9%;width:34%;height:19%;border-radius:50%;background:linear-gradient(#fffd,#fff0);transform:rotate(-24deg)}
.mb-ball.is-y{color:#2a1a00;text-shadow:none}.mb-ball.is-out{opacity:.3;filter:grayscale(1) brightness(.75) blur(1.5px)}
.mb-ball.is-hit{box-shadow:0 0 0 calc(var(--u)*.5) #050507,0 0 0 calc(var(--u)*1) var(--ok),0 0 calc(var(--u)*3) var(--ok)}
.mb-list{position:absolute;left:calc(var(--u)*57);right:0;top:calc(var(--u)*.4);height:calc(var(--u)*36);display:grid;grid-auto-rows:1fr;border-top:1px solid #ffffff59}
.mb-row{display:grid;grid-template-columns:calc(var(--u)*4) minmax(0,1fr) calc(var(--u)*8);align-items:center;min-height:0;padding:0 calc(var(--u)*1);border:0;border-bottom:1px solid #ffffff59;background:none;font-size:calc(var(--u)*2.7);font-weight:700;text-align:left}
.mb-row:hover:not(:disabled){background:#ffffff14}
.mb-row i{font:700 1em/1 var(--sign);padding-top:.12em;opacity:.65}
.mb-frac{display:none;justify-self:end;text-align:center;font:800 calc(var(--u)*3)/1.15 var(--sign)}.mb-frac u{display:block;padding-top:.1em;text-decoration:none}.mb-frac u:first-child{border-bottom:3px solid}
.is-clear .mb-frac{display:block}.mb-row.is-right,.mb-row.is-right:hover:not(:disabled){color:#fff;background:#1c7a4a}
@media(max-width:700px){.mb::before,.mb::after{display:none}#stage .play .mb-balls{gap:10px}.mb-ball{width:76px;height:76px;font-size:30px}.mb-row{min-height:64px;grid-template-columns:30px 1fr 50px;font-size:18px}.mb-frac{font-size:19px}}
`);
const MB_TEST=[['빨강',(n,c)=>c===0],['파랑',(n,c)=>c===1],['노랑',(n,c)=>c===2],['짝수',n=>n%2===0],['홀수',n=>n%2===1],['3의 배수',n=>n%3===0],['소수',n=>[2,3,5,7,11].includes(n)],['7 이상',n=>n>=7],['4 이하',n=>n<=4]];
const mbFits=(text,[n,c])=>{const rule=MB_TEST.find(([name])=>text.includes(name));return !rule||rule[1](n,c);};
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.ask','구슬 하나를 꺼냈지만 보이지 않습니다. 아는 것은 <mark>이 조건</mark>뿐입니다'],
    ['.mb-balls','조건에 <mark>맞는 구슬만</mark> 세어 보세요. 꺼낸 구슬은 그중 하나입니다'],
    ['.mb-list','그 구슬들에 <mark>가장 많이 맞는 설명</mark>을 고르세요'],
  ],
  prop:()=>art(260,170,'<defs>'+[['a','#d8301c','#ff9a86','#4a0d06'],['b','#1f66d8','#8fb8ff','#071e4a'],['c','#f5b916','#ffe9a0','#6b4a00']].map(([id,c,l,d])=>`<radialGradient id="mb${id}" cx=".34" cy=".28" r=".8"><stop stop-color="${l}"/><stop offset=".42" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></radialGradient>`).join('')+'</defs>'+[[62,104,46,'b'],[200,108,42,'c'],[130,84,60,'a']].map(([x,y,r,id])=>`<ellipse cx="${x}" cy="${y+r}" rx="${r*.8}" ry="${r*.16}" fill="#000" opacity=".6"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#mb${id})"/><ellipse cx="${x-r*.3}" cy="${y-r*.55}" rx="${r*.32}" ry="${r*.17}" fill="#fff" opacity=".75" transform="rotate(-24 ${x-r*.3} ${y-r*.55})"/><path d="M${x-r*.5} ${y+r*.72}A${r*.9} ${r*.9} 0 0 0 ${x+r*.5} ${y+r*.72}" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="${r*.09}" stroke-linecap="round"/>`).join('')+'<text x="130" y="104" text-anchor="middle" style="font:800 54px var(--sign)" fill="#fff">7</text>'),
  view(){
    const [fact,...ask]=r.prompt.split(/(?<=\.)\s+/); // "꺼낸 구슬은 번호가 소수입니다. 가장 그럴듯한 설명은?"
    return playfield('mb',{ask:escapeText(fact).replace(/^(꺼낸 구슬은 )(.+?)(입니다\.)$/,'$1<mark>$2</mark>$3')+' '+escapeText(ask.join(' ')),go:goButton('이 설명으로 확인하기','commit','설명 하나를 골라 주세요')},
      `<div class="mb-balls">${r.marbles.map(([n,c])=>`<i class="mb-ball${c===2?' is-y':''}" role="img" aria-label="${['빨강','파랑','노랑'][c]} ${n}" style="--c:${['#d8301c','#1f66d8','#f5b916'][c]};font-style:normal">${n}</i>`).join('')}</div>
      <div class="mb-list">${r.options.map((v,i)=>{const [a,b]=r.fractions[i].split('/');return `<button class="mb-row" data-pick="${i}"><i>${'ABCD'[i]}</i><span>${escapeText(v)}</span><span class="mb-frac" aria-hidden="true"><u>${a}</u><u>${b}</u></span></button>`;}).join('')}</div>`);
  },
  sync(last){
    const fact=r.prompt.split(/(?<=\.)\s+/)[0], n=r.marbles.filter(m=>mbFits(fact,m)).length;
    tell(picks.length?'조건에 맞는 구슬 '+n+'개 가운데 몇 개가 이 설명에 맞나요?':'조건에 맞는 구슬만 남긴다면, 그중 가장 많은 구슬에 맞는 설명은 무엇일까요?');
    if(last!==undefined)sound((noise,tone)=>{tone(0,.5,'sine',523,523,.1);tone(.08,.6,'sine',784,784,.08);});
  },
  play(gain,done){
    const fact=r.prompt.split(/(?<=\.)\s+/)[0], best=r.options[r.answer[0]];
    tell('조건에 맞지 않는 구슬이 안개에 묻힙니다');
    sound((noise,tone)=>{noise(0,1,'bandpass',1400,300,.22);gain>0?chime(tone,1.3):buzz(tone,1.3);});
    stage.querySelector('.mb').classList.add('is-fog');
    after(450,()=>stage.querySelectorAll('.mb-ball').forEach((b,i)=>b.classList.toggle('is-out',!mbFits(fact,r.marbles[i]))));
    after(1250,()=>{stage.querySelector('.mb').classList.add('is-clear');stage.querySelectorAll('.mb-ball').forEach((b,i)=>b.classList.toggle('is-hit',mbFits(fact,r.marbles[i])&&mbFits(best,r.marbles[i])));stage.querySelectorAll('[data-pick]').forEach((b,i)=>b.classList.toggle('is-right',r.answer.includes(i)));tell('남은 구슬 가운데 초록 테를 두른 구슬이 정답에 맞는 구슬입니다');});
    after(2300,done);
  },
};
