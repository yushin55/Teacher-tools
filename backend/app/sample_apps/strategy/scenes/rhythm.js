// 사라진 한 마디: 불 꺼진 무대를 가로지르는 리듬 악보 한 줄과, 조명 하나가 비추는 소고. 노란 칸 차례에 손뼉을 치면 소고가 울립니다.
css(`
:root{--bg:#0a0605;--light:#7d3f18;--lx:50%;--ly:68%;--key:#ffd23f;--field:#1a0d07;--go:#ffd23f;--go-ink:#211402;--pick:#ffd23f;--pick-ink:#211402}
/* 공연이 시작되기 전의 무대. 위에서 떨어지는 조명 하나가 소고를 비추고, 악보는 밝은 띠로 펼쳐집니다 */
.rh::before{content:"";position:absolute;left:50%;top:-60vh;width:calc(var(--u)*62);margin-left:calc(var(--u)*-31);height:calc(60vh + var(--u)*36);z-index:-2;pointer-events:none;background:linear-gradient(#ffd58a00 calc(60vh - var(--u)*2),#ffd58a1f calc(60vh + var(--u)*2),#ffd58a4d);clip-path:polygon(46% 0,54% 0,100% 100%,0 100%)}
.rh-floor{position:absolute;left:-50vw;right:-50vw;top:calc(var(--u)*29);bottom:-70vh;z-index:-1;background:radial-gradient(ellipse calc(var(--u)*34) calc(var(--u)*8) at 50% calc(var(--u)*6.4),#ffcf7dd9,#c9772a66 62%,#0000),repeating-linear-gradient(90deg,#0000 0 calc(var(--u)*7.8),#0006 calc(var(--u)*7.8) calc(var(--u)*8)),linear-gradient(#4a2712,#160a05 70%)}
.rh-score{--ink:#24160b;--ok:#17784a;--no:#c62e1c;position:absolute;left:0;right:0;top:calc(var(--u)*.2);height:calc(var(--u)*17);display:grid;grid-template-columns:calc(var(--u)*6) minmax(0,1fr);align-items:center;color:var(--ink)}
.rh-score::after{content:"";position:absolute;left:-50vw;right:-50vw;top:calc(var(--u)*-.8);bottom:calc(var(--u)*-.6);z-index:-1;background:linear-gradient(90deg,#0009,#0000 26% 74%,#0009),linear-gradient(#fdf5e2,#ecdcb9);box-shadow:0 calc(var(--u)*1) calc(var(--u)*2.4) #000c}
.rh-score::before{content:"";position:absolute;left:-50vw;right:-50vw;top:calc(var(--u)*12.3);height:3px;background:var(--ink)}
.rh-meter{display:grid;font:600 calc(var(--u)*6)/.92 var(--math);text-align:center}.rh-meter span{display:block}
.rh-line{display:grid;grid-template-columns:repeat(var(--bars),1fr);height:100%}
.rh-bar{position:relative;display:grid;grid-template-columns:repeat(var(--meter),1fr);align-items:stretch;padding:0 calc(var(--u)*.6)}
.rh-bar::after{content:"";position:absolute;right:0;top:calc(var(--u)*7.2);height:calc(var(--u)*7);width:3px;background:var(--ink)}.rh-bar:last-child::after{width:calc(var(--u)*.8)}
.rh-beat{position:relative;display:grid;place-items:center;min-width:0;height:100%}.rh-beat.is-half{grid-column:span 2}
.rh-beat svg{position:absolute;left:0;right:0;margin:auto;bottom:calc(var(--u)*17 - var(--u)*12.3 - var(--u)*2.85);height:calc(var(--u)*11.4);max-width:100%}
.is-four .rh-beat svg{height:calc(var(--u)*7.6);bottom:calc(var(--u)*17 - var(--u)*12.3 - var(--u)*1.9)}
.rh-beat.is-hole{background:linear-gradient(#f7d767,#eebb2a)}.rh-beat b{font:800 calc(var(--u)*6)/1 var(--sign);padding-top:.14em}.is-four .rh-beat b{font-size:calc(var(--u)*3)}
.rh-beat.is-found{color:var(--ok)}.rh-beat.is-now{box-shadow:inset 0 calc(var(--u)*-.9) var(--no)}
.rh-beat{--note:calc(var(--u)*11.4)}.is-four .rh-beat{--note:calc(var(--u)*7.6)}.rh-tick{position:absolute;left:calc(50% + var(--x)*var(--note));bottom:calc(var(--u)*-.2);width:calc(var(--u)*.8);height:calc(var(--u)*3);margin-left:calc(var(--u)*-.4);background:var(--ok)}.rh-tick.is-off{background:var(--no)}
.rh-drum{position:absolute;left:50%;top:calc(var(--u)*18.6);width:calc(var(--u)*18.4);height:calc(var(--u)*18.4);margin-left:calc(var(--u)*-9.2);padding:0;border:0;background:none}.rh-drum:hover:not(:disabled){background:none}
.rh-drum svg{width:100%;filter:drop-shadow(0 calc(var(--u)*.8) calc(var(--u)*1.2) #000b)}.rh-drum span{position:absolute;inset:0 0 8%;display:grid;place-items:center;font-size:calc(var(--u)*3.2);font-weight:800;color:#24160b}.rh-drum span.is-big{padding-top:.1em;font:800 calc(var(--u)*7.4)/1 var(--sign)}
.rh-drum.is-hit{transform:scale(.94)}.rh-drum.is-hit svg{filter:drop-shadow(0 0 calc(var(--u)*3) #ffd23f)}.rh-drum.is-go .rh-skin{fill:#ffd23f}
.rh-key{position:absolute;left:0;top:calc(var(--u)*21);width:calc(var(--u)*34);font-size:calc(var(--u)*2)}
.rh-steps{position:absolute;left:0;right:0;top:0;margin:0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(3,1fr);gap:calc(var(--u)*3)}
.rh-steps li{font:700 calc(var(--u)*2.3)/1.5 var(--myung)}.rh-steps span{display:flex;align-items:center;height:calc(var(--u)*11.4);margin-bottom:calc(var(--u)*.6);border-bottom:2px solid var(--key)}.rh-steps svg{height:calc(var(--u)*11)}.rh-steps i{display:grid;place-items:center;width:calc(var(--u)*8);height:calc(var(--u)*9);font-size:calc(var(--u)*5);font-weight:800;font-style:normal;color:#24160b;background:var(--key)}
.rh-lamps{position:absolute;left:0;top:calc(var(--u)*1);display:flex;gap:calc(var(--u)*2)}.rh-lamps i{display:grid;place-items:center;width:calc(var(--u)*13);height:calc(var(--u)*13);padding-top:.12em;border:calc(var(--u)*.3) solid #ffffff59;background:#0006;font:800 calc(var(--u)*7)/1 var(--sign);color:var(--sub)}.rh-lamps i.is-on{color:#24160b;background:var(--key);border-color:var(--key);box-shadow:0 0 calc(var(--u)*4) #ffd23f99}
.rh-level{position:absolute;right:0;top:calc(var(--u)*1);width:calc(var(--u)*6);height:calc(var(--u)*13);border:calc(var(--u)*.3) solid #ffffff59;background:#0006;display:flex;align-items:flex-end}.rh-level i{width:100%;height:0;background:linear-gradient(#ff5b3d,#ffd23f)}
.rh-sense{position:absolute;left:0;top:calc(var(--u)*23.6);font-size:calc(var(--u)*2)}.rh-sense div{display:flex;margin-top:calc(var(--u)*.6)}.rh-sense button{margin-right:-1px;font-size:calc(var(--u)*1.8);font-weight:700}
@media(max-width:700px){#stage .play .rh-floor,.rh::before{display:none}#stage .play .rh-score{height:150px;margin:0 -14px 14px;padding:0 14px;width:auto;grid-template-columns:34px 1fr;overflow:hidden;background:#f6ecd6}.rh-score::after{display:none}.rh-score::before{top:108px}.rh-meter{font-size:34px}.rh-beat svg,.is-four .rh-beat svg{height:min(80px,18vw);bottom:22px}.rh-beat{--note:min(80px,18vw)}.is-four .rh-beat{--note:64px}.rh-line.is-four{grid-template-columns:repeat(2,1fr)}#stage .play .rh-score:has(.is-four){height:300px}.rh-line.is-four .rh-beat svg{height:64px}.rh-bar::after{top:60px;height:60px}.rh-beat b,.is-four .rh-beat b{font-size:26px}.rh-drum{width:170px!important;height:170px!important;margin:0 auto 14px!important}.rh-drum span{font-size:26px}.rh-drum span.is-big{font-size:72px}#stage .play .rh-steps{grid-template-columns:1fr}.rh-steps li{font-size:18px}.rh-steps span{height:70px}.rh-steps svg{height:66px}.rh-steps i{width:56px;height:56px;font-size:26px}#stage .play .rh-lamps{display:flex}.rh-lamps i{width:80px;height:80px;font-size:36px}#stage .play .rh-level{width:100%;height:26px}.rh-sense,.rh-key{font-size:17px}.rh-sense button{font-size:16px}}
`);
// ---- 음표 그림 (한 박 = 60×80, 2분음표 = 126×80). 음표 머리 가운데(y 60)가 악보 줄에 걸립니다 ----
const head=(x,open)=>'<ellipse cx="'+x+'" cy="60" rx="8.6" ry="6.4" transform="rotate(-22 '+x+' 60)" '+(open?'fill="#f6ecd6" stroke="currentColor" stroke-width="3.4"':'fill="currentColor"')+'/><path d="M'+(x+7.8)+' 57V17" stroke="currentColor" stroke-width="3" fill="none"/>';
const restQ=x=>'<path transform="translate('+(x-30)+' 14)" d="M25 16 38 33Q28 42 39 56 26 49 31 67 15 54 28 47L20 36Q31 28 25 16Z" fill="currentColor"/>';
const NOTE={
  q:head(28),ee:head(15)+head(42)+'<path d="M21.3 20H51.3" stroke="currentColor" stroke-width="8"/>',r:restQ(30),h:head(28,true),
  re:'<circle cx="13" cy="47" r="4.6" fill="currentColor"/><path d="M12 50Q21 51 25 43L15 74" stroke="currentColor" stroke-width="3" fill="none"/>'+head(40)+'<path d="M47.8 17q3 11 9 15 3 8-2 15 2-10-7-15z" fill="currentColor"/>',
};
// 손뼉 막대가 음표 머리 바로 아래에 오게 하는 자리. 그림 가운데에서 떨어진 거리를 그림 높이(80)로 나눈 값입니다
const tickAt=(k,beat)=>(((k==='q'||k==='h'?28:k==='re'?13:15)+54*beat-(k==='h'?63:30))/80).toFixed(3);
const noteSvg=k=>'<svg viewBox="0 0 '+(k==='h'?126:60)+' 80" aria-hidden="true">'+NOTE[k]+'</svg>';
const RH_DRUM=art(200,200,'<defs><linearGradient id="rhw" x2=".6" y2="1"><stop stop-color="#c9783a"/><stop offset=".5" stop-color="#7a3b12"/><stop offset="1" stop-color="#331404"/></linearGradient><radialGradient id="rhs" cx=".42" cy=".34" r=".78"><stop stop-color="#fffdf4"/><stop offset=".7" stop-color="#f3e4c3"/><stop offset="1" stop-color="#cfae78"/></radialGradient></defs><path d="M92 150H108V200H92Z" fill="url(#rhw)"/><circle cx="100" cy="92" r="90" fill="url(#rhw)"/><circle cx="100" cy="92" r="78" fill="#2a1003"/><circle class="rh-skin" cx="100" cy="92" r="76" fill="url(#rhs)"/>'+Array.from({length:12},(_,i)=>{const a=i/12*6.283;return `<circle cx="${(100+83*Math.cos(a)).toFixed(1)}" cy="${(92+83*Math.sin(a)).toFixed(1)}" r="3" fill="#e3a23c"/>`;}).join('')+'<path d="M100 30A62 62 0 0 1 153.700 123" fill="none" stroke="#c8321f" stroke-width="9"/><path d="M153.700 123A62 62 0 0 1 46.300 123" fill="none" stroke="#1f5fb8" stroke-width="9"/><path d="M46.300 123A62 62 0 0 1 100 30" fill="none" stroke="#e8b01c" stroke-width="9"/>');
const scene={
  prop:()=>RH_DRUM.replace(/#rhw/g,'#rhx').replace(/#rhs/g,'#rhy').replace('id="rhw"','id="rhx"').replace('id="rhs"','id="rhy"'),
  drum(){ return mode==='tap'?`<button id="pad" class="rh-drum" aria-label="손뼉">${RH_DRUM}<span id="head"></span></button>`:`<div id="pad-view" class="rh-drum" aria-hidden="true">${RH_DRUM}<span id="head"></span></div>`; },
  head(text,big){ const el=$('head'); if(!el)return; el.textContent=text; el.classList.toggle('is-big',!!big); },
  ask(text){ const el=stage.querySelector('.ask'); if(el)el.textContent=text; },
  idle(){ this.head(mode==='tap'?'누르기':'짝!'); },
  hit(){ const el=stage.querySelector('.rh-drum'); if(!el)return; el.classList.add('is-hit');setTimeout(()=>el.classList.remove('is-hit'),120); },
  // 시작하기 전: 하는 법 → 마이크를 켜면 손뼉 세 번으로 확인
  mic(ready,why){
    const floor='<div class="rh-floor" aria-hidden="true"></div>';
    if(ready)return playfield('rh',{ask:'손뼉을 세 번 쳐 보세요',tip:'불이 안 켜지면 ‘잘 들리게’, 말소리에도 켜지면 ‘둔하게’로 바꾸세요',go:goButton('게임 시작','go')},
      `${floor}<div class="rh-lamps" role="status" aria-label="들린 손뼉"><i>1</i><i>2</i><i>3</i></div><div class="rh-level" aria-hidden="true"><i id="rh-level"></i></div>${this.drum()}
      <div class="rh-sense"><span>마이크 민감도</span><div role="group" aria-label="마이크 민감도">${['둔하게','보통','잘 들리게'].map((t,i)=>`<button data-sense="${i}" aria-pressed="${sense===i}" class="${sense===i?'active':''}">${t}</button>`).join('')}</div></div>`);
    return playfield('rh',{ask:'사라진 박자를 손뼉으로 채우는 게임입니다',tip:why||'마이크는 손뼉 친 시각만 확인합니다. 소리를 녹음하거나 밖으로 보내지 않습니다',
      go:'<button id="tap">버튼으로 하기</button><button id="mic" class="primary" '+(mic==='asking'?'disabled':'')+'>'+(mic==='asking'?'허용을 기다리는 중':'마이크 켜기')+'</button>'},
      `${floor}<ol class="rh-steps"><li><span>${noteSvg('q')}${noteSvg('ee')}</span>리듬을 귀로 듣습니다</li><li><span><i>?</i></span>비어 있는 박자를 기억합니다</li><li><span>${noteSvg('q')}<i>짝</i>${noteSvg('q')}</span>노란 칸에서 손뼉을 칩니다</li></ol>${this.drum()}`);
  },
  level(v){ const bar=$('rh-level'); if(bar)bar.style.height=Math.round(v*100)+'%'; },
  lamps(n){ stage.querySelectorAll('.rh-lamps i').forEach((l,i)=>l.classList.toggle('is-on',i<n)); },
  view(r){
    const hole=r.kind==='hole', n=r.bars.length;
    const bars=r.bars.map((bar,b)=>`<div class="rh-bar" style="--meter:${r.meter}" aria-label="${b+1}번째 마디">`+bar.map((k,i)=>{
      const hide=hidden(r,b,i),open=!hide||found; if(open&&k==='-')return '';
      const wide=open&&k==='h'?2:1, marks=!last?'':last.marks.filter(m=>m.bar===b&&m.beat>=i&&m.beat<i+wide).map(m=>`<span class="rh-tick${m.ok?'':' is-off'}" style="--x:${tickAt(open?k:'ee',m.beat-i)}"></span>`).join('');
      return `<div class="rh-beat${wide===2?' is-half':''}${hide?found?' is-found':' is-hole':''}" data-cell="${b}-${i}">${open?noteSvg(k):'<b>?</b>'}${marks}</div>`;
    }).join('')+'</div>').join('');
    const title=hole?'노란 칸에 들어갈 박자를 손뼉으로 채우세요':'규칙을 찾아 마지막 마디를 손뼉으로 치세요';
    const tip=found?'이 리듬이 정답입니다':last?last.text:heard?'이제 손뼉을 칠 차례입니다. 네 박을 세어 준 뒤 시작합니다':hole?'먼저 전체 리듬을 듣고 빈칸의 박자를 기억하세요':'앞 세 마디를 듣고 어떻게 바뀌는지 찾으세요';
    const go=heard?`${last?'<button id="show">정답 보기</button>':''}<button id="listen">다시 듣기</button><button id="clap" class="primary">${last?'한 번 더 치기':'손뼉 치기'}</button>`
      :'<button id="clap" disabled hidden></button><button id="listen" class="primary">들어 보기</button>';
    return playfield('rh',{ask:title,tip,go},`<div class="rh-floor" aria-hidden="true"></div><div class="rh-score"><div class="rh-meter" aria-label="4분의 ${r.meter}박자"><span>${r.meter}</span><span>4</span></div><div class="rh-line${n===4?' is-four':''}" style="--bars:${n}">${bars}</div></div>${this.drum()}
      <p class="rh-key">${mode==='tap'?'소고를 누르거나 스페이스바를 치세요':'마이크가 손뼉을 듣고 있습니다'}<br>기회가 ${tries}번 남았습니다</p>`);
  },
  ready(perform){ stage.querySelectorAll('.dock-go button').forEach(b=>b.disabled=true); stage.querySelectorAll('.rh-tick').forEach(t=>t.remove()); tell(''); this.head(''); this.ask(perform?'준비하세요':'잘 들어 보세요'); },
  count(n){ this.head(n,true); },
  beat(key,now,perform){
    stage.querySelectorAll('.rh-beat').forEach(el=>el.classList.toggle('is-now',!!key&&(el.dataset.cell===key||el.classList.contains('is-half')&&el.dataset.cell===key.replace(/\d+$/,n=>n-1))));
    stage.querySelector('.rh-drum')?.classList.toggle('is-go',now);
    if(!key)return; this.head(now?'지금!':''); this.ask(now?'지금 손뼉을 치세요':perform?'들으면서 기다리세요':'잘 들어 보세요');
  },
};
