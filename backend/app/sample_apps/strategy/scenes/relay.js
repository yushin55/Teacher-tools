// 두 개의 열쇠: 횃불이 비추는 돌벽과 참나무 문. 쇠막대에 걸린 파란 열쇠 여덟 개 가운데 단서에 맞는 하나를 빨간 열쇠 옆에 꽂고 함께 돌립니다.
css(`
:root{--bg:#0b0806;--light:#633a17;--lx:24%;--ly:30%;--key:#ffb457;--strip:#1c1712;--go:#ffcf87;--go-ink:#2a1604;--light-ok:#7a5a1c}
/* 횃불이 비추는 돌벽 */
.rl::before{content:"";position:absolute;inset:-60vh -50vw;z-index:-2;opacity:.5;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='160'%3E%3Cpath d='M0 2h240M0 82h240M60 2v80M190 2v80M0 82v80M126 82v80' stroke='%23000' stroke-width='7'/%3E%3Cpath d='M0 7h240M0 87h240' stroke='%23fff' stroke-opacity='.1' stroke-width='2'/%3E%3C/svg%3E") 50% 0/calc(var(--u)*22)}
.rl-clues{position:absolute;left:0;top:calc(var(--u)*.6);width:calc(var(--u)*49);height:calc(var(--u)*17.6);padding:0 calc(var(--u)*2);background:linear-gradient(150deg,#2e2620f2,#1a1511f2);border:calc(var(--u)*.3) solid;border-color:#7a6048 #2a2019 #15100c #5c4836}
.rl-clues div{display:flex;align-items:center;justify-content:space-between;height:33.3%;font-size:calc(var(--u)*2.4)}.rl-clues div+div{border-top:1px solid #ffffff24}.rl-clues b{font:800 calc(var(--u)*4.8)/1 var(--sign);padding-top:.16em;font-variant-numeric:tabular-nums;color:var(--key)}
/* 쇠띠를 두른 참나무 문. 열리면 두 짝이 양옆으로 물러나고 안쪽 불빛이 보입니다 */
.rl-door{position:absolute;left:calc(var(--u)*54);top:-60vh;right:-50vw;height:calc(60vh + var(--u)*19.4);z-index:-1;overflow:hidden;background:radial-gradient(ellipse calc(var(--u)*30) calc(var(--u)*26) at calc(var(--u)*23) 100%,#fff1c4,#ffb648 34%,#6b3408 72%,#170b03);border-left:calc(var(--u)*1.6) solid #2b2520;border-bottom:calc(var(--u)*.9) solid #2b2520}
.rl-leaf{position:absolute;inset:0}
.rl-leaf::before,.rl-leaf::after{content:"";position:absolute;top:0;bottom:0;transition:transform 1.2s cubic-bezier(.5,0,.3,1);
  background:linear-gradient(#0000 calc(100% - var(--u)*17.2),#15110e 0 calc(100% - var(--u)*15),#0000 0 calc(100% - var(--u)*4.4),#15110e 0 calc(100% - var(--u)*2.2),#0000 0),linear-gradient(90deg,#0000,#0007),repeating-linear-gradient(90deg,#120a04 0 calc(var(--u)*.22),#6a4120 calc(var(--u)*.3) calc(var(--u)*1),#4b2c13 calc(var(--u)*3.6),#573517 calc(var(--u)*4.4))}
.rl-leaf::before{left:0;width:calc(var(--u)*21.6)}.rl-leaf::after{left:calc(var(--u)*21.6);right:0;box-shadow:calc(var(--u)*-.3) 0 0 #0a0603}
.is-open .rl-leaf::before{transform:translateX(-101%)}.is-open .rl-leaf::after{transform:translateX(calc(var(--u)*21.6))}
.rl-in{position:absolute;left:0;width:calc(var(--u)*43);bottom:calc(var(--u)*5.4);font:700 calc(var(--u)*4.6)/1.2 var(--myung);text-align:center;color:#3a1a02}
.rl-two{position:absolute;left:calc(var(--u)*61);top:calc(var(--u)*.6);display:flex;gap:calc(var(--u)*5.4)}
.rl-lock{width:calc(var(--u)*13);transition:transform .5s cubic-bezier(.4,0,.3,1)}.rl-lock text{font:800 34px var(--sign);fill:#fff;text-anchor:middle}
.is-turning .rl-two .rl-lock{transform:rotate(90deg)}.is-turning .rl-two text{opacity:0}
.is-open .rl-two{opacity:0;transition:opacity .3s}
.is-locked .rl-two{animation:rl-stuck .12s 4 alternate}@keyframes rl-stuck{to{transform:translateX(calc(var(--u)*.6))}}
.rl-rail{position:absolute;left:-50vw;right:-50vw;top:calc(var(--u)*21.4);height:calc(var(--u)*1);background:linear-gradient(#8d8174,#3c342d 45%,#15110e);box-shadow:0 calc(var(--u)*.6) calc(var(--u)*1.2) #000a}
.rl-rack{position:absolute;left:0;right:0;top:calc(var(--u)*20.7);height:calc(var(--u)*16);display:grid;grid-template-columns:repeat(8,1fr)}
.rl-key{display:block;justify-self:center;width:calc(var(--u)*10.4)}.rl-key text{font:800 34px var(--sign);fill:#fff;text-anchor:middle}
.rl-key svg{transform-origin:50% 8%;transition:transform .2s}.rl-key:hover:not(:disabled) svg{transform:rotate(-4deg)}
.rl-key.active .rl-tag{fill:#fff3d6}.rl-key.active text{fill:#10264f}.rl-key.active svg{transform:translateY(8%)}
.rl-key.correct .rl-tag{fill:#fff}.rl-key.correct text{fill:#17653b}
@media(max-width:700px){#stage .play .rl-clues{padding:0 14px}.rl-clues div{height:56px;font-size:18px}.rl-clues b{font-size:30px}#stage .play .rl-door{display:none}#stage .play .rl-two{display:flex;justify-content:center;gap:40px}.rl-lock{width:76px}#stage .play .rl-rail{display:none}#stage .play .rl-rack{grid-template-columns:repeat(4,1fr);gap:8px 0}.rl-key{width:76px}}
`);
// 번호표가 달린 열쇠. 표의 구멍이 못에 걸립니다
const RL_KEY='<defs><linearGradient id="rlb"><stop stop-color="#7a4d14"/><stop offset=".4" stop-color="#ffe09a"/><stop offset="1" stop-color="#a06a1e"/></linearGradient></defs><g fill="none" stroke-width="10" stroke="#120a04"><path d="M40 74v36M40 90h16M40 103h20"/><circle cx="40" cy="64" r="14"/></g><g fill="none" stroke="#dba543"><path d="M37.500 74h5v35h-5z" fill="url(#rlb)" stroke="none"/><path d="M42 90h14M42 103h18" stroke-width="7"/><circle cx="40" cy="64" r="14" stroke-width="6.500"/></g>';
const rlKey=(color,text)=>art(80,120,RL_KEY+`<path d="M14 9H70V60H14Z" opacity=".5"/><path class="rl-tag" d="M18 4H62L68 11V56H12V11Z" fill="${color}" stroke="#fff" stroke-opacity=".35" stroke-width="1.500"/><circle cx="40" cy="12" r="4" fill="#0d0805"/><text x="40" y="47">${text}</text>`);
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.rl-two','두 열쇠에는 <mark>수가 하나씩</mark> 숨어 있습니다'],
    ['.rl-clues','이 <mark>단서</mark>를 모두 만족하는 두 수를 찾으세요'],
    ['.rl-rack','두 수 가운데 <mark>파란 열쇠의 수</mark>를 고르세요. 맞으면 문이 열립니다'],
  ],
  prop:()=>art(230,150,`<svg x="0" y="0" width="100" height="150">${rlKey('#b8291c','?')}</svg><svg x="124" y="0" width="100" height="150">${rlKey('#2458b8','?')}</svg>`),
  view(r){
    const [ask,clues]=r.prompt.split(/\.\s+/); // "파란 열쇠의 수를 찾으세요. 단서 · 단서 · 단서"
    return playfield('rl',{ask:escapeText(ask).replace(/^(\S+ 열쇠의 수)/,'<mark>$1</mark>'),go:goButton('두 열쇠 함께 돌리기','commit','열쇠 하나를 골라 주세요')},
      `<div class="rl-door" aria-hidden="true"><div class="rl-in">열렸습니다</div><div class="rl-leaf"></div></div>
      <div class="rl-clues">${clues.split(/\s*·\s*/).map(c=>{const m=/^(.*?)(?:은|는) (\d+)$/.exec(c);return m?`<div><span>${escapeText(m[1])}</span><b>${m[2]}</b></div>`:`<div><span>${escapeText(c)}</span></div>`;}).join('')}</div>
      <div class="rl-two"><div class="rl-lock" aria-label="빨간 열쇠">${rlKey('#b8291c','?')}</div><div class="rl-lock" id="rl-set">${rlKey('#2458b8','?')}</div></div>
      <div class="rl-rail" aria-hidden="true"></div><div class="rl-rack">${r.options.map((n,i)=>`<button data-option="${i}" class="bare rl-key" aria-label="파란 열쇠 ${n}">${rlKey('#2458b8',n)}</button>`).join('')}</div>`);
  },
  sync(){
    const n=picks.length?rounds[index].options[picks[0]]:null;
    $('rl-set').querySelector('text').textContent=n===null?'?':n;
    tell(n===null?'빨간 열쇠와 파란 열쇠의 수는 단서 세 개를 모두 만족합니다':'파란 열쇠가 '+n+'이면 빨간 열쇠는 얼마일까요? 단서에 넣어 확인하세요');
  },
  play(r,pick,gain,done){
    const door=stage.querySelector('.rl');
    tell('두 열쇠를 함께 돌립니다');
    sound((noise,tone)=>{
      [.1,.35,.6].forEach(d=>{tone(d,.1,'sine',150,55,.5);noise(d,.07,'lowpass',900,300,.35);});
      if(gain>0){noise(.95,1,'lowpass',160,420,.5);tone(.95,.9,'sawtooth',60,95,.05);chime(tone,1.4);}else buzz(tone,.85);
    });
    after(80,()=>door.classList.add('is-turning'));
    after(800,()=>{door.classList.add(gain>0?'is-open':'is-locked');tell(gain>0?'문이 열렸습니다':'두 열쇠가 맞물리지 않아 문이 꿈쩍하지 않습니다');});
    after(gain>0?2100:1700,done);
  },
};
