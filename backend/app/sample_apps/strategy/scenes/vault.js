// 삼색 금고: 왼쪽에 수가 적힌 속성 블록, 오른쪽에 화면 끝까지 닿는 금고 문. 고른 블록 셋이 손잡이의 세 홈에 끼워지고, 맞으면 문이 열려 안쪽에 적힌 덧셈식이 보입니다.
css(`
:root{--bg:#090b0e;--light:#3b4452;--lx:29%;--ly:44%;--key:#ffc45e;--go:#ffc45e;--go-ink:#241704;--light-ok:#6b4a16}
/* 강철 쟁반 위의 에나멜 블록 */
.vt-blocks{position:absolute;left:0;top:calc(var(--u)*.6);width:calc(var(--u)*58);height:calc(var(--u)*35);padding:calc(var(--u)*1.2);display:grid;grid-template-columns:repeat(var(--cols),1fr);place-items:center;
  background:repeating-linear-gradient(90deg,#ffffff07 0 1px,#0000 1px 4px),linear-gradient(160deg,#39414c,#20262e 45%,#161a20);border:calc(var(--u)*.35) solid;border-color:#697586 #2a313a #0d1014 #4a5461;box-shadow:0 calc(var(--u)*1.6) calc(var(--u)*3) #000a,inset 0 calc(var(--u)*.8) calc(var(--u)*2) #0009}
.vt-block{width:calc(var(--u)*var(--size));transition:transform .18s}.vt-block svg,.vt-socket svg{width:100%}
.vt-block:hover:not(:disabled){transform:translateY(-4%)}
.vt-ring{fill:none;stroke:transparent;stroke-width:5;stroke-linejoin:round}.vt-block.active{transform:translateY(-7%)}.vt-block.active .vt-ring{stroke:#fff}.vt-block.correct .vt-ring{stroke:var(--ok)}.vt-block.is-miss{opacity:.3}
.vt-num{font:800 43px var(--sans);text-anchor:middle;fill:#fff}.is-c2 .vt-num{fill:#2b1a00}
/* 화면 끝까지 닿는 금고 문. 열리면 안쪽의 불빛이 쏟아집니다 */
.vt-safe{position:absolute;left:calc(var(--u)*62);right:calc((100vw - var(--u)*100)/-2);top:-60vh;bottom:-60vh;z-index:-1;color:#fff;background:radial-gradient(circle at 50% 52%,#fff3cf,#f3b548 16%,#8a4c0c 38%,#1d0f04 62%)}
.vt-inside{position:absolute;left:0;right:0;top:calc(60vh + var(--u)*12);text-align:center;font-size:calc(var(--u)*2.5);font-weight:700;color:#3a1f02}.vt-inside b{display:block;font:800 calc(var(--u)*8.5)/1.1 var(--sign)}.vt-inside svg{width:calc(var(--u)*24);margin:calc(var(--u)*1.5) auto 0}
.vt-door{position:absolute;inset:0;transform-origin:100% 50%;border-left:calc(var(--u)*1.1) solid #12161b;
  background:radial-gradient(circle at calc(var(--u)*1.1) 50%,#0009 0 calc(var(--u)*.42),#0000 calc(var(--u)*.5)) 0 0/calc(var(--u)*2.2) calc(var(--u)*4.4) repeat-y,repeating-linear-gradient(90deg,#ffffff09 0 1px,#0000 1px 4px),radial-gradient(ellipse 80% 40% at 40% 50%,#7a8796aa,#0000 75%),linear-gradient(100deg,#1c2229,#48525f 26%,#2b323b 58%,#14181d)}
.vt-face{position:absolute;left:calc(var(--u)*4.2);right:calc((100vw - var(--u)*100)/2);top:60vh;height:calc(var(--u)*37)}
.vt-face>div:first-child{padding:calc(var(--u)*.7) calc(var(--u)*1.4);background:#07090b;border:calc(var(--u)*.2) solid;border-color:#0b0d10 #56616e #6d7a89 #0f1216}
.vt-rule{display:flex;justify-content:space-between;align-items:baseline;font-size:calc(var(--u)*2);color:#d9cdb4}.vt-rule+.vt-rule{border-top:1px solid #ffffff1c}.vt-rule b{font:800 calc(var(--u)*3.5)/1.36 var(--sign);font-variant-numeric:tabular-nums;color:var(--key)}
.vt-wheel{position:absolute;left:50%;bottom:calc(var(--u)*-.8);width:calc(var(--u)*20);height:calc(var(--u)*20);margin-left:calc(var(--u)*-10);border-radius:50%;box-shadow:0 calc(var(--u)*1) calc(var(--u)*2.4) #000b}.vt-wheel>svg{position:absolute;inset:0}
.vt-socket{position:absolute;left:var(--sx);top:var(--sy);width:31%;height:31%;transform:translate(-50%,-50%)}
.is-turning .vt-wheel{transform:rotate(300deg);transition:transform 1s cubic-bezier(.5,0,.3,1)}
.is-open .vt-door{transform:perspective(calc(var(--u)*130)) rotateY(87deg);transition:transform 1.1s cubic-bezier(.5,0,.3,1)}.is-open .vt-face{opacity:0;transition:opacity .4s .5s}
.vt::after{content:"";position:absolute;inset:-60vh -50vw;z-index:-1;pointer-events:none;opacity:0;background:radial-gradient(ellipse 70% 40% at 80% 50%,#ffc45e66,#0000 80%);transition:opacity .9s .3s}.vt.is-open::after{opacity:1}
.is-stuck .vt-door{animation:vt-stuck .1s 6 alternate}@keyframes vt-stuck{to{transform:translateX(calc(var(--u)*.5))}}
@media(max-width:700px){#stage .play .vt-blocks{grid-template-columns:repeat(4,1fr);gap:10px;padding:14px 8px}.vt-block{width:74px}#stage .play .vt-safe{margin:0 -14px;width:auto;height:340px;overflow:hidden}.vt-inside{top:60px}.vt-inside b{font-size:56px}.vt-face{left:20px;right:14px;top:10px;height:320px}.vt-rule{font-size:17px}.vt-rule b{font-size:26px}.vt-wheel{width:180px;height:180px;margin-left:-90px;bottom:0}}
`);
const VT_COLOR=['빨강','파랑','노랑'], VT_SHAPE=['동그라미','세모','네모'], VT_INK=[['#ff7a5c','#c8291a','#5c0d08'],['#63a7ff','#1a55b8','#08224f'],['#ffe07a','#e5a30d','#6b4300']];
// 옆면과 윗면이 있는 두꺼운 조각. 위에서 빛을 받습니다
const vtBlock=([number,color,shape])=>{
  const d=['M50 6A42 42 0 1 1 49.900 6Z','M50 5 95 88H5Z','M9 7H91V88H9Z'][shape], [light,body,side]=VT_INK[color];
  return `<svg viewBox="0 0 100 102" class="is-c${color}" aria-hidden="true"><defs><linearGradient id="vt${color}" x1=".2" y1="0" x2=".7" y2="1"><stop stop-color="${light}"/><stop offset=".5" stop-color="${body}"/><stop offset="1" stop-color="${body}"/></linearGradient></defs>
    <path d="${d}" fill="#000" opacity=".45" transform="translate(4 13)"/><path d="${d}" fill="${side}" transform="translate(0 8)"/><path d="${d}" fill="url(#vt${color})" stroke="#fff" stroke-opacity=".28" stroke-width="1.5"/><path class="vt-ring" d="${d}"/><text class="vt-num" x="50" y="${shape===1?78:63}">${number}</text></svg>`;
};
const VT_WHEEL=`<defs><linearGradient id="vtm" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f2f6fa"/><stop offset=".3" stop-color="#8f9cab"/><stop offset=".55" stop-color="#dfe6ed"/><stop offset="1" stop-color="#3d4752"/></linearGradient><radialGradient id="vtp"><stop stop-color="#59646f"/><stop offset="1" stop-color="#20262d"/></radialGradient></defs>
  <circle cx="100" cy="100" r="98" fill="url(#vtp)"/><circle cx="100" cy="100" r="90" fill="none" stroke="#0b0e12" stroke-width="17"/><circle cx="100" cy="100" r="90" fill="none" stroke="url(#vtm)" stroke-width="13"/><path d="M100 100V20M100 100 169 140M100 100 31 140" stroke="#0b0e12" stroke-width="17"/><path d="M100 100V20M100 100 169 140M100 100 31 140" stroke="url(#vtm)" stroke-width="12"/><circle cx="100" cy="100" r="19" fill="url(#vtm)" stroke="#0b0e12" stroke-width="2"/>`;
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.vt-face>div:first-child','금고를 여는 <mark>세 가지 조건</mark>입니다. 수의 합, 색의 종류, 도형의 종류를 모두 지켜야 합니다'],
    ['.vt-blocks','조건에 맞는 <mark>블록 세 개</mark>를 누르세요. 다시 누르면 빠집니다'],
    ['.vt-wheel','고른 블록이 <mark>손잡이의 홈</mark>에 끼워집니다. 세 홈이 다 차면 금고를 열 수 있습니다'],
  ],
  view(r){
    // 여섯 개까지는 세 개씩, 아홉 개는 다섯·네 개, 열두 개는 네 개씩 세 줄
    const n=r.options.length, cols=n>9?4:n>6?3:3, size=n>9?10.6:n>6?10.6:14.6;
    return playfield('vt',{ask:'세 조건을 모두 지키는 <mark>블록 세 개</mark>를 고르세요',go:goButton('금고 열기','commit','블록 세 개를 골라 주세요')},
      `<div class="vt-blocks" role="group" aria-label="블록 ${n}개" style="--cols:${cols};--size:${size}">${r.options.map((o,i)=>`<button class="vt-block bare" data-option="${i}" aria-label="${o[0]}, ${VT_COLOR[o[1]]} ${VT_SHAPE[o[2]]}">${vtBlock(o)}</button>`).join('')}</div>
      <div class="vt-safe"><div class="vt-inside">${r.answer.map(i=>r.options[i][0]).join(' + ')} =<b>${r.answer.reduce((sum,i)=>sum+r.options[i][0],0)}</b>${art(240,104,[[4,66],[84,66],[164,66],[44,34],[124,34],[84,2]].map(([x,y])=>`<path d="M${x+10} ${y}h52l10 34H${x}z" fill="#f7c64b"/><path d="M${x+10} ${y}h52l-3 6H${x+13}z" fill="#fff0b8"/><path d="M${x+62} ${y}l10 34h-7l-6-28z" fill="#a86a10"/>`).join(''))}</div>
      <div class="vt-door"><div class="vt-face"><div role="group" aria-label="금고의 조건">${r.prompt.split(/\s*·\s*/).map(part=>{const m=/^(.*?)\s*(\d+)(\D*)$/.exec(part);return m?`<div class="vt-rule"><span>${escapeText(m[1])}</span><b>${m[2]}${escapeText(m[3])}</b></div>`:`<div class="vt-rule">${escapeText(part)}</div>`;}).join('')}</div>
      <div class="vt-wheel" id="vt-wheel">${art(200,200,VT_WHEEL)}${[['50%','22%'],['74%','64%'],['26%','64%']].map(([x,y])=>`<span class="vt-socket" style="--sx:${x};--sy:${y}">${this.empty}</span>`).join('')}</div></div></div></div>`);
  },
  prop(){return art(200,200,VT_WHEEL+[[69,13,[7,2,0]],[116,94,[3,0,1]],[22,94,[4,1,2]]].map(([x,y,b])=>`<svg x="${x}" y="${y}" width="62" height="62">${vtBlock(b)}</svg>`).join(''));},
  empty:'<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" fill="#0a0d10"/><circle cx="50" cy="50" r="44" fill="none" stroke="#77869a" stroke-width="3" stroke-dasharray="138" transform="rotate(20 50 50)"/></svg>',
  sync(){
    const r=rounds[index], n=picks.length;
    stage.querySelectorAll('.vt-socket').forEach((s,k)=>{s.innerHTML=picks[k]===undefined?this.empty:vtBlock(r.options[picks[k]]);});
    tell(n===3?'합과 색, 도형을 한 번 더 확인하고 여세요':n?'블록을 '+(3-n)+'개 더 고르세요. 다시 누르면 빠집니다':'블록마다 수와 색, 도형이 함께 있습니다. 합부터 맞춰 볼까요?');
  },
  play(r,chosen,gain,done){
    const ok=gain>0, box=stage.querySelector('.vt');
    ssam('opening');
    tell('손잡이를 돌리는 중');
    sound((noise,tone)=>{
      for(let k=0;k<9;k++){noise(.05+k*.11,.03,'highpass',2500,3800,.3);tone(.05+k*.11,.03,'square',1500,1200,.04);}
      [1.1,1.25].forEach(at=>{tone(at,.14,'sine',150,55,.6);noise(at,.08,'lowpass',900,300,.4);});
      if(ok){noise(1.35,.8,'lowpass',200,500,.4);tone(1.35,.8,'sawtooth',70,110,.05);chime(tone,1.8);}else buzz(tone,1.35);
    });
    after(30,()=>box.classList.add('is-turning'));
    after(1150,()=>{box.classList.add(ok?'is-open':'is-stuck');tell(ok?'금고가 열렸습니다':'문이 꿈쩍하지 않습니다');});
    after(ok?2500:1900,()=>{picks.filter(i=>!r.answer.includes(i)).forEach(i=>stage.querySelector(`[data-option="${i}"]`).classList.add('is-miss'));done();});
  },
};
