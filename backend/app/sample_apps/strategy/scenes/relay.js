// 두 개의 열쇠: 횃불이 타는 성문. 빨간 열쇠는 이미 꽂혀 있고, 알맞은 파란 열쇠를 골라 함께 돌립니다.
css(`
.rl{grid-template-columns:41fr 57fr;align-items:center;gap:calc(var(--u)*2)}
.rl-door{position:relative;height:calc(var(--u)*41);perspective:calc(var(--u)*110)}
.rl-door>svg{position:absolute;inset:0;width:100%;height:100%}
.rl-leaf{transition:transform 1.3s cubic-bezier(.5,0,.2,1)}
.rl-leaf.is-left{transform-origin:11.4% 50%}.rl-leaf.is-right{transform-origin:88.6% 50%}
.rl-door.is-open .is-left{transform:rotateY(66deg)}.rl-door.is-open .is-right{transform:rotateY(-66deg)}
.rl-light svg{position:absolute;inset:0;width:100%;height:100%}
.rl-light{opacity:.0;transition:opacity 1s .15s}
.rl-door.is-open .rl-light{opacity:1}
.rl-beam{position:absolute;left:50%;top:52%;width:190%;aspect-ratio:1;translate:-50% -50%;border-radius:50%;opacity:0;transition:opacity 1s .4s;pointer-events:none;
  background:repeating-conic-gradient(#ffe9a855 0 5deg,transparent 5deg 17deg);-webkit-mask:radial-gradient(circle,#000 12%,transparent 60%);mask:radial-gradient(circle,#000 12%,transparent 60%);animation:rl-spin 26s linear infinite}
.rl-door.is-open .rl-beam{opacity:1}
@keyframes rl-spin{to{rotate:360deg}}
.rl-disc{transform-box:fill-box;transform-origin:center;transition:transform .5s cubic-bezier(.5,0,.3,1.3)}
.rl-door.is-turning .rl-disc{transform:rotate(90deg)}
.rl-in{opacity:0}.rl-door.is-filled .rl-in{opacity:1}
.rl-wait{animation:rl-wait 1.6s ease-in-out infinite alternate}
@keyframes rl-wait{from{opacity:.25}to{opacity:1}}
.rl-door.is-filled .rl-wait{display:none}
.rl-door.is-locked{animation:rl-shake .5s}
.rl-door.is-locked .rl-ring{stroke:#ff4a3a}
.rl-door.is-locked .rl-disc{transform:none}
@keyframes rl-shake{0%,100%{transform:none}20%{transform:translateX(-7px)}40%{transform:translateX(7px)}60%{transform:translateX(-5px)}80%{transform:translateX(4px)}}
.rl-side{display:grid;gap:calc(var(--u)*1.5)}
.rl-side h2{text-align:center}
.rl-side h2 b{color:#8cc4ff}
/* 벽에 못 박은 양피지 단서 */
.rl-clues{display:grid;grid-template-columns:repeat(3,1fr);gap:calc(var(--u)*1.2)}
.rl-clue{position:relative;display:grid;place-items:center;text-align:center;min-height:calc(var(--u)*7);padding:calc(var(--u)*.9);color:#3a2412;font-weight:800;font-size:max(14px,calc(var(--u)*1.75));line-height:1.3;
  background:radial-gradient(ellipse at 50% 40%,#f6e7c1,#e2c893 78%,#b98f55);border-radius:3px;box-shadow:0 .5em 1em #0009;clip-path:polygon(1% 4%,8% 0,30% 3%,55% 0,80% 3%,99% 1%,98% 30%,100% 62%,98% 97%,72% 100%,45% 97%,20% 100%,1% 98%,2% 60%,0 34%)}
.rl-clue b{color:#a3271a;font:900 1.6em/1.1 var(--serif)}
.rl-clue::before{content:'';position:absolute;top:.4em;left:50%;width:.55em;height:.55em;margin-left:-.27em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ddd,#555);box-shadow:0 1px 2px #0008}
/* 열쇠 걸이 */
.rl-rack{display:grid;grid-template-columns:repeat(4,1fr);row-gap:calc(var(--u)*.8);padding:0 calc(var(--u)*1)}
.rl-key{position:relative;height:calc(var(--u)*12.6);display:grid;justify-items:center;align-items:end}
.rl-key::before{content:'';position:absolute;left:0;right:0;top:0;height:calc(var(--u)*1.5);background:linear-gradient(#a8743f,#6d431f 60%,#472a11);box-shadow:0 3px 6px #0008,inset 0 1px 0 #ffffff33}
.rl-key svg{height:calc(var(--u)*11.8);transform-origin:50% 0;transition:transform .25s,filter .25s;filter:drop-shadow(0 4px 4px #000a)}
.rl-key text{font:900 25px Pretendard,system-ui,sans-serif;fill:#12233f}
.rl-key:hover:not(:disabled) svg{animation:rl-swing .9s ease-in-out infinite alternate}
@keyframes rl-swing{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}
.rl-key.active svg{transform:translateY(calc(var(--u)*.5)) scale(1.08);filter:drop-shadow(0 0 10px #6db6ff) drop-shadow(0 0 26px #3f8cff)}
.rl-key.active,.rl-key.active:disabled{background:none;box-shadow:none}
.rl-key.correct:not(.active) svg{filter:drop-shadow(0 0 8px #ffe08a) drop-shadow(0 0 22px #e6b85c)}
.rl-key.correct:not(.active)::after{content:'정답';position:absolute;bottom:0;left:62%;padding:.1em .6em;border-radius:99px;background:var(--gold);color:#1b1408;font-size:.85em;font-weight:900}
.rl-go{justify-self:center;min-width:46%}
@media(max-width:700px){.rl{grid-template-columns:1fr}.rl-light svg{overflow:hidden}}
`);
backdrop(art(1600,900,`
<defs>
  <pattern id="rlBrick" width="176" height="88" patternUnits="userSpaceOnUse"><rect width="176" height="88" fill="#15102a"/>
    <rect x="3" y="3" width="170" height="38" rx="5" fill="#2b2147"/><rect x="-85" y="47" width="170" height="38" rx="5" fill="#241b3e"/><rect x="91" y="47" width="170" height="38" rx="5" fill="#302552"/>
    <path d="M6 5h164" stroke="#fff" stroke-opacity=".07" stroke-width="2"/></pattern>
  <radialGradient id="rlTorch"><stop stop-color="#ffb454" stop-opacity=".75"/><stop offset=".4" stop-color="#ff7a2e" stop-opacity=".28"/><stop offset="1" stop-color="#ff7a2e" stop-opacity="0"/></radialGradient>
  <radialGradient id="rlDark" cx=".5" cy=".42" r=".75"><stop offset=".35" stop-color="#0a0616" stop-opacity="0"/><stop offset="1" stop-color="#06030e" stop-opacity=".92"/></radialGradient>
  <linearGradient id="rlFlame" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#fff3b0"/><stop offset=".4" stop-color="#ffb23e"/><stop offset="1" stop-color="#ff5a1e"/></linearGradient>
  <linearGradient id="rlWood" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#9a6236"/><stop offset=".55" stop-color="#6f4122"/><stop offset="1" stop-color="#472712"/></linearGradient>
  <linearGradient id="rlGold" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff0b8"/><stop offset=".4" stop-color="#e9b84d"/><stop offset="1" stop-color="#8d5c14"/></linearGradient>
  <linearGradient id="rlStone" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#9d92b8"/><stop offset="1" stop-color="#5b5178"/></linearGradient>
  <linearGradient id="rlBlue" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#a9d6ff"/><stop offset=".4" stop-color="#3f8ff0"/><stop offset="1" stop-color="#1b4fa0"/></linearGradient>
  <linearGradient id="rlRed" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffb3a6"/><stop offset=".4" stop-color="#e2473a"/><stop offset="1" stop-color="#8f1d18"/></linearGradient>
  <radialGradient id="rlLight" cx=".5" cy=".6" r=".7"><stop stop-color="#fffbe6"/><stop offset=".45" stop-color="#ffdf8c"/><stop offset="1" stop-color="#e08c2c"/></radialGradient>
</defs>
<rect width="1600" height="900" fill="url(#rlBrick)"/>
<path d="M0 760H1600V900H0Z" fill="#120d22"/><path d="M0 760H1600M0 800H1600M0 850H1600M300 760 180 900M600 760 530 900M1000 760 1070 900M1300 760 1420 900" stroke="#3a2f5c" stroke-width="3"/>
<rect width="1600" height="900" fill="url(#rlDark)"/>
${[110,1490].map((x,i)=>`<circle cx="${x}" cy="300" r="330" fill="url(#rlTorch)" class="rl-glow" style="animation-delay:-${i*.7}s"/>
<path d="M${x-9} 330h18l-5 130h-8z" fill="#5a3a20"/><path d="M${x-26} 316h52l-9 34h-34z" fill="#3b3b4a"/><path d="M${x-26} 316h52v8h-52z" fill="#70708a"/>
<path class="rl-fire" style="animation-delay:-${i*.4}s" d="M${x} 318c-34-6-34-46-12-70 2 16 10 18 12 6 1-16-4-28 6-44 6 24 34 40 26 78-4 20-18 30-32 30z" fill="url(#rlFlame)"/>`).join('')}`));
css(`.rl-fire{transform-box:fill-box;transform-origin:50% 100%;animation:rl-fire .5s ease-in-out infinite alternate}
@keyframes rl-fire{from{transform:scale(1,1) skewX(-3deg)}to{transform:scale(.92,1.12) skewX(4deg)}}
.rl-glow{animation:rl-glow 1.3s ease-in-out infinite alternate}@keyframes rl-glow{from{opacity:.75}to{opacity:1}}`);

const rlDisc=(x,color,label,name)=>`<g class="rl-disc ${name}"><circle cx="${x}" cy="292" r="36" fill="url(#${color})" stroke="#0006" stroke-width="2"/><circle cx="${x}" cy="292" r="25" fill="#fbf3df" stroke="#0004" stroke-width="2"/><text x="${x}" y="303" text-anchor="middle" style="font:900 30px Pretendard,system-ui,sans-serif" fill="#1b1f2e">${label}</text></g>`;
const rlLeaf=(right)=>{
  const at=x=>right?420-x:x, d=right?'M210 400V56A162 126 0 0 1 372 182V400Z':'M48 400V182A162 126 0 0 1 210 56V400Z';
  const planks=[88,129,170].map(x=>`M${at(x)} ${182-126*Math.sqrt(1-((x-210)/162)**2)}V400`).join('');
  const band=y=>`<rect x="${right?210:48}" y="${y}" width="162" height="17" fill="url(#rlGold)"/>`+[62,96,163,196].map(x=>`<circle cx="${at(x)}" cy="${y+8.5}" r="4" fill="#fff3c4" stroke="#7a4c0c"/>`).join('');
  const lock=at(129), color=right?'#4f9bff':'#ff6a5a';
  return art(420,400,`<path d="${d}" fill="url(#rlWood)" stroke="#2a1407" stroke-width="3"/><path d="${planks}" stroke="#2a1407" stroke-opacity=".55" stroke-width="3" fill="none"/>${band(204)}${band(362)}
    <path d="M${at(208)} 60V400" stroke="#ffdca0" stroke-opacity=".25" stroke-width="3"/>
    <circle cx="${lock}" cy="292" r="52" fill="url(#rlGold)" stroke="#5e3c0c" stroke-width="2"/><circle class="rl-ring" cx="${lock}" cy="292" r="43" fill="#1a1210" stroke="${color}" stroke-width="7"/>
    ${right?`<g class="rl-wait"><circle cx="${lock}" cy="292" r="34" fill="#2f7ce0" opacity=".35"/><path d="M${lock} 272a11 11 0 1 0 .01 0Zm-6 18h12l5 24h-22Z" fill="#a9d6ff"/></g>`:''}
    ${right?rlDisc(lock,'rlBlue','','rl-in'):rlDisc(lock,'rlRed','?','')}`,'rl-leaf '+(right?'is-right':'is-left'));
};
const rlArch=()=>{
  const joints=Array.from({length:11},(_,i)=>{const a=(15+i*15)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return `M${210+163*c} ${182-127*s}L${210+204*c} ${176-168*s}`;}).join('')+[232,290,348].map(y=>`M6 ${y}H48M372 ${y}H414`).join('');
  return art(420,400,`<path fill-rule="evenodd" d="M4 400V176A206 170 0 0 1 416 176V400H372V182A162 126 0 0 0 48 182V400Z" fill="url(#rlStone)" stroke="#1a1330" stroke-width="3"/><path d="${joints}" stroke="#2c2346" stroke-width="3" fill="none"/>
    <path d="M182 2H238L228 60H192Z" fill="#b9aed4" stroke="#2c2346" stroke-width="3"/><path d="M210 14 222 30 210 48 198 30Z" fill="#f3c552" stroke="#7a4c0c" stroke-width="2"/>`);
};
const rlKey=n=>art(64,128,`<rect x="27" y="58" width="10" height="66" rx="3" fill="url(#rlBlue)" stroke="#0d2a5c" stroke-width="1.5"/><rect x="21" y="60" width="22" height="7" rx="2" fill="#bfe0ff" stroke="#0d2a5c" stroke-width="1.5"/>
  <path d="M37 96h14v9H37zM37 111h18v10H37z" fill="url(#rlBlue)" stroke="#0d2a5c" stroke-width="1.5"/><circle cx="32" cy="32" r="30" fill="url(#rlBlue)" stroke="#0d2a5c" stroke-width="2"/><circle cx="32" cy="32" r="21" fill="#fbf3df" stroke="#0d2a5c" stroke-opacity=".5" stroke-width="2"/>
  <path d="M12 22a22 22 0 0 1 16-14" stroke="#fff" stroke-opacity=".8" stroke-width="3" fill="none" stroke-linecap="round"/><text x="32" y="41" text-anchor="middle">${n}</text>`);

const scene={
  view(r){
    // "파란 열쇠의 수를 찾으세요. 단서 · 단서 · 단서"
    const [ask,clues]=r.prompt.split(/\.\s+/);
    return world('rl',`<div class="rl-door">${art(420,400,'<path d="M48 400V182A162 126 0 0 1 372 182V400Z" fill="#0a0612"/>')}<div class="rl-light" style="position:absolute;inset:0">${art(420,400,'<path d="M48 400V182A162 126 0 0 1 372 182V400Z" fill="url(#rlLight)"/><path d="M130 400 190 250H230L290 400Z" fill="#fff" opacity=".45"/>')}</div>
      ${rlLeaf(false)}${rlLeaf(true)}<div class="rl-beam"></div>${rlArch()}</div>
      <div class="rl-side"><h2>${escapeText(ask).replace('파란 열쇠','<b>파란 열쇠</b>')}</h2>
      <div class="rl-clues">${clues.split(/\s*·\s*/).map(c=>`<div class="rl-clue"><span>${escapeText(c).replace(/(\d+)(?!.*\d)/,'<b>$1</b>')}</span></div>`).join('')}</div>
      <div class="rl-rack">${r.options.map((n,i)=>`<button data-option="${i}" class="bare rl-key" aria-label="파란 열쇠 ${n}">${rlKey(n)}</button>`).join('')}</div>
      <button class="primary rl-go" id="commit">두 열쇠 함께 돌리기</button></div>`);
  },
  play(r,pick,gain,done){
    const door=stage.querySelector('.rl-door'), key=stage.querySelector(`[data-option="${pick}"] svg`), hole=stage.querySelector('.is-right .rl-ring');
    door.querySelector('.is-right .rl-in text').textContent=r.options[pick];
    flyTo(key,hole,{ms:750,scale:.62,lift:60});
    sound((noise,tone)=>{
      noise(0,.5,'bandpass',500,2600,.25);
      tone(.75,.05,'square',1800,1400,.07);
      [1.0,1.2].forEach(d=>{tone(d,.14,'sine',150,55,.6);noise(d,.08,'lowpass',900,300,.35);});
      if(gain>0){noise(1.55,1.1,'lowpass',160,420,.5);tone(1.55,1,'sawtooth',60,95,.05);chime(tone,2.1);}else buzz(tone,1.5);
    });
    after(740,()=>{door.classList.add('is-filled');key.style.visibility='hidden';});
    after(950,()=>door.classList.add('is-turning'));
    after(1550,()=>door.classList.add(gain>0?'is-open':'is-locked'));
    after(gain>0?3000:2200,done);
  },
};
