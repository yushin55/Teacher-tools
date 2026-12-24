// 셈 대장간: 화덕이 타는 밤. 수 쇳덩이와 기호 연장을 모루에 차례로 올려 주문받은 수를 두드려 냅니다.
css(`
.fg{gap:calc(var(--u)*1.2)}
.fg-top{display:grid;grid-template-columns:calc(var(--u)*24) 1fr;gap:calc(var(--u)*2);align-items:center}
/* 쇠사슬에 매단 주문서 */
.fg-order{position:relative;display:grid;justify-items:center;padding:calc(var(--u)*1.4) calc(var(--u)*1.2) calc(var(--u)*1.2);margin-top:calc(var(--u)*1.6);border-radius:8px;color:#4a2408;background:radial-gradient(ellipse at 50% 40%,#fbe9c0,#dfb978);box-shadow:0 0 0 calc(var(--u)*.5) #5a3216,0 .6em 1.4em #000b;transform-origin:50% -60%;animation:fg-sway 5s ease-in-out infinite alternate}
@keyframes fg-sway{from{transform:rotate(-1.3deg)}to{transform:rotate(1.3deg)}}
.fg-order::before{content:'';position:absolute;bottom:calc(100% + var(--u)*.5);left:18%;right:18%;height:calc(var(--u)*4);border:solid #8b8f9c;border-width:0 .28em;opacity:.9}
.fg-order span{font-weight:900;font-size:max(14px,calc(var(--u)*1.8))}
.fg-order b{font:900 max(46px,calc(var(--u)*8.4))/1 var(--serif);color:#b1331a;text-shadow:0 2px 0 #fff6}
.fg-order.is-big b{font-size:max(36px,calc(var(--u)*6))}
/* 모루 위 식 */
.fg-anvil{position:relative;padding:0 0 calc(var(--u)*7.6)}
.fg-anvil>svg{position:absolute;left:0;right:0;bottom:0;width:100%;height:calc(var(--u)*12.4)}
.fg-bed{position:relative;z-index:1;display:grid;grid-template-columns:1.25fr .85fr 1.25fr .85fr 1.25fr;gap:calc(var(--u)*1);align-items:center;padding:0 calc(var(--u)*7)}
.fg-slot{display:grid;place-items:center;height:calc(var(--u)*10.6);border-radius:10px;font:900 max(26px,calc(var(--u)*4.8))/1 Pretendard,system-ui,sans-serif;color:#fff3d0;box-shadow:inset 0 0 0 3px #ffb06655;background:#1a0f0b99;transition:background .3s,box-shadow .3s}
.fg-slot:nth-child(even){border-radius:50%;height:calc(var(--u)*7.6)}
.fg-slot:empty::before{content:'수';font-size:.42em;color:#ffb06699}.fg-slot:nth-child(even):empty::before{content:'기호'}
.fg-slot.is-next:empty{box-shadow:inset 0 0 0 3px #ffd45e,0 0 22px #ffb04488;animation:fg-next 1.1s ease-in-out infinite alternate}@keyframes fg-next{to{background:#4a240f}}
.fg-slot:not(:empty){color:#3a1204;background:radial-gradient(circle at 50% 38%,#fff3b0,#ffb03c 48%,#e8611c);box-shadow:0 0 0 2px #ffe3a0,0 0 26px #ff8a2caa}
.fg-hit{position:absolute;z-index:4;left:0;right:0;top:0;height:calc(var(--u)*10.6);display:grid;place-items:center;text-align:center;font:900 max(34px,calc(var(--u)*6.4))/1 var(--serif);color:#5a1a05;border-radius:14px;margin:0 calc(var(--u)*7);background:radial-gradient(ellipse at 50% 40%,#fffbe0,#ffcf5e 40%,#f0701e);box-shadow:0 0 0 3px #fff0b8,0 0 70px #ff9a3c;opacity:0;transform:scale(.7)}
.fg.is-done .fg-hit{opacity:1;transform:none;transition:.35s cubic-bezier(.3,1.7,.5,1)}
.fg.is-off .fg-hit{background:radial-gradient(ellipse at 50% 40%,#e9edf5,#a9b2c4 50%,#6a7389);color:#20283a;box-shadow:0 0 0 3px #dfe5f0,0 0 40px #9fb0d055}
.fg-hit small{display:block;font:800 .28em/1.3 Pretendard,system-ui,sans-serif;color:inherit;opacity:.85;text-align:center}
.fg-spark{position:absolute;left:50%;top:calc(var(--u)*4.5);width:calc(var(--u)*.75);height:calc(var(--u)*.75);border-radius:50%;background:#fff0a8;box-shadow:0 0 10px #ff9a3c;opacity:0;z-index:5;pointer-events:none}
.is-strike .fg-spark{animation:fg-spark .55s ease-out}@keyframes fg-spark{0%{opacity:1;transform:none}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(.2)}}
.is-strike .fg-bed{animation:fg-jolt .18s}@keyframes fg-jolt{40%{transform:translateY(5px) scaleY(.96)}}
/* 쇳덩이와 연장 */
.fg-racks{display:grid;grid-template-columns:5fr 4fr;gap:calc(var(--u)*2)}
.fg-rack{display:grid;gap:calc(var(--u)*.7);padding:calc(var(--u)*1.1) calc(var(--u)*1.3) calc(var(--u)*1.5);border-radius:12px;background:linear-gradient(#4a2b18,#2e180c);box-shadow:inset 0 2px 0 #ffffff24,inset 0 0 30px #0009,0 .7em 1.4em #000a}
.fg-rack strong{color:#ffcf96;font-size:max(13px,calc(var(--u)*1.5));line-height:1.2}
.fg-rack div{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:calc(var(--u)*.9)}
button.fg-iron{min-height:0;height:calc(var(--u)*9.4);padding:0;border:0;border-radius:10px 10px 8px 8px;font:900 max(24px,calc(var(--u)*4))/1 Pretendard,system-ui,sans-serif;color:#f4f6fb;text-shadow:0 2px 0 #0007;background:linear-gradient(#8f98ab,#5c6478 45%,#3f4658);box-shadow:inset 0 3px 0 #ffffff55,inset 0 -5px 0 #0004,0 .3em .6em #0009}
button.fg-iron.is-op{color:#ffe08a;border-radius:50%;width:calc(var(--u)*9.4);justify-self:center;background:radial-gradient(circle at 40% 30%,#6a4a34,#33201400 90%),#3a2214;box-shadow:inset 0 0 0 4px #c98a3c,0 .3em .6em #0009}
button.fg-iron:hover:not(:disabled){border:0;transform:translateY(-4px);box-shadow:inset 0 3px 0 #ffffff55,0 0 0 3px #ffd45e,0 0 26px #ff9a3caa}
button.fg-iron.is-op:hover:not(:disabled){box-shadow:inset 0 0 0 4px #ffd45e,0 0 26px #ff9a3caa}
button.fg-iron:active:not(:disabled){box-shadow:0 0 0 3px #ffd45e}
button.fg-iron:disabled{opacity:.4}
button.fg-iron.active,button.fg-iron.active:disabled{opacity:1;color:#ffcf96;text-shadow:none;background:#1a0f0b;box-shadow:inset 0 0 0 2px #ffb06655}
button.fg-iron.active:not(:disabled)::after{content:'되돌리기';position:absolute;left:50%;top:100%;translate:-50% -45%;padding:.1em .6em;border-radius:99px;white-space:nowrap;font:800 max(11px,calc(var(--u)*1.2))/1.5 Pretendard,system-ui,sans-serif;color:#3a1204;background:#ffd45e;text-shadow:none}
.fg-iron{position:relative}
.fg-go{display:flex;align-items:center;justify-content:center;gap:calc(var(--u)*2);flex-wrap:wrap}
.fg-go p{color:#ffcf96;font-size:max(13px,calc(var(--u)*1.5))}
.fg-hammer{position:absolute;z-index:6;left:56%;top:calc(var(--u)*-9);width:calc(var(--u)*17);opacity:0;transform-origin:92% 92%;pointer-events:none}
.is-hammer .fg-hammer{opacity:1;animation:fg-hammer .5s 3 cubic-bezier(.6,0,.7,.3)}@keyframes fg-hammer{0%,100%{transform:rotate(34deg)}58%{transform:rotate(34deg)}76%{transform:rotate(-26deg)}}
@media(max-width:700px){.fg-top,.fg-racks{grid-template-columns:1fr}.fg-order{width:60%;justify-self:center}.fg-bed{padding:0 8px}.fg-slot{height:64px}.fg-slot:nth-child(even){height:50px}.fg-anvil{padding-bottom:50px}.fg-anvil>svg{height:84px}.fg-hit{height:64px;margin:0 8px}button.fg-iron{height:58px}button.fg-iron.is-op{width:58px}}
`);
backdrop(art(1600,900,`
<defs>
  <pattern id="fgBrick" width="150" height="76" patternUnits="userSpaceOnUse"><rect width="150" height="76" fill="#1c0f10"/><rect x="3" y="3" width="144" height="32" rx="4" fill="#3a2222"/><rect x="-72" y="41" width="144" height="32" rx="4" fill="#331d1e"/><rect x="78" y="41" width="144" height="32" rx="4" fill="#402727"/></pattern>
  <radialGradient id="fgFire"><stop stop-color="#ffb04a" stop-opacity=".85"/><stop offset=".45" stop-color="#ff6a1e" stop-opacity=".3"/><stop offset="1" stop-color="#ff6a1e" stop-opacity="0"/></radialGradient>
  <linearGradient id="fgFlame" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#fff3b0"/><stop offset=".4" stop-color="#ffb23e"/><stop offset="1" stop-color="#ff4e14"/></linearGradient>
  <linearGradient id="fgIron" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#9aa3b8"/><stop offset=".3" stop-color="#596178"/><stop offset="1" stop-color="#262b3a"/></linearGradient>
  <linearGradient id="fgWood" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#a5662f"/><stop offset="1" stop-color="#5c3212"/></linearGradient>
</defs>
<rect width="1600" height="900" fill="url(#fgBrick)"/><rect width="1600" height="900" fill="#0d0507" opacity=".38"/>
<circle class="fg-glow" cx="70" cy="600" r="560" fill="url(#fgFire)"/><circle class="fg-glow is-late" cx="1540" cy="640" r="430" fill="url(#fgFire)" opacity=".7"/>
<path d="M-60 780V430Q-60 330 60 330T190 430V780Z" fill="#231314" stroke="#5a3230" stroke-width="16"/><path d="M-30 770V460Q-20 370 60 370T160 460V770Z" fill="#120707"/><g class="fg-flames"><path d="M-10 770Q-34 660 16 600Q20 650 44 640Q40 560 78 510Q82 590 112 610Q120 640 134 620Q160 700 136 770Z" fill="url(#fgFlame)"/><path d="M24 770Q10 700 48 660Q60 700 76 690Q80 650 96 640Q116 710 100 770Z" fill="#fff3b0"/></g><path d="M-40 770H176V790H-40Z" fill="#3b3b48"/>
<g transform="translate(1455 110)"><path d="M-30 0H150" stroke="#5c3212" stroke-width="16"/>${[[0,'M0 0V80M-20 80H20V104H-20Z'],[46,'M0 0V96M-9 96Q-26 118-14 142M9 96Q26 118 14 142'],[96,'M0 0V70M-14 70H14L20 116H-20Z']].map(([x,d])=>`<path transform="translate(${x} 8)" d="${d}" stroke="#7d8496" stroke-width="9" fill="#596178" stroke-linecap="round"/>`).join('')}</g>
${Array.from({length:26},(_,i)=>`<circle class="fg-ember" cx="${(scatter(i)*1600).toFixed(0)}" cy="${(700+scatter(i+30)*160).toFixed(0)}" r="${(1.4+scatter(i+60)*2.4).toFixed(1)}" fill="${i%2?'#ffb04a':'#ff7a2c'}" style="animation-duration:${(4+scatter(i+90)*5).toFixed(1)}s;animation-delay:-${(scatter(i+120)*9).toFixed(1)}s"/>`).join('')}
<path d="M0 788H1600V900H0Z" fill="#120809"/><path d="M0 788H1600" stroke="#5a3230" stroke-width="5"/>`));
css(`.fg-glow{animation:fg-glow 1.4s ease-in-out infinite alternate}.fg-glow.is-late{animation-delay:-.7s}@keyframes fg-glow{from{opacity:.62}}
.fg-flames{transform-box:fill-box;transform-origin:50% 100%;animation:fg-flames .45s ease-in-out infinite alternate}@keyframes fg-flames{from{transform:scale(1,.96) skewX(-2deg)}to{transform:scale(.95,1.07) skewX(3deg)}}
.fg-ember{animation:fg-ember linear infinite}@keyframes fg-ember{0%{opacity:0;transform:none}15%{opacity:.9}100%{opacity:0;transform:translate(60px,-620px)}}`);

const FG_ANVIL=art(700,120,`<ellipse cx="350" cy="114" rx="230" ry="9" fill="#000" opacity=".45"/><path d="M14 10H686Q676 40 600 44H470Q448 60 452 78H520V112H180V78H248Q252 60 230 44H150Q60 44 14 10Z" fill="url(#fgIron)" stroke="#12151f" stroke-width="4"/><path d="M20 13H680" stroke="#e3e9f5" stroke-opacity=".7" stroke-width="6"/>`).replace('<svg','<svg preserveAspectRatio="none"');
const FG_HAMMER=art(170,130,`<path d="M62 46 156 118" stroke="#3a1d08" stroke-width="20" stroke-linecap="round"/><path d="M62 46 156 118" stroke="#b0743c" stroke-width="13" stroke-linecap="round"/><g transform="rotate(37 52 40)"><rect x="14" y="14" width="72" height="50" rx="7" fill="url(#fgIron)" stroke="#12151f" stroke-width="4"/><path d="M20 22H80" stroke="#fff" stroke-opacity=".6" stroke-width="5"/></g>`);
const scene={
  view(){
    const iron=(v,i)=>`<button class="fg-iron${i>4?' is-op':''}" data-pick="${i}">${v}</button>`;
    return world('fg',`<div class="fg-top"><div class="fg-order${String(r.target).length>3?' is-big':''}"><span>주문받은 수</span><b>${r.target}</b></div>
      <div class="fg-anvil"><div class="fg-bed" role="group" aria-label="만든 식">${'<div class="fg-slot"></div>'.repeat(5)}</div><div class="fg-hit" role="status"></div>${FG_ANVIL}
      ${Array.from({length:22},(_,i)=>{const a=Math.PI*(1.04+.92*scatter(i+4)), d=9+scatter(i+44)*18;return `<i class="fg-spark" style="--dx:calc(var(--u)*${(Math.cos(a)*d).toFixed(1)});--dy:calc(var(--u)*${(Math.sin(a)*d*.8).toFixed(1)})"></i>`;}).join('')}<div class="fg-hammer">${FG_HAMMER}</div></div></div>
      <div class="fg-racks"><div class="fg-rack"><strong>수 쇳덩이</strong><div style="--n:5">${r.options.slice(0,5).map(iron).join('')}</div></div><div class="fg-rack"><strong>기호 연장</strong><div style="--n:4">${r.options.slice(5).map((v,i)=>iron(v,i+5)).join('')}</div></div></div>
      <div class="fg-go"><p>곱셈과 나눗셈을 먼저 계산합니다. 마지막에 누른 것을 다시 누르면 취소됩니다.</p><button class="primary" id="commit">망치로 두드려 완성하기</button></div>`);
  },
  sync(last){
    const turn=picks.length%2, end=picks[picks.length-1];
    // 수와 기호를 번갈아 놓고, 되돌리기는 마지막 것만
    stage.querySelectorAll('[data-pick]').forEach((b,i)=>{b.disabled=has(i)?i!==end:picks.length===5||(i>=5)!==(turn===1);});
    stage.querySelectorAll('.fg-slot').forEach((s,n)=>{s.textContent=picks[n]===undefined?'':r.options[picks[n]];s.classList.toggle('is-next',n===picks.length);});
    if(last===undefined)return;
    const on=has(last), slot=stage.querySelectorAll('.fg-slot')[picks.length-1];
    sound((noise,tone)=>{if(on){noise(0,.25,'highpass',2500,5200,.14);tone(.05,.3,'triangle',1250,1180,.16);}else noise(0,.18,'lowpass',900,300,.25);});
    if(!on||calm)return;
    const from=stage.querySelector(`[data-pick="${last}"]`).getBoundingClientRect(), to=slot.getBoundingClientRect();
    slot.animate([{transform:`translate(${from.left+from.width/2-to.left-to.width/2}px,${from.top+from.height/2-to.top-to.height/2}px) scale(.8)`},{transform:'none'}],{duration:330,easing:'cubic-bezier(.3,.9,.3,1)'});
  },
  play(gain,done){
    const fg=stage.querySelector('.fg'), anvil=stage.querySelector('.fg-anvil'), value=Math.round(evaluate(picks.map(i=>r.options[i]))*100)/100;
    anvil.classList.add('is-hammer');
    sound((noise,tone)=>{[.38,.88,1.38].forEach(d=>{tone(d,.5,'triangle',1480,1380,.2);tone(d,.12,'sine',190,70,.6);noise(d,.12,'highpass',3000,6000,.35);});gain>=10?chime(tone,1.75):tone(1.75,.5,'triangle',gain>=6?520:330,gain>=6?500:300,.16);});
    [380,880,1380].forEach(ms=>after(ms,()=>{anvil.classList.remove('is-strike');void anvil.offsetWidth;anvil.classList.add('is-strike');}));
    after(1500,()=>{
      anvil.classList.remove('is-hammer');
      stage.querySelector('.fg-hit').innerHTML=`<span>${value}<small>${gain>=10?'주문대로 완성!':'주문은 '+r.target}</small></span>`;
      fg.classList.add('is-done');fg.classList.toggle('is-off',gain<10);
    });
    after(2400,done);
  },
};
