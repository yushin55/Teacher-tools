// 궤도 설계국: 세 행성 가운데 하나로 로켓을 쏩니다. 행성을 두른 고리의 불 켜진 칸이 성공 확률입니다.
css(`
.ob{gap:calc(var(--u)*.8)}
.ob-top{display:flex;align-items:baseline;justify-content:space-between;gap:.4em 1.2em;flex-wrap:wrap}
.ob-top p{color:#c3b9f2;font-size:max(13px,calc(var(--u)*1.55))}
.ob-top p b{color:#ffe08a}
.ob-sky{position:relative;display:grid;grid-template-columns:repeat(3,1fr);gap:calc(var(--u)*1.6)}
button.ob-route{position:relative;display:grid;justify-items:center;align-content:start;gap:calc(var(--u)*.55);min-height:calc(var(--u)*30);padding:calc(var(--u)*.8) calc(var(--u)*1) calc(var(--u)*1.2);border:0;border-radius:18px;color:#f2eeff;background:radial-gradient(ellipse at 50% 34%,#4a3aa055,#140d3a66 70%);box-shadow:inset 0 0 0 2px #8d7bf055}
button.ob-route:nth-child(2){margin-top:calc(var(--u)*-1)}
button.ob-route:hover:not(:disabled){border:0;box-shadow:inset 0 0 0 3px #ffe08a,0 0 40px #8d7bf077;transform:translateY(-4px)}
button.ob-route:active:not(:disabled){box-shadow:inset 0 0 0 3px #ffe08a}
button.ob-route:disabled{opacity:.62}button.ob-route.is-mine:disabled,.is-solved button.ob-route:disabled{opacity:1}
button.ob-route.is-mine:disabled{box-shadow:inset 0 0 0 3px #ffe08a,0 0 40px #8d7bf088}
.ob-name{position:absolute;left:.9em;top:.6em;font:900 max(16px,calc(var(--u)*2))/1 var(--serif);color:#ffe08a}
.ob-planet{width:calc(var(--u)*18);height:calc(var(--u)*18)}
.ob-planet svg{width:100%;height:100%}
.ob-ring path{transition:stroke .3s}
.ob-globe{transform-box:fill-box;transform-origin:center;animation:ob-float 5s ease-in-out infinite alternate}
.ob-route:nth-child(2) .ob-globe{animation-delay:-2s}.ob-route:nth-child(3) .ob-globe{animation-delay:-3.4s}
@keyframes ob-float{from{transform:translateY(-3px) rotate(-2deg)}to{transform:translateY(3px) rotate(2deg)}}
.ob-odds{display:flex;align-items:center;gap:.45em;font-weight:800;font-size:max(13px,calc(var(--u)*1.55));color:#c3b9f2}
.ob-frac{display:inline-grid;font:900 max(19px,calc(var(--u)*2.7))/1.02 Pretendard,system-ui,sans-serif;color:#fff;text-align:center}
.ob-frac i{font-style:normal;padding:0 .18em .04em}.ob-frac i:first-child{border-bottom:.1em solid #ffe08a}
.ob-goods{display:flex;gap:.5em;font-weight:800;font-size:max(14px,calc(var(--u)*1.75))}
.ob-goods span{display:flex;align-items:center;gap:.35em;padding:.2em .7em;border-radius:99px;background:#0b0628aa;white-space:nowrap}
.ob-goods svg{width:1.35em;height:1.35em}
.ob-plan{min-height:1.9em;padding:.15em .7em;border-radius:10px;font-weight:900;font-size:max(14px,calc(var(--u)*1.75));color:#e8e2ff;font-variant-numeric:tabular-nums;visibility:hidden}
.is-solved .ob-plan{visibility:visible;background:#0b0628cc}
.ob-route.is-best .ob-plan{color:#1b1408;background:linear-gradient(#ffe9a8,#e6b85c)}
.ob-route.is-best::after{content:'최적 항로';position:absolute;right:.8em;top:.7em;padding:.15em .8em;border-radius:99px;color:#1b1408;background:#ffe08a;font-size:max(13px,calc(var(--u)*1.5));font-weight:900}
.is-solved .ob-route.is-best{box-shadow:inset 0 0 0 4px #ffe08a,0 0 50px #ffe08a77}
/* 발사대 */
.ob-base{display:grid;grid-template-columns:1fr calc(var(--u)*24) 1fr;align-items:center;height:calc(var(--u)*9.6)}
.ob-log{justify-self:start;padding:.45em 1em;border-radius:12px;background:#0b0628cc;box-shadow:inset 0 0 0 2px #8d7bf077;font-weight:800;color:#c3b9f2}
.ob-log b{display:block;font:900 max(20px,calc(var(--u)*2.6))/1.1 Pretendard,system-ui,sans-serif;color:#ffe08a;font-variant-numeric:tabular-nums}
.ob-log.is-last{justify-self:end;text-align:right}
.ob-pad{position:relative;height:100%}
.ob-pad>svg{position:absolute;left:0;bottom:0;width:100%}
.ob-rocket{position:absolute;left:50%;bottom:16%;width:calc(var(--u)*6.4);margin-left:calc(var(--u)*-3.2);z-index:6;pointer-events:none}
.ob-flame{opacity:0;transform-box:fill-box;transform-origin:50% 0}
.is-flying .ob-flame{opacity:1;animation:ob-flame .1s linear infinite alternate}@keyframes ob-flame{to{transform:scaleY(1.4)}}
.is-flying .ob-rocket{animation:ob-ready .09s linear 5 alternate}@keyframes ob-ready{to{translate:2px 0}}
.ob-mark{position:absolute;left:50%;top:calc(var(--u)*9.6);translate:-50% -50%;z-index:7;white-space:nowrap;pointer-events:none;padding:.15em .7em;border-radius:12px;font:900 max(20px,calc(var(--u)*3))/1.25 Pretendard,system-ui,sans-serif;animation:ob-mark .4s cubic-bezier(.3,1.6,.5,1)}
@keyframes ob-mark{from{opacity:0;transform:scale(.4)}}
.ob-mark.is-win{color:#0a3a22;background:#8dffbf;box-shadow:0 0 50px #8dffbf}.ob-mark.is-lose{color:#fff;background:#b3364d;box-shadow:0 0 50px #ff5f7a}
.ob-bit{position:absolute;left:50%;top:calc(var(--u)*9.6);width:calc(var(--u)*1.4);aspect-ratio:1;margin:calc(var(--u)*-.7);background:var(--c);clip-path:polygon(50% 0,100% 40%,75% 100%,25% 100%,0 40%);opacity:0;z-index:6;pointer-events:none;animation:ob-bit 1.1s ease-out}
@keyframes ob-bit{0%{opacity:1;transform:none}100%{opacity:0;transform:translate(var(--dx),var(--dy)) rotate(220deg)}}
@media(max-width:700px){.ob-sky{grid-template-columns:1fr}button.ob-route{min-height:0}button.ob-route:nth-child(2){margin:0}.ob-planet{width:130px;height:130px}.ob-base{grid-template-columns:1fr auto 1fr;height:90px;gap:8px}.ob-pad{width:80px}.ob-rocket{width:44px;margin-left:-22px}.ob-mark,.ob-bit{top:70px}}
`);
backdrop(art(1600,900,`
<defs>
  <linearGradient id="obSky" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#0b0530"/><stop offset=".5" stop-color="#1b0f55"/><stop offset="1" stop-color="#2d1160"/></linearGradient>
  <radialGradient id="obNeb1"><stop stop-color="#b04fd8" stop-opacity=".5"/><stop offset="1" stop-color="#b04fd8" stop-opacity="0"/></radialGradient>
  <radialGradient id="obNeb2"><stop stop-color="#3f7dff" stop-opacity=".45"/><stop offset="1" stop-color="#3f7dff" stop-opacity="0"/></radialGradient>
  <radialGradient id="obA" cx=".35" cy=".3" r=".8"><stop stop-color="#ffe3a8"/><stop offset=".5" stop-color="#f29a4b"/><stop offset="1" stop-color="#8a3d1c"/></radialGradient>
  <radialGradient id="obB" cx=".35" cy=".3" r=".8"><stop stop-color="#c9f7ff"/><stop offset=".5" stop-color="#3fa9d8"/><stop offset="1" stop-color="#154a80"/></radialGradient>
  <radialGradient id="obC" cx=".35" cy=".3" r=".8"><stop stop-color="#ffd3f2"/><stop offset=".5" stop-color="#c25bc9"/><stop offset="1" stop-color="#5a1f78"/></radialGradient>
  <radialGradient id="obEarth" cx=".5" cy="0" r="1"><stop stop-color="#6fc3ff"/><stop offset=".5" stop-color="#2a6fc0"/><stop offset="1" stop-color="#0c2a66"/></radialGradient>
</defs>
<rect width="1600" height="900" fill="url(#obSky)"/><ellipse cx="260" cy="240" rx="480" ry="330" fill="url(#obNeb1)"/><ellipse cx="1330" cy="560" rx="560" ry="380" fill="url(#obNeb2)"/>
${Array.from({length:190},(_,i)=>`<circle cx="${(scatter(i)*1600).toFixed(0)}" cy="${(scatter(i+300)*860).toFixed(0)}" r="${(.6+scatter(i+600)*1.9).toFixed(1)}" fill="${i%9?'#fff':'#ffe08a'}" opacity="${(.35+scatter(i+90)*.65).toFixed(2)}"${i%7?'':` class="ob-star" style="animation-delay:-${i%5}s"`}/>`).join('')}
<path class="ob-comet" d="M0 0 170 -34" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
<ellipse cx="800" cy="1330" rx="1500" ry="600" fill="#7fd0ff" opacity=".18"/><ellipse cx="800" cy="1330" rx="1450" ry="574" fill="url(#obEarth)"/><path d="M230 800Q380 770 520 786T700 772 640 830 420 846ZM940 768q160-6 260 22t60 48-190-4-150-34Z" fill="#4fbf7c" opacity=".7"/>`));
css(`.ob-star{animation:ob-star 2.4s ease-in-out infinite alternate}@keyframes ob-star{to{opacity:.1}}
.ob-comet{opacity:0;animation:ob-comet 11s 3s linear infinite}@keyframes ob-comet{0%{opacity:0;transform:translate(1500px,60px)}2%{opacity:.9}9%{opacity:0;transform:translate(300px,300px)}100%{opacity:0;transform:translate(300px,300px)}}`);

const OB_GLOBE=[
  '<circle r="44" fill="url(#obA)"/><path d="M-41-12Q0 4 41-14M-44 6Q0 22 44 4M-36 24Q0 38 36 24" stroke="#fff3cf" stroke-opacity=".45" stroke-width="6" fill="none"/><path d="M-43 10C-86 34-70 42-20 26S92-22 66-30Q58-32 41-16" fill="none" stroke="#ffd98a" stroke-width="7" stroke-linecap="round"/>',
  '<circle r="46" fill="url(#obB)"/><path d="M-36-22q16-14 30-6t2 18-22 8-10-20ZM4 6q18-8 28 2t-4 26-22-6-2-22ZM10-34q14-2 20 6t-10 8-10-14Z" fill="#7be08c"/><path d="M-42 14Q-20 22-4 34" stroke="#fff" stroke-opacity=".6" stroke-width="5" stroke-linecap="round" fill="none"/>',
  '<circle r="44" fill="url(#obC)"/><g fill="#7a2f96" opacity=".6"><circle cx="-16" cy="-14" r="10"/><circle cx="18" cy="8" r="13"/><circle cx="-12" cy="22" r="7"/><circle cx="14" cy="-24" r="6"/></g><circle cx="60" cy="-38" r="9" fill="#e9dcff"/>',
];
// 분모만큼 나눈 고리에서 분자만큼 불을 켭니다
const obRing=(a,b)=>Array.from({length:b},(_,i)=>{
  const gap=b>1?.05:0, p=t=>{const w=-Math.PI/2+t*Math.PI*2;return (86*Math.cos(w)).toFixed(1)+' '+(86*Math.sin(w)).toFixed(1);}, s=(i+gap)/b, e=(i+1-gap)/b;
  return `<path d="M${p(s)}A86 86 0 ${e-s>.5?1:0} 1 ${p(e)}" stroke="${i<a?'#8dffbf':'#ffffff24'}" stroke-width="13" fill="none"/>`;
}).join('');
const OB_GEM='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3H18L23 10 12 22 1 10Z" fill="#6fe8ff"/><path d="M6 3 9 10 12 22 1 10ZM18 3 15 10H9Z" fill="#fff" opacity=".45"/></svg>';
const OB_FUEL='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1Q22 12 20 17A8 7 0 0 1 4 17Q2 12 12 1Z" fill="#ff8a4c"/><path d="M12 10Q17 16 15.500 19A4 3.500 0 0 1 8.500 19Q7 16 12 10Z" fill="#ffe08a"/></svg>';
const OB_ROCKET=art(70,120,`<g class="ob-flame"><path d="M22 92Q35 150 48 92Z" fill="#ff8a3c"/><path d="M28 92Q35 128 42 92Z" fill="#fff0a8"/></g><path d="M16 60 2 92 20 86ZM54 60 68 92 50 86Z" fill="#e8543f" stroke="#3a1030" stroke-width="2.5" stroke-linejoin="round"/><path d="M35 2Q58 30 52 90H18Q12 30 35 2Z" fill="#f7f4ff" stroke="#3a1030" stroke-width="2.5"/><path d="M35 2Q49 17 52 36H18Q21 17 35 2Z" fill="#e8543f" stroke="#3a1030" stroke-width="2.5"/><circle cx="35" cy="53" r="11" fill="#6fd8ff" stroke="#e6b85c" stroke-width="4"/><path d="M29 50a7 7 0 0 1 6-5" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M18 78H52" stroke="#e6b85c" stroke-width="5"/>`);
const scene={
  view(){
    return world('ob',`<div class="ob-top"><h2>기대 순이익이 가장 큰 항로를 고르세요</h2><p><b>기대 순이익</b> = 성공 확률 × 보상 − 연료비 · 실패하면 보상 0, 연료비는 항상 냅니다</p></div>
      <div class="ob-sky">${options.map(([a,b,reward,cost],i)=>`<button class="ob-route" data-route="${i}" aria-label="항로 ${'ABC'[i]}, 성공 확률 ${b}분의 ${a}, 보상 ${reward}, 연료비 ${cost}"><span class="ob-name">항로 ${'ABC'[i]}</span>
        <span class="ob-planet"><svg viewBox="-100 -100 200 200" aria-hidden="true"><g class="ob-ring">${obRing(a,b)}</g><g class="ob-globe"><g transform="scale(1.18)">${OB_GLOBE[i]}</g></g></svg></span>
        <span class="ob-odds">성공 확률 <span class="ob-frac"><i>${a}</i><i>${b}</i></span></span><span class="ob-goods"><span>${OB_GEM}보상 ${reward}</span><span>${OB_FUEL}연료비 ${cost}</span></span>
        <span class="ob-plan">${a}/${b} × ${reward} − ${cost} = ${fmt(expected(options[i]))}</span></button>`).join('')}</div>
      <div class="ob-base"><div class="ob-log">누적 실제 수익<b id="ob-net">${net}</b></div><div class="ob-pad">${art(240,50,'<path d="M20 50 46 18H194L220 50Z" fill="#3b2f7a" stroke="#8d7bf0" stroke-width="3"/><path d="M60 18V4M180 18V4" stroke="#8d7bf0" stroke-width="5"/><circle cx="60" cy="4" r="4" fill="#ff6a6a"/><circle cx="180" cy="4" r="4" fill="#ff6a6a"/><path d="M66 34H174" stroke="#ffe08a" stroke-width="4" stroke-dasharray="12 8"/>')}<div class="ob-rocket">${OB_ROCKET}</div></div><div class="ob-log is-last">이번 탐사<b id="ob-now">대기</b></div></div>`);
  },
  play(i,success,gain,done){
    const route=stage.querySelector(`[data-route="${i}"]`), rocket=stage.querySelector('.ob-rocket');
    route.classList.add('is-mine');
    stage.querySelector('.ob-base').classList.add('is-flying');
    $('ob-now').textContent='비행 중';
    sound((noise,tone)=>{noise(0,1.7,'lowpass',180,900,.55);tone(.1,1.5,'sawtooth',50,190,.05);
      if(success){noise(1.75,.25,'lowpass',500,120,.4);chime(tone,1.9);}else{noise(1.7,.7,'lowpass',1600,90,.7);tone(1.7,.6,'sine',160,40,.5);}});
    flyTo(rocket,route.querySelector('.ob-planet'),{ms:1250,delay:420,scale:.8,turn:[-38,4,38][i],lift:30});
    after(1700,()=>{
      rocket.style.visibility='hidden';
      const colors=success?['#6fe8ff','#8dffbf','#ffe08a']:['#ff8a3c','#8b80b8','#ffd0a0'];
      route.insertAdjacentHTML('beforeend',Array.from({length:16},(_,k)=>{const a=k/16*Math.PI*2, d=9+scatter(k+i)*6;return `<i class="ob-bit" style="--c:${colors[k%3]};--dx:calc(var(--u)*${(Math.cos(a)*d).toFixed(1)});--dy:calc(var(--u)*${(Math.sin(a)*d).toFixed(1)})"></i>`;}).join('')+`<span class="ob-mark ${success?'is-win':'is-lose'}">탐사 ${success?'성공':'실패'}</span>`);
      $('ob-now').textContent=(gain>0?'+':'')+gain;
    });
    after(2700,done);
  },
  // 항로마다 기대 순이익을 계산해 보여 줍니다
  reveal(i,success,gain,best){
    stage.querySelector('.ob').classList.add('is-solved');
    stage.querySelectorAll('[data-route]').forEach((b,k)=>b.classList.toggle('is-best',Math.abs(expected(options[k])-best)<1e-9));
    stage.querySelector('.ob-top h2').textContent='항로 '+'ABC'[i]+' · 탐사 '+(success?'성공':'실패');
    stage.querySelector('.ob-top p').textContent='이번 실제 수익 '+gain+' · 누적 실제 수익 '+net;
    $('ob-net').textContent=net;
  },
};
