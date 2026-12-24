// 안개섬 연구소: 거대한 수조에 시료를 떨어뜨려 뜨는지 가라앉는지 봅니다. 넣은 시료는 수조에 그대로 남습니다.
css(`
.lb{grid-template-columns:38fr 34fr 25fr;gap:calc(var(--u)*1.8);align-items:stretch}
.lb h2{color:#dffcf4}
.lb-left{display:grid;align-content:start;gap:calc(var(--u)*.9)}
.lb-left p{color:#a9d3cb;font-size:max(13px,calc(var(--u)*1.55))}
.lb-shelf{display:grid;grid-template-columns:repeat(4,1fr);gap:calc(var(--u)*1.1) calc(var(--u)*.8);padding:calc(var(--u)*.8);border-radius:12px;background:#04201f99;box-shadow:inset 0 0 0 2px #3f8d82,inset 0 0 40px #0009}
button.lb-cube{position:relative;display:grid;justify-items:center;align-content:end;gap:.25em;height:calc(var(--u)*13.6);padding:.3em .1em .45em;border:0;border-radius:8px;background:linear-gradient(#0000 72%,#2b6f68 72% 75%,#0b3a37 75%);color:#e8fffa;box-shadow:none;font-size:max(12px,calc(var(--u)*1.42));line-height:1.2;font-weight:800}
button.lb-cube:hover:not(:disabled){border:0;box-shadow:0 0 0 2px #7df5dc,0 0 24px #40d6b855;background:linear-gradient(#0f4d48 72%,#2b6f68 72% 75%,#0b3a37 75%);transform:none}
button.lb-cube:active:not(:disabled){transform:none;box-shadow:0 0 0 2px #7df5dc}
button.lb-cube:hover:not(:disabled) svg{transform:translateY(-6px) rotate(-4deg)}
button.lb-cube:disabled{opacity:.42}button.lb-cube.is-in:disabled{opacity:1}
.lb-cube svg{transition:transform .25s;filter:drop-shadow(0 5px 4px #0009)}
.lb-cube.is-in svg{opacity:.18}
.lb-cube small{display:block;color:#a9d3cb;font-size:.95em}
.lb-note{position:absolute;inset:18% 4% auto;padding:.3em .1em;border-radius:7px;background:#f4fffb;color:#0b3a37;font-weight:900;line-height:1.25;box-shadow:0 3px 10px #0008;text-align:center}
.lb-note::before{content:attr(data-name);position:absolute;left:50%;top:-1.2em;translate:-50% 0;width:1.5em;line-height:1.5em;border-radius:50%;background:var(--c);color:#062b29;box-shadow:0 0 0 2px #062b29}
.lb-note b{display:block;font-size:1.05em}.lb-note.is-up b{color:#0a7f6c}.lb-note.is-down b{color:#a8452b}
.lb-left-tests{display:grid;place-items:center;align-content:center;gap:.35em;color:#a9d3cb;font-weight:800;font-size:max(12px,calc(var(--u)*1.42));text-align:center}
.lb-drops{display:flex;gap:.3em}.lb-drops svg{width:calc(var(--u)*2.5)}.lb-drops .is-out{opacity:.2;filter:grayscale(1)}
/* 수조 */
.lb-tank{position:relative;height:calc(var(--u)*41.5)}
.lb-tank>svg{position:absolute;inset:0;width:100%;height:100%}
.lb-water{position:absolute;left:9.5%;right:9.5%;top:21%;bottom:12%;border-radius:0 0 46% 46%/0 0 9% 9%;overflow:hidden;background:linear-gradient(#58e0d0cc,#1a8f97cc 55%,#0c5a72dd);transition:filter .8s}
.lb-water::before{content:'';position:absolute;left:-60%;right:-60%;top:-2.2%;height:5%;background:radial-gradient(ellipse at 50% 0,#d8fff8 0 40%,#d8fff800 72%) 0 0/16% 100%;animation:lb-wave 5s linear infinite}
@keyframes lb-wave{to{transform:translateX(16%)}}
.lb-bubble{position:absolute;bottom:-6%;width:var(--s);aspect-ratio:1;border-radius:50%;border:2px solid #d8fff899;background:#d8fff826;animation:lb-rise var(--t) var(--d) linear infinite}
@keyframes lb-rise{to{transform:translate(8px,calc(var(--u)*-31))}}
.lb-in{position:absolute;left:var(--x);translate:-50% 0;z-index:1;pointer-events:none}
.lb-in.is-up{top:16.5%;animation:lb-up 1.5s cubic-bezier(.4,0,.4,1)}
.lb-in.is-down{top:auto;bottom:14%;animation:lb-down 1.5s cubic-bezier(.35,0,.7,1)}
@keyframes lb-up{0%{transform:translateY(calc(var(--u)*-13))}38%{transform:translateY(calc(var(--u)*13))}66%{transform:translateY(calc(var(--u)*-1.8))}84%{transform:translateY(calc(var(--u)*.9))}100%{transform:none}}
@keyframes lb-down{0%{transform:translateY(calc(var(--u)*-34))}26%{transform:translateY(calc(var(--u)*-22))}88%{transform:none}94%{transform:translateY(calc(var(--u)*-.7))}100%{transform:none}}
.lb-in.is-up svg{animation:lb-bob 2.2s 1.5s ease-in-out infinite alternate}@keyframes lb-bob{to{transform:translateY(5px) rotate(4deg)}}
.lb-splash{position:absolute;left:var(--x);top:20%;width:calc(var(--u)*10);height:calc(var(--u)*5);translate:-50% -90%;pointer-events:none}
.lb-splash i{position:absolute;left:50%;bottom:0;width:calc(var(--u)*.9);aspect-ratio:1;border-radius:50%;background:#c9fff6;opacity:0;animation:lb-splash .6s .32s ease-out}
@keyframes lb-splash{0%{opacity:1;transform:none}60%{opacity:1;transform:translate(calc(var(--dx)*.7),var(--dy))}100%{opacity:0;transform:translate(var(--dx),calc(var(--dy)*.3))}}
.lb-truth{position:absolute;left:50%;top:44%;translate:-50% -50%;z-index:2;padding:.25em .8em;border-radius:12px;text-align:center;white-space:nowrap;background:#042524e6;color:#c9fff0;box-shadow:0 0 0 3px currentColor,0 0 40px currentColor;font-weight:800;opacity:0;transform:scale(.6);transition:.45s cubic-bezier(.3,1.5,.5,1)}
.lb-truth b{display:block;font:900 calc(var(--u)*4.6)/1.05 var(--serif)}
.lb.is-right .lb-truth{opacity:1;transform:none;color:#9dffc4}.lb.is-wrong .lb-truth{opacity:1;transform:none;color:#ffc2a6}
.lb.is-right .lb-water{filter:hue-rotate(-24deg) saturate(1.5) brightness(1.3)}.lb.is-wrong .lb-water{filter:hue-rotate(120deg) saturate(.55) brightness(.75)}
.lb-lamp{fill:#2f5a55;transition:fill .4s}.lb.is-right .lb-lamp{fill:#7dff9d}.lb.is-wrong .lb-lamp{fill:#ff5a3c}
/* 비중계 눈금: 위가 가볍고 아래가 무겁습니다 */
.lb-scale{display:grid;grid-template-rows:auto 1fr auto;gap:calc(var(--u)*.6)}
.lb-scale strong{color:#dffcf4;font-size:max(14px,calc(var(--u)*1.7));line-height:1.3}
.lb-scale strong small{display:block;color:#c9ece4;font-weight:600;font-size:.82em}
.lb-rod{position:relative;display:grid;grid-auto-rows:1fr;padding-left:calc(var(--u)*4.4)}
.lb-rod::before{content:'';position:absolute;left:calc(var(--u)*.6);top:0;bottom:0;width:calc(var(--u)*2.3);border-radius:99px;background:linear-gradient(90deg,#fff6,#fff0 40%,#fff3),linear-gradient(#58e0d0,#1a8f97 55%,#d8643c);box-shadow:inset 0 0 0 2px #d8fff8aa,0 0 20px #40d6b844}
button.lb-mark{position:relative;padding:0 .8em;min-height:calc(var(--u)*3.9);border:0;border-radius:8px;background:none;box-shadow:none;text-align:left;color:#e8fffa;font:900 max(17px,calc(var(--u)*2.3))/1 Pretendard,system-ui,sans-serif;font-variant-numeric:tabular-nums}
button.lb-mark::before{content:'';position:absolute;right:100%;top:50%;width:calc(var(--u)*2.9);height:3px;background:#d8fff8}
button.lb-mark:hover:not(:disabled){border:0;background:#0f4d48;box-shadow:0 0 0 2px #7df5dc,0 0 22px #40d6b866;transform:none}
button.lb-mark:active:not(:disabled){transform:none}
button.lb-mark:disabled{opacity:.45}
button.lb-mark.is-mine:disabled{opacity:1;background:#5a2c22;box-shadow:0 0 0 2px #ff8a6a}
button.lb-mark.active:disabled{opacity:1;background:#14694f;box-shadow:0 0 0 3px #7dffb0,0 0 26px #5cf0a0aa}
@media(max-width:700px){.lb{grid-template-columns:1fr}.lb-tank{height:calc(var(--u)*46);max-width:320px;width:100%;margin:auto}button.lb-cube{height:112px}.lb-rod{grid-template-columns:1fr 1fr;padding:0;gap:4px 16px}.lb-rod::before,button.lb-mark::before{display:none}button.lb-mark{background:#0f4d48;padding:.5em .8em}}
`);
backdrop(art(1600,900,`
<defs>
  <linearGradient id="lbWall" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#05201f"/><stop offset=".7" stop-color="#0d3f3b"/><stop offset="1" stop-color="#082a28"/></linearGradient>
  <radialGradient id="lbGlow"><stop stop-color="#4ff0d2" stop-opacity=".5"/><stop offset="1" stop-color="#4ff0d2" stop-opacity="0"/></radialGradient>
  <linearGradient id="lbSea" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#7f9fae"/><stop offset=".6" stop-color="#4a7180"/><stop offset="1" stop-color="#1f4654"/></linearGradient>
  <linearGradient id="lbPipe" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#e2b267"/><stop offset=".5" stop-color="#9a6a2b"/><stop offset="1" stop-color="#553614"/></linearGradient>
  <linearGradient id="lbSteel" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#2c4744"/><stop offset=".45" stop-color="#8fb0aa"/><stop offset="1" stop-color="#223a37"/></linearGradient>
  <radialGradient id="lbFog"><stop stop-color="#bfeee5" stop-opacity=".3"/><stop offset="1" stop-color="#bfeee5" stop-opacity="0"/></radialGradient>
  <clipPath id="lbPort"><circle cx="110" cy="300" r="84"/></clipPath>
</defs>
<rect width="1600" height="900" fill="url(#lbWall)"/>
<g stroke="#ffffff" stroke-opacity=".045" stroke-width="3">${Array.from({length:9},(_,i)=>`<path d="M${i*200} 0V780"/>`).join('')}<path d="M0 260H1600M0 520H1600"/></g>
<circle cx="800" cy="420" r="560" fill="url(#lbGlow)"/>
<path d="M0 46H1600" stroke="url(#lbPipe)" stroke-width="22"/><path d="M0 40H1600" stroke="#ffe2ab" stroke-opacity=".5" stroke-width="3"/>
<path d="M1500 46V210a40 40 0 0 0 40 40H1600M210 46V120" stroke="#9a6a2b" stroke-width="18" fill="none"/>${[210,1500].map(x=>`<rect x="${x-17}" y="60" width="34" height="14" rx="4" fill="#e2b267"/>`).join('')}
<circle cx="110" cy="300" r="98" fill="#553614"/><circle cx="110" cy="300" r="94" fill="url(#lbPipe)"/>
<g clip-path="url(#lbPort)"><rect x="20" y="210" width="180" height="180" fill="url(#lbSea)"/><path d="M96 330 104 262H122L130 330Z" fill="#f0f4f2"/><path d="M99 306H127M102 284H124" stroke="#d0523c" stroke-width="9"/><rect x="103" y="250" width="20" height="13" fill="#ffe9a0"/><path d="M100 251 113 240 126 251Z" fill="#d0523c"/><path d="M60 334Q110 316 168 336V400H50Z" fill="#33594a"/>
<g fill="#dfeef0" class="lb-fog"><ellipse cx="70" cy="322" rx="70" ry="12" opacity=".55"/><ellipse cx="160" cy="296" rx="60" ry="9" opacity=".4"/><ellipse cx="110" cy="350" rx="90" ry="14" opacity=".6"/></g></g>
${Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return `<circle cx="${110+89*Math.cos(a)}" cy="${300+89*Math.sin(a)}" r="5" fill="#ffe2ab"/>`;}).join('')}
<g transform="translate(1424 330)"><rect width="160" height="250" rx="12" fill="#0a2c2a" stroke="#3f8d82" stroke-width="4"/>${[[42,54],[118,54]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="29" fill="#eafff9" stroke="#e2b267" stroke-width="5"/><path class="lb-needle" style="animation-delay:-${i*.8}s" d="M${x} ${y}V${y-20}" stroke="#d0523c" stroke-width="4" stroke-linecap="round"/>`).join('')}<path d="M16 134h128" stroke="#3f8d82" stroke-width="3"/><path class="lb-graph" d="M16 170l16-14 14 20 18-32 16 26 16-16 18 12 30-22" fill="none" stroke="#7df5dc" stroke-width="4"/>${['#ff7a5c','#ffd45e','#7dff9d','#6cc7ff'].map((c,i)=>`<circle cx="${32+i*32}" cy="222" r="9" fill="${c}" opacity="${i%2?.95:.55}"/>`).join('')}</g>
<path d="M0 770H1600V900H0Z" fill="#061b1a"/><path d="M0 770H1600" stroke="#3f8d82" stroke-width="5"/>
<g fill="url(#lbFog)"><ellipse class="lb-fog" cx="380" cy="790" rx="620" ry="90"/><ellipse class="lb-fog is-back" cx="1200" cy="800" rx="680" ry="100"/></g>`));
css(`.lb-fog{animation:lb-fog 11s ease-in-out infinite alternate}.lb-fog.is-back{animation-direction:alternate-reverse}@keyframes lb-fog{to{transform:translateX(46px)}}
.lb-needle{transform-box:fill-box;transform-origin:50% 100%;animation:lb-needle 1.7s ease-in-out infinite alternate}@keyframes lb-needle{from{transform:rotate(-50deg)}to{transform:rotate(34deg)}}`);

// 부피가 클수록 큰 시료. 색은 이름표일 뿐 밀도와는 관계없습니다
const LB_COLOR=['#ff8f6b','#ffc857','#7fd66a','#57c7e8','#7f9bff','#c58bff','#ff86b8'];
const lbCube=(i,k=1)=>{
  const side=({10:5.3,20:6.6,30:7.9})[samples[i].volume]*k, c=LB_COLOR[i], name='ABCDEFG'[i];
  return `<svg viewBox="0 0 80 80" style="width:calc(var(--u)*${side});height:calc(var(--u)*${side})" aria-hidden="true"><path d="M8 24 24 8H74L58 24Z" fill="${c}" stroke="#062b29" stroke-width="2.5" stroke-linejoin="round"/><path d="M8 24 24 8H74L58 24Z" fill="#fff" opacity=".45"/><path d="M58 24 74 8V58L58 74Z" fill="${c}" stroke="#062b29" stroke-width="2.5" stroke-linejoin="round"/><path d="M58 24 74 8V58L58 74Z" opacity=".32"/><rect x="8" y="24" width="50" height="50" fill="${c}" stroke="#062b29" stroke-width="2.5" stroke-linejoin="round"/><path d="M14 30H28" stroke="#fff" stroke-opacity=".7" stroke-width="4" stroke-linecap="round"/><text x="33" y="61" text-anchor="middle" style="font:900 32px Pretendard,system-ui,sans-serif" fill="#062b29">${name}</text></svg>`;
};
const LB_TANK=art(340,415,`<ellipse cx="170" cy="392" rx="150" ry="20" fill="#021110" opacity=".6"/><path d="M22 372H318V392Q170 418 22 392Z" fill="url(#lbSteel)" stroke="#0a1f1d" stroke-width="3"/><ellipse cx="170" cy="372" rx="148" ry="15" fill="#5f827d" stroke="#0a1f1d" stroke-width="2"/>
  <path d="M30 44V366Q170 396 310 366V44" fill="#bff8ee" fill-opacity=".07" stroke="#c9fff2" stroke-opacity=".65" stroke-width="5"/><ellipse cx="170" cy="44" rx="140" ry="15" fill="#062b29" fill-opacity=".5" stroke="#e2b267" stroke-width="9"/>
  <circle class="lb-lamp" cx="40" cy="389" r="6"/><circle class="lb-lamp" cx="300" cy="389" r="6"/>`);
const LB_GLASS=art(340,415,`<path d="M50 70V340" stroke="#fff" stroke-opacity=".5" stroke-width="9" stroke-linecap="round"/><path d="M68 78V210" stroke="#fff" stroke-opacity=".3" stroke-width="4" stroke-linecap="round"/><path d="M288 90V330" stroke="#fff" stroke-opacity=".2" stroke-width="6" stroke-linecap="round"/><g stroke="#d8fff8" stroke-opacity=".7" stroke-width="3">${[130,180,230,280,330].map(y=>`<path d="M296 ${y}h12"/>`).join('')}</g>`);
const LB_DROP=art(40,56,'<path d="M20 3Q36 26 36 37A16 16 0 0 1 4 37Q4 26 20 3Z" fill="#7df5dc" stroke="#062b29" stroke-width="2.5"/><path d="M11 38q0 7 7 9" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/>');
const scene={
  view(){
    return world('lb',`<div class="lb-left"><h2>미지의 액체 밀도는 얼마일까요?</h2><p>시료의 밀도(질량 ÷ 부피)가 액체보다 작으면 뜨고, 크면 가라앉습니다.</p>
      <div class="lb-shelf" role="group" aria-label="시료">${samples.map((s,i)=>`<button class="lb-cube" data-test="${i}">${lbCube(i)}<span>${s.mass} g<small>${s.volume} mL</small></span></button>`).join('')}
      <div class="lb-left-tests"><div class="lb-drops" aria-hidden="true">${LB_DROP.repeat(3)}</div><span id="lb-left"></span><span id="lb-worth"></span></div></div></div>
      <div class="lb-tank">${LB_TANK}<div class="lb-water">${Array.from({length:12},(_,i)=>`<i class="lb-bubble" style="left:${6+scatter(i)*88}%;--s:calc(var(--u)*${(.5+scatter(i+9)*1).toFixed(2)});--t:${(4+scatter(i+20)*5).toFixed(1)}s;--d:-${(scatter(i+40)*8).toFixed(1)}s"></i>`).join('')}</div>
      <div class="lb-tested"></div>${LB_GLASS}<div class="lb-truth" role="status"></div></div>
      <div class="lb-scale"><strong>액체의 밀도는? <small>g/mL · 시료를 넣어 본 뒤 고르세요</small></strong><div class="lb-rod">${liquids.map((n,i)=>`<button class="lb-mark" data-answer="${i}">${n.toFixed(1)}</button>`).join('')}</div></div>`);
  },
  sync(){
    stage.querySelectorAll('[data-test]').forEach((b,i)=>{b.disabled=tests.includes(i)||tests.length===3;b.classList.toggle('is-in',tests.includes(i));});
    stage.querySelectorAll('[data-answer]').forEach(b=>b.disabled=!tests.length);
    stage.querySelectorAll('.lb-drops svg').forEach((s,i)=>s.classList.toggle('is-out',i>=3-tests.length));
    $('lb-left').textContent='남은 실험 '+(3-tests.length)+'번';$('lb-worth').textContent='맞히면 +'+Math.min(3,4-tests.length)+'점';
  },
  // 시료가 떨어져 첨벙, 뜨거나 가라앉은 뒤에 결과표가 붙습니다
  test(i){
    const s=samples[i], up=s.density<secret, x=[27,50,73][tests.length-1];
    stage.querySelector('.lb-tested').insertAdjacentHTML('beforeend',`<div class="lb-splash" style="--x:${x}%">${[-4,-2.4,-.8,.8,2.4,4].map((dx,k)=>`<i style="--dx:calc(var(--u)*${dx});--dy:calc(var(--u)*${-(3+k%3*1.5)})"></i>`).join('')}</div><div class="lb-in ${up?'is-up':'is-down'}" style="--x:${x}%">${lbCube(i,.92)}</div>`);
    sound((noise,tone)=>{noise(.32,.5,'lowpass',2400,300,.5);[.5,.62,.76,.9].forEach((d,k)=>tone(d,.09,'sine',300+k*90,620+k*90,.07));if(up)tone(1.25,.18,'sine',420,620,.12);else tone(1.3,.16,'sine',130,60,.5);});
    const card=stage.querySelector(`[data-test="${i}"]`);
    after(1450,()=>card.insertAdjacentHTML('beforeend',`<span class="lb-note ${up?'is-up':'is-down'}" data-name="${'ABCDEFG'[i]}" style="--c:${LB_COLOR[i]}"><b>${up?'↑ 뜸':'↓ 가라앉음'}</b>${s.density} g/mL</span>`));
  },
  play(i,gain,done){
    const lab=stage.querySelector('.lb');
    stage.querySelector(`[data-answer="${i}"]`).classList.add('is-mine');
    sound((noise,tone)=>{tone(0,.9,'triangle',220,gain>0?520:180,.12);noise(0,.9,'bandpass',400,1400,.12);gain>0?chime(tone,1):buzz(tone,1);});
    after(950,()=>{
      stage.querySelector('.lb-truth').innerHTML='실제 밀도<b>'+secret.toFixed(1)+'</b>g/mL';
      lab.classList.add(gain>0?'is-right':'is-wrong');
      stage.querySelector(`[data-answer="${liquids.indexOf(secret)}"]`).classList.add('active');
    });
    after(1900,done);
  },
};
