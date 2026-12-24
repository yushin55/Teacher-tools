// 뒤섞인 호외: 마감 직전의 신문사. 책상에 흩어진 원고를 신문 지면에 차례로 붙이고 윤전기를 돌립니다.
css(`
.ps{grid-template-columns:43fr 55fr;gap:calc(var(--u)*1.2) calc(var(--u)*2)}
.ps-desk{display:grid;align-content:start;gap:calc(var(--u)*1)}
.ps-desk h2{color:#ffe9bd}
.ps-desk>p{padding:.3em .8em;border-radius:8px;background:#1d110ab8;color:#f0d6a8;font-size:max(13px,calc(var(--u)*1.45))}
.ps-strips{display:grid;gap:calc(var(--u)*1.1);padding:calc(var(--u)*1.6) calc(var(--u)*1.4);border-radius:12px;background:linear-gradient(#7a4a28,#56321a);box-shadow:inset 0 2px 0 #ffffff30,inset 0 0 40px #0007,0 1em 2em #0009}
button.ps-strip{position:relative;padding:.75em 1em .75em 1.5em;min-height:calc(var(--u)*5.2);text-align:left;color:#2b1d10;font-weight:700;font-size:max(15px,calc(var(--u)*1.75));line-height:1.35;border:0;border-radius:2px;
  background:repeating-linear-gradient(#0000 0 1.9em,#c9a86a55 1.9em calc(1.9em + 1px)),linear-gradient(100deg,#fffaf0,#f3e6c8);box-shadow:0 .35em .9em #0008;transform:rotate(var(--tilt))}
button.ps-strip::before{content:'';position:absolute;left:.55em;top:.5em;bottom:.5em;width:3px;background:#d9493b}
button.ps-strip:hover:not(:disabled){border:0;transform:rotate(0) translateX(calc(var(--u)*.7));box-shadow:0 .6em 1.4em #000a,0 0 0 3px #f2b84b}
button.ps-strip:active:not(:disabled){box-shadow:0 .2em .5em #0008}
button.ps-strip.is-used:disabled{opacity:1;color:#0000;background:#0000002e;box-shadow:inset 0 0 0 2px #0003}
button.ps-strip.is-used::before{opacity:0}
/* 호외 지면 */
.ps-page{position:relative;display:grid;grid-template-rows:auto 1fr;gap:calc(var(--u)*.8);padding:calc(var(--u)*1.5) calc(var(--u)*2) calc(var(--u)*1.8);color:#1f1a14;background:linear-gradient(100deg,#f7efdc,#eadfc4);box-shadow:0 1em 2.4em #000b,inset 0 0 60px #b9955a33;transition:transform .6s cubic-bezier(.3,1.4,.5,1),box-shadow .6s}
.ps-head{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;border-bottom:3px double #1f1a14;padding-bottom:calc(var(--u)*.7)}
.ps-head b{font:900 calc(var(--u)*5)/1 var(--serif);letter-spacing:.12em;margin-right:-.12em;color:#a3201a}
.ps-head span{font:700 max(12px,calc(var(--u)*1.25))/1.35 var(--serif);color:#4b3d2b}.ps-head span:last-child{text-align:right}
.ps-body{display:grid;grid-template-columns:1fr calc(var(--u)*13);gap:calc(var(--u)*1.5)}
.ps-slots{display:grid;grid-auto-rows:1fr;gap:calc(var(--u)*.9)}
.ps-photo{align-self:start}.ps-photo svg{border:2px solid #1f1a14;width:100%}
.ps-photo i{display:block;height:calc(var(--u)*13);margin-top:calc(var(--u)*.8);background:repeating-linear-gradient(#1f1a1466 0 2px,transparent 2px .62em)}
button.ps-slot{position:relative;display:grid;grid-template-columns:auto 1fr;align-items:center;gap:.7em;width:100%;min-height:calc(var(--u)*4.7);padding:.35em .7em;text-align:left;color:#1f1a14;font-weight:800;font-size:max(15px,calc(var(--u)*1.95));line-height:1.35;border:0;border-radius:3px;background:#fffdf6;box-shadow:0 2px 5px #0004}
button.ps-slot b{display:grid;place-items:center;width:1.65em;height:1.65em;border-radius:50%;background:#1f1a14;color:#f7efdc;font:900 1em/1 var(--serif)}
button.ps-slot:hover:not(:disabled){border:0;background:#fff3d2;box-shadow:0 2px 8px #0006;transform:none}
button.ps-slot:active:not(:disabled){box-shadow:0 1px 3px #0006;transform:none}
button.ps-slot.is-empty:disabled{opacity:1;background:#0000000a;box-shadow:inset 0 0 0 2px #1f1a1433;color:#6f5f48;font-weight:600}
button.ps-slot.is-empty b{background:#1f1a1433;color:#1f1a14}
button.ps-slot:disabled{opacity:1}
/* 교정: 틀린 곳부터 붉은 물결줄 */
button.ps-slot.is-wrong{background:#ffe1da;box-shadow:0 0 0 3px #d5301f}
button.ps-slot.is-wrong::after{content:'여기부터 다시';position:absolute;right:-.5em;top:-.8em;padding:.1em .7em;color:#fff;background:#d5301f;border-radius:99px;font-size:.82em;transform:rotate(3deg)}
button.ps-slot.is-after{background:#fff0eb}
.ps-stamp{position:absolute;right:3.5%;bottom:8%;padding:.1em .5em;font:900 calc(var(--u)*3.6)/1.25 var(--serif);color:#c22417;border:.12em solid;border-radius:.2em;transform:rotate(-11deg) scale(2.4);opacity:0;transition:transform .28s cubic-bezier(.5,0,.9,.6),opacity .15s;pointer-events:none}
.ps-page.is-printed{transform:translateY(calc(var(--u)*-.6)) scale(1.012);box-shadow:0 1.6em 3.4em #000c,0 0 60px #ffd98a66}
.ps-page.is-printed .ps-stamp{opacity:.92;transform:rotate(-11deg) scale(1)}
/* 윤전기 */
.ps-press{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:calc(var(--u)*1.4);margin-top:calc(var(--u)*.2)}
.ps-machine{width:calc(var(--u)*19)}
.ps-roll{transform-box:fill-box;transform-origin:center}
.is-rolling .ps-roll{animation:ps-roll .5s linear infinite}.is-rolling .ps-roll.is-back{animation-direction:reverse}
@keyframes ps-roll{to{transform:rotate(360deg)}}
.is-rolling{animation:ps-jolt .12s linear infinite alternate}@keyframes ps-jolt{to{transform:translateY(-2px)}}
.is-jammed{animation:ps-jam .45s}@keyframes ps-jam{20%{transform:translateX(-6px) rotate(-1deg)}45%{transform:translateX(6px) rotate(1deg)}70%{transform:translateX(-4px)}}
.ps-lamp{fill:#5a2c22;transition:fill .3s}.is-ready .ps-lamp{fill:#ffd45e}.is-rolling .ps-lamp{fill:#7dff9d}.is-jammed .ps-lamp{fill:#ff5340}
.ps-go{display:grid;gap:.45em}
.ps-go small{color:#e9cf9f;font-size:max(13px,calc(var(--u)*1.45))}
.ps-go small b{color:#ffd45e;letter-spacing:.1em}
.ps-copy{position:absolute;left:14%;bottom:4%;width:calc(var(--u)*7);aspect-ratio:3/4;z-index:4;pointer-events:none;background:linear-gradient(#a3201a 0 0) 50% 9%/52% 13% no-repeat,repeating-linear-gradient(#1f1a1455 0 2px,#0000 2px 7px) 50% 82%/78% 62% no-repeat,#f7efdc;box-shadow:0 4px 12px #0008;opacity:0}
.is-out .ps-copy{animation:ps-copy 1.7s var(--late) cubic-bezier(.2,.7,.5,1)}
@keyframes ps-copy{0%{opacity:0;transform:scale(.4)}12%{opacity:1}80%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy)) rotate(var(--turn)) scale(1.1)}}
@media(max-width:700px){.ps{grid-template-columns:1fr}.ps-body{grid-template-columns:1fr}.ps-photo{display:none}.ps-machine{width:130px}.ps-head b{font-size:34px}.ps-stamp{font-size:26px}}
`);
backdrop(art(1600,900,`
<defs>
  <linearGradient id="psWall" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2a1a12"/><stop offset="1" stop-color="#3d2417"/></linearGradient>
  <radialGradient id="psLamp" cx=".5" cy="0" r="1"><stop stop-color="#ffd58a" stop-opacity=".6"/><stop offset=".55" stop-color="#ffb34d" stop-opacity=".14"/><stop offset="1" stop-color="#ffb34d" stop-opacity="0"/></radialGradient>
  <linearGradient id="psNight" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#0d1a3c"/><stop offset="1" stop-color="#28407a"/></linearGradient>
  <linearGradient id="psIron" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#5d6f6a"/><stop offset="1" stop-color="#27332f"/></linearGradient>
</defs>
<rect width="1600" height="900" fill="url(#psWall)"/>
<path d="M0 0" /><g stroke="#1c100a" stroke-opacity=".55" stroke-width="3">${Array.from({length:13},(_,i)=>`<path d="M${i*133} 0V700"/>`).join('')}</g>
${[[18,120],[1402,120]].map(([x,y])=>`<g transform="translate(${x} ${y})"><rect width="180" height="300" rx="6" fill="#1c100a"/><rect x="10" y="10" width="160" height="280" fill="url(#psNight)"/><g fill="#142752">${[[14,150,40],[52,110,34],[90,170,36],[128,130,40]].map(([a,b,w])=>`<rect x="${a}" y="${b}" width="${w}" height="${290-b}"/>`).join('')}</g><g fill="#ffd98a">${Array.from({length:16},(_,i)=>`<rect x="${20+(i%8)*19}" y="${188+Math.floor(i/8)*34+scatter(i+x)*20}" width="7" height="9" opacity="${.3+scatter(i*3+x)*.7}"/>`).join('')}</g><path d="M90 10V290M10 150H170" stroke="#1c100a" stroke-width="8"/></g>`).join('')}
<g transform="translate(108 520)"><circle r="46" fill="#1c100a"/><circle r="38" fill="#f4e6c4"/><path d="M0 0V-26M0 0 -10 -17" stroke="#1c100a" stroke-width="5" stroke-linecap="round"/><path d="M0-34v6M34 0h-6M0 34v-6M-34 0h6" stroke="#1c100a" stroke-width="3"/><path class="ps-second" d="M0 8V-32" stroke="#d5301f" stroke-width="2.5"/></g>
<g>${Array.from({length:9},(_,i)=>`<g transform="translate(${1412+(i%3)*58} ${486+Math.floor(i/3)*74}) rotate(${scatter(i+5)*10-5})"><rect width="48" height="62" fill="#efe2c2"/><path d="M8 12H40M8 22H40M8 30H34M8 38H40M8 46H30" stroke="#5f4a30" stroke-width="3" opacity=".6"/><circle cx="24" cy="3" r="4" fill="#d5301f"/></g>`).join('')}</g>
<path d="M0 760H1600V900H0Z" fill="#20130c"/><path d="M0 760H1600" stroke="#5a371f" stroke-width="6"/>
${[330,1270].map(x=>`<path d="M${x} 0V56" stroke="#120a06" stroke-width="6"/><path d="M${x-70} 92Q${x} 26 ${x+70} 92Z" fill="#2f5a4a"/><ellipse cx="${x}" cy="92" rx="70" ry="9" fill="#ffe7ad"/><path d="M${x-68} 94 ${x-420} 900H${x+420}L${x+68} 94Z" fill="url(#psLamp)"/>`).join('')}`));
css(`.ps-second{animation:ps-second 60s steps(60) infinite}@keyframes ps-second{to{transform:rotate(360deg)}}`);

// 기사 사진. 이어지는 순서는 드러나지 않게 소재만 보여 줍니다
const PS_PHOTO={
  '화단의 흙이 바싹 말랐다.':'<rect width="120" height="90" fill="#cfd8c8"/><path d="M0 62H120V90H0Z" fill="#8b6a48"/><path d="M10 72l14-6 12 7 16-8 14 8 18-7 20 8" stroke="#5d4329" stroke-width="2" fill="none"/><g stroke="#4d6b3c" stroke-width="4" fill="none"><path d="M22 66q-6-18 4-28M44 66q8-14 2-30M66 66q-4-16 4-26"/></g><g fill="#c78f45"><circle cx="27" cy="36" r="7"/><circle cx="46" cy="34" r="7"/><circle cx="71" cy="38" r="7"/></g><path d="M84 40h28v34h-28z" fill="#5b7f94"/><path d="M84 40h28v6h-28z" fill="#8fb0c2"/>',
  '도서관에서 낡은 지도를 발견했다.':'<rect width="120" height="90" fill="#b7a98a"/><g fill="#6d4a2d"><rect x="4" y="6" width="50" height="78"/></g><g>'+[0,1,2].map(r=>['#8c3b2e','#3f6b56','#c08a2e','#41597f','#7a4a6b'].map((c,i)=>'<rect x="'+(8+i*9)+'" y="'+(10+r*25)+'" width="7" height="20" fill="'+c+'"/>').join('')).join('')+'</g><path d="M62 30 80 24 98 30 114 24V72L98 78 80 72 62 78Z" fill="#f0dfb4" stroke="#5f4a30" stroke-width="2"/><path d="M80 24V72M98 30V78" stroke="#5f4a30" stroke-width="1.5"/><path d="M68 62q10-16 20-8t18-14" stroke="#b02a1c" stroke-width="2.5" stroke-dasharray="4 3" fill="none"/>',
  '강에 떠다니는 쓰레기가 늘었다.':'<rect width="120" height="90" fill="#c9dbe0"/><path d="M0 40Q30 30 60 38T120 34V90H0Z" fill="#7fa56a"/><path d="M0 56Q30 46 60 54T120 50V90H0Z" fill="#5d93ad"/><path d="M6 66q8-5 16 0t16 0M70 74q8-5 16 0t16 0" stroke="#d8eef6" stroke-width="2.5" fill="none"/><g transform="rotate(18 56 66)"><rect x="46" y="60" width="26" height="11" rx="4" fill="#e9f6ef"/><rect x="72" y="63" width="7" height="5" fill="#d5301f"/></g><g transform="rotate(-14 96 62)"><rect x="86" y="58" width="18" height="9" rx="2" fill="#d58a2e"/></g>',
};
const PS_ANY='<rect width="120" height="90" fill="#cdbf9f"/><rect x="22" y="30" width="76" height="46" rx="6" fill="#3a332a"/><rect x="42" y="20" width="26" height="12" rx="3" fill="#3a332a"/><circle cx="60" cy="53" r="17" fill="#8a7d66"/><circle cx="60" cy="53" r="11" fill="#1f1a14"/><circle cx="55" cy="48" r="4" fill="#fff"/><rect x="80" y="36" width="12" height="7" fill="#ffd98a"/>';
const PS_MACHINE=art(200,118,`<rect x="6" y="96" width="188" height="16" rx="4" fill="#1c2522"/><path d="M16 96V22a10 10 0 0 1 10-10H174a10 10 0 0 1 10 10V96Z" fill="url(#psIron)" stroke="#131a18" stroke-width="3"/><path d="M26 20H174" stroke="#fff" stroke-opacity=".25" stroke-width="3"/>
  <path d="M0 80Q40 80 52 60T100 54 148 70 200 76" stroke="#f7efdc" stroke-width="9" fill="none"/><path d="M6 80h12M182 75h12" stroke="#1f1a14" stroke-width="3"/>
  ${[[56,44,22,''],[100,72,22,' is-back'],[144,46,22,'']].map(([x,y,r,back])=>`<g class="ps-roll${back}"><circle cx="${x}" cy="${y}" r="${r}" fill="#c9d3cf" stroke="#131a18" stroke-width="3"/><circle cx="${x}" cy="${y}" r="6" fill="#131a18"/><path d="M${x-r+4} ${y}H${x+r-4}M${x} ${y-r+4}V${y+r-4}" stroke="#7c8b86" stroke-width="3"/></g>`).join('')}
  <circle class="ps-lamp" cx="176" cy="26" r="6" stroke="#131a18" stroke-width="2"/><circle cx="27" cy="28" r="7" fill="#e6b85c" stroke="#131a18" stroke-width="2"/><path d="M27 28 31 24" stroke="#131a18" stroke-width="2"/>`);
const scene={
  view(lines){
    this.shown=[];
    return world('ps',`<div class="ps-desk"><h2>기사를 읽을 순서대로 붙이세요</h2><p>원고를 누르면 지면에 붙고, 지면의 문장을 누르면 다시 떨어집니다.</p>
      <div class="ps-strips">${order.map((i,k)=>`<button class="ps-strip" data-pick="${i}" style="--tilt:${[-.7,.5,-.35,.8,-.5][k%5]}deg">${escapeText(lines[i])}</button>`).join('')}</div>
      <div class="ps-press"><div class="ps-machine">${PS_MACHINE}</div><div class="ps-go"><button class="primary" id="check">윤전기 돌리기</button><small id="ps-points"></small></div></div></div>
      <div class="ps-page"><div class="ps-head"><span>제 ${round+1} 호<br>쌤메이드 신문</span><b>호외</b><span>마감 5분 전<br>편집실 특보</span></div>
      <div class="ps-body"><div class="ps-slots" role="group" aria-label="편집한 기사">${lines.map((_,k)=>`<button class="ps-slot" data-undo="${k}"><b>${k+1}</b><span></span></button>`).join('')}</div>
      <div class="ps-photo">${art(120,90,PS_PHOTO[lines[0]]||PS_ANY)}<i></i></div></div><div class="ps-stamp" aria-hidden="true">발행</div></div>
      ${Array.from({length:9},(_,i)=>`<i class="ps-copy" style="--late:${i*.09}s;--dx:calc(var(--u) * ${Math.round(scatter(i+3)*96-10)});--dy:calc(var(--u) * ${-Math.round(18+scatter(i+31)*30)});--turn:${Math.round(scatter(i+77)*620-310)}deg"></i>`).join('')}`);
  },
  sync(lines){
    stage.querySelectorAll('[data-pick]').forEach(b=>{const used=picked.includes(Number(b.dataset.pick));b.classList.toggle('is-used',used);b.disabled=used;});
    stage.querySelectorAll('[data-undo]').forEach((b,k)=>{
      const i=picked[k], empty=i===undefined, fresh=!empty&&!this.shown.includes(i);
      b.disabled=empty;b.classList.toggle('is-empty',empty);b.classList.remove('is-wrong','is-after');
      b.lastElementChild.textContent=empty?(k===0?'첫 문장을 고르세요':''):lines[i];
      if(empty)b.setAttribute('aria-label',(k+1)+'번째 빈칸');else b.removeAttribute('aria-label');
      if(!fresh||calm)return;
      // 책상 위 원고가 있던 자리에서 지면으로 날아옵니다
      const from=stage.querySelector(`[data-pick="${i}"]`).getBoundingClientRect(), to=b.getBoundingClientRect();
      b.animate([{transform:`translate(${from.left-to.left}px,${from.top-to.top}px) rotate(-3deg)`,zIndex:5},{transform:'none',zIndex:5}],{duration:380,easing:'cubic-bezier(.3,.9,.3,1)'});
      sound(noise=>noise(0,.16,'highpass',1800,4200,.12));
    });
    this.shown=[...picked];
    stage.querySelector('.ps-machine').classList.toggle('is-ready',picked.length===lines.length);
    stage.querySelector('.ps-machine').classList.remove('is-jammed');
    const p=pressPoints();
    $('ps-points').innerHTML='이번 호 특종 점수 <b aria-label="'+p+'점">'+'★'.repeat(p)+'☆'.repeat(3-p)+'</b>';
  },
  wrong(k){
    stage.querySelectorAll('[data-undo]').forEach((b,i)=>{b.classList.toggle('is-wrong',i===k);b.classList.toggle('is-after',i>k);});
    const machine=stage.querySelector('.ps-machine');
    machine.classList.remove('is-ready');void machine.offsetWidth;machine.classList.add('is-jammed');
    const p=pressPoints();$('ps-points').innerHTML='이번 호 특종 점수 <b aria-label="'+p+'점">'+'★'.repeat(p)+'☆'.repeat(3-p)+'</b>';
    sound((noise,tone)=>{noise(0,.35,'lowpass',900,200,.4);buzz(tone,.2);});
  },
  play(done){
    const machine=stage.querySelector('.ps-machine');
    machine.classList.add('is-rolling');
    sound((noise,tone)=>{for(let i=0;i<9;i++){noise(i*.13,.09,'bandpass',500,900,.3);tone(i*.13,.06,'square',95,70,.07);}tone(1.42,.09,'sine',190,60,.6);chime(tone,1.6);});
    after(550,()=>stage.querySelector('.ps').classList.add('is-out'));
    after(1400,()=>stage.querySelector('.ps-page').classList.add('is-printed'));
    after(2100,()=>machine.classList.remove('is-rolling'));
    after(2300,done);
  },
};
