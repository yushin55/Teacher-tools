// 안개 속 구슬: 점술가의 천막. 유리 단지에 든 구슬 열두 개와 네 장의 점괘 카드. 안개를 걷으면 조건에 맞는 구슬만 남습니다.
css(`
.mb{grid-template-columns:47fr 51fr;gap:calc(var(--u)*1.2) calc(var(--u)*2.4);align-items:center}
.mb-ask{grid-column:1/-1;display:flex;align-items:center;justify-content:center;gap:.3em 1em;flex-wrap:wrap;padding:.5em 1.6em;border-radius:14px;background:linear-gradient(#2c1d5ef2,#1a1040f5);box-shadow:inset 0 0 0 2px #c9a4ff99,0 0 40px #9a7bff44;text-align:center}
.mb-ask h2{color:#f4ebff}.mb-ask h2 b{color:#ffe08a}.mb-ask span{color:#cdbdf5;font-weight:800;font-size:max(14px,calc(var(--u)*1.8))}
.mb-jar{position:relative;height:calc(var(--u)*33.5)}
.mb-jar>svg{position:absolute;inset:0;width:100%;height:100%}
.mb-balls{position:absolute;left:15.5%;right:15.5%;top:25%;display:grid;grid-template-columns:repeat(4,1fr);gap:calc(var(--u)*.45) calc(var(--u)*.6);justify-items:center}
.mb-ball{position:relative;display:grid;place-items:center;width:calc(var(--u)*6.8);height:calc(var(--u)*6.8);border-radius:50%;font:900 max(17px,calc(var(--u)*2.7))/1 Pretendard,system-ui,sans-serif;color:#fff;text-shadow:0 1px 3px #0009;box-shadow:inset 0 -.35em .6em #0005,inset 0 .1em .25em #fff8,0 .25em .5em #0007;transition:transform .7s var(--late) cubic-bezier(.5,0,.4,1),opacity .6s var(--late),filter .6s var(--late),box-shadow .4s}
.mb-ball::before{content:'';position:absolute;left:19%;top:12%;width:32%;height:20%;border-radius:50%;background:#fff;opacity:.75;transform:rotate(-24deg)}
.mb-ball.c0{background:radial-gradient(circle at 38% 30%,#f5816f,#d5402c 48%,#8a1c10)}.mb-ball.c1{background:radial-gradient(circle at 38% 30%,#7db8f2,#2f7ad0 48%,#123f80)}.mb-ball.c2{color:#3a2503;text-shadow:0 1px 0 #fff8;background:radial-gradient(circle at 38% 30%,#fff0b0,#f0b52c 55%,#a8700c)}
.mb-ball.is-in{transform:scale(1.07);box-shadow:inset 0 -.35em .6em #0005,inset 0 .1em .25em #fff8,0 0 0 3px #fff,0 0 1.2em #ffe9ad}
.mb-ball.is-out{opacity:.16;filter:grayscale(1);transform:scale(.72)}
.mb-mist{position:absolute;left:-8%;right:-8%;bottom:-6%;height:24%;pointer-events:none;transition:opacity 1.1s,transform 1.4s}
.mb-mist i{position:absolute;bottom:0;width:52%;height:78%;border-radius:50%;background:radial-gradient(ellipse,#e7dcffb8,#b79cff44 48%,#0000 70%);animation:mb-mist 7s ease-in-out infinite alternate}
.mb-mist i:nth-child(2){left:30%;height:96%;animation-duration:9s;animation-direction:alternate-reverse}.mb-mist i:nth-child(3){left:50%;animation-duration:6s}
@keyframes mb-mist{from{transform:translateX(-7%)}to{transform:translateX(9%) scale(1.08)}}
.mb.is-clear .mb-mist{opacity:0;transform:translateY(-30%) scale(1.3)}
.mb-count{position:absolute;left:50%;bottom:1.5%;translate:-50% 0;z-index:2;padding:.15em 1em;border-radius:99px;white-space:nowrap;color:#1b1040;font-weight:900;font-size:max(14px,calc(var(--u)*1.8));background:#ffe9ad;box-shadow:0 0 24px #ffe08a88;opacity:0;transition:opacity .5s 1s}.mb.is-clear .mb-count{opacity:1}
/* 점괘 카드 */
.mb-cards{display:grid;grid-template-columns:1fr 1fr;gap:calc(var(--u)*1.2)}
button.mb-card{position:relative;display:grid;grid-template-columns:calc(var(--u)*7) 1fr;align-items:center;gap:.2em .8em;min-height:calc(var(--u)*13);padding:calc(var(--u)*1.2) calc(var(--u)*1.2);border:0;border-radius:14px;text-align:left;color:#f4ebff;font-size:max(17px,calc(var(--u)*2.3));line-height:1.25;background:radial-gradient(circle at 20% 50%,#5a3fa8,#2c1d5e 70%);box-shadow:inset 0 0 0 2px #ffe08a,inset 0 0 0 6px #2c1d5e,inset 0 0 0 7px #ffe08a66,0 .4em 1em #0009}
button.mb-card:hover:not(:disabled){border:0;transform:translateY(-5px) rotate(-.6deg);box-shadow:inset 0 0 0 2px #ffe08a,inset 0 0 0 6px #2c1d5e,inset 0 0 0 7px #ffe08a66,0 .8em 1.6em #000a,0 0 30px #b79cff99}
button.mb-card:active:not(:disabled){box-shadow:inset 0 0 0 2px #ffe08a,0 .2em .5em #0009}
button.mb-card.active{background:radial-gradient(circle at 20% 50%,#8a5ff0,#4527a0 70%);box-shadow:inset 0 0 0 3px #fff3c4,inset 0 0 0 7px #4527a0,0 0 0 3px #ffe08a,0 0 36px #b79cff}
button.mb-card:disabled{opacity:.66}button.mb-card.active:disabled,button.mb-card.is-right:disabled{opacity:1}
.mb-card svg{width:100%}
.mb-tag{position:absolute;right:.7em;top:.5em;font:900 .82em/1 var(--serif);color:#ffe08a}
.mb-odds{grid-column:1/-1;display:none;align-items:center;gap:.6em;font-size:.82em;font-weight:900;color:#ffe9ad;font-variant-numeric:tabular-nums}
.mb.is-clear .mb-odds{display:flex}
.mb-odds span{flex:1;height:.6em;border-radius:99px;background:#0d0726;overflow:hidden}.mb-odds span i{display:block;height:100%;width:var(--w);border-radius:99px;background:linear-gradient(90deg,#b79cff,#ffe08a);animation:mb-odds .9s .4s ease-out backwards}@keyframes mb-odds{from{width:0}}
button.mb-card.is-right:disabled{color:#1b1040;background:radial-gradient(circle at 20% 50%,#fff6d8,#ffd45e 75%);box-shadow:inset 0 0 0 3px #a8701a,0 0 44px #ffe08a}.mb-card.is-right .mb-tag,.mb-card.is-right .mb-odds{color:#7a4a08}
button.mb-card.is-miss:disabled{box-shadow:inset 0 0 0 4px #ff8a8a,0 0 26px #ff6a7a88}
.mb-go{grid-column:1/-1;justify-self:center;min-width:34%}
@media(max-width:700px){.mb{grid-template-columns:1fr}.mb-jar{height:290px}.mb-ball{width:46px;height:46px}.mb-cards{grid-template-columns:1fr}button.mb-card{grid-template-columns:48px 1fr;min-height:0}}
`);
backdrop(art(1600,900,`
<defs>
  <linearGradient id="mbTent" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#1c1150"/><stop offset=".5" stop-color="#3a2690"/><stop offset="1" stop-color="#160c42"/></linearGradient>
  <pattern id="mbFold" width="134" height="900" patternUnits="userSpaceOnUse"><rect width="134" height="900" fill="url(#mbTent)"/></pattern>
  <radialGradient id="mbGlow"><stop stop-color="#c9a4ff" stop-opacity=".55"/><stop offset="1" stop-color="#c9a4ff" stop-opacity="0"/></radialGradient>
  <linearGradient id="mbGold" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff0b8"/><stop offset=".5" stop-color="#e6b85c"/><stop offset="1" stop-color="#94651c"/></linearGradient>
</defs>
<rect width="1600" height="900" fill="url(#mbFold)"/><rect width="1600" height="900" fill="#080420" opacity=".42"/><circle cx="560" cy="430" r="520" fill="url(#mbGlow)" class="mb-glow"/>
<path d="M0 0H1600V60Q1500 130 1400 60Q1300 130 1200 60Q1100 130 1000 60Q900 130 800 60Q700 130 600 60Q500 130 400 60Q300 130 200 60Q100 130 0 60Z" fill="#2a1a70"/><path d="M0 60Q100 130 200 60Q300 130 400 60Q500 130 600 60Q700 130 800 60Q900 130 1000 60Q1100 130 1200 60Q1300 130 1400 60Q1500 130 1600 60" fill="none" stroke="url(#mbGold)" stroke-width="6"/>
${Array.from({length:44},(_,i)=>{const s=(3+scatter(i+40)*7).toFixed(1);return `<path class="mb-star" style="animation-delay:-${(scatter(i)*4).toFixed(1)}s" transform="translate(${(scatter(i)*1600).toFixed(0)} ${(130+scatter(i+70)*600).toFixed(0)}) scale(${s/10})" d="M0-10 2-2 10 0 2 2 0 10-2 2-10 0-2-2Z" fill="#ffe9ad"/>`;}).join('')}
${[[90,500],[1510,470]].map(([x,y])=>`<g transform="translate(${x} ${y})"><circle r="130" fill="url(#mbGlow)"/><path d="M-20 40H20V150H-20Z" fill="#f4ebda"/><path class="mb-candle" d="M0 34Q-20 8 0-26Q20 8 0 34Z" fill="#ffb84a"/><path d="M-46 150H46L36 172H-36Z" fill="url(#mbGold)"/></g>`).join('')}
<path d="M0 780H1600V900H0Z" fill="#0c062a"/><path d="M0 780H1600" stroke="url(#mbGold)" stroke-width="4"/>`));
css(`.mb-star{animation:mb-star 2.6s ease-in-out infinite alternate}@keyframes mb-star{from{opacity:.15}to{opacity:.9}}.mb-glow{animation:mb-glow 4s ease-in-out infinite alternate}@keyframes mb-glow{from{opacity:.55}}.mb-candle{transform-box:fill-box;transform-origin:50% 100%;animation:mb-candle .6s ease-in-out infinite alternate}@keyframes mb-candle{from{transform:scale(1,.94) skewX(-4deg)}to{transform:scale(.94,1.06) skewX(4deg)}}`);

// 조건이 가리키는 구슬: 공개할 때 남길 것을 정합니다
const MB_TEST=[['빨강',(n,c)=>c===0],['파랑',(n,c)=>c===1],['노랑',(n,c)=>c===2],['짝수',n=>n%2===0],['홀수',n=>n%2===1],['3의 배수',n=>n%3===0],['소수',n=>[2,3,5,7,11].includes(n)],['7 이상',n=>n>=7],['4 이하',n=>n<=4]];
const mbFits=(text,[n,c])=>{const rule=MB_TEST.find(([name])=>text.includes(name));return !rule||rule[1](n,c);};
const MB_JAR=art(520,400,`<ellipse cx="260" cy="382" rx="190" ry="16" fill="#000" opacity=".5"/><path d="M150 40H370V72Q470 104 470 226Q470 360 360 372H160Q50 360 50 226Q50 104 150 72Z" fill="#d9ccff" fill-opacity=".12" stroke="#e7dcff" stroke-opacity=".75" stroke-width="6"/><path d="M84 160Q70 210 82 270" stroke="#fff" stroke-opacity=".6" stroke-width="12" stroke-linecap="round" fill="none"/><path d="M438 170Q450 230 432 300" stroke="#fff" stroke-opacity=".25" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M134 22H386V52H134Z" fill="url(#mbGold)" stroke="#5a3a0c" stroke-width="3"/><circle cx="260" cy="12" r="13" fill="#b79cff" stroke="#5a3a0c" stroke-width="3"/><path d="M176 366H344L372 392H148Z" fill="url(#mbGold)" stroke="#5a3a0c" stroke-width="3"/>`).replace('<svg','<svg preserveAspectRatio="none"');
const mbIcon=text=>{
  const c=['빨강','파랑','노랑'].findIndex(n=>text.includes(n)), sign=text.match(/3의 배수|소수|짝수|홀수|7 이상|4 이하/), label={'3의 배수':'×3','소수':'소수','짝수':'짝','홀수':'홀','7 이상':'7↑','4 이하':'4↓'}[sign&&sign[0]]||'?';
  return art(80,80,`<circle cx="40" cy="40" r="37" fill="#150b3a" stroke="#ffe08a" stroke-width="2.500"/>${Array.from({length:12},(_,i)=>`<path d="M40 7V12" stroke="#ffe08a" stroke-width="2.500" transform="rotate(${i*30} 40 40)"/>`).join('')}`+(c>=0?`<circle cx="40" cy="41" r="20" fill="${['#e0503a','#3f8fe0','#f2bd3a'][c]}"/><ellipse cx="33" cy="32" rx="7" ry="4" fill="#fff" opacity=".7" transform="rotate(-24 33 32)"/>`:`<text x="40" y="${label.length>1?48:50}" text-anchor="middle" style="font:900 ${label.length>1?22:28}px Pretendard,system-ui,sans-serif" fill="#ffe9ad">${label}</text>`));
};
const scene={
  view(){
    // "꺼낸 구슬은 번호가 소수입니다. 가장 그럴듯한 설명은?"
    const [fact,...ask]=r.prompt.split(/(?<=\.)\s+/), known=MB_TEST.find(([name])=>fact.includes(name));
    return world('mb',`<div class="mb-ask"><h2>${known?escapeText(fact).replace(known[0],'<b>'+known[0]+'</b>'):escapeText(fact)}</h2><span>${escapeText(ask.join(' '))}</span></div>
      <div class="mb-jar">${MB_JAR}<div class="mb-balls">${r.marbles.map(([n,c],i)=>`<i class="mb-ball c${c}" role="img" aria-label="${['빨강','파랑','노랑'][c]} ${n}" style="--late:${i*.04}s;font-style:normal">${n}</i>`).join('')}</div><div class="mb-mist"><i></i><i></i><i></i></div><span class="mb-count">조건에 맞는 구슬 ${r.marbles.filter(m=>mbFits(fact,m)).length}개</span></div>
      <div class="mb-cards">${r.options.map((v,i)=>{const [a,b]=r.fractions[i].split('/').map(Number);return `<button class="mb-card" data-pick="${i}"><span class="mb-tag" aria-hidden="true">${'ABCD'[i]}</span>${mbIcon(v)}<span>${escapeText(v)}</span><span class="mb-odds"><span><i style="--w:${a/(b||1)*100}%"></i></span>${r.fractions[i]}</span></button>`;}).join('')}</div>
      <button class="primary mb-go" id="commit">안개 걷기</button>`);
  },
  sync(last){ if(last!==undefined)sound((noise,tone)=>{tone(0,.5,'sine',523,523,.1);tone(.08,.6,'sine',784,784,.08);}); },
  play(gain,done){
    const fact=r.prompt.split(/(?<=\.)\s+/)[0];
    sound((noise,tone)=>{noise(0,1.4,'bandpass',300,1400,.22);[0,.16,.32,.48].forEach((d,k)=>tone(.3+d,.6,'sine',392+k*98,392+k*98,.07));gain>0?chime(tone,1.6):buzz(tone,1.6);});
    after(250,()=>{stage.querySelector('.mb').classList.add('is-clear');stage.querySelectorAll('.mb-ball').forEach((b,i)=>b.classList.add(mbFits(fact,r.marbles[i])?'is-in':'is-out'));});
    after(1550,()=>stage.querySelectorAll('[data-pick]').forEach((b,i)=>{b.classList.toggle('is-right',r.answer.includes(i));b.classList.toggle('is-miss',has(i)&&!r.answer.includes(i));}));
    after(2300,done);
  },
};
