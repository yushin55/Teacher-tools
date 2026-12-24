// 좌표 섬 탐사대: 양피지 보물 지도가 곧 좌표평면입니다. 단서를 열면 그 점에 등대가 켜집니다.
css(`
.at{grid-template-columns:1fr calc(var(--u)*33);gap:calc(var(--u)*2.4);align-items:stretch}
.at-map{position:relative;padding:calc(var(--u)*1.6) calc(var(--u)*2.6);color:#4a2f12;background:radial-gradient(ellipse at 50% 45%,#f8e9c2,#e6cb92 72%,#c39a58);border-radius:8px;box-shadow:0 1em 2.4em #000a,inset 0 0 calc(var(--u)*4) #8a5a2466;clip-path:polygon(0 1.5%,3% 0,17% 1.200%,34% 0,52% 1%,70% 0,88% 1.200%,100% 0,99.200% 16%,100% 35%,99% 54%,100% 74%,99.200% 100%,82% 98.800%,63% 100%,44% 99%,25% 100%,9% 98.800%,0 100%,.8% 80%,0 61%,1% 40%,0 21%)}
.at-map>svg{position:absolute;inset:0;width:100%;height:100%}
.at-grid{position:relative;display:grid;grid-template-columns:repeat(5,1fr)}
.at-grid::before{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,#0000 calc(50% - 1px),#7a552c66 0 calc(50% + 1px),#0000 0) 0 0/20% 100%,linear-gradient(#0000 calc(50% - 1px),#7a552c66 0 calc(50% + 1px),#0000 0) 0 0/100% 20%}
.at-axis{position:absolute;background:#6b2f16}.at-axis.is-x{left:-1.5%;right:-1.5%;top:50%;height:3px;margin-top:-1.5px}.at-axis.is-y{top:-1.5%;bottom:-1.5%;left:50%;width:3px;margin-left:-1.5px}
.at-axis::after{content:'';position:absolute;border:.42em solid #0000}.at-axis.is-x::after{left:100%;top:50%;margin-top:-.42em;border-left:.6em solid #6b2f16;border-right:0}.at-axis.is-y::after{bottom:100%;left:50%;margin-left:-.42em;border-bottom:.6em solid #6b2f16;border-top:0}
.at-axis b{position:absolute;font:900 italic max(15px,calc(var(--u)*1.9))/1 var(--serif);color:#6b2f16}.at-axis.is-x b{right:-.2em;bottom:.45em}.at-axis.is-y b{top:-.1em;left:.6em}
button.at-point{position:relative;height:calc(var(--u)*7.7);min-height:44px;padding:0;border:0;border-radius:10px;background:none;box-shadow:none;color:#4a2f12}
button.at-point::before{content:'';position:absolute;left:50%;top:50%;width:calc(var(--u)*1.5);height:calc(var(--u)*1.5);translate:-50% -50%;border-radius:50%;background:#6b4320;box-shadow:0 0 0 3px #f5e3b6;transition:.15s}
button.at-point span{position:absolute;left:50%;top:calc(50% + var(--u)*1.1);translate:-50% 0;padding:0 .3em;border-radius:5px;white-space:nowrap;font-weight:800;font-size:max(11px,calc(var(--u)*1.45));line-height:1.35;background:#f3deaecc}
button.at-point:hover:not(:disabled),button.at-point:active:not(:disabled){border:0;background:none;box-shadow:none;transform:none}
button.at-point:hover:not(:disabled)::before{width:calc(var(--u)*2.5);height:calc(var(--u)*2.5);background:#d5301f;box-shadow:0 0 0 3px #fff3cf,0 0 18px #ff8a5c}
button.at-point:disabled{opacity:1}
button.at-point.active,button.at-point.active:disabled{background:none;box-shadow:none;z-index:2}
button.at-point.active::before{width:calc(var(--u)*4.4);height:calc(var(--u)*4.4);border-radius:0;box-shadow:none;background:conic-gradient(from 45deg,#0000 0 0),linear-gradient(45deg,#0000 41%,#d5301f 41% 59%,#0000 59%),linear-gradient(-45deg,#0000 41%,#d5301f 41% 59%,#0000 59%);filter:drop-shadow(0 2px 0 #fff3cf)}
button.at-point.active span{color:#fff;background:#d5301f}
.at-tower{position:absolute;right:calc(50% + var(--u)*.7);bottom:calc(50% - var(--u)*1.6);width:calc(var(--u)*4.2);z-index:1;pointer-events:none;animation:at-rise .5s cubic-bezier(.3,1.6,.5,1)}
@keyframes at-rise{from{opacity:0;transform:translateY(40%) scale(.4)}}
.at-tower .at-ray{transform-box:fill-box;transform-origin:center;animation:at-ray 1.6s ease-in-out infinite alternate}@keyframes at-ray{from{opacity:.35;transform:scale(.8)}to{opacity:.95;transform:scale(1.15)}}
button.at-point.is-beacon span{color:#fff;background:#1f6f8f}
button.at-point.is-beacon:not(.active)::before{background:#1f6f8f;box-shadow:0 0 0 3px #fff3cf,0 0 0 6px #1f6f8f}
button.at-point.is-dug::before{opacity:0}
.at-find{position:absolute;left:50%;top:50%;width:calc(var(--u)*7);translate:-50% -80%;z-index:4;pointer-events:none;animation:at-pop .55s cubic-bezier(.3,1.7,.5,1)}@keyframes at-pop{from{opacity:0;transform:translateY(30%) scale(.3)}}
.at-spade{position:absolute;left:50%;top:50%;width:calc(var(--u)*7);translate:-20% -92%;z-index:5;pointer-events:none;transform-origin:10% 95%;animation:at-dig .4s 3 ease-in-out}@keyframes at-dig{0%,100%{transform:rotate(18deg) translateY(-14%)}55%{transform:rotate(-6deg) translateY(4%)}}
.at-sand{position:absolute;left:50%;top:50%;width:calc(var(--u)*.7);aspect-ratio:1;border-radius:50%;background:#b98544;z-index:5;opacity:0;pointer-events:none;animation:at-sand .4s 3 ease-out}@keyframes at-sand{40%{opacity:0;transform:none}45%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy))}}
.at-side{display:grid;align-content:start;gap:calc(var(--u)*.95)}.at-side .stack{gap:calc(var(--u)*.75)}
.at-side p{color:#d6f3f7;font-size:max(13px,calc(var(--u)*1.55))}
.at-clue{display:grid;grid-template-columns:calc(var(--u)*4) 1fr;align-items:center;gap:.7em;min-height:calc(var(--u)*5);padding:.2em 1em .2em .7em;border-radius:12px;color:#eafcff;font-weight:900;font-size:max(16px,calc(var(--u)*2.1));background:#0b3d52e6;box-shadow:inset 0 0 0 2px #7fdcec88}
.at-clue svg{width:88%}
.at-clue.is-shut{color:#9fd0dc;font-size:max(14px,calc(var(--u)*1.7));background:#0b3d5277;box-shadow:inset 0 0 0 2px #7fdcec33}.at-clue.is-shut svg{opacity:.35;filter:grayscale(1)}
#hint{min-height:calc(var(--u)*4.1);padding:.25em 1em;font-size:max(15px,calc(var(--u)*1.75))}
.at-worth{display:flex;justify-content:space-between;align-items:center;padding:.4em 1em;border-radius:12px;color:#1b1408;font-weight:900;background:linear-gradient(#ffe39a,#e6b85c);font-size:max(15px,calc(var(--u)*1.8))}.at-worth b{font-size:1.4em}
@media(max-width:700px){.at{grid-template-columns:1fr}.at-map{padding:14px 10px}button.at-point{height:58px}.at-tower{width:32px}.at-find,.at-spade{width:52px}.at-clue{grid-template-columns:30px 1fr}}
`);
backdrop(art(1600,900,`
<defs>
  <linearGradient id="atSky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#1f7fa6"/><stop offset="1" stop-color="#8fdbe4"/></linearGradient>
  <linearGradient id="atSea" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#1c93ab"/><stop offset="1" stop-color="#0a4a66"/></linearGradient>
  <linearGradient id="atWood" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#c0803f"/><stop offset="1" stop-color="#6f3f18"/></linearGradient>
  <linearGradient id="atGold" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff0b8"/><stop offset=".5" stop-color="#f2c14b"/><stop offset="1" stop-color="#a8701a"/></linearGradient>
</defs>
<rect width="1600" height="900" fill="url(#atSky)"/><rect width="1600" height="900" fill="#052a3a" opacity=".34"/>
<g fill="#f2fdff" opacity=".6"><path class="at-cloud" d="M120 170q28-34 68-12 24-30 60-6 40-4 40 26H112q-6-4 8-8Z"/><path class="at-cloud" d="M1180 120q28-30 62-12 24-26 56-4 36-2 36 24H1172q-6-4 8-8Z"/></g>
<path d="M0 470H1600V900H0Z" fill="url(#atSea)"/>${Array.from({length:30},(_,i)=>`<path class="at-ripple" style="animation-delay:-${(scatter(i)*5).toFixed(1)}s" d="M${(scatter(i+4)*1560).toFixed(0)} ${(500+scatter(i+50)*380).toFixed(0)}q16-9 32 0t32 0" stroke="#c9f6fb" stroke-opacity=".35" stroke-width="4" fill="none"/>`).join('')}
<g transform="translate(30 560)"><ellipse cx="60" cy="116" rx="150" ry="34" fill="#f0d79a"/><path d="M52 112Q72 40 46-40" stroke="#8a5a2c" stroke-width="16" fill="none" stroke-linecap="round"/><g fill="#2f9a62"><path d="M46-42Q-30-74-64-20Q-10-44 46-34Z"/><path d="M46-42Q110-90 152-36Q96-50 46-34Z"/><path d="M46-42Q20-116-34-104Q14-84 42-36Z"/><path d="M46-42Q84-118 128-98Q74-84 50-36Z"/><path d="M44-40Q30 0 0 14Q14-20 44-40Z"/></g><circle cx="40" cy="-30" r="9" fill="#7a4a22"/><circle cx="56" cy="-28" r="9" fill="#7a4a22"/></g>
<g transform="translate(1500 470)"><path d="M-22 60 -14-60H14L22 60Z" fill="#f7f4ec"/><path d="M-19 20H19L17-6H-17ZM-15-34H15L14-54H-14Z" fill="#d5503c"/><rect x="-13" y="-84" width="26" height="24" fill="#ffe08a"/><path d="M-18-84 0-104 18-84Z" fill="#d5503c"/><ellipse cy="66" rx="70" ry="16" fill="#8fa08a"/></g>`));
css(`.at-cloud{animation:at-cloud 34s linear infinite alternate}@keyframes at-cloud{to{transform:translateX(110px)}}.at-ripple{animation:at-ripple 3.4s ease-in-out infinite alternate}@keyframes at-ripple{to{transform:translateX(26px)}}`);

const AT_LAND=art(640,440,`<g fill="none" stroke="#5f9aa0" stroke-width="3" opacity=".5"><path d="M30 60q12-8 24 0t24 0M560 90q12-8 24 0t24 0M40 330q12-8 24 0t24 0M540 380q12-8 24 0t24 0"/></g><path d="M120 90Q190 40 300 62T480 70Q560 110 536 190T560 320Q520 400 400 384T210 396Q100 380 104 290T84 180Q86 120 120 90Z" fill="#cfae6a" opacity=".45" stroke="#8a5a24" stroke-width="3" stroke-dasharray="10 7"/><path d="M430 128l22-32 20 32M458 132l24-38 24 38M170 330l20-28 20 28" stroke="#8a5a24" stroke-width="4" fill="none" opacity=".45" stroke-linejoin="round"/>
  <g transform="translate(143 394)" opacity=".7"><circle r="32" fill="none" stroke="#8a5a24" stroke-width="3"/><path d="M0-40 8 0 0 40-8 0ZM-40 0 0-8 40 0 0 8Z" fill="#a3522a"/><text y="-44" text-anchor="middle" style="font:900 16px Pretendard,sans-serif" fill="#7a3a16">N</text></g>`).replace('<svg','<svg preserveAspectRatio="none"');
const AT_TOWER=art(60,84,`<circle class="at-ray" cx="30" cy="17" r="16" fill="#ffe08a" opacity=".6"/><path d="M19 80 24 28H36L41 80Z" fill="#fffaf0" stroke="#5a2a16" stroke-width="2.500"/><path d="M22 52 23 41H37L38 52ZM20.500 70 21.400 61H38.600L39.500 70Z" fill="#d5402c"/><rect x="24" y="11" width="12" height="16" fill="#ffdf6b" stroke="#5a2a16" stroke-width="2.500"/><path d="M20 12 30 2 40 12Z" fill="#d5402c" stroke="#5a2a16" stroke-width="2"/>`);
const AT_CHEST=art(120,104,`<circle cx="60" cy="48" r="46" fill="#ffe08a" opacity=".55"/><path d="M14 44Q14 12 60 12T106 44Z" transform="translate(0 -8)" fill="url(#atWood)" stroke="#3a1f0a" stroke-width="4"/><path d="M20 42Q60 20 100 42L94 52H26Z" fill="url(#atGold)"/><circle cx="42" cy="36" r="7" fill="#ff7a6a"/><circle cx="76" cy="34" r="7" fill="#6fe0ff"/><path d="M12 50H108V96H12Z" fill="url(#atWood)" stroke="#3a1f0a" stroke-width="4"/><path d="M12 62H108M30 50V96M90 50V96" stroke="url(#atGold)" stroke-width="7"/><rect x="50" y="56" width="20" height="20" rx="3" fill="url(#atGold)" stroke="#3a1f0a" stroke-width="3"/>`);
const AT_HOLE=art(120,80,'<ellipse cx="60" cy="50" rx="54" ry="24" fill="#c99a56" stroke="#7a4c1e" stroke-width="4"/><ellipse cx="60" cy="50" rx="38" ry="14" fill="#2c1808"/>');
const AT_SPADE=art(90,120,'<path d="M20 92 66 18" stroke="#8a5a2c" stroke-width="9" stroke-linecap="round"/><path d="M52 10 82 28" stroke="#8a5a2c" stroke-width="9" stroke-linecap="round"/><path d="M4 112Q-2 88 14 76L36 90Q32 110 4 112Z" fill="#aab4c4" stroke="#33404f" stroke-width="3"/>');
const atClue=i=>i<used?`<div class="at-clue">${AT_TOWER}<span>${escapeText(r.hints[i])}</span></div>`:`<div class="at-clue is-shut">${AT_TOWER}<span>단서 ${i+1} · 아직 닫힘</span></div>`;
const scene={
  view(){
    return world('at',`<div class="at-map">${AT_LAND}<div class="at-grid" role="group" aria-label="좌표평면"><div class="at-axis is-x"><b>x</b></div><div class="at-axis is-y"><b>y</b></div>${r.options.map((v,i)=>`<button class="at-point" data-pick="${i}"><span>${v}</span></button>`).join('')}</div></div>
      <div class="at-side"><h2>보물이 묻힌 점을 찾으세요</h2><p>거리는 가로와 세로로 움직인 칸 수의 합입니다.</p><div class="stack" id="at-clues" aria-live="polite"></div>
      <button id="hint"></button><div class="at-worth"><span>지금 맞히면</span><b id="at-now"></b></div><button class="primary" id="commit">표시한 곳 파기</button></div>`);
  },
  clues(){
    $('at-clues').innerHTML=[0,1,2].map(atClue).join('');
    $('at-now').textContent=12-2*used+'점';
    $('hint').textContent=used<3?'단서 '+(used+1)+' 열기 (−2점)':'단서를 모두 열었어요';$('hint').disabled=used===3;
    r.beacons.slice(0,used).forEach(i=>{const b=stage.querySelector(`[data-pick="${i}"]`);if(!b.classList.contains('is-beacon')){b.classList.add('is-beacon');b.insertAdjacentHTML('beforeend',`<i class="at-tower">${AT_TOWER}</i>`);}});
  },
  hint(){ this.clues(); sound((noise,tone)=>{tone(0,.5,'triangle',330,330,.14);tone(.12,.6,'triangle',494,494,.12);}); },
  sync(last){
    if(last===undefined)return this.clues();
    sound((noise,tone)=>{noise(0,.08,'bandpass',1200,700,.25);tone(.02,.08,'sine',260,180,.2);});
  },
  play(gain,done){
    const spot=stage.querySelector(`[data-pick="${picks[0]}"]`), treasure=stage.querySelector(`[data-pick="${r.answer[0]}"]`);
    spot.insertAdjacentHTML('beforeend',`<i class="at-spade">${AT_SPADE}</i>`+Array.from({length:8},(_,i)=>`<i class="at-sand" style="--dx:calc(var(--u)*${((scatter(i)-.5)*9).toFixed(1)});--dy:calc(var(--u)*${-(2+scatter(i+9)*4).toFixed(1)})"></i>`).join(''));
    sound((noise,tone)=>{[.2,.6,1].forEach(d=>noise(d,.2,'bandpass',900,400,.45));gain>0?chime(tone,1.3):(tone(1.3,.35,'sine',300,170,.2),tone(2,.5,'triangle',523,523,.12));});
    after(1250,()=>{spot.querySelectorAll('.at-spade,.at-sand').forEach(el=>el.remove());spot.classList.add('is-dug');spot.insertAdjacentHTML('beforeend',`<i class="at-find">${gain>0?AT_CHEST:AT_HOLE}</i>`);});
    after(gain>0?1300:2000,()=>{if(gain>0)return;treasure.classList.add('is-dug');treasure.insertAdjacentHTML('beforeend',`<i class="at-find">${AT_CHEST}</i>`);});
    after(gain>0?2100:2800,done);
  },
};
