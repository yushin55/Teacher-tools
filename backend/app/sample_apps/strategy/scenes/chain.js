// 끝말잇기 특급: 해 질 녘 다리 위를 달리는 기차. 이은 낱말이 한 칸씩 뒤에 붙습니다.
css(`
.ch{gap:calc(var(--u)*1.4)}
.ch-line{position:relative;height:calc(var(--u)*19)}
.ch-bridge{position:absolute;left:-60%;width:220%;bottom:calc(var(--u)*-13);height:calc(var(--u)*15.4);pointer-events:none;-webkit-mask:linear-gradient(#000 45%,#0000);mask:linear-gradient(#000 45%,#0000)}
.scene .ch-bridge svg{width:100%;height:100%}
.train{position:absolute;left:calc(var(--u)*17);right:0;bottom:calc(var(--u)*1.7);display:flex;align-items:flex-end;gap:calc(var(--u)*1.1);padding:calc(var(--u)*2) calc(var(--u)*1) calc(var(--u)*1.7) calc(var(--u)*7);overflow:hidden}
/* 기차에 다 못 싣는 앞 낱말은 하늘에 모두 적어 둡니다 (이미 나온 낱말은 다시 쓸 수 없으니까요) */
.ch-past{position:absolute;z-index:3;left:calc(var(--u)*25);right:calc(var(--u)*9);top:0;max-height:calc(var(--u)*9.6);overflow:auto;padding:.3em .9em;border-radius:10px;color:#ffe9cf;background:#22120ba8;font-weight:700;font-size:max(12px,calc(var(--u)*1.4));line-height:1.5}
.ch-past:empty{display:none}.ch-past b{color:#ffd45e;margin-right:.5em}
.car{position:relative;flex:none;min-width:calc(var(--u)*11);padding:.35em .9em .5em;border-radius:.35em .35em .2em .2em;text-align:center;color:#2b1a10;font-weight:900;font-size:max(20px,calc(var(--u)*2.9));line-height:1.2;background:linear-gradient(#fff3d6,#f0d9a6);box-shadow:inset 0 .22em 0 #c5382c,inset 0 -.18em 0 #7a4a22,0 .2em .5em #0007}
.car.is-1{box-shadow:inset 0 .22em 0 #2f7d8c,inset 0 -.18em 0 #7a4a22,0 .2em .5em #0007}.car.is-2{box-shadow:inset 0 .22em 0 #3f8f56,inset 0 -.18em 0 #7a4a22,0 .2em .5em #0007}
.car b{color:#d5301f}
.car small{display:block;color:#7a5a34;font-size:max(11px,.45em);font-weight:700;line-height:1.3;min-height:1.3em}
.car::after{content:'';position:absolute;left:12%;right:12%;top:100%;height:.52em;background:radial-gradient(circle at .26em 50%,#e6b85c 0 .08em,#241711 .09em .25em,#0000 .27em) 0 0/.52em 100% no-repeat,radial-gradient(circle at calc(100% - .26em) 50%,#e6b85c 0 .08em,#241711 .09em .25em,#0000 .27em) 100% 0/100% 100% no-repeat}
.car:not(:last-child)::before{content:'';position:absolute;left:100%;bottom:.18em;width:calc(var(--u)*1.1);height:.16em;background:#241711;box-shadow:0 1px 0 #e6b85c88}
.car.open{color:#ffe9bd;background:linear-gradient(#4a5a8c,#2c3660);box-shadow:inset 0 .22em 0 #e6b85c,inset 0 -.18em 0 #161c36,0 .2em .5em #0007}
.car.open b{color:#ffd45e}.car.open small{color:#c3cbea}
.car.is-new{animation:ch-hook .75s cubic-bezier(.2,.8,.3,1)}@keyframes ch-hook{0%{transform:translateX(calc(var(--u)*26))}78%{transform:translateX(calc(var(--u)*-.8))}100%{transform:none}}
.train.is-all{position:static;flex-wrap:wrap;overflow:visible;justify-content:center;gap:1.1em .9em;padding:4px 0 20px}.train.is-all .car{font-size:20px;min-width:0}.train.is-all .car small{font-size:12px}.train.is-all .car::before{display:none}
.ch-loco{position:absolute;left:calc(var(--u)*-1.5);bottom:calc(var(--u)*1.75);width:calc(var(--u)*24);z-index:2;pointer-events:none}
.ch-wheel{transform-box:fill-box;transform-origin:center}
.ch-puff{opacity:0;transform-box:fill-box;transform-origin:center;animation:ch-puff 3.6s var(--late) ease-out infinite}
@keyframes ch-puff{0%{opacity:0;transform:scale(.35)}14%{opacity:.85}100%{opacity:0;transform:translate(150px,-58px) scale(2.3)}}
.is-running .ch-wheel{animation:ch-turn .5s linear 3}@keyframes ch-turn{to{transform:rotate(-360deg)}}
.is-running .ch-loco{animation:ch-jolt .14s linear 10 alternate}@keyframes ch-jolt{to{transform:translate(-2px,-1px)}}
/* 역 간판 · 승차권 · 시계 */
.ch-desk{position:relative;z-index:3;display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:calc(var(--u)*2);padding:calc(var(--u)*1.4) calc(var(--u)*2);border-radius:16px;background:linear-gradient(#3a2116f2,#22120bf5);box-shadow:inset 0 0 0 2px #e6b85c88,inset 0 0 0 7px #22120b,inset 0 0 0 8px #e6b85c33,0 1em 2.2em #0009}
.ch-sign{display:grid;justify-items:center;gap:.75em;font-weight:800;color:#f0cf97;font-size:max(12px,calc(var(--u)*1.35))}
.letter{display:grid;place-items:center;width:calc(var(--u)*10);height:calc(var(--u)*10);min-width:74px;min-height:74px;border-radius:50%;color:#1b1408;font:900 max(44px,calc(var(--u)*6.2))/1 Pretendard,system-ui,sans-serif;background:radial-gradient(circle at 38% 30%,#fff3c4,#f0c25e 60%,#b98226);box-shadow:inset 0 0 0 .07em #fff6d855,0 0 0 .08em #22120b,0 0 0 .13em #e6b85c,0 0 34px #ffd98a66}
.ch-main{display:grid;grid-template-columns:minmax(0,1fr);gap:calc(var(--u)*1)}
.ch-main h2{color:#fff0d2}.ch-main h2 span{color:#ffd45e}
.ch-main p{color:#dcb98a;font-size:max(14px,calc(var(--u)*1.7))}
.ch-main form{display:flex;gap:calc(var(--u)*1)}
.ch-main input{flex:1;min-width:0;padding:.3em .8em;border:0;border-radius:8px;color:#2b1a10;font:800 max(22px,calc(var(--u)*2.8))/1.4 Pretendard,system-ui,sans-serif;background:radial-gradient(circle at 0 50%,#2d190f 0 .32em,#0000 .34em),radial-gradient(circle at 100% 50%,#2d190f 0 .32em,#0000 .34em),repeating-linear-gradient(90deg,#0000 0 10px,#0000 10px 11px),#fff3d6;box-shadow:inset 0 0 0 2px #c79a45}
.ch-main input::placeholder{color:#b08a5a}
.ch-main input:focus{outline:3px solid #ffd45e;outline-offset:2px}
.ch-main .row{gap:.7em}.ch-main .row button{min-height:0;padding:.42em 1em;font-size:max(14px,calc(var(--u)*1.55))}
.ch-dial{display:grid;place-items:center;width:calc(var(--u)*12.4);height:calc(var(--u)*12.4);min-width:92px;min-height:92px;border-radius:50%;background:radial-gradient(circle,#fff7e4 0 58%,#22120b 59% 63%,#0000 64%),conic-gradient(#ffd45e calc(var(--p,1)*1turn),#5a3a22 0);box-shadow:0 0 0 4px #22120b,0 0 0 6px #e6b85c,0 .4em 1em #0009}
.clock{color:#2b1a10;font-size:max(24px,calc(var(--u)*3.2));font-weight:900;font-variant-numeric:tabular-nums}
.clock.urgent{color:#d5301f}.ch-dial:has(.urgent){background:radial-gradient(circle,#fff7e4 0 58%,#22120b 59% 63%,#0000 64%),conic-gradient(#ff5a3c calc(var(--p,1)*1turn),#5a3a22 0);animation:ch-tick 1s ease-in-out infinite}@keyframes ch-tick{50%{transform:scale(1.05)}}
.ch-teams{position:relative;z-index:3;display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:calc(var(--u)*1)}
.ch-team{display:flex;justify-content:space-between;align-items:center;padding:.35em 1em;border-radius:10px;color:#f0cf97;font-weight:800;background:#22120be6;box-shadow:inset 0 0 0 2px #e6b85c44}
.ch-team b{color:#ffe9bd;font-size:1.25em;font-variant-numeric:tabular-nums}
.ch-team.is-now{color:#1b1408;background:linear-gradient(#ffe39a,#e6b85c);box-shadow:0 0 24px #ffd45e66}.ch-team.is-now b{color:#1b1408}
.ch .notice{z-index:3;padding-top:10px;padding-bottom:10px;font-size:max(15px,calc(var(--u)*1.7))}
/* 매표소 */
.ch-office{position:relative;z-index:3;display:grid;grid-template-columns:3fr 2fr;gap:calc(var(--u)*1.3) calc(var(--u)*3);justify-self:center;width:min(100%,calc(var(--u)*94));padding:calc(var(--u)*1.8) calc(var(--u)*3) calc(var(--u)*2);border-radius:18px;background:linear-gradient(#3a2116f2,#22120bf5);box-shadow:inset 0 0 0 2px #e6b85c88,inset 0 0 0 7px #22120b,inset 0 0 0 8px #e6b85c33,0 1em 2.2em #0009}
.ch-office>:not(.ch-pick){grid-column:1/-1}.ch-pick{display:grid;gap:.5em;align-content:start}
.ch-office h2{text-align:center;color:#fff0d2;font-size:max(24px,calc(var(--u)*3.6))}.ch-office p{text-align:center;color:#dcb98a}
.ch-office strong{color:#ffd98a;font-size:max(15px,calc(var(--u)*1.8))}
.setup{display:flex;flex-wrap:wrap;gap:.7em}.setup button{flex:1 1 4em;padding:.5em .3em;white-space:nowrap;font-size:max(15px,calc(var(--u)*1.8))}
.ch-office .primary{justify-self:center;min-width:42%;font-size:max(18px,calc(var(--u)*2.3))}
@media(max-width:700px){.ch-line{height:150px}.train{left:90px;padding-left:44px;bottom:14px}.ch-past{left:136px;right:0;max-height:66px}.ch-office{grid-template-columns:1fr}.ch-loco{width:140px;bottom:14px;left:-10px}.ch-desk{grid-template-columns:auto 1fr;justify-items:start}.ch-main{grid-column:1/-1;grid-row:2;width:100%}.ch-dial{justify-self:end}}
`);
backdrop(art(1600,900,`
<defs>
  <linearGradient id="chSky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2c1f52"/><stop offset=".35" stop-color="#8a3f63"/><stop offset=".6" stop-color="#e87b4f"/><stop offset=".78" stop-color="#ffc46b"/></linearGradient>
  <radialGradient id="chSun"><stop stop-color="#fff3c4"/><stop offset=".3" stop-color="#ffe08a"/><stop offset=".32" stop-color="#ffd07a" stop-opacity=".45"/><stop offset="1" stop-color="#ffb05a" stop-opacity="0"/></radialGradient>
  <linearGradient id="chRed" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ff7a5c"/><stop offset=".5" stop-color="#d5382a"/><stop offset="1" stop-color="#8f1f16"/></linearGradient>
  <linearGradient id="chIron" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#7b8296"/><stop offset=".3" stop-color="#3a3f52"/><stop offset="1" stop-color="#15182a"/></linearGradient>
  <linearGradient id="chGold" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff0b8"/><stop offset=".5" stop-color="#e6b85c"/><stop offset="1" stop-color="#94651c"/></linearGradient>
</defs>
<rect width="1600" height="900" fill="url(#chSky)"/><circle cx="1240" cy="430" r="230" fill="url(#chSun)"/>
<g fill="#ffe3c4" opacity=".5"><path class="ch-cloud" d="M160 180q30-34 70-14 26-30 62-6 40-4 40 26H150q-6-4 10-6Z"/><path class="ch-cloud is-far" d="M900 130q24-26 54-10 22-24 50-4 34-2 34 20H892q-6-4 8-6Z"/><path class="ch-cloud" d="M560 260q20-20 44-8 18-18 40-4 26 0 28 16H552q-4-2 8-4Z"/></g>
<path d="M0 560 180 430 320 520 470 390 640 540 820 440 980 550 1160 420 1330 540 1480 450 1600 520V900H0Z" fill="#8c4a63"/><path d="M0 640 220 540 420 630 640 550 860 650 1080 560 1300 650 1600 560V900H0Z" fill="#5a3050"/>
<path d="M0 730Q300 670 620 720T1200 710 1600 730V900H0Z" fill="#331d38"/><path d="M0 820Q400 780 800 810T1600 800V900H0Z" fill="#1f1126"/>`));
css(`.ch-cloud{animation:ch-cloud 40s linear infinite alternate}.ch-cloud.is-far{animation-duration:62s}@keyframes ch-cloud{to{transform:translateX(130px)}}`);

const CH_BRIDGE=`<div class="ch-bridge">${art(2200,154,`<path d="M0 4H2200" stroke="#ffd9a0" stroke-width="5"/><path d="M0 14H2200" stroke="#241711" stroke-width="13"/>${Array.from({length:74},(_,i)=>`<rect x="${i*30}" y="8" width="16" height="8" fill="#5c3b26"/>`).join('')}${Array.from({length:12},(_,i)=>`<path d="M${i*184} 20H${i*184+184}V154H${i*184+168}V96A76 62 0 0 0 ${i*184+16} 96V154H${i*184}Z" fill="#7a4a3f" stroke="#3a1f1c" stroke-width="3"/>`).join('')}`).replace('<svg','<svg preserveAspectRatio="none"')}</div>`;
const chWheel=(x,y,r)=>`<g class="ch-wheel"><circle cx="${x}" cy="${y}" r="${r}" fill="#1a1d2e" stroke="#d5382a" stroke-width="5"/><path d="M${x-r+4} ${y}H${x+r-4}M${x} ${y-r+4}V${y+r-4}M${x-r*.6} ${y-r*.6}L${x+r*.6} ${y+r*.6}M${x+r*.6} ${y-r*.6}L${x-r*.6} ${y+r*.6}" stroke="#d5382a" stroke-width="3.500"/><circle cx="${x}" cy="${y}" r="5" fill="url(#chGold)"/></g>`;
// 앞이 왼쪽인 증기기관차
const CH_LOCO=`<div class="ch-loco">${art(280,196,`<g fill="#fff4e6">${[0,-1.2,-2.4].map(d=>`<circle class="ch-puff" style="--late:${d}s" cx="78" cy="26" r="16"/>`).join('')}</g>
  <path d="M64 70V38H92V70Z" fill="url(#chIron)"/><path d="M56 26H100L93 40H63Z" fill="url(#chGold)"/><path d="M128 66V50a14 14 0 0 1 28 0V66Z" fill="url(#chGold)"/>
  <path d="M182 150V48H262V150Z" fill="url(#chRed)" stroke="#3a0f0b" stroke-width="3"/><path d="M170 50Q222 26 274 50V38Q222 14 170 38Z" fill="#241a2c" stroke="#0f0a16" stroke-width="2"/><rect x="196" y="64" width="50" height="40" rx="5" fill="#ffe9a8" stroke="#3a0f0b" stroke-width="4"/>
  <g transform="translate(222 106)">${kid(0,2,46,'#2f4f9c','#2a2320',{face:'smile'}).replace('scale(0.46)','scale(.46)')}</g><path d="M182 104H262V150H182Z" fill="url(#chRed)"/><path d="M190 114H254" stroke="#ffd98a" stroke-width="4"/>
  <path d="M34 66H190V142H34Z" fill="url(#chIron)" stroke="#0d1020" stroke-width="3"/><path d="M46 78H184" stroke="#fff" stroke-opacity=".35" stroke-width="7" stroke-linecap="round"/>${[74,112,150].map(x=>`<rect x="${x}" y="64" width="9" height="80" fill="url(#chGold)"/>`).join('')}
  <ellipse cx="34" cy="104" rx="17" ry="39" fill="url(#chRed)" stroke="#3a0f0b" stroke-width="3"/><ellipse cx="31" cy="104" rx="10" ry="25" fill="#ffe9bd" stroke="#e6b85c" stroke-width="4"/><text x="31" y="114" text-anchor="middle" style="font:900 27px Pretendard,system-ui,sans-serif" fill="#8f1f16">A</text><circle cx="30" cy="58" r="9" fill="#fff7cf" stroke="#e6b85c" stroke-width="4"/>
  <path d="M22 142H266V160H22Z" fill="#8f1f16" stroke="#3a0f0b" stroke-width="3"/><path d="M22 146 0 184H40L48 160Z" fill="url(#chRed)" stroke="#3a0f0b" stroke-width="3"/>${chWheel(74,168,17)}${chWheel(122,162,25)}${chWheel(180,162,25)}${chWheel(238,168,18)}<path d="M74 168 122 162H180L200 162" stroke="url(#chGold)" stroke-width="7" stroke-linecap="round"/>`)}</div>`;
const scene={
  car({word,name},i){ return '<div class="car is-'+i%3+(name?'':' open')+'">'+word.slice(0,-1)+'<b>'+word.slice(-1)+'</b><small>'+(basic.get(word)||'')+'</small></div>'; },
  office(){
    const choice=(name,list,value,unit)=>'<div class="ch-pick"><strong>'+(name==='teams'?'몇 모둠이 하나요?':'한 차례 시간')+'</strong><div class="setup">'+list.map(n=>'<button data-'+name+'="'+n+'" class="'+(n===value?'active':'')+'" aria-pressed="'+(n===value)+'">'+(name==='teams'&&n===1?'다 함께':n+unit)+'</button>').join('')+'</div></div>';
    return world('ch',`<div class="ch-line">${CH_BRIDGE}<div class="train" id="train">${[['apple','사과'],['egg','달걀'],['green','초록'],['night','밤']].map(([w,m],i)=>`<div class="car is-${i%3}">${w.slice(0,-1)}<b>${w.slice(-1)}</b><small>${m}</small></div>`).join('')}</div>${CH_LOCO}</div>
      <div class="ch-office"><h2>영어 끝말잇기</h2><p>앞 낱말의 마지막 글자로 시작하는 낱말을 이어 가세요. 한 글자에 1점, 한 번에 최대 10점입니다. 이미 나온 낱말은 쓸 수 없습니다.</p>${choice('teams',[1,2,3,4,5,6],teams,'모둠')}${choice('seconds',[15,20,30,60],seconds,'초')}<button class="primary" id="go">출발</button></div>`);
  },
  view(){
    const L=letter();
    return world('ch',`<div class="ch-line">${CH_BRIDGE}<div class="train" id="train">${links.map(this.car).join('')}</div>${CH_LOCO}<div class="ch-past" id="past"></div></div>
      <div class="ch-desk"><div class="ch-sign"><div class="letter">${L}</div><span>다음 글자</span></div>
      <div class="ch-main"><div><h2><span>${teamName(turn%teams)}</span> 차례</h2><p>‘${L}’로 시작하는 낱말을 적으세요</p></div><form id="form"><input id="word" maxlength="20" autocomplete="off" autocapitalize="none" spellcheck="false" lang="en" aria-label="영어 낱말" placeholder="${L}…"><button class="primary">잇기</button></form>
      <div class="row">${asked?`<button id="accept">‘${asked}’ 선생님 인정</button>`:''}<button id="hint" ${hint?'disabled':''}>힌트 보기 (점수 절반)</button><button id="pass">통과</button></div></div>
      <div class="ch-dial"><span class="clock" id="clock"></span></div></div>
      ${message?`<div class="notice" role="alert">${escapeText(message)}</div>`:''}${hint?`<div class="notice">힌트　<strong>${hint.mask}</strong>　${hint.meaning}</div>`:''}
      ${teams>1?`<div class="ch-teams">${totals.map((sum,n)=>`<div class="ch-team ${n===turn%teams?'is-now':''}">${teamName(n)}<b>${sum}점</b></div>`).join('')}</div>`:''}`);
  },
  // 시계 바깥 고리가 남은 시간만큼 줄어듭니다
  tick(){
    const clock=$('clock');
    clock.textContent=left+'초';clock.classList.toggle('urgent',left<=5);clock.parentNode.style.setProperty('--p',left/seconds);
    this.fit();
  },
  // 기차 길이를 넘는 앞 칸은 떼어 내고 낱말만 남깁니다 (그릴 때마다 한 번)
  fit(){
    const train=$('train');
    if(train.dataset.fit)return;
    train.dataset.fit=1;
    while(train.scrollWidth>train.clientWidth+1&&train.children.length>1)train.firstElementChild.remove();
    const past=links.slice(0,links.length-train.children.length);
    if(past.length)$('past').innerHTML='<b>지나온 낱말</b>'+past.map(l=>l.word).join(' · ');
  },
  hook(){
    const cars=stage.querySelectorAll('.car');
    cars[cars.length-1].classList.add('is-new');stage.querySelector('.ch').classList.add('is-running');
    sound((noise,tone)=>{noise(.5,.08,'lowpass',1400,400,.5);tone(.5,.12,'sine',170,70,.5);[[.72,.22],[1,.5]].forEach(([d,len])=>{tone(d,len,'triangle',740,740,.1);tone(d,len,'triangle',932,932,.08);});});
  },
};
