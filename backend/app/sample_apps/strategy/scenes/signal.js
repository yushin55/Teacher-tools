// 신호탑의 비밀: 밤 언덕에 늘어선 열두 개의 탑. 수신기로 단서를 들을수록 후보가 아닌 탑의 불이 꺼집니다.
css(`
.sg{gap:calc(var(--u)*1.2)}
.sg-title{display:flex;align-items:baseline;justify-content:space-between;gap:1em;flex-wrap:wrap}
.sg-title p{font-size:max(13px,calc(var(--u)*1.45));color:#b9c8ee}
.sg-hill{position:relative;height:calc(var(--u)*30);margin-top:calc(var(--u)*-1)}
.sg-ground{position:absolute;left:-60%;width:220%;bottom:calc(var(--u)*-16);height:calc(var(--u)*36);pointer-events:none;-webkit-mask:linear-gradient(#000 55%,#0000);mask:linear-gradient(#000 55%,#0000)}
.scene .sg-ground svg{width:100%;height:100%}
.sg-tower{position:absolute;width:calc(var(--u)*10.6);height:calc(var(--u)*18.6);transform-origin:50% 100%;translate:-50% 0}
.sg-tower svg{width:100%;height:100%}
/* 탑이 촘촘해도 옆 탑이 대신 눌리지 않도록 탑 모양 안쪽만 눌립니다 */
.sg-tower,.sg-tower *{pointer-events:none}.sg-tower .hit{pointer-events:all}
.sg-tower .lamp{fill:#ffdf8a;transition:fill .5s}
.sg-tower .halo{opacity:.85;transform-box:fill-box;transform-origin:center;animation:sg-halo 2.4s ease-in-out infinite alternate;transition:opacity .5s}
@keyframes sg-halo{from{transform:scale(.85)}to{transform:scale(1.12)}}
.sg-tower text{font:900 27px Pretendard,system-ui,sans-serif;fill:#10204a}
.sg-tower .plate{fill:#fff4d2;transition:fill .5s}
.sg-tower:hover:not(:disabled){transform:translateY(-4px) scale(1.05);filter:drop-shadow(0 0 12px #ffdf8a)}
.sg-tower:focus-visible{outline-offset:0}
.sg-tower.is-off .lamp{fill:#2a3658}.sg-tower.is-off .halo{opacity:0}.sg-tower.is-off .plate{fill:#4a5880}.sg-tower.is-off text{fill:#1b2748}
.sg-tower.is-off .frame{stroke:#33436f}
.sg-tower .frame{stroke:#8ea6dd;transition:stroke .5s}
.sg-tower.is-missed .lamp{fill:#7a2b2b}.sg-tower.is-missed .plate{fill:#8a4a4a}
.sg-puff{opacity:0;transform-box:fill-box;transform-origin:center}
.sg-tower.is-missed .sg-puff{animation:sg-puff 1.1s ease-out}
@keyframes sg-puff{0%{opacity:0;transform:scale(.3)}25%{opacity:.8}100%{opacity:0;transform:translateY(-26px) scale(1.7)}}
/* 진짜 신호: 퍼지는 고리와 하늘을 훑는 빛 */
.sg-wave{position:absolute;left:50%;top:9%;width:calc(var(--u)*7);aspect-ratio:1;border-radius:50%;border:calc(var(--u)*.35) solid #ffe39a;translate:-50% -50%;opacity:0;pointer-events:none}
.sg-tower.is-found .sg-wave{animation:sg-wave 1.5s ease-out infinite}
.sg-tower.is-found .sg-wave:nth-of-type(2){animation-delay:.5s}.sg-tower.is-found .sg-wave:nth-of-type(3){animation-delay:1s}
@keyframes sg-wave{0%{opacity:.95;transform:scale(.3)}100%{opacity:0;transform:scale(4.4)}}
.sg-beam{position:absolute;left:50%;top:9%;width:calc(var(--u)*70);height:calc(var(--u)*13);margin-top:calc(var(--u)*-6.5);transform-origin:0 50%;pointer-events:none;opacity:0;clip-path:polygon(0 46%,100% 0,100% 100%,0 54%);background:linear-gradient(90deg,#fff3c0e6,#ffe08a55 45%,#ffe08a00)}
.sg-tower.is-found{z-index:3;filter:drop-shadow(0 0 16px #ffe08a)}
.sg-tower.is-found .sg-beam{opacity:1;animation:sg-sweep 4.6s ease-in-out infinite alternate}
@keyframes sg-sweep{from{transform:rotate(-168deg)}to{transform:rotate(-12deg)}}
/* 수신기 */
.sg-radio{position:relative;z-index:4;display:grid;grid-template-columns:repeat(4,1fr) calc(var(--u)*19);gap:calc(var(--u)*1);padding:calc(var(--u)*1.2);border-radius:14px;background:linear-gradient(#5a3b2a,#38231a);box-shadow:inset 0 2px 0 #ffffff2e,inset 0 0 0 3px #1c100a,0 .8em 1.6em #000a}
button.sg-dial{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:.1em .7em;min-height:calc(var(--u)*7.4);padding:.4em .8em;text-align:left;color:#ffe9bd;border:0;border-radius:9px;background:#170d08;box-shadow:inset 0 0 0 2px #7b5436,inset 0 3px 10px #000}
button.sg-dial:hover:not(:disabled){border:0;background:#241510;box-shadow:inset 0 0 0 2px #e6b85c,0 0 18px #e6b85c55}
button.sg-dial:active:not(:disabled){box-shadow:inset 0 0 0 2px #e6b85c}
.sg-dial svg{grid-row:1/3;width:calc(var(--u)*4.6);transition:transform .5s cubic-bezier(.3,1.5,.5,1)}
.sg-dial b{font-size:max(14px,calc(var(--u)*1.75));line-height:1.2}
.sg-dial small{color:#d1a877;font-size:max(12px,calc(var(--u)*1.35));line-height:1.25}
button.sg-dial.is-on:disabled{opacity:1;background:#10231a;box-shadow:inset 0 0 0 2px #53c98a,inset 0 0 22px #2f9e5c66}
.sg-dial.is-on svg{transform:rotate(132deg)}
.sg-dial.is-on small{color:#8dffbf;font-weight:800;font-size:max(14px,calc(var(--u)*1.65))}
.sg-meter{display:grid;align-content:center;gap:.35em;padding:.3em .9em;border-radius:9px;background:#0a1410;box-shadow:inset 0 0 0 2px #7b5436,inset 0 3px 12px #000;color:#cfe9da;font-weight:800;font-size:max(13px,calc(var(--u)*1.5))}
.sg-meter div{display:flex;justify-content:space-between}
.sg-bars{align-items:flex-end;gap:12%;gap:.28em;height:calc(var(--u)*2.7)}
.sg-bars i{flex:1;border-radius:2px;background:#56e39b;box-shadow:0 0 8px #56e39b99;transition:.3s}
.sg-bars i.is-out{background:#26382f;box-shadow:none}
@media(max-width:700px){.sg-radio{grid-template-columns:1fr 1fr}.sg-meter{grid-column:1/-1}.sg-bars{height:26px}.sg-hill{height:calc(var(--u)*50)}.sg-tower{width:calc(var(--u)*15);height:calc(var(--u)*26)}.sg-dial svg{width:34px}}
`);
backdrop(art(1600,900,`
<defs>
  <linearGradient id="sgSky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#070d2c"/><stop offset=".55" stop-color="#16276a"/><stop offset="1" stop-color="#2c3f8f"/></linearGradient>
  <radialGradient id="sgMoon"><stop stop-color="#fffbe6"/><stop offset=".25" stop-color="#fdf2c4"/><stop offset=".27" stop-color="#fdf2c4" stop-opacity=".25"/><stop offset="1" stop-color="#fdf2c4" stop-opacity="0"/></radialGradient>
  <radialGradient id="sgHalo"><stop stop-color="#fff1b8" stop-opacity=".95"/><stop offset=".35" stop-color="#ffd05e" stop-opacity=".45"/><stop offset="1" stop-color="#ffd05e" stop-opacity="0"/></radialGradient>
  <linearGradient id="sgHill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#24357c"/><stop offset="1" stop-color="#121d4e"/></linearGradient>
  <linearGradient id="sgNear" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#172459"/><stop offset="1" stop-color="#0a1130"/></linearGradient>
</defs>
<rect width="1600" height="900" fill="url(#sgSky)"/>
${Array.from({length:120},(_,i)=>`<circle cx="${scatter(i)*1600}" cy="${scatter(i+200)*520}" r="${.7+scatter(i+400)*1.9}" fill="#fff" opacity="${.35+scatter(i+90)*.65}"${i%6?'':` class="sg-star" style="animation-delay:-${i%5}s"`}/>`).join('')}
<g transform="translate(110 -10)"><circle cx="0" cy="190" r="190" fill="url(#sgMoon)"/><circle cx="-16" cy="178" r="7" fill="#e6d9a4" opacity=".7"/><circle cx="14" cy="208" r="10" fill="#e6d9a4" opacity=".7"/></g>
<path d="M0 560Q180 440 380 540T760 510 1140 545 1600 490V900H0Z" fill="#1c2c72" opacity=".8"/><path d="M0 660Q260 600 560 640T1120 630 1600 610V900H0Z" fill="url(#sgNear)"/>`));
css(`.sg-star{animation:sg-star 2.6s ease-in-out infinite alternate}@keyframes sg-star{to{opacity:.15}}`);

const SG_DIAL=art(50,50,`<circle cx="25" cy="25" r="23" fill="#0b0603" stroke="#9d6f45" stroke-width="2"/>${Array.from({length:9},(_,i)=>{const a=(-220+i*32.5)*Math.PI/180;return `<path d="M${25+18*Math.cos(a)} ${25+18*Math.sin(a)}L${25+21.5*Math.cos(a)} ${25+21.5*Math.sin(a)}" stroke="#e6b85c" stroke-width="2"/>`;}).join('')}<circle cx="25" cy="25" r="14" fill="#caa06b"/><circle cx="25" cy="25" r="14" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/><path d="M25 25 14 33" stroke="#3a2110" stroke-width="4" stroke-linecap="round"/>`);
// 탑 하나: 위 등불과 그 둘레의 빛, 철골, 번호판
// 언덕 두 겹. 앞 언덕에는 무전기를 든 아이들이 서 있습니다
const SG_GROUND=`<div class="sg-ground">${art(2200,340,'<path d="M0 60Q500 -6 1100 26T2200 40V340H0Z" fill="url(#sgHill)"/>').replace('<svg','<svg preserveAspectRatio="none"')}</div>`;
const SG_FRONT=`<div class="sg-ground is-front">${art(2200,340,'<path d="M0 150Q460 100 1100 136T2200 128V340H0Z" fill="url(#sgNear)"/>').replace('<svg','<svg preserveAspectRatio="none"')}</div>`;
const sgTower=n=>`<button class="bare sg-tower" data-num="${n}" aria-label="${n}번 탑">${art(94,165,`<circle class="halo" cx="47" cy="16" r="36" fill="url(#sgHalo)"/>
  <g class="frame" fill="none" stroke-width="3.4" stroke-linecap="round"><path d="M38 34 16 160M56 34 78 160M35 52 64 74M59 52 30 74M30 122 73 152M64 122 21 152M38 34H56"/></g><path d="M34 30H60L56 38H38Z" fill="#53659c"/>
  <rect class="lamp" x="38" y="8" width="18" height="20" rx="4" stroke="#53659c" stroke-width="2.5"/><path d="M33 9 47-3 61 9Z" fill="#6f83bd"/>
  <rect class="plate" x="21" y="78" width="52" height="38" rx="7" stroke="#53659c" stroke-width="3"/><text x="47" y="107" text-anchor="middle">${n}</text><g class="sg-puff" fill="#aab6d8"><circle cx="40" cy="8" r="10"/><circle cx="54" cy="4" r="12"/><circle cx="47" cy="-6" r="10"/></g><path class="hit" d="M30-6H64L66 72H80V120H72L82 164H12L22 120H14V72H28Z" fill="transparent"/>`)}
  <span class="sg-beam"></span><span class="sg-wave"></span><span class="sg-wave"></span><span class="sg-wave"></span></button>`;
const scene={
  view(){
    return world('sg',`<div class="sg-title"><h2>어느 탑이 신호를 보냈을까요?</h2><p>틀린 탑을 누르면 −2점 · 찾으면 최소 1점</p></div>
      <div class="sg-hill" role="group" aria-label="신호탑">${SG_GROUND}${numbers.slice(0,6).map(sgTower).join('')}${SG_FRONT}${numbers.slice(6).map(sgTower).join('')}</div>
      <div class="sg-radio">${clues.map(([name],i)=>`<button class="sg-dial" data-clue="${i}">${SG_DIAL}<b>${name}</b><small>듣기 −${price(i)}점</small></button>`).join('')}
      <div class="sg-meter"><div><span>이번 신호</span><b id="sg-now"></b></div><div class="sg-bars" aria-hidden="true">${Array.from({length:8},(_,i)=>`<i style="height:${30+i*10}%"></i>`).join('')}</div><div><span>남은 후보</span><b id="sg-left"></b></div></div></div>`);
  },
  sync(){
    stage.querySelectorAll('[data-num]').forEach((b,i)=>{
      const n=numbers[i], on=possible(n), front=i>5; // 앞줄은 뒷줄 사이사이에 서 있습니다
      b.style.left=(front?13.4:5.4)+(i%6)*16.2+'%';b.style.top=`calc(var(--u) * ${front?11.6+[.5,0,.3,.1,.4,.2][i%6]:[1.5,.9,.3,.1,.5,1.1][i%6]})`;
      b.disabled=!on;b.classList.toggle('is-off',!on);
    });
    stage.querySelectorAll('[data-clue]').forEach((b,i)=>{
      if(!opened.includes(i)||b.classList.contains('is-on'))return;
      b.disabled=true;b.classList.add('is-on');b.querySelector('small').textContent=clues[i][1];
      sound((noise,tone)=>{noise(0,.3,'bandpass',900,2600,.1);[.32,.45,.58].forEach(d=>tone(d,.07,'sine',880,880,.14));});
    });
    const points=signalPoints();
    $('sg-now').textContent=points+'점';$('sg-left').textContent=numbers.filter(possible).length+'개';
    stage.querySelectorAll('.sg-bars i').forEach((bar,i)=>bar.classList.toggle('is-out',i>=points));
  },
  miss(n){
    stage.querySelector(`[data-num="${n}"]`).classList.add('is-missed');
    sound((noise,tone)=>{noise(0,.5,'lowpass',1400,300,.3);tone(0,.4,'sawtooth',150,60,.08);});
  },
  play(done){
    stage.querySelectorAll('[data-num]').forEach(b=>{const hit=b.dataset.num==target;b.classList.toggle('is-off',!hit);b.classList.toggle('is-found',hit);});
    sound((noise,tone)=>{[0,.14,.28,.5,.78,1.06,1.34,1.48,1.62].forEach((d,i)=>tone(d,i>2&&i<6?.24:.1,'sine',988,988,.16));chime(tone,1.8);});
    after(2300,done);
  },
};
