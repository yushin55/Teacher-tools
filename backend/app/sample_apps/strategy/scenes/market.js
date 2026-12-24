// 마지막 종가: 거래소의 큰 전광판. 속보를 읽고 한 종목을 고른 뒤 장 마감 종을 치면 종가까지 선이 그려집니다.
css(`
.mk{gap:calc(var(--u)*1.5)}
.mk-news{display:grid;grid-template-columns:auto 1fr;align-items:center;min-height:calc(var(--u)*8.6);border-radius:8px;overflow:hidden;background:linear-gradient(#152444,#0b1530);box-shadow:0 0 0 2px #2f4d8c,0 0 0 6px #060b18,0 0 40px #3b7bff40}
.mk-live{align-self:stretch;display:grid;place-content:center;justify-items:center;gap:.2em;padding:0 calc(var(--u)*2.2);background:linear-gradient(#e8352b,#a51811);color:#fff;font:900 max(20px,calc(var(--u)*3))/1 var(--serif)}
.mk-live small{display:flex;align-items:center;gap:.4em;font:800 max(11px,calc(var(--u)*1.05))/1 Pretendard,sans-serif;color:#ffe1dd;letter-spacing:.12em}
.mk-live small::before{content:'';width:.7em;height:.7em;border-radius:50%;background:#fff;animation:mk-blink 1.1s steps(1) infinite}
@keyframes mk-blink{50%{opacity:.15}}
.mk-news h2{padding:.5em 1em;font-size:max(18px,calc(var(--u)*2.55));color:#fff;text-shadow:0 2px 8px #000}
.mk-wall{display:grid;grid-template-columns:repeat(3,1fr) .72fr;gap:calc(var(--u)*1.4)}
/* 종목 전광판 */
.mk-card{position:relative;display:grid;grid-template-rows:auto 1fr auto;gap:calc(var(--u)*.7);min-height:calc(var(--u)*25);padding:calc(var(--u)*1.3);text-align:left;color:#dfeaff;border-radius:12px}
.mk-card,.mk-card:hover:not(:disabled),.mk-card:active:not(:disabled){background:linear-gradient(#0c1730,#060c1b);box-shadow:inset 0 0 0 2px #29457f,inset 0 0 30px #0008,0 .6em 1.4em #000a}
.mk-card:hover:not(:disabled){box-shadow:inset 0 0 0 2px #6ea2ff,0 0 30px #3b7bff55;transform:translateY(-4px)}
.mk-card.active,.mk-card.active:hover:not(:disabled),button.mk-card.active:disabled{box-shadow:inset 0 0 0 3px var(--gold),0 0 34px #e6b85c88;background:linear-gradient(#1c2444,#0b1020)}
.mk-card.active::after{content:'매수';position:absolute;top:-.7em;right:1em;padding:.1em .8em;border-radius:99px;background:linear-gradient(#fbe3a4,#d39d44);color:#1b1408;font-weight:900;box-shadow:0 .2em .5em #0008}
.mk-card.is-cash.active::after{content:'보유'}
.mk-name{display:flex;align-items:center;gap:.6em;font-weight:900;font-size:max(16px,calc(var(--u)*2.05))}
.mk-name svg{width:calc(var(--u)*4.4);flex:none}
.mk-chart{width:100%;height:auto;align-self:center}
.mk-price{display:flex;align-items:baseline;justify-content:space-between;gap:.4em}
.mk-price b{font:900 max(26px,calc(var(--u)*4.1))/1 Pretendard,system-ui,sans-serif;font-variant-numeric:tabular-nums;color:#fff}
.mk-price b small{font-size:.42em;color:#9fb4dc;margin-left:.25em}
.mk-move{font:900 max(18px,calc(var(--u)*2.5))/1 Pretendard,sans-serif;opacity:0;transform:translateY(.6em);transition:.4s}
.mk-wall.is-closed .mk-move{opacity:1;transform:none}
.is-up{color:#ff6257}.is-down{color:#5b9bff}.is-flat{color:#b9c3d6}
.mk-next{fill:none;stroke-width:5;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset 1.1s cubic-bezier(.3,.1,.3,1)}
.mk-wall.is-closed .mk-next{stroke-dashoffset:0}
.mk-tip{opacity:0;transition:opacity .3s 1s}.mk-wall.is-closed .mk-tip{opacity:1}
.mk-card.correct,button.mk-card.correct:disabled{box-shadow:inset 0 0 0 3px var(--gold),0 0 44px #e6b85caa}
.mk-card:disabled{opacity:1}
.mk-cash{align-self:center;justify-self:center;width:min(100%,calc(var(--u)*13))}
/* 장 마감 종 */
.mk-bell{justify-self:center;display:flex;align-items:center;gap:1em;padding:.1em 1.6em .1em .8em;border-radius:99px;font:900 max(17px,calc(var(--u)*2.1))/1.2 Pretendard,sans-serif;color:#fff3cf}
.mk-bell svg{height:calc(var(--u)*7.4);transform-origin:50% 8%;filter:drop-shadow(0 .3em .5em #000a)}
.mk-bell:disabled{opacity:.42}
.mk-bell:not(:disabled) svg{animation:mk-hum 1.5s ease-in-out infinite alternate}
@keyframes mk-hum{to{filter:drop-shadow(0 0 18px #ffd66e);transform:rotate(5deg)}}
.mk-bell.is-ringing{opacity:1}.mk-bell.is-ringing svg{animation:mk-ring .32s ease-in-out 5 alternate}
@keyframes mk-ring{from{transform:rotate(-24deg)}to{transform:rotate(24deg)}}
.mk-coin{position:absolute;left:50%;top:60%;width:calc(var(--u)*2.4);z-index:4;pointer-events:none}
@media(max-width:700px){.mk-wall{grid-template-columns:1fr 1fr}.mk-news{grid-template-columns:1fr}.mk-live{padding:.6em}}
`);
backdrop(art(1600,900,`
<defs>
  <linearGradient id="mkSky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#101b3d"/><stop offset=".7" stop-color="#0a1128"/><stop offset="1" stop-color="#05081a"/></linearGradient>
  <radialGradient id="mkLamp" cx=".5" cy=".2" r=".7"><stop stop-color="#3b6fff" stop-opacity=".35"/><stop offset="1" stop-color="#3b6fff" stop-opacity="0"/></radialGradient>
  <linearGradient id="mkGold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff0b8"/><stop offset=".45" stop-color="#e9b43e"/><stop offset="1" stop-color="#8d5c14"/></linearGradient>
</defs>
<rect width="1600" height="900" fill="url(#mkSky)"/><path d="${Array.from({length:21},(_,i)=>`M${i*80} 0V760`).join('')}${Array.from({length:10},(_,i)=>`M0 ${i*80}H1600`).join('')}" stroke="#3a5cb0" stroke-opacity=".16" stroke-width="2"/>
${Array.from({length:40},(_,i)=>{const up=scatter(i)>.42,y=470-Math.sin(i/6)*110-i*4+scatter(i+7)*50,h=30+scatter(i+3)*90;return `<path d="M${22+i*40} ${y-26}V${y+h+26}" stroke="${up?'#ff6257':'#5b9bff'}" stroke-width="3" opacity=".22"/><rect x="${12+i*40}" y="${y}" width="20" height="${h}" fill="${up?'#ff6257':'#5b9bff'}" opacity=".2"/>`;}).join('')}
<rect width="1600" height="900" fill="url(#mkLamp)"/><path d="M0 742H1600V900H0Z" fill="#070b1c"/><path d="M0 742H1600" stroke="#e6b85c" stroke-opacity=".5" stroke-width="4"/>
<g opacity=".5">${Array.from({length:15},(_,i)=>kid(40+i*108,872+scatter(i)*18,128,['#1c2b52','#232f5a','#182447'][i%3],'#0b1022',{skin:'#26345f',up:i%2===0,face:''})).join('')}</g>`));

const MK_ICON=[ // 바람 자전거, 별빛 극장, 새봄 과일
  art(60,60,`<circle cx="30" cy="30" r="29" fill="#153a5c"/><g fill="none" stroke="#7fe0ff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="17" cy="37" r="9"/><circle cx="43" cy="37" r="9"/><path d="M17 37 25 22H39L43 37M25 22 31 37H17M31 37 39 22M22 19h7M39 22l3-5h4"/></g>`),
  art(60,60,`<circle cx="30" cy="30" r="29" fill="#3b1c4e"/><path d="M11 14H49V20Q46 34 40 44V20H20V44Q14 34 11 20Z" fill="#e2506a"/><path d="M8 46H52V50H8Z" fill="#c98f52"/><path d="M30 22l3 6.4 7 .9-5.1 4.8 1.3 7L30 37.7 23.8 41l1.3-6.900-5.100-4.800 7-.9z" fill="#ffd66e"/>`),
  art(60,60,`<circle cx="30" cy="30" r="29" fill="#1d4a2c"/><path d="M30 20q-6-5-13 0t-5 16 12 15q3 1 6-1 3 2 6 1 9-3 12-15t-5-16-13 0z" fill="#ff6a5a"/><path d="M30 20q-1-7 3-11" stroke="#7a4a24" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M33 13q8-7 15-2-6 8-15 2z" fill="#8be06f"/><path d="M18 27q2-4 6-4" stroke="#fff" stroke-opacity=".7" stroke-width="3" fill="none" stroke-linecap="round"/>`),
];
const MK_CASH=art(120,110,`<ellipse cx="60" cy="100" rx="52" ry="8" fill="#0007"/>${[[22,88],[22,78],[22,68],[60,92],[60,82],[60,72],[60,62],[60,52],[98,88],[98,78]].map(([x,y])=>`<path d="M${x-19} ${y}v7a19 7 0 0 0 38 0v-7z" fill="#a8741d"/><ellipse cx="${x}" cy="${y}" rx="19" ry="7" fill="url(#mkGold)" stroke="#7a4c0c"/>`).join('')}<path d="M60 8 84 17V34Q84 46 60 54 36 46 36 34V17Z" fill="#2f5fb8" stroke="#a9c8ff" stroke-width="3" transform="translate(0 -8)"/><path d="M49 22l8 8 14-14" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`);
const MK_BELL=art(90,100,`<path d="M10 6H80V14H10Z" fill="#7a4a24"/><circle cx="45" cy="17" r="7" fill="none" stroke="url(#mkGold)" stroke-width="5"/><circle cx="45" cy="86" r="8" fill="#8d5c14"/><path d="M45 22C66 22 70 40 71 56 72 68 76 73 82 78V84H8V78C14 73 18 68 19 56 20 40 24 22 45 22Z" fill="url(#mkGold)" stroke="#6d430c" stroke-width="2"/><path d="M29 38Q26 50 26 66" stroke="#fff" stroke-opacity=".75" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M12 77H78" stroke="#6d430c" stroke-opacity=".6" stroke-width="3"/>`);
const mkMark=d=>d>0?['is-up','▲ '+d]:d<0?['is-down','▼ '+-d]:['is-flat','0'];
// 첫날부터 오늘까지의 가격과, 종을 치면 이어질 오늘의 선
function mkChart(prices,change){
  const x=i=>18+i*(264/rounds.length), all=[...prices,prices[prices.length-1]+change], y=v=>158-(v-10)*7.4, last=prices.length-1, color=mkMark(change)[0]==='is-up'?'#ff6257':mkMark(change)[0]==='is-down'?'#5b9bff':'#b9c3d6';
  return art(300,172,`${[0,1,2,3,4].map(i=>`<path d="M8 ${14+i*36}H292" stroke="#7da2ff" stroke-opacity=".16" stroke-width="2"/>`).join('')}<path d="M${x(last)} 8V166" stroke="#fff" stroke-opacity=".28" stroke-width="2" stroke-dasharray="4 6"/>
    <path d="M${prices.map((v,i)=>x(i)+' '+y(v)).join('L')}" fill="none" stroke="#8fb6ff" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>${prices.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="5" fill="#dfeaff"/>`).join('')}
    <path class="mk-next" pathLength="1" d="M${x(last)} ${y(all[last])}L${x(last+1)} ${y(all[last+1])}" stroke="${color}"/><circle class="mk-tip" cx="${x(last+1)}" cy="${y(all[last+1])}" r="8" fill="${color}" stroke="#fff" stroke-width="3"/>`,'mk-chart');
}
const scene={
  view(r){
    const today=r.options.slice(0,3).map(o=>{const m=/^(.*) · (\d+)칩$/.exec(o);return [m[1],Number(m[2])];});
    const past=i=>{let v=today[i][1];const list=[v];for(let k=index-1;k>=0;k--)list.unshift(v-=rounds[k].delta[i]);return list;};
    return world('mk',`<div class="mk-news"><div class="mk-live">속보<small>LIVE</small></div><h2>${escapeText(r.prompt)}</h2></div>
      <div class="mk-wall">${today.map(([name,price],i)=>{const [tone,text]=mkMark(r.delta[i]);return `<button class="bare mk-card" data-option="${i}" aria-label="${escapeText(name)}, 지금 ${price}칩"><span class="mk-name">${MK_ICON[i]}${escapeText(name)}</span>${mkChart(past(i),r.delta[i])}
        <span class="mk-price"><b data-price="${price}">${price}<small>칩</small></b><span class="mk-move ${tone}">${text}</span></span></button>`;}).join('')}
      <button class="bare mk-card is-cash" data-option="3"><span class="mk-name">현금 보유</span><span class="mk-cash">${MK_CASH}</span><span class="mk-price"><span style="color:#9fb4dc;font-weight:700">오르지도<br>내리지도 않음</span></span></button></div>
      <button class="bare mk-bell" id="commit">${MK_BELL}<span>종을 쳐서 장 마감</span></button>`);
  },
  play(r,pick,gain,done){
    const bell=$('commit'), wall=stage.querySelector('.mk-wall');
    bell.classList.add('is-ringing');
    sound((noise,tone)=>{
      [0,.34,.68].forEach(d=>{tone(d,1,'sine',1175,1170,.2);tone(d,.7,'triangle',2350,2340,.07);tone(d,.4,'sine',590,585,.12);});
      noise(1.15,1,'bandpass',900,2200,.05);
      if(gain>0)chime(tone,2.2);else if(gain<0)tone(2.2,.6,'triangle',320,140,.18);
    });
    after(1150,()=>{
      wall.classList.add('is-closed');
      stage.querySelectorAll('[data-price]').forEach((el,i)=>{
        const from=Number(el.dataset.price), steps=Math.abs(r.delta[i]), way=Math.sign(r.delta[i]);
        for(let k=1;k<=steps;k++)after(1000*k/steps,()=>{el.firstChild.data=from+way*k;});
      });
    });
    after(2250,()=>{
      if(gain<=0||calm)return;
      const card=stage.querySelector(`[data-option="${pick}"]`);
      for(let k=0;k<12;k++){
        card.insertAdjacentHTML('beforeend',`<span class="mk-coin">${art(24,24,'<circle cx="12" cy="12" r="11" fill="url(#mkGold)" stroke="#7a4c0c" stroke-width="1.5"/><path d="M12 6v12M8 9h8" stroke="#7a4c0c" stroke-width="2"/>')}</span>`);
        const x=(scatter(k)-.5)*260, y=-90-scatter(k+30)*110;
        card.lastElementChild.animate([{transform:'none',opacity:1},{transform:`translate(${x*.6}px,${y}px) rotate(200deg)`,offset:.45},{transform:`translate(${x}px,90px) rotate(520deg)`,opacity:0}],{duration:1100,delay:k*35,easing:'cubic-bezier(.2,.6,.4,1)',fill:'both'});
      }
    });
    after(gain>0?3100:2500,done);
  },
};
