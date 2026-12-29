// 바꿔치기한 낱말: 문서 감정사의 책상. 초록 가죽 위에 영어 편지가 놓여 있고, 의심스러운 낱말을 붉은 색연필로 표시한 다음 오려 둔 종이를 그 위에 붙입니다.
css(`
:root{--bg:#070806;--light:#4a4326;--lx:34%;--ly:36%;--key:#f0cf86;--strip:#12130d;--go:#b8321f;--go-ink:#fff6e6;--pick:#f0cf86;--pick-ink:#1c1405}
/* 가죽을 덧댄 책상과 놋쇠 등 */
.fg-desk{position:absolute;left:-50vw;right:-50vw;top:calc(var(--u)*-1.6);bottom:-30vh;z-index:-3;background:radial-gradient(ellipse 50vw 52vh at 38% 24%,#ffeab03b,#0000),linear-gradient(#c79a4b 0 calc(var(--u)*.16),#0000 calc(var(--u)*.16) calc(var(--u)*1),#c79a4b80 calc(var(--u)*1) calc(var(--u)*1.1),#0000 calc(var(--u)*1.1)),#22382a}
.fg-page{position:absolute;left:0;top:calc(var(--u)*-.6);width:calc(var(--u)*66);height:calc(var(--u)*37);padding:calc(var(--u)*2.2) calc(var(--u)*3.6);display:flex;flex-direction:column;justify-content:center;color:#241c10;background:radial-gradient(ellipse 40% 30% at 92% 96%,#a77f3a40,#0000),linear-gradient(166deg,#fbf4e0,#eadcb8);box-shadow:0 calc(var(--u)*.9) calc(var(--u)*2.4) #000b;rotate:-.35deg}
.fg-page h3{margin-bottom:calc(var(--u)*.7);font:italic 600 calc(var(--u)*2.7)/1.3 var(--math);color:#7a2a18}
.fg-keep{white-space:nowrap}.fg-page p{font:600 calc(var(--u)*var(--fs,2.32))/1.86 var(--math);letter-spacing:.002em;overflow-wrap:normal}
/* 고를 수 있는 낱말: 연필로 그은 밑줄과 번호 */
.fg-page p button{position:relative;display:inline-block;min-height:0;padding:0 .04em 0 .12em;border:0;border-bottom:calc(var(--u)*.16) dashed #8b6a35;font:inherit;line-height:1.3;color:inherit}.fg-page p button:hover:not(:disabled){background:#d8b56a59}
.fg-page p sup{margin-right:.22em;font:800 .56em/1 var(--sign);color:#9b5a22}
.fg-page p button.active,.fg-page p button.active:hover:not(:disabled){color:#241c10;background:none;border-bottom-color:#0000}.fg-page p button.active::after{content:"";position:absolute;inset:-.14em -.28em -.2em;border:calc(var(--u)*.26) solid #c8301c;border-radius:50%;filter:url(#fg-wax);pointer-events:none}
.fg-new{display:inline-block;padding:0 .3em;background:#fffef8;box-shadow:0 calc(var(--u)*.15) calc(var(--u)*.4) #0008;rotate:-1.6deg;animation:fg-stick .24s ease-out}@keyframes fg-stick{from{transform:translateY(-1em) scale(1.3);opacity:0}}
.fg-page p button.is-true{border-bottom-color:#0000;color:#0f5a35;background:#5fdc9b66}
/* 오른쪽: 오려 둔 종이와 돋보기 */
.fg-side{position:absolute;left:calc(var(--u)*70);right:0;top:calc(var(--u)*.4);bottom:calc(var(--u)*.6);display:grid;grid-template-rows:minmax(0,1fr) auto;gap:calc(var(--u)*1.6)}
.fg-lens{position:relative}.fg-lens svg{position:absolute;inset:0;width:100%;height:100%}
.fg-slips{display:grid;gap:calc(var(--u)*1.1)}.fg-slips p{font-size:calc(var(--u)*1.85);font-weight:600;color:#ece2c4}
.fg-slips button{min-height:0;height:calc(var(--u)*5);padding:0;border:0;color:#241c10;background:linear-gradient(178deg,#fffdf4,#ece0c0);box-shadow:0 calc(var(--u)*.35) calc(var(--u)*.8) #000a;font:700 calc(var(--u)*2.6)/1 var(--math);clip-path:polygon(0 6%,24% 0,51% 5%,78% 1%,100% 5%,99.500% 95%,74% 100%,47% 95%,22% 100%,.5% 95%);transition:transform .15s}.fg-slips button:nth-of-type(2){rotate:.6deg}.fg-slips button:nth-of-type(3){rotate:-.7deg}
.fg-slips button:hover:not(:disabled){background:#fffef8}.fg-slips button.active,.fg-slips button.active:hover:not(:disabled){color:#241c10;background:linear-gradient(178deg,#ffeebb,#f0c765);transform:translateX(calc(var(--u)*-1.6))}.fg-slips button.is-true{background:#9fe3bd}
.fg-seal{position:absolute;right:calc(var(--u)*2.4);bottom:calc(var(--u)*1.6);width:calc(var(--u)*8);animation:fg-seal .3s cubic-bezier(.3,1.6,.5,1)}@keyframes fg-seal{from{transform:scale(2.2);opacity:0}}.fg-page.is-bad{animation:fg-shake .32s}@keyframes fg-shake{25%{transform:translateX(calc(var(--u)*-.6))}60%{transform:translateX(calc(var(--u)*.5))}}
@media(max-width:700px){#stage .play .fg-desk{display:none}#stage .play .fg-page{rotate:none;padding:18px 18px 22px}.fg-page h3{font-size:22px}.fg-page p{font-size:20px;line-height:1.95}.fg-page p button{min-height:36px}
#stage .play .fg-side{grid-template-rows:auto;gap:10px}.fg-lens{display:none}.fg-slips{grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.fg-slips p{grid-column:1/-1;font-size:17px}.fg-slips button{height:56px;font-size:20px}.fg-slips button.active,.fg-slips button.active:hover:not(:disabled){transform:translateY(-5px)}.fg-seal{width:64px}}
`);
const fgSeal='<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 4l10 8 13-3 5 12 13 5-2 13 8 11-8 11 2 13-13 5-5 12-13-3-10 8-10-8-13 3-5-12-13-5 2-13-8-11 8-11-2-13 13-5 5-12 13 3z" fill="#a3231a"/><circle cx="50" cy="50" r="30" fill="none" stroke="#e08a7a" stroke-width="3"/><path d="M34 51l11 12 22-25" fill="none" stroke="#ffe3d6" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.fg-page','낱말 하나가 <mark>바뀐 편지</mark>입니다. 처음부터 끝까지 읽고 이야기의 흐름을 잡으세요'],
    ['.fg-page p','번호가 붙은 낱말 가운데 <mark>앞뒤와 뜻이 부딪치는</mark> 낱말을 누릅니다'],
    ['.fg-slips','그 자리에 원래 있었을 낱말을 <mark>오려 둔 종이</mark>에서 고릅니다'],
  ],
  mat:'paper',
  prop:()=>art(280,190,'<rect width="280" height="190" fill="#22382a"/><g transform="rotate(-4 120 95)"><path d="M28 18h170v150H28z" fill="#f3e8c9"/>'+[0,1,2,3,4].map(i=>`<path d="M44 ${46+i*24}h${[138,126,138,96,120][i]}" stroke="#8f7f5e" stroke-width="5"/>`).join('')+'<ellipse cx="118" cy="94" rx="38" ry="15" fill="none" stroke="#c8301c" stroke-width="6"/></g><circle cx="206" cy="104" r="42" fill="#e9f4ef" fill-opacity=".28" stroke="#d2a452" stroke-width="10"/><path d="M236 134l32 36" stroke="#6b3f1a" stroke-width="16" stroke-linecap="round"/>'),
  view(){
    let k=-1;
    const body=parts(letter).map((x,i,all)=>i%2?`<span class="fg-keep"><button data-word="${++k}" aria-pressed="false"><sup>${k+1}</sup><span>${x}</span></button>${(all[i+1]||'').match(/^[^\s\w]*/)[0]}</span>`:escapeText(i?x.replace(/^[^\s\w]+/,''):x)).join('');
    return playfield('fg',{ask:'뜻이 통하지 않게 <mark>바뀐 낱말</mark>을 찾아 되돌리세요',go:goButton('종이 붙이기','commit','낱말과 종이를 골라 주세요'),
      tip:round?'그 문장만 보지 말고 앞뒤 문장과 견주어 보세요':'편지를 베껴 쓴 사람이 낱말 하나를 반대되는 뜻으로 바꾸어 놓았습니다'},
      `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="fg-wax"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2"/><feDisplacementMap in="SourceGraphic" scale="4"/></filter></svg>
      <div class="fg-desk" aria-hidden="true"></div>
      <div class="fg-page" id="fg-page" lang="en"><h3>${letter.to}</h3><p style="--fs:${letter.text.length<240?2.8:letter.text.length<300?2.5:2.32}">${body}</p></div>
      <div class="fg-side"><div class="fg-lens" aria-hidden="true">${art(300,180,'<g transform="translate(150 84)"><circle r="66" fill="#eaf5ef" fill-opacity=".12"/><circle r="66" fill="none" stroke="#7a5620" stroke-width="15"/><circle r="66" fill="none" stroke="#d9ab56" stroke-width="10"/><path d="M-44 -22a50 50 0 0 1 34 -28" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="6" stroke-linecap="round"/><path d="M50 50l12 12" stroke="#d9ab56" stroke-width="14"/><path d="M62 62l52 50" stroke="#4d2c12" stroke-width="19" stroke-linecap="round"/><path d="M66 62l48 46" stroke="#8a5628" stroke-width="5" stroke-linecap="round"/></g>')}</div>
        <div class="fg-slips" role="group" aria-label="오려 둔 종이" lang="en"><p lang="ko">원래 있었을 낱말</p>${slips.map((w,i)=>`<button data-slip="${i}" aria-pressed="false">${w}</button>`).join('')}</div></div>`);
  },
  sync(click){
    const words=wordsOf(letter);
    stage.querySelectorAll('[data-word]').forEach(b=>{const i=Number(b.dataset.word),on=i===word,span=b.querySelector('span'),text=on&&slip>=0?slips[slip]:words[i];b.classList.toggle('active',on&&slip<0);b.setAttribute('aria-pressed',on);span.className=on&&slip>=0?'fg-new':'';if(span.textContent!==text)span.textContent=text;});
    stage.querySelectorAll('[data-slip]').forEach(b=>{const on=Number(b.dataset.slip)===slip;b.classList.toggle('active',on);b.setAttribute('aria-pressed',on);});
    bind('word',i=>{word=word===i?-1:i;this.sync(true);}); bind('slip',i=>{slip=slip===i?-1:i;this.sync(true);});
    $('commit').disabled=word<0||slip<0; on('commit',paste);
    if(click)sound((noise,tone)=>{noise(0,.12,'bandpass',2600,1500,.22);tone(.02,.05,'triangle',340,260,.08);});
  },
  // 풀칠한 종이를 눌러 붙이고, 맞으면 감정 도장을 찍습니다
  play(ok,done){
    tell('종이를 붙이고 처음부터 다시 읽습니다');
    sound((noise,tone)=>{noise(0,.3,'bandpass',1800,900,.25);noise(.5,.3,'bandpass',2000,1000,.2);if(ok){tone(1.3,.2,'sine',120,48,.6);noise(1.3,.1,'lowpass',900,200,.5);chime(tone,1.6);}else buzz(tone,1.4);});
    after(1300,()=>{$('fg-page').classList.toggle('is-bad',!ok);if(ok)$('fg-page').insertAdjacentHTML('beforeend','<div class="fg-seal">'+fgSeal+'</div>');tell(ok?'편지의 뜻이 다시 이어집니다':'아직 뜻이 이어지지 않습니다');});
    after(2300,()=>{
      if(ok||tries===1){ // 원래 편지로 되돌려 놓습니다
        stage.querySelectorAll('[data-word]').forEach((b,i)=>{const span=b.querySelector('span');b.classList.remove('active');span.className=i===letter.bad?'fg-new':'';span.textContent=i===letter.bad?letter.was:wordsOf(letter)[i];b.classList.toggle('is-true',i===letter.bad);});
        stage.querySelectorAll('[data-slip]').forEach(b=>b.classList.toggle('is-true',slips[b.dataset.slip]===letter.was));
      }
      done();
    });
  },
  retry(){ $('fg-page').classList.remove('is-bad'); stage.querySelectorAll('button').forEach(b=>b.disabled=false); this.sync(); tell('so, because, yet 같은 말 앞뒤가 어떤 사이인지 살펴보세요'); },
};
