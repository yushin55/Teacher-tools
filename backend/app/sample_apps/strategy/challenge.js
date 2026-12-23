const rounds = /*ROUNDS*/;
const multi = meta.key === 'vault';
const style=document.createElement('style');
style.textContent = `
.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.cards button{display:flex;align-items:center;justify-content:center;gap:12px;padding:12px 4px}
.cards button b{font-size:clamp(22px,3vw,42px)}
.cards button span{font-size:clamp(24px,3vw,44px)}
button.correct:disabled{opacity:1;background:#e6b85c;color:#1b1408;border-color:#1f2622;box-shadow:0 3px 0 #1f2622}
.questions{display:flex;flex-wrap:wrap;gap:8px}
.questions button{font-size:15px;flex:1 1 150px}
.questions button.known:disabled{opacity:1;background:#fff3d6}
@media(min-width:750px){.cards{grid-template-columns:repeat(6,1fr)}.cards button{flex-direction:column;gap:2px}}
@media(max-width:550px){.cards button{flex-direction:column;gap:0}}
/* 삼색 금고: 라운드 표시, 금고 조건, 번호 카드판 */
.vt-top{display:flex;align-items:center;justify-content:center;gap:clamp(4px,1vw,14px);flex-wrap:wrap}
.vt-top i{font-style:normal;color:#e6b85c55;font-size:12px}
.vt-round{font:900 clamp(14px,1.5vw,19px)/1 var(--serif);color:#e6b85c88;padding:5px 3px}
.vt-round.is-done{color:#e6b85c}
.vt-round.is-now{color:#1b1408;background:linear-gradient(#f3d18a,#d7a246);padding:6px 10px;border-radius:6px;box-shadow:0 0 0 2px #1b1408,0 0 0 4px #e6b85c,0 0 22px #e6b85c66}
.vt-rule{display:flex;justify-content:center;flex-wrap:wrap;gap:clamp(8px,1.4vw,18px);text-align:center}
.vt-rule span{display:inline-flex;align-items:baseline;gap:.35em;padding:.25em .8em;border-radius:10px;background:#00000055;box-shadow:inset 0 0 0 1px #e6b85c55}
.vt-rule b{color:var(--gold-hi)}
.vt-play{display:flex;justify-content:center;align-items:center;gap:clamp(12px,2.2vw,36px)}
.vt-board{display:grid;grid-template-columns:repeat(var(--cols),auto);gap:clamp(8px,1.2vw,16px);padding:clamp(12px,1.8vw,22px);border-radius:14px;
  background:linear-gradient(#0c1411,#0a110e);box-shadow:inset 0 0 0 1px #e6b85c55,inset 0 0 0 6px #0a110e,inset 0 0 0 7px #e6b85c33,0 20px 60px #000a}
.vt-card{position:relative;width:var(--size);aspect-ratio:1;padding:0;display:grid;place-items:center;border-radius:10px;border:3px solid #0006;
  background:linear-gradient(#1b2420,#0f1513);box-shadow:0 6px 0 #0008,0 10px 22px #0007,inset 0 0 0 2px #ffffff1a}
.vt-card svg{position:absolute;inset:14%;width:72%;height:72%;filter:drop-shadow(0 3px 2px #0007)}
.vt-card b{position:relative;font:900 calc(var(--size) * .34)/1 var(--serif);color:#fff;text-shadow:0 0 4px #000,0 2px 0 #000;margin-top:var(--lift,0)}
.vt-card.is-yellow b{color:#1b1408;text-shadow:0 1px 0 #fff8}
.vt-card small{position:absolute;bottom:4%;left:0;right:0;font-size:calc(var(--size) * .11);font-weight:800;color:#b9c3bd}
.vt-card:hover:not(:disabled){transform:translateY(-3px);border-color:#e6b85c;background:linear-gradient(#22302a,#121a17)}
.vt-card.active{border-color:#e6b85c;box-shadow:0 0 0 3px #e6b85c,0 0 28px #e6b85caa,0 6px 0 #0008;background:linear-gradient(#2b2a1c,#15140c)}
.vt-card:disabled{opacity:.6}
.vt-card.active:disabled,.vt-card.correct:disabled{opacity:1}
.vt-card.correct{border-color:#e6b85c;box-shadow:0 0 0 4px #e6b85c,0 0 36px #e6b85c}
/* 열쇠: 카드를 한 장 고를 때마다 1/3씩 불이 들어옵니다 */
.vt-key{--lit:0;width:var(--key);aspect-ratio:120/48;padding:0;border:0;background:none;box-shadow:none;border-radius:8px;position:relative;z-index:5}
.vt-key svg{width:100%;height:100%;overflow:visible}
.vt-key .base{fill:url(#vtd)}
.vt-key .sheen{opacity:.35}
.vt-key .lit{clip-path:inset(0 calc((1 - var(--lit)) * 100%) 0 0)}
.vt-key .neon{animation:vt-hum 2.4s steps(1) infinite}
@keyframes vt-hum{0%,100%{opacity:1}47%{opacity:.86}49%{opacity:1}83%{opacity:.93}}
.vt-key:disabled{opacity:1;cursor:default}
.vt-key:hover:not(:disabled),.vt-key:active:not(:disabled){transform:none;box-shadow:none;border:0;background:none}
.vt-key.is-ready svg{animation:vt-glow 1.2s ease-in-out infinite alternate}
.vt-key.is-ready:hover svg{animation-duration:.5s}
@keyframes vt-glow{from{filter:drop-shadow(0 0 6px #e6b85c88)}to{filter:drop-shadow(0 0 18px #f8dfa0) drop-shadow(0 0 34px #e6b85c99)}}
.vt-keybox{display:grid;justify-items:center;gap:6px}
.vt-keybox small{font:800 13px/1.2 Pretendard,sans-serif;color:var(--soft);letter-spacing:.04em}
/* 금고 */
.vt-safebox{display:grid;justify-items:center;gap:10px}
.vt-safe{position:relative;width:var(--safe);aspect-ratio:220/200}
.vt-safe svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.vt-rays{position:absolute;left:50%;top:44%;width:180%;aspect-ratio:1;translate:-50% -50%;border-radius:50%;opacity:0;
  background:repeating-conic-gradient(from 0deg,#fff3b099 0 6deg,transparent 6deg 20deg);mask:radial-gradient(circle,#000 18%,transparent 62%);-webkit-mask:radial-gradient(circle,#000 18%,transparent 62%);
  transition:opacity .5s .35s;animation:vt-spin 9s linear infinite}
/* 열리면 보물 대신 빛이 쏟아져 나옵니다: 열린 입구에서 위로 퍼지는 빛기둥과 떠오르는 반짝이 */
.vt-loot{opacity:0;transform:scaleY(.15);transform-box:view-box;transform-origin:50% 45%;transition:opacity .4s .3s,transform .7s .3s cubic-bezier(.2,1,.3,1)}
.vt-spk{opacity:0;transform-box:fill-box}
.vt-safe.is-open .vt-spk{animation:vt-spk 2.2s ease-out infinite}
@keyframes vt-spk{0%{opacity:0;transform:translateY(0)}25%{opacity:1}100%{opacity:0;transform:translateY(-34px)}}
.vt-safe.is-open .vt-rays{opacity:1}
/* 뚜껑은 뒤쪽 경첩(y=78)에 붙은 채 젖혀집니다: 닫힌 뚜껑이 경첩 쪽으로 접히고, 이어서 안쪽 면이 위로 일어섭니다 */
.vt-lid-closed,.vt-lid-open{transform-box:view-box;transform-origin:50% 39%}
.vt-lid-open{opacity:0;transform:scaleY(0)}
.vt-safe.is-open .vt-lid-closed{animation:vt-fold .28s ease-in forwards}
.vt-safe.is-open .vt-lid-open{animation:vt-rise .55s .26s cubic-bezier(.25,1.5,.5,1) forwards}
@keyframes vt-fold{to{transform:scaleY(0);opacity:0}}
@keyframes vt-rise{0%{opacity:1;transform:scaleY(0)}100%{opacity:1;transform:none}}
.vt-safe.is-open .vt-loot{opacity:1;transform:none}
.vt-safe.is-open{filter:drop-shadow(0 0 30px #ffd75e)}
.vt-safe.is-shake{animation:vt-shake .45s}
.vt-safe.is-shake .vt-hole{fill:#ff4a3a}
@keyframes vt-spin{to{rotate:360deg}}
@keyframes vt-shake{0%,100%{transform:none}20%{transform:translateX(-7px) rotate(-2deg)}40%{transform:translateX(7px) rotate(2deg)}60%{transform:translateX(-5px)}80%{transform:translateX(4px)}}
.vt-safebox p{font-size:14px;text-align:center}
@media(max-width:820px){.vt-play{flex-direction:column}}
`;
document.head.append(style);
let index, points, picks, asked, vtLit=0;
function start(){index=0;points=0;begin();}
function begin(){picks=[];asked=[];draw();}
const VT_INK=['#d9493b','#3b7fd9','#f0b62a'], VT_COLOR=['빨강','파랑','노랑'], VT_SHAPE=['동그라미','세모','네모'];
function vtShape(shape,color){
  const f='fill="'+color+'" stroke="#0009" stroke-width="3" stroke-linejoin="round"';
  return '<svg viewBox="0 0 100 100" aria-hidden="true">'+(shape===0?'<circle cx="50" cy="50" r="44" '+f+'/>':shape===1?'<path d="M50 4 97 92H3Z" '+f+'/>':'<rect x="8" y="8" width="84" height="84" rx="8" '+f+'/>')+'</svg>';
}

// 열쇠: 고리(둥근 손잡이) · 목 · 몸통 · 이빨. 검은 테두리 없이 그라데이션과 광택으로 입체감을 냅니다
const VT_KEYPATH='M20 7a17 17 0 1 0 .01 0ZM20 16.5a7.5 7.5 0 1 1-.01 0ZM37.4 18.5h5.6v11h-5.6ZM43 20.6h67.5a3.4 3.4 0 0 1 0 6.8H109v9.6h-6.4v-9.6h-3.2v6.4h-6.4v-6.4H43Z';
const VT_KEY='<svg viewBox="0 0 120 48" aria-hidden="true"><defs>'+
  '<linearGradient id="vtg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7d2"/><stop offset=".28" stop-color="#ffd65e"/><stop offset=".58" stop-color="#d99a22"/><stop offset=".8" stop-color="#a8700f"/><stop offset="1" stop-color="#f2c45a"/></linearGradient>'+
  '<linearGradient id="vtd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b5241"/><stop offset=".5" stop-color="#3a3427"/><stop offset="1" stop-color="#2a251c"/></linearGradient>'+
  '<linearGradient id="vts" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient>'+
  '<filter id="vtneon" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur in="SourceGraphic" stdDeviation="3" result="b1"/><feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b2"/>'+
  '<feMerge><feMergeNode in="b2"/><feMergeNode in="b1"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>'+
  '<path fill="#000" opacity=".35" fill-rule="evenodd" transform="translate(1.5 2.5)" d="'+VT_KEYPATH+'"/>'+
  '<path class="base" fill-rule="evenodd" d="'+VT_KEYPATH+'"/><path class="sheen" fill="url(#vts)" fill-rule="evenodd" d="'+VT_KEYPATH+'"/>'+
  '<g class="neon" filter="url(#vtneon)"><g class="lit"><path fill="url(#vtg)" fill-rule="evenodd" d="'+VT_KEYPATH+'"/><path fill="url(#vts)" fill-rule="evenodd" d="'+VT_KEYPATH+'"/>'+
  '<circle cx="20" cy="24" r="12.2" fill="none" stroke="#fff6cf" stroke-opacity=".55" stroke-width="1.2"/></g></g></svg>';
const VT_SAFE="<div class='vt-rays'></div><svg viewBox='0 0 220 200' aria-hidden='true'><defs><linearGradient id='vcWf' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#a8683a'/><stop offset='0.5' stop-color='#87502a'/><stop offset='1' stop-color='#5e3518'/></linearGradient><linearGradient id='vcWs' x1='0' y1='0' x2='1' y2='0'><stop offset='0' stop-color='#6b3d1d'/><stop offset='1' stop-color='#3f230f'/></linearGradient><linearGradient id='vcWl' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#c98a52'/><stop offset='0.35' stop-color='#a86a3a'/><stop offset='1' stop-color='#7a4521'/></linearGradient><linearGradient id='vcWi' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#4a2a12'/><stop offset='0.6' stop-color='#6e4020'/><stop offset='1' stop-color='#d79a45'/></linearGradient><linearGradient id='vcGh' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#fff4c2'/><stop offset='0.3' stop-color='#f3c552'/><stop offset='0.62' stop-color='#c98b1f'/><stop offset='1' stop-color='#8a5a12'/></linearGradient><linearGradient id='vcGv' x1='0' y1='0' x2='1' y2='0'><stop offset='0' stop-color='#9c6716'/><stop offset='0.35' stop-color='#f6d36e'/><stop offset='0.55' stop-color='#fff0b4'/><stop offset='1' stop-color='#b57a18'/></linearGradient><linearGradient id='vcGs' x1='0' y1='0' x2='1' y2='0'><stop offset='0' stop-color='#9a6414'/><stop offset='1' stop-color='#5e3c0c'/></linearGradient><linearGradient id='vcPl' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#ffeaa0'/><stop offset='0.45' stop-color='#e2a93a'/><stop offset='1' stop-color='#9c6410'/></linearGradient><radialGradient id='vcIn' cx='0.5' cy='0.75' r='0.7'><stop offset='0' stop-color='#fff3b8'/><stop offset='0.35' stop-color='#f2b53a'/><stop offset='0.75' stop-color='#8a4f16'/><stop offset='1' stop-color='#3a1d08'/></radialGradient><radialGradient id='vcRv' cx='0.35' cy='0.3' r='0.75'><stop offset='0' stop-color='#fff8d6'/><stop offset='0.5' stop-color='#e8b440'/><stop offset='1' stop-color='#8a5a10'/></radialGradient><radialGradient id='vcSh' cx='0.5' cy='0.5' r='0.5'><stop offset='0' stop-color='#000' stop-opacity='0.55'/><stop offset='1' stop-color='#000' stop-opacity='0'/></radialGradient><linearGradient id='vcGl' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#fff' stop-opacity='0.55'/><stop offset='1' stop-color='#fff' stop-opacity='0'/></linearGradient><radialGradient id='vcLt' cx='0.5' cy='0.5' r='0.5'><stop offset='0' stop-color='#fffbe6'/><stop offset='0.35' stop-color='#ffe08a' stop-opacity='.85'/><stop offset='0.7' stop-color='#f3b544' stop-opacity='.3'/><stop offset='1' stop-color='#f3b544' stop-opacity='0'/></radialGradient><linearGradient id='vcBm' x1='0' y1='1' x2='0' y2='0'><stop offset='0' stop-color='#fff4c4' stop-opacity='.95'/><stop offset='0.45' stop-color='#ffd86e' stop-opacity='.4'/><stop offset='1' stop-color='#ffd86e' stop-opacity='0'/></linearGradient></defs><g class='vt-lid-open'><path d='M196 78C218 68 222 36 208 20L200 24Z' fill='url(#vcWs)'/><path d='M56 78H196L206 22H66Z' fill='url(#vcWi)'/><path d='M58 64H198M61 50H200M63 36H203' stroke='#2a1404' stroke-opacity='.18' stroke-width='1.4'/><path d='M66 22H206L205 29H65Z' fill='url(#vcGh)'/><path d='M58 73H197L196 78H56Z' fill='url(#vcGh)'/><path d='M71 78L81 22H90L80 78ZM168 78L178 22H187L177 78Z' fill='url(#vcGv)' opacity='.95'/><path d='M200 24L208 20C214 30 214 46 208 58L203 60Z' fill='url(#vcGs)' opacity='.8'/></g><path d='M30 100H170L196 78H56Z' fill='url(#vcIn)'/><g class='vt-loot'><path d='M34 99L170 99L214 -20L-4 -20Z' fill='url(#vcBm)'/><ellipse cx='113' cy='62' rx='112' ry='64' fill='url(#vcLt)' opacity='.75'/><ellipse cx='113' cy='89' rx='78' ry='16' fill='url(#vcLt)'/><path d='M30 100H170L196 78H56Z' fill='#fff6cc' opacity='.55'/><circle class='vt-spk' cx='62' cy='92' r='1.6' fill='#fff8d2' style='animation-delay:0s'/><circle class='vt-spk' cx='78' cy='70' r='1.1' fill='#fff8d2' style='animation-delay:0.5s'/><circle class='vt-spk' cx='92' cy='88' r='1.8' fill='#fff8d2' style='animation-delay:1.1s'/><circle class='vt-spk' cx='104' cy='58' r='1.2' fill='#fff8d2' style='animation-delay:0.3s'/><circle class='vt-spk' cx='116' cy='82' r='1.5' fill='#fff8d2' style='animation-delay:1.6s'/><circle class='vt-spk' cx='126' cy='64' r='1' fill='#fff8d2' style='animation-delay:0.8s'/><circle class='vt-spk' cx='138' cy='90' r='1.7' fill='#fff8d2' style='animation-delay:0.2s'/><circle class='vt-spk' cx='150' cy='72' r='1.3' fill='#fff8d2' style='animation-delay:1.3s'/><circle class='vt-spk' cx='164' cy='86' r='1.4' fill='#fff8d2' style='animation-delay:0.6s'/><circle class='vt-spk' cx='172' cy='62' r='1' fill='#fff8d2' style='animation-delay:1.8s'/><circle class='vt-spk' cx='86' cy='50' r='1' fill='#fff8d2' style='animation-delay:1.4s'/><circle class='vt-spk' cx='144' cy='46' r='1.2' fill='#fff8d2' style='animation-delay:0.9s'/><circle class='vt-spk' cx='110' cy='40' r='0.9' fill='#fff8d2' style='animation-delay:1.9s'/><circle class='vt-spk' cx='70' cy='80' r='1.2' fill='#fff8d2' style='animation-delay:1.2s'/><circle class='vt-spk' cx='158' cy='54' r='1.1' fill='#fff8d2' style='animation-delay:0.1s'/><circle class='vt-spk' cx='98' cy='74' r='1' fill='#fff8d2' style='animation-delay:0.7s'/></g><ellipse cx='112' cy='184' rx='96' ry='11' fill='url(#vcSh)'/><path d='M170 100L196 78V158L170 180Z' fill='url(#vcWs)'/><path d='M170 127L196 105M170 153L196 131' stroke='#1e0f04' stroke-opacity='.22' stroke-width='1.4'/><path d='M30 100H170V180H30Z' fill='url(#vcWf)'/><path d='M30 100H170V127H30Z' fill='#fff' opacity='.06'/><path d='M30 153H170V180H30Z' fill='#000' opacity='.08'/><path d='M30 127H170M30 153H170' stroke='#2a1404' stroke-opacity='.22' stroke-width='1.6'/><path d='M30 128H170M30 154H170' stroke='#ffd9a8' stroke-opacity='.18' stroke-width='1'/><path d='M30 100H170V108H30Z' fill='url(#vcGh)'/><path d='M170 100L196 78V86L170 108Z' fill='url(#vcGs)'/><path d='M30 172H170V180H30Z' fill='url(#vcGh)'/><path d='M170 172L196 150V158L170 180Z' fill='url(#vcGs)'/><path d='M46 100H57V180H46ZM143 100H154V180H143Z' fill='url(#vcGv)'/><path d='M179 93L188 85.5V165.5L179 173Z' fill='url(#vcGs)'/><path d='M30 100H38V180H30ZM162 100H170V180H162Z' fill='url(#vcGv)'/><path d='M27 178H45L43 188H29ZM155 178H173L171 188H157Z' fill='url(#vcGh)'/><path d='M186 160L196 152V162L188 170Z' fill='url(#vcGs)'/><path d='M30 100H170' stroke='#fff6cf' stroke-opacity='.8' stroke-width='1'/><circle cx='34' cy='114' r='2.1' fill='url(#vcRv)'/><circle cx='34' cy='140' r='2.1' fill='url(#vcRv)'/><circle cx='34' cy='166' r='2.1' fill='url(#vcRv)'/><circle cx='166' cy='114' r='2.1' fill='url(#vcRv)'/><circle cx='166' cy='140' r='2.1' fill='url(#vcRv)'/><circle cx='166' cy='166' r='2.1' fill='url(#vcRv)'/><circle cx='51.5' cy='118' r='2.1' fill='url(#vcRv)'/><circle cx='51.5' cy='160' r='2.1' fill='url(#vcRv)'/><circle cx='148.5' cy='118' r='2.1' fill='url(#vcRv)'/><circle cx='148.5' cy='160' r='2.1' fill='url(#vcRv)'/><path d='M86 103H114V127L100 137L86 127Z' fill='#7a4c0c' opacity='.5' transform='translate(1.5 2)'/><path d='M86 103H114V127L100 137L86 127Z' fill='url(#vcPl)'/><path d='M89 106H111V125.5L100 133.5L89 125.5Z' fill='none' stroke='#fff3c0' stroke-opacity='.55' stroke-width='1'/><path class='vt-hole' d='M100 109a4.2 4.2 0 1 0 .01 0Zm-2.3 7h4.6l1.5 9.5h-7.6Z' fill='#2a1704'/><g class='vt-lid-closed'><path d='M170 100Q171 66 184 58Q197 62 196 78Z' fill='url(#vcWs)'/><path d='M30 100H170Q171 66 184 58H44Q31 66 30 100Z' fill='url(#vcWl)'/><path d='M32 86H171M37 72H176' stroke='#2a1404' stroke-opacity='.2' stroke-width='1.4'/><path d='M44 58H184Q178 62 175 68H37Q40 62 44 58Z' fill='url(#vcGl)' opacity='.5'/><path d='M30 93H170V100H30Z' fill='url(#vcGh)'/><path d='M170 100L196 78V71L170 93Z' fill='url(#vcGs)'/><path d='M46 100Q47 66 60 58H70Q57 66 56 100ZM144 100Q145 66 158 58H168Q155 66 154 100Z' fill='url(#vcGv)'/><path d='M181 90Q183 70 190 62L194 66Q189 74 188 84Z' fill='url(#vcGs)'/><path d='M94 84H106V106H94Z' fill='url(#vcPl)'/><circle cx='100' cy='89' r='1.8' fill='url(#vcRv)'/></g></svg>";

// 금고 소리는 파일 없이 바로 합성합니다: 슉(바람) → 찰칵(열쇠) → 철컥철컥(돌림) → 끼익·띠링(열림) 또는 삐빅(잠김)
let vtAudio;
function vtSound(ok){
  try{
    const A=vtAudio=vtAudio||new (window.AudioContext||window.webkitAudioContext)(), t0=A.currentTime+.02;
    const noise=(at,len,type,f1,f2,vol)=>{const b=A.createBuffer(1,A.sampleRate*len,A.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
      const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=b;f.type=type;f.frequency.setValueAtTime(f1,at);f.frequency.exponentialRampToValueAtTime(f2,at+len);f.Q.value=1.2;
      g.gain.setValueAtTime(0.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+len*.3);g.gain.exponentialRampToValueAtTime(0.0001,at+len);s.connect(f).connect(g).connect(A.destination);s.start(at);s.stop(at+len);};
    const tone=(at,len,type,f1,f2,vol)=>{const o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f1,at);o.frequency.exponentialRampToValueAtTime(f2,at+len);
      g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(0.0001,at+len);o.connect(g).connect(A.destination);o.start(at);o.stop(at+len);};
    noise(t0,.5,'bandpass',500,3200,.35);                                   // 슉
    noise(t0+.55,.05,'highpass',2500,4000,.5);tone(t0+.55,.04,'square',1900,1500,.08); // 찰칵
    [.8,1.02].forEach(d=>{tone(t0+d,.14,'sine',150,55,.6);noise(t0+d,.08,'lowpass',900,300,.4);}); // 철컥철컥
    if(ok){tone(t0+1.25,.7,'sawtooth',85,140,.05);noise(t0+1.25,.6,'bandpass',300,700,.08);           // 끼익
      [[1.75,1047],[1.85,1319],[1.95,1568]].forEach(([d,f])=>tone(t0+d,.9,'sine',f,f,.18));}            // 띠링
    else [1.25,1.45].forEach(d=>tone(t0+d,.16,'square',140,110,.12));                                  // 삐빅
  }catch(e){/* 소리를 못 내는 환경 */}
}
// 열쇠가 작아지며 자물쇠 구멍으로 날아가 돌고, 금고가 열리거나(정답) 덜컹거립니다(오답). 끝나면 done()
function vtUnlock(ok,done){
  const key=$('commit'), safe=stage.querySelector('.vt-safe'), hole=stage.querySelector('.vt-hole');
  if(!key||!safe||!hole||matchMedia('(prefers-reduced-motion: reduce)').matches||!key.animate){ if(safe)safe.classList.add(ok?'is-open':'is-shake'); return done(); }
  stage.querySelectorAll('button').forEach(b=>b.disabled=true);
  key.classList.remove('is-ready');
  if(key.nextElementSibling)key.nextElementSibling.textContent='';
  vtSound(ok);
  const k=key.getBoundingClientRect(), h=hole.getBoundingClientRect(), scale=.32;
  // 열쇠 끝(오른쪽 가운데)이 구멍 가운데에 닿도록
  // transform-origin 이 열쇠 끝이라 크기를 줄여도 끝은 제자리 → 끝에서 구멍까지만 옮기면 됩니다
  const dx=(h.left+h.width/2)-k.right, dy=(h.top+h.height*.3)-(k.top+k.height/2);
  key.style.transformOrigin='100% 50%';
  key.animate([
    {transform:'none',filter:'drop-shadow(0 0 18px #f8dfa0)'},
    {transform:'translate('+dx*.55+'px,'+(dy*.55-40)+'px) scale(.6) rotate(-8deg)',offset:.45},
    {transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')',offset:.75},
    {transform:'translate('+dx+'px,'+dy+'px) scale('+scale+') rotate(90deg)'}
  ],{duration:1100,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});
  setTimeout(()=>{key.style.opacity='0';safe.classList.add(ok?'is-open':'is-shake');},1250);
  setTimeout(done,ok?1950:1700);
}
function vault(r){
  const n=r.options.length, cols=n===12?4:3, rows=Math.ceil(n/cols);
  // 카드판이 화면 아래(교실 화면의 달리기 순위)와 겹치지 않도록 화면 높이에 맞춰 카드 크기를 정합니다.
  const size='min(9vw,'+(rows>2?'12.5vh':'17vh')+',124px)';
  const track=rounds.map((_,i)=>'<span class="vt-round'+(i<index?' is-done':'')+(i===index?' is-now':'')+'">'+(i+1)+'R</span>').join('<i aria-hidden="true">◆</i>');
  const rule=r.prompt.split(/\s*·\s*/).map(part=>'<span>'+escapeText(part).replace(/(\d+)/,'<b>$1</b>')+'</span>').join('');
  const cards=r.options.map((item,i)=>'<button data-option="'+i+'" class="vt-card'+(item[1]===2?' is-yellow':'')+(picks.includes(i)?' active':'')+'" aria-pressed="'+picks.includes(i)+'"'+
    ' aria-label="'+item[0]+', '+VT_COLOR[item[1]]+' '+VT_SHAPE[item[2]]+'" style="'+(item[2]===1?'--lift:calc(var(--size) * .14)':'')+'">'+vtShape(item[2],VT_INK[item[1]])+'<b>'+item[0]+'</b></button>').join('');
  board('<div class="vt-top" aria-label="라운드 진행">'+track+'</div><h2 class="vt-rule">'+rule+'</h2>'+
    '<div class="vt-play"><div class="vt-board" role="group" aria-label="카드 '+n+'장" style="--cols:'+cols+';--size:'+size+'">'+cards+'</div>'+
    '<div class="vt-keybox"><button class="vt-key'+(picks.length===3?' is-ready':'')+'" id="commit" style="--lit:'+(picks.length/3)+';--key:min(12vw,18vh,150px)" '+(picks.length===3?'':'disabled')+
    ' aria-label="열쇠로 금고 열기 · 세 장 선택 '+picks.length+' / 3">'+VT_KEY+'</button><small>'+(picks.length===3?'열쇠를 눌러 금고를 여세요':'카드 '+picks.length+' / 3')+'</small></div>'+
    '<div class="vt-safebox"><div class="vt-safe" style="--safe:min(19vw,30vh,250px)">'+VT_SAFE+'</div><p>세 수의 합, 색의 종류,<br>도형의 종류를 모두 맞추세요</p></div></div>', progress(index,rounds.length,points));
  // 다시 그려도 열쇠 빛은 지난 칸에서부터 왼쪽→오른쪽으로 스르륵 차오릅니다
  const lit=stage.querySelector('.vt-key .lit'), now=picks.length/3;
  if(lit&&lit.animate&&vtLit!==now)lit.animate([{clipPath:'inset(0 '+(1-vtLit)*100+'% 0 0)'},{clipPath:'inset(0 '+(1-now)*100+'% 0 0)'}],{duration:750,easing:'cubic-bezier(.45,0,.2,1)'});
  vtLit=now;
}
function draw(){
  const r=rounds[index];
  const questions=r.questions?'<strong>질문 '+asked.length+' / 3</strong><div class="questions">'+r.questions.map((q,i)=>
    '<button data-ask="'+i+'" '+(asked.includes(i)?'disabled class="known"':asked.length>=3?'disabled':'')+'>'+escapeText(q)+(asked.includes(i)?' · '+r.evidence[i]:'')+'</button>').join('')+'</div>':'';
  const options=r.options.map((item,i)=>{
    const label=multi?'<span style="color:'+['#c4473a','#2f6fae','#d49a1c'][item[1]]+'">'+'●▲■'[item[2]]+'</span><b>'+item[0]+'</b><small>'+['빨강','파랑','노랑'][item[1]]+'</small>':escapeText(item);
    return '<button data-option="'+i+'" class="'+(picks.includes(i)?'active':'')+'" aria-pressed="'+picks.includes(i)+'">'+label+'</button>';
  }).join('');
  if(multi)vault(r);
  else board('<h2>'+escapeText(r.prompt)+'</h2>'+questions+'<div class="'+(multi?'cards':'grid')+'">'+options+'</div>'+
    '<button class="primary" id="commit" '+(picks.length===(multi?3:1)?'':'disabled')+'>'+(multi?'세 장 선택 · '+picks.length+' / 3':'선택 확정')+'</button>', progress(index,rounds.length,points));
  bind('ask',i=>{asked.push(i);draw();});
  bind('option',i=>{
    if(!multi)picks=[i];
    else if(picks.includes(i))picks=picks.filter(v=>v!==i);
    else if(picks.length<3)picks.push(i);
    draw();
  });
  on('commit',()=>{
    const gain=r.delta.length?r.delta[picks[0]]:picks.every(i=>r.answer.includes(i))?10:0;
    if(multi)vtUnlock(gain>0,()=>reveal(gain));
    else reveal(gain);
  });
  function reveal(gain){
    points+=gain;
    $('score').textContent=progress(index,rounds.length,points);
    stage.querySelectorAll('button').forEach(b=>b.disabled=true);
    stage.querySelectorAll('[data-option]').forEach((b,i)=>{
      if(r.answer.includes(i))b.classList.add('correct');
      if(r.delta.length)b.textContent+='　'+(r.delta[i]>0?'▲ +':r.delta[i]<0?'▼ ':'')+r.delta[i];
    });
    verdict=r.delta.length?(gain>0?'right':gain<0?'wrong':'partial'):(gain>0?'right':'wrong');
    outcome((gain>0?'+':'')+gain+'점 · '+escapeText(r.proof),index===rounds.length-1,()=>{
      if(++index===rounds.length)finish(meta.title+' · '+points+'점',meta.guide);
      else begin();
    });
  }
}
