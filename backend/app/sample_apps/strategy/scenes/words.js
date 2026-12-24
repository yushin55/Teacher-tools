// 사라진 낱말 카드: 마술 공연장. 카드 아홉 장이 15초 뒤 뒤집히고, 고른 세 장을 마술봉으로 엽니다.
css(`
.wd{gap:calc(var(--u)*1.2)}
.wd-ask{display:grid;place-items:center;min-height:calc(var(--u)*6.6);padding:.35em 1.4em;border-radius:999px;text-align:center;background:linear-gradient(#2a0f3df2,#17082af5);box-shadow:inset 0 0 0 2px #f2c65a,0 0 40px #f2c65a33}
.wd-ask h2{font-size:max(19px,calc(var(--u)*2.6));color:#fff2d6}.wd-ask p{color:#dcc3f0;font-size:max(13px,calc(var(--u)*1.5))}
.wd-stage{display:grid;grid-template-columns:1fr calc(var(--u)*22);gap:calc(var(--u)*2.4);align-items:center}
.wd-cards{display:grid;grid-template-columns:repeat(3,1fr);gap:calc(var(--u)*1.2) calc(var(--u)*1.4);perspective:calc(var(--u)*130)}
.wd-card{position:relative;display:block;width:100%;height:calc(var(--u)*10.6);padding:0;border:0;background:none;box-shadow:none;transform-style:preserve-3d;transition:transform .55s var(--late,0s) cubic-bezier(.5,0,.3,1.2)}
button.wd-card:hover:not(:disabled),button.wd-card:active:not(:disabled),button.wd-card.active,button.wd-card:disabled{background:none;box-shadow:none;border:0;opacity:1}
.wd-card>span{position:absolute;inset:0;display:grid;place-items:center;border-radius:12px;backface-visibility:hidden;-webkit-backface-visibility:hidden;transition:box-shadow .2s}
.wd-front{color:#2a1236;font-weight:900;font-size:max(20px,calc(var(--u)*3.3));line-height:1.1;background:linear-gradient(#fffdf4,#f7e6c0);box-shadow:inset 0 0 0 3px #f2c65a,inset 0 0 0 6px #fffdf4,0 .35em .9em #0009;padding:0 .4em;text-align:center}
.wd-front.is-long{font-size:max(16px,calc(var(--u)*2.3))}
.wd-back{transform:rotateY(180deg);color:#ffe9ad;font:900 calc(var(--u)*4.2)/1 var(--serif);text-shadow:0 2px 6px #000;
  background:radial-gradient(circle at 50% 50%,#7a1f6acc 0 26%,#0000 27%),repeating-conic-gradient(from 0deg at 50% 50%,#5b1a86 0 15deg,#7a2aa8 15deg 30deg);box-shadow:inset 0 0 0 3px #f2c65a,inset 0 0 0 calc(var(--u)*.8) #3a0f55,inset 0 0 0 calc(var(--u)*.8 + 2px) #f2c65a88,0 .35em .9em #0009}
.wd.is-hidden .wd-card:not(.is-open){transform:rotateY(180deg)}
.wd.is-hidden button.wd-card:hover:not(:disabled):not(.is-open){transform:rotateY(180deg) translateZ(calc(var(--u)*-3))}
.wd-card:hover:not(:disabled) .wd-back{box-shadow:inset 0 0 0 3px #fff3c4,inset 0 0 0 calc(var(--u)*.8) #3a0f55,0 0 30px #f2c65aaa}
.wd.is-hidden .wd-card.active:not(.is-open){transform:rotateY(180deg) translateZ(calc(var(--u)*-7)) translateY(calc(var(--u)*-.5))}
.wd-card.active .wd-back{box-shadow:inset 0 0 0 4px #fff3c4,inset 0 0 0 calc(var(--u)*.8) #a8247a,0 0 34px #ff9be0,0 .8em 1.4em #000b}
.wd-card.is-right .wd-front{background:linear-gradient(#fffbe0,#ffe08a);box-shadow:inset 0 0 0 4px #e09a1e,0 0 34px #ffe08a}
.wd-card.is-right .wd-front::after{content:'★';position:absolute;right:.35em;top:.2em;color:#e09a1e;font-size:.62em}
.wd-card.is-wrong .wd-front{color:#6b4a5e;background:linear-gradient(#efe2ea,#cdb6c6);box-shadow:inset 0 0 0 4px #b3364d}
.wd-card.is-wrong .wd-front::after{content:'×';position:absolute;right:.35em;top:.05em;color:#b3364d;font-size:.8em}
.wd-card.is-rest .wd-front{opacity:.55}
/* 마술사와 모래시계 */
.wd-side{position:relative;display:grid;justify-items:center;gap:calc(var(--u)*.8);text-align:center;font-weight:800;color:#f1dcff;font-size:max(14px,calc(var(--u)*1.7))}
.wd-mage{width:calc(var(--u)*20)}
.wd-wand{transform-box:fill-box;transform-origin:0% 100%;transition:transform .3s}
.wd.is-casting .wd-wand{animation:wd-wand .7s ease-in-out}@keyframes wd-wand{30%{transform:rotate(-34deg)}60%{transform:rotate(26deg)}}
.wd-star{animation:wd-star 1.3s ease-in-out infinite alternate}@keyframes wd-star{from{opacity:.35}to{opacity:1}}
.wd-time{position:relative;display:grid;place-items:center;width:calc(var(--u)*11);height:calc(var(--u)*11);min-width:84px;min-height:84px;border-radius:50%;background:radial-gradient(circle,#2a0f3d 0 57%,#0000 58%),conic-gradient(#f2c65a calc(var(--p,1)*1turn),#5b2a7a 0);box-shadow:0 0 30px #f2c65a55;font:900 max(32px,calc(var(--u)*4.6))/1 Pretendard,system-ui,sans-serif;color:#ffe9ad;font-variant-numeric:tabular-nums}
.wd-time.is-last{background:radial-gradient(circle,#4a0f24 0 57%,#0000 58%),conic-gradient(#ff7a6a calc(var(--p,1)*1turn),#5b2a7a 0);animation:wd-tick 1s ease-in-out infinite}@keyframes wd-tick{50%{transform:scale(1.07)}}
.wd-got{display:flex;gap:.4em}.wd-got i{width:calc(var(--u)*2.7);height:calc(var(--u)*3.6);border-radius:5px;background:#ffffff14;box-shadow:inset 0 0 0 2px #f2c65a88;transition:.25s}.wd-got i.is-on{background:linear-gradient(135deg,#a8247a,#5b1a86);box-shadow:inset 0 0 0 2px #fff3c4,0 0 14px #ff9be0}
.wd-puff{position:absolute;inset:-12%;pointer-events:none;border-radius:50%;background:radial-gradient(circle,#fff 0,#e7b8ffcc 32%,#0000 68%);opacity:0;z-index:3;transform:translateZ(calc(var(--u)*7))}
.is-puff .wd-puff{animation:wd-puff .6s ease-out}@keyframes wd-puff{0%{opacity:0;transform:translateZ(60px) scale(.3)}30%{opacity:1}100%{opacity:0;transform:translateZ(60px) scale(1.35)}}
@media(max-width:700px){.wd-stage{grid-template-columns:1fr}.wd-card{height:74px}.wd-back{font-size:28px}.wd-mage{display:none}.wd-ask{border-radius:18px}.wd-got i{width:22px;height:30px}}
`);
backdrop(art(1600,900,`
<defs>
  <linearGradient id="wdFold" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#5a0f2a"/><stop offset=".35" stop-color="#b32650"/><stop offset=".6" stop-color="#7d1738"/><stop offset="1" stop-color="#4a0c22"/></linearGradient>
  <pattern id="wdCurtain" width="92" height="900" patternUnits="userSpaceOnUse"><rect width="92" height="900" fill="url(#wdFold)"/></pattern>
  <linearGradient id="wdBack" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#1a0830"/><stop offset="1" stop-color="#3a1260"/></linearGradient>
  <linearGradient id="wdRay" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff3d0" stop-opacity=".5"/><stop offset="1" stop-color="#fff3d0" stop-opacity="0"/></linearGradient>
  <linearGradient id="wdGold" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff0b8"/><stop offset=".5" stop-color="#e6b85c"/><stop offset="1" stop-color="#94651c"/></linearGradient>
</defs>
<rect width="1600" height="900" fill="url(#wdBack)"/>
${Array.from({length:60},(_,i)=>`<circle cx="${(200+scatter(i)*1200).toFixed(0)}" cy="${(60+scatter(i+70)*640).toFixed(0)}" r="${(1+scatter(i+140)*2.2).toFixed(1)}" fill="#ffe9ad" opacity="${(.2+scatter(i+20)*.55).toFixed(2)}"${i%4?'':` class="wd-star" style="animation-delay:-${i%5*.3}s"`}/>`).join('')}
<g style="mix-blend-mode:screen"><path class="wd-ray" d="M420-20 250 780H820Z" fill="url(#wdRay)"/><path class="wd-ray is-late" d="M1180-20 780 780H1350Z" fill="url(#wdRay)"/></g>
<path d="M0 730H1600V900H0Z" fill="#4a2414"/><path d="M0 730H1600" stroke="#e6b85c" stroke-width="7"/>${Array.from({length:12},(_,i)=>`<path d="M${800+(i-5.5)*150} 733 ${800+(i-5.5)*230} 900" stroke="#331609" stroke-width="4"/>`).join('')}<ellipse cx="800" cy="800" rx="620" ry="70" fill="#ffe9ad" opacity=".14"/>
<path d="M0 0H215Q190 420 95 640Q150 760 170 900H0ZM1600 0H1385Q1410 420 1505 640Q1450 760 1430 900H1600Z" fill="url(#wdCurtain)"/><path d="M0 610Q70 660 104 632M1600 610Q1530 660 1496 632" stroke="url(#wdGold)" stroke-width="15" fill="none" stroke-linecap="round"/>
<path d="M0 0H1600V44Q1500 112 1400 44Q1300 112 1200 44Q1100 112 1000 44Q900 112 800 44Q700 112 600 44Q500 112 400 44Q300 112 200 44Q100 112 0 44Z" fill="url(#wdCurtain)"/><path d="M0 44Q100 112 200 44Q300 112 400 44Q500 112 600 44Q700 112 800 44Q900 112 1000 44Q1100 112 1200 44Q1300 112 1400 44Q1500 112 1600 44" fill="none" stroke="url(#wdGold)" stroke-width="6"/>`));
css(`.wd-ray{transform-box:fill-box;transform-origin:50% 0;animation:wd-ray 7s ease-in-out infinite alternate}.wd-ray.is-late{animation-direction:alternate-reverse}@keyframes wd-ray{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}`);

const WD_MAGE=art(200,190,`<ellipse cx="92" cy="182" rx="70" ry="8" fill="#000" opacity=".35"/><path d="M42 178Q30 108 62 96H122Q154 108 142 178Z" fill="#3a1260" stroke="#160726" stroke-width="3"/><path d="M42 178Q36 130 60 100L74 178ZM142 178Q148 130 124 100L110 178Z" fill="#b32650"/>${kid(92,184,150,'#20122f','#2a1a2e')}<path d="M80 114H104L98 134H86Z" fill="#fff"/><path d="M84 116 92 121 100 116V126L92 121 84 126Z" fill="#d5301f"/>
  <path d="M60 42H124V-6Q92-18 60-6Z" transform="translate(0 6)" fill="#20122f" stroke="#160726" stroke-width="3"/><path d="M60 34H124V44H60Z" fill="#b32650"/><path d="M42 46Q92 62 142 46Q140 36 124 38Q92 48 60 38Q44 36 42 46Z" fill="#20122f" stroke="#160726" stroke-width="3"/>
  <g class="wd-wand"><path d="M136 128 180 78" stroke="#20122f" stroke-width="8" stroke-linecap="round"/><path d="M172 87 180 78" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path class="wd-star" d="M182 52l5 13 14 1-11 9 4 14-12-8-12 8 4-14-11-9 14-1Z" fill="#ffe08a"/></g><circle cx="134" cy="130" r="9" fill="#fff"/>`);
const wdCards=hidden=>`<div class="wd-cards">${r.options.map((w,i)=>{const front=`<span class="wd-front${w.length>9?' is-long':''}" lang="en">${escapeText(w)}</span>`;
  return hidden?`<button class="wd-card" data-pick="${i}" aria-label="${i+1}번 카드" style="--late:${i*.05}s">${front}<span class="wd-back">${i+1}</span><i class="wd-puff"></i></button>`:`<div class="wd-card">${front}</div>`;}).join('')}</div>`;
const scene={
  study(){
    return world('wd',`<div class="wd-ask"><h2>낱말 카드의 자리를 외우세요</h2><p>시간이 다 되면 카드가 뒤집히고 문제가 나옵니다</p></div>
      <div class="wd-stage">${wdCards(false)}<div class="wd-side"><div class="wd-time" id="wd-time" role="timer"></div><span>초 남았어요</span><button class="primary" id="skip">다 외웠어요</button></div></div>`);
  },
  tick(left){
    const el=$('wd-time');el.textContent=left;el.style.setProperty('--p',left/15);el.classList.toggle('is-last',left<=5);
    if(left<=5)sound((noise,tone)=>tone(0,.07,'square',left%2?880:660,left%2?880:660,.05));
  },
  view(){
    // 앞면으로 그린 뒤 한 장씩 뒤집습니다
    after(40,()=>{const wd=stage.querySelector('.wd');if(!wd)return;wd.classList.add('is-hidden');
      sound(noise=>{for(let i=0;i<9;i++)noise(.05+i*.05,.1,'highpass',1500,3800,.12);});
      after(1000,()=>stage.querySelectorAll('button.wd-card').forEach(b=>b.style.setProperty('--late','0s')));});
    return world('wd',`<div class="wd-ask"><h2>${escapeText(r.prompt)}</h2></div><div class="wd-stage">${wdCards(true)}
      <div class="wd-side"><div class="wd-mage">${WD_MAGE}</div><div class="wd-got" aria-hidden="true"><i></i><i></i><i></i></div><button class="primary" id="commit">세 장 공개하기</button></div></div>`);
  },
  sync(last){
    stage.querySelectorAll('.wd-got i').forEach((c,i)=>c.classList.toggle('is-on',i<picks.length));
    if(last!==undefined)sound((noise,tone)=>{noise(0,.09,'highpass',1800,3600,.12);if(has(last))tone(.02,.14,'sine',520+picks.length*130,520+picks.length*130,.1);});
  },
  play(gain,done){
    const wd=stage.querySelector('.wd'), cards=[...stage.querySelectorAll('[data-pick]')], order=[...picks].sort((a,b)=>a-b);
    wd.classList.add('is-casting');
    sound((noise,tone)=>{for(let i=0;i<7;i++)tone(i*.07,.12,'sine',900+i*170,900+i*170,.06);
      order.forEach((i,k)=>{noise(.6+k*.45,.3,'bandpass',900,2600,.25);r.answer.includes(i)?tone(.7+k*.45,.4,'sine',1047+k*180,1047+k*180,.15):tone(.7+k*.45,.25,'square',150,110,.08);});
      if(gain>=10)chime(tone,2.1);});
    // 고른 카드부터 하나씩, 나머지는 한꺼번에 엽니다
    order.forEach((i,k)=>after(600+k*450,()=>cards[i].classList.add('is-open','is-puff',r.answer.includes(i)?'is-right':'is-wrong')));
    after(2050,()=>cards.forEach((c,i)=>{if(!picks.includes(i))c.classList.add('is-open',r.answer.includes(i)?'is-right':'is-rest');c.setAttribute('aria-label',r.options[i]);}));
    after(2750,done);
  },
};
