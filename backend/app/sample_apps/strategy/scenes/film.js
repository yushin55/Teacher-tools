// 잘라 낼 한 컷: 불 꺼진 편집실의 라이트 테이블. 필름 한 줄에 영어 문장이 한 컷씩 비치고, 고른 컷을 칼로 잘라 떨어뜨린 다음 이음말이 적힌 테이프로 붙입니다.
css(`
:root{--bg:#060607;--light:#3a342a;--lx:50%;--ly:44%;--key:#ffc46b;--strip:#121214;--go:#ffc46b;--go-ink:#1d1202;--pick:#ffc46b;--pick-ink:#1d1202}
/* 아래에서 빛이 올라오는 젖빛 유리판. 화면 양옆 끝까지 이어집니다 */
.fm-table{position:absolute;left:-50vw;right:-50vw;top:calc(var(--u)*-1.6);height:calc(var(--u)*26.8);z-index:-2;background:radial-gradient(ellipse 52vw 24vh at 50% 50%,#fff3d6,#d9c39a 60%,#7c6a4d 100%);box-shadow:0 0 calc(var(--u)*7) #ffdf9e3d,inset 0 calc(var(--u)*.5) calc(var(--u)*1.4) #0009,inset 0 calc(var(--u)*-.5) calc(var(--u)*1.4) #0009}
.fm-strip{position:absolute;left:0;right:0;top:calc(var(--u)*.6);height:calc(var(--u)*22.4)}
/* 검은 필름. 위아래로 톱니 구멍이 뚫려 있고, 양옆으로 이야기의 앞뒤가 이어집니다 */
.fm-end{position:absolute;top:0;bottom:0;width:50vw;background:#17120e}.fm-end.is-l{right:100%}.fm-end.is-r{left:100%;width:70vw}
.fm-end::before,.fm-cut::before{content:"";position:absolute;inset:0;background:radial-gradient(calc(var(--u)*.35) at 50% 50%,#0000,#0000),repeating-linear-gradient(90deg,#17120e00 0 calc(var(--u)*.7),#f3dcae calc(var(--u)*.7) calc(var(--u)*1.8),#17120e00 calc(var(--u)*1.8) calc(var(--u)*2.5)) 0 calc(var(--u)*.75)/100% calc(var(--u)*1.2) no-repeat,repeating-linear-gradient(90deg,#17120e00 0 calc(var(--u)*.7),#f3dcae calc(var(--u)*.7) calc(var(--u)*1.8),#17120e00 calc(var(--u)*1.8) calc(var(--u)*2.5)) 0 calc(100% - var(--u)*.75)/100% calc(var(--u)*1.2) no-repeat}
.fm-cut{position:absolute;top:0;bottom:0;width:20%;min-height:0;padding:calc(var(--u)*2.9) calc(var(--u)*.5);border:0;border-radius:0;color:#1d1509;background:#17120e;text-align:left;transition:transform .16s}
.fm-cut span{position:relative;display:flex;align-items:center;height:100%;padding:calc(var(--u)*1.6) calc(var(--u)*1.05) calc(var(--u)*.6);background:linear-gradient(160deg,#fff8e6,#f2deb0);font:600 calc(var(--u)*1.92)/1.36 var(--sans);letter-spacing:-.015em;overflow-wrap:normal}
.fm-cut i{position:absolute;left:calc(var(--u)*1.05);top:calc(var(--u)*.6);font:800 calc(var(--u)*1.4)/1.2 var(--sign);color:#8a6a34}
button.fm-cut:hover:not(:disabled){background:#17120e}button.fm-cut:hover:not(:disabled) span{background:#fffdf4}
button.fm-cut.active,button.fm-cut.active:hover:not(:disabled){z-index:2;color:#1d1509;background:#17120e;transform:translateY(calc(var(--u)*1))}
/* 고른 컷의 양옆에 붉은 유성 연필로 자를 자리를 표시합니다 */
.fm-cut.active::after{content:"";position:absolute;inset:calc(var(--u)*-1.7) calc(var(--u)*-.2);border:solid #d8281b;border-width:0 calc(var(--u)*.42);filter:url(#rough);pointer-events:none}
.fm-cut.active span{background:linear-gradient(160deg,#ffe7d9,#f7bfa6)}
.fm-topic span{background:linear-gradient(160deg,#fff3cf,#eccb82)}
.fm-word{position:absolute;z-index:3;top:calc(var(--u)*3.2);height:calc(var(--u)*16);width:calc(var(--u)*3);display:grid;place-items:center;background:#ffd98ce6;color:#1d1202;font:800 calc(var(--u)*2)/1 var(--sans);white-space:nowrap;box-shadow:0 2px 6px #0005;animation:fm-tape .3s cubic-bezier(.2,.8,.3,1) both}.fm-word b{rotate:-90deg}
@keyframes fm-tape{from{transform:translateY(calc(var(--u)*-14)) rotate(6deg);opacity:0}}
/* 아래: 이음말이 적힌 테이프 네 줄 */
.fm-say{position:absolute;left:0;top:calc(var(--u)*27.3);font-size:calc(var(--u)*1.9);font-weight:600;color:#e6d9bf}
.fm-tapes{position:absolute;left:0;right:0;top:calc(var(--u)*30.6);height:calc(var(--u)*5.6);display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:calc(var(--u)*2)}
.fm-tapes button{min-height:0;padding:0 .4em;border:0;border-radius:0;font-size:calc(var(--u)*2.4);font-weight:800;color:#2a1c06;background:linear-gradient(#ffffff40,#0000 30%),#d9b670;clip-path:polygon(0 0,1.2% 12%,0 25%,1.2% 38%,0 50%,1.2% 62%,0 75%,1.2% 88%,0 100%,100% 100%,98.8% 88%,100% 75%,98.8% 62%,100% 50%,98.8% 38%,100% 25%,98.8% 12%,100% 0)}
.fm-tapes button:hover:not(:disabled){background:linear-gradient(#ffffff59,#0000 30%),#e5c27b}.fm-tapes button.active,.fm-tapes button.active:hover:not(:disabled){color:#1d1202;background:linear-gradient(#ffffff80,#0000 40%),#ffc24d;transform:translateY(calc(var(--u)*-.7))}.fm-tapes button.is-true{background:linear-gradient(#ffffff80,#0000 40%),#7fd6a4}
@media(max-width:700px){#stage .play .fm-table{display:none}#stage .play .fm-strip{display:grid;padding:0 26px;background:repeating-linear-gradient(#0000 0 8px,#f3dcae 8px 20px,#0000 20px 28px) 8px 0/10px 100% no-repeat,repeating-linear-gradient(#0000 0 8px,#f3dcae 8px 20px,#0000 20px 28px) calc(100% - 8px) 0/10px 100% no-repeat,#17120e}
.fm-end,.fm-cut::before{display:none}.fm-cut{position:relative;inset:auto;left:0!important;width:100%;min-height:86px;padding:4px 0}.fm-cut span{padding:12px 12px 12px 40px;font-size:18px}.fm-cut i{left:14px;top:14px;font-size:18px}button.fm-cut.active,button.fm-cut.active:hover:not(:disabled){transform:none}.fm-cut.active::after{inset:0 -8px;border-width:5px 0}.fm-say{font-size:17px}#stage .play .fm-tapes{grid-template-columns:1fr 1fr;gap:10px}.fm-tapes button{min-height:56px;font-size:19px}
.fm-word,#stage .play .fm-word{position:relative;inset:auto;width:100%;height:36px;margin:0;font-size:18px}.fm-word b{rotate:none}}
`);
const fmPos=k=>`left:${k*20}%`;
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.fm-topic','첫 컷은 이 글의 <mark>주제</mark>입니다. 먼저 뜻을 정리하세요'],
    ['[data-cut]','주제와 이어지지 않는 <mark>한 컷</mark>을 골라 잘라 냅니다'],
    ['.fm-tapes','잘린 자리의 앞뒤를 이어 줄 <mark>이음말</mark>도 고르세요'],
  ],
  mat:'screen',
  prop:()=>art(280,180,'<circle cx="92" cy="86" r="78" fill="#2a2a2e"/><circle cx="92" cy="86" r="78" fill="none" stroke="#8d8f96" stroke-width="7"/>'+[0,1,2,3,4].map(i=>`<circle cx="${(92+44*Math.cos(i*1.2566-1.57)).toFixed(1)}" cy="${(86+44*Math.sin(i*1.2566-1.57)).toFixed(1)}" r="19" fill="#070708"/>`).join('')+'<circle cx="92" cy="86" r="9" fill="#8d8f96"/><path d="M92 164C150 172 176 112 280 118V172C200 168 160 186 92 164Z" fill="#17120e"/>'+[0,1].map(i=>`<path d="M${182+i*48} ${126+i*1.500}l38 .5v36l-38 -1z" fill="${i?'#f7bfa6':'#fff1cd'}"/>`).join('')+'<path d="M224 112v64" stroke="#d8281b" stroke-width="5" stroke-dasharray="9 6"/>'),
  view(){
    return playfield('fm',{ask:'흐름에서 벗어난 <mark>한 컷</mark>을 자르고, 이음말로 붙이세요',go:goButton('잘라서 붙이기','commit','컷과 이음말을 골라 주세요'),
      tip:round?'첫 컷의 주제와 이어지는지 한 컷씩 확인하세요':'같은 낱말이 나와도 주제와 상관없는 컷이 하나 있습니다. 첫 컷은 자를 수 없습니다'},
      `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="rough"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2"/><feDisplacementMap in="SourceGraphic" scale="4"/></filter></svg>
      <div class="fm-table" aria-hidden="true"></div>
      <div class="fm-strip" id="fm-strip" lang="en"><div class="fm-end is-l" aria-hidden="true"></div>${reel.lines.map((l,i)=>i?`<button class="fm-cut" data-cut="${i}" style="${fmPos(i)}" aria-pressed="false"><span><i>${i+1}</i>${escapeText(l)}</span></button>`:`<div class="fm-cut fm-topic" style="${fmPos(0)}"><span><i>1</i>${escapeText(l)}</span></div>`).join('')}<div class="fm-end is-r" aria-hidden="true"></div></div>
      <div class="fm-say">잘린 자리 바로 뒤에 붙일 말</div>
      <div class="fm-tapes" role="group" aria-label="이음말" lang="en">${tapes.map((w,i)=>`<button data-tape="${i}" aria-pressed="false">${w},</button>`).join('')}</div>`);
  },
  sync(click){
    for(const [name,now] of [['cut',cut],['tape',link]])stage.querySelectorAll('[data-'+name+']').forEach(b=>{const on=Number(b.dataset[name])===now;b.classList.toggle('active',on);b.setAttribute('aria-pressed',on);});
    bind('cut',i=>{cut=cut===i?-1:i;this.sync(true);}); bind('tape',i=>{link=link===i?-1:i;this.sync(true);});
    $('commit').disabled=cut<0||link<0; on('commit',splice);
    if(click)sound((noise,tone)=>{noise(0,.05,'highpass',2400,1700,.2);tone(0,.06,'triangle',520,400,.12);});
  },
  // 칼이 내려와 한 컷이 떨어지고, 양옆 필름이 맞닿으면 테이프가 붙습니다
  play(ok,done){
    const strip=$('fm-strip'), gone=strip.querySelector('[data-cut="'+cut+'"]'), rest=[...strip.querySelectorAll('.fm-cut')], phone=innerWidth<=700;
    tell('한 컷을 잘라 냅니다'); gone.style.zIndex=5;
    sound((noise,tone)=>{for(const at of [.15,.42]){noise(at,.09,'highpass',5200,1800,.4);tone(at+.05,.12,'sine',150,60,.4);}noise(1.25,.12,'lowpass',900,260,.5);for(let k=0;k<14;k++)noise(1.9+k*.085,.03,'bandpass',1700,900,.14);ok?chime(tone,2.1):buzz(tone,2.1);});
    const move=(el,to,at,ms=520)=>{if(calm||!el.animate)Object.assign(el.style,to.at(-1));else el.animate(to,{duration:ms,delay:at,easing:'cubic-bezier(.5,0,.3,1)',fill:'forwards'});};
    move(gone,phone?[{opacity:1},{opacity:0,transform:'translateX(60px) rotate(4deg)'}]:[{transform:'translateY(0)'},{transform:'translateY(calc(var(--u)*34)) rotate(-16deg)',opacity:.2}],560,620);
    if(!phone)[...rest.filter(b=>Number(b.dataset.cut)>cut),strip.querySelector('.is-r')].forEach(b=>move(b,[{transform:'none'},{transform:'translateX(calc(var(--u)*-20))'}],900));
    after(1350,()=>{
      if(phone)gone.insertAdjacentHTML('afterend','<div class="fm-word"><b>'+tapes[link]+',</b></div>');
      else strip.insertAdjacentHTML('beforeend',`<div class="fm-word" style="left:calc(${cut*20}% - var(--u)*1.5)"><b>${tapes[link]},</b></div>`);
      tell(ok?'이야기가 매끄럽게 이어집니다':'필름이 걸렸습니다. 이야기가 이어지지 않습니다');
    });
    after(2700,done);
  },
  retry(){
    const strip=$('fm-strip'); strip.querySelectorAll('.fm-word').forEach(x=>x.remove());
    strip.querySelectorAll('.fm-cut,.fm-end').forEach(b=>{b.getAnimations?.().forEach(a=>a.cancel());b.style.zIndex=b.style.transform=b.style.opacity='';});
    stage.querySelectorAll('button').forEach(b=>b.disabled=false); this.sync(); tell('다른 컷이나 이음말로 바꾸어 보세요');
  },
};
