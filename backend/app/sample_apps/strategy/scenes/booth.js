// 축제 거리의 빈자리: 등불을 단 학교 축제 밤거리. 부스 앞 손님 수가 그대로 보이고, 공개하면 모둠 깃발이 꽂힙니다.
css(`
.bt{gap:calc(var(--u)*1.3)}
.bt h2{text-align:center}
.bt>p{text-align:center;color:#ffd9c0;font-size:max(14px,calc(var(--u)*1.7))}
.bt-street{display:grid;grid-template-columns:repeat(5,1fr);gap:calc(var(--u)*1.2)}
.bt-stall{position:relative;display:grid;justify-items:center;align-content:start;width:100%;padding:0 0 calc(var(--u)*.9);border:0;border-radius:12px;color:#fff3df;background:linear-gradient(#0000 0 30%,#3a1d3f 30%);box-shadow:none}
button.bt-stall:hover:not(:disabled){border:0;background:linear-gradient(#0000 0 30%,#5a2a55 30%);transform:translateY(-6px);box-shadow:none;filter:drop-shadow(0 0 18px #ffb35c)}
button.bt-stall:active:not(:disabled){box-shadow:none}
.bt-stall>svg{width:100%}
.bt-name{position:relative;margin-top:calc(var(--u)*-1.2);padding:.12em .9em;border-radius:7px;color:#3a1408;font-weight:900;font-size:max(15px,calc(var(--u)*1.95));line-height:1.35;white-space:nowrap;background:linear-gradient(#fff3d0,#f0cd8c);box-shadow:0 0 0 2px #8a4a1c,0 .2em .5em #0008}
.bt-crowd{display:flex;flex-wrap:wrap;justify-content:center;align-content:center;width:84%;height:calc(var(--u)*8.4);margin-top:.3em}
.bt-crowd svg{width:calc(var(--u)*2.6);height:calc(var(--u)*2.8);margin:0 calc(var(--u)*-.12)}
.bt-guest{color:#ffd45e;font-weight:900;font-size:max(15px,calc(var(--u)*1.9))}
.bt-flags{display:flex;flex-wrap:wrap;justify-content:center;gap:.3em;min-height:calc(var(--u)*4.4);align-content:center}
.bt-flag{display:grid;place-items:center;min-width:2.7em;padding:.18em .5em;border-radius:5px;color:#1b1024;font-weight:900;font-size:max(13px,calc(var(--u)*1.5));background:var(--c);box-shadow:0 .2em .4em #0008;animation:bt-flag .45s var(--late) cubic-bezier(.3,1.7,.5,1) backwards}
@keyframes bt-flag{from{opacity:0;transform:translateY(calc(var(--u)*-6)) scale(.6)}}
.bt-split{color:#ffe9bd;font-weight:900;font-size:max(14px,calc(var(--u)*1.7))}
.bt-stall.is-empty{filter:saturate(.35) brightness(.72)}.bt-stall.is-empty .bt-split{color:#ffb8a0}
.bt-foot{display:flex;justify-content:center;align-items:center;gap:calc(var(--u)*2);flex-wrap:wrap}
.bt-foot p{padding:.4em 1.1em;border-radius:99px;background:#1c0c2ce0;color:#ffd9c0;font-size:max(14px,calc(var(--u)*1.75))}
/* 모둠 점수: 등불 */
.bt-scores{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:calc(var(--u)*1)}
.bt-team{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:.2em .6em;padding:.45em .8em;border-radius:12px;color:#fff3df;font-weight:800;font-size:max(13px,calc(var(--u)*1.5));background:#2a1233e6;box-shadow:inset 0 0 0 2px var(--c)}
.bt-team i{width:1em;height:1em;border-radius:3px;background:var(--c)}.bt-team b{color:var(--c);font-size:1.35em}.bt-team span:last-child{grid-column:1/-1;color:#d9bfe0;font-weight:700}
/* 모둠 수 고르기 · 넘겨받기 */
.bt-secret{min-height:calc(var(--u)*37);align-content:center;justify-items:center;text-align:center}
.bt-secret h2{font-size:max(24px,calc(var(--u)*4))}
.bt-lamps{display:flex;justify-content:center;gap:calc(var(--u)*2.4);flex-wrap:wrap}
button.bt-lamp,.bt-lamp{position:relative;display:grid;place-items:center;width:calc(var(--u)*14);height:calc(var(--u)*16);padding:0;border:0;border-radius:44%;color:#6b1f08;font:900 max(20px,calc(var(--u)*3))/1.1 var(--serif);background:radial-gradient(ellipse at 50% 45%,#fff3c0,#ffc45c 45%,#e8622c 88%);box-shadow:0 0 calc(var(--u)*4) #ff9a4c88,inset 0 0 0 2px #fff3c044;animation:bt-lamp 3s var(--late,0s) ease-in-out infinite alternate}
@keyframes bt-lamp{from{transform:rotate(-2deg)}to{transform:rotate(2deg)}}
.bt-lamp::before,.bt-lamp::after{content:'';position:absolute;left:28%;right:28%;height:7%;border-radius:4px;background:#5a2414}.bt-lamp::before{top:-3%}.bt-lamp::after{bottom:-3%}
button.bt-lamp:hover:not(:disabled){border:0;transform:scale(1.07);box-shadow:0 0 calc(var(--u)*6) #ffb35c}button.bt-lamp:active:not(:disabled){box-shadow:0 0 calc(var(--u)*3) #ffb35c}
.bt-lamp.is-small{width:calc(var(--u)*8.4);height:calc(var(--u)*9.6);font-size:max(14px,calc(var(--u)*1.8))}
.bt-lamp.is-off{color:#cbb3d6;background:radial-gradient(ellipse at 50% 45%,#6b4a78,#3a1d4a);box-shadow:none}
.bt-lamp.is-now{outline:4px solid #ffe9a8;outline-offset:5px}
.bt-lamp.is-done{color:#0b3a22;background:radial-gradient(ellipse at 50% 45%,#a7f0c0,#3fae74 60%,#1f7a4c)}
@media(max-width:700px){.bt-street{grid-template-columns:repeat(2,1fr)}.bt-crowd{height:auto;min-height:40px}.bt-crowd svg{width:16px;height:18px;margin:0}.bt-scores{grid-template-columns:repeat(2,1fr)}button.bt-lamp{width:110px;height:126px}.bt-lamp.is-small{width:58px;height:66px}}
`);
backdrop(art(1600,900,`
<defs>
  <linearGradient id="btSky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#160a33"/><stop offset=".6" stop-color="#43205f"/><stop offset="1" stop-color="#7a3a5c"/></linearGradient>
  <radialGradient id="btGlow"><stop stop-color="#ffd98a" stop-opacity=".9"/><stop offset=".3" stop-color="#ffb04a" stop-opacity=".4"/><stop offset="1" stop-color="#ffb04a" stop-opacity="0"/></radialGradient>
</defs>
<rect width="1600" height="900" fill="url(#btSky)"/>${Array.from({length:50},(_,i)=>`<circle cx="${(scatter(i)*1600).toFixed(0)}" cy="${(scatter(i+60)*380).toFixed(0)}" r="${(.8+scatter(i+90)*1.6).toFixed(1)}" fill="#fff" opacity="${(.3+scatter(i+9)*.6).toFixed(2)}"/>`).join('')}
${[[210,250,'#ff9dc4',0],[1370,210,'#ffe08a',1.300],[1210,360,'#8fe8ff',2.500],[420,150,'#b8ff9d',3.400]].map(([x,y,c,d])=>`<g class="bt-work" style="animation-delay:${d}s" stroke="${c}" stroke-width="5" stroke-linecap="round">${Array.from({length:14},(_,i)=>{const a=i/14*Math.PI*2;return `<path d="M${(x+Math.cos(a)*38).toFixed(0)} ${(y+Math.sin(a)*38).toFixed(0)}L${(x+Math.cos(a)*92).toFixed(0)} ${(y+Math.sin(a)*92).toFixed(0)}"/>`;}).join('')}</g>`).join('')}
<path d="M0 600Q190 540 420 575T860 560T1290 580T1600 560V900H0Z" fill="#24103f"/>
<g transform="translate(22 545)"><path d="M0 40H92V12L128-22 164 12V40H256V240H0Z" fill="#331a55"/><path d="M-6 40H92M164 40H262M88 14 128-24 168 14" stroke="#5b3a80" stroke-width="6" fill="none"/><circle cx="128" cy="20" r="14" fill="#ffe9ad"/><path d="M128 11V20L135 24" stroke="#331a55" stroke-width="3" fill="none"/>${Array.from({length:12},(_,i)=>`<rect x="${14+i%6*39}" y="${62+Math.floor(i/6)*58}" width="26" height="34" rx="2" fill="#ffd98a" opacity="${(.35+scatter(i)*.5).toFixed(2)}"/>`).join('')}<path d="M108 240V188H148V240Z" fill="#ffd98a" opacity=".8"/></g>
<g transform="translate(1452 535)"><path d="M0 0-62 240M0 0 62 240" stroke="#5b3a80" stroke-width="10"/><g class="bt-wheel"><circle r="122" fill="none" stroke="#8a5fb8" stroke-width="7"/><circle r="104" fill="none" stroke="#5b3a80" stroke-width="3"/>${Array.from({length:10},(_,i)=>{const a=i/10*Math.PI*2,x=(Math.cos(a)*122).toFixed(1),y=(Math.sin(a)*122).toFixed(1);return `<path d="M0 0 ${x} ${y}" stroke="#5b3a80" stroke-width="4"/><circle cx="${x}" cy="${y}" r="17" fill="${['#ff8a5c','#ffd45e','#ff9dc4','#8fe8ff','#b8ff9d'][i%5]}"/><circle cx="${x}" cy="${y}" r="8" fill="#fff6d8"/>`;}).join('')}</g><circle r="15" fill="#ffd98a"/></g>
${[[0,120,560,8,120],[0,40,430,4,60],[1040,8,1600,120,120],[1170,4,1600,40,60]].map(([x1,y1,x2,y2,sag],k)=>`<path d="M${x1} ${y1}Q${(x1+x2)/2} ${(y1+y2)/2+sag} ${x2} ${y2}" stroke="#1a0b2c" stroke-width="4" fill="none"/>${Array.from({length:k%2?4:6},(_,i)=>{const t=(i+.5)/(k%2?4:6),x=x1+(x2-x1)*t,y=(1-t)*(1-t)*y1+2*t*(1-t)*((y1+y2)/2+sag)+t*t*y2,c=['#ff8a5c','#ffd45e','#ff9dc4','#8fe8ff'][(i+k)%4];return `<g transform="translate(${x.toFixed(0)} ${(y+22).toFixed(0)})"><circle r="46" fill="url(#btGlow)"/><ellipse class="bt-bulb" style="animation-delay:-${i*.3}s" rx="15" ry="18" fill="${c}"/><path d="M-7-18H7M-7 18H7" stroke="#3a1408" stroke-width="5"/></g>`;}).join('')}`).join('')}
<path d="M0 770H1600V900H0Z" fill="#1c0c2c"/><path d="M0 770H1600" stroke="#6b3a6e" stroke-width="5"/>`));
css(`.bt-wheel{animation:bt-wheel 60s linear infinite}@keyframes bt-wheel{to{transform:rotate(1turn)}}.bt-bulb{animation:bt-bulb 1.8s ease-in-out infinite alternate}@keyframes bt-bulb{from{opacity:.72}}.bt-work{opacity:0;transform-box:fill-box;transform-origin:center;animation:bt-work 5.2s ease-out infinite}@keyframes bt-work{0%{opacity:0;transform:scale(.1)}8%{opacity:.95}30%{opacity:0;transform:scale(1.25)}100%{opacity:0}}`);

const BT_TEAM=['#ff8f7a','#6cc7ff','#ffd45e','#8fe89a','#c9a0ff','#ff9dd0'];
const BT_GOODS={
  '떡볶이':'<path d="M-30 0H30L22 18H-22Z" fill="#f6f1e6"/><ellipse cy="0" rx="30" ry="9" fill="#e0402a"/><g stroke="#ffd9b0" stroke-width="7" stroke-linecap="round"><path d="M-18-1-4-5M2 2 18-2M-8 4 4 5"/></g><path d="M16-4 34-30" stroke="#d9a25c" stroke-width="4"/>',
  '보드게임':'<rect x="-30" y="-16" width="38" height="34" rx="4" fill="#f6f1e6" transform="rotate(-8)"/><path d="M-22-6H0M-22 6H0M-14-12V14M-3-13V13" stroke="#7a5cc0" stroke-width="3" transform="rotate(-8)"/><g transform="translate(20 2) rotate(12)"><rect x="-13" y="-13" width="26" height="26" rx="5" fill="#e0503a"/><circle cx="-5" cy="-5" r="3" fill="#fff"/><circle cx="5" cy="5" r="3" fill="#fff"/><circle r="3" fill="#fff"/></g>',
  '사진관':'<rect x="-28" y="-12" width="56" height="32" rx="6" fill="#33304a"/><rect x="-12" y="-20" width="22" height="10" rx="3" fill="#33304a"/><circle cy="4" r="12" fill="#a9d8ff"/><circle cy="4" r="6" fill="#1b1730"/><rect x="14" y="-7" width="9" height="6" fill="#ffe08a"/>',
  '과일 주스':'<path d="M-14-14H14L10 20H-10Z" fill="#ffb03c"/><path d="M-15-14H15" stroke="#fff" stroke-width="5"/><path d="M4-14 14-34" stroke="#ff6a8a" stroke-width="5"/><circle cx="-24" cy="10" r="10" fill="#e0402a"/><circle cx="24" cy="10" r="10" fill="#8fd05a"/><path d="M-24 1q2-7 8-7" stroke="#3f9a4c" stroke-width="3" fill="none"/>',
  '캐리커처':'<path d="M-22 22 0-26 22 22M0-26V24" stroke="#8a5a2c" stroke-width="5"/><rect x="-24" y="-20" width="48" height="34" fill="#fffaf0" stroke="#8a5a2c" stroke-width="3"/><circle cy="-4" r="10" fill="#ffd2ac"/><circle cx="-4" cy="-6" r="2" fill="#33230f"/><circle cx="4" cy="-6" r="2" fill="#33230f"/><path d="M-5 0q5 5 10 0" stroke="#c2402a" stroke-width="2.500" fill="none"/><path d="M-10-8Q0-20 10-8" fill="#5a3216"/>',
};
const BT_AWNING=['#e8503c','#3f8fd0','#e0912a','#4fae74','#a862c8'];
const btStall=i=>art(200,150,`<path d="M20 60V150M180 60V150" stroke="#7a4a28" stroke-width="9"/><rect x="24" y="66" width="152" height="58" fill="#ffe3b0"/><rect x="24" y="66" width="152" height="58" fill="#ffb04a" opacity=".35"/><g transform="translate(100 96)">${BT_GOODS[r.options[i]]||'<path d="M0-20 6-6 20-6 9 3 13 18 0 9-13 18-9 3-20-6-6-6Z" fill="#e8503c"/>'}</g><rect x="12" y="120" width="176" height="30" fill="#8a5230"/><path d="M12 124H188" stroke="#d99a5c" stroke-width="5"/>
  <path d="M28 10H172L196 58H4Z" fill="#fff6e6"/><path d="M28 10H56.800L42.400 58H4ZM85.600 10H114.400L119.200 58H80.800ZM143.200 10H172L196 58H157.600Z" fill="${BT_AWNING[i]}"/>${[0,1,2,3,4].map(k=>`<path d="M${4+k*38.400} 56.500v1.500a19.200 14 0 0 0 38.400 0v-1.500Z" fill="${k%2?'#fff6e6':BT_AWNING[i]}"/>`).join('')}<circle cx="100" cy="8" r="7" fill="#ffd45e"/>`);
const btGuest=n=>{const hair=['#3b2417','#7a3f1c','#1f1a1a','#a8622c'][n%4],shirt=BT_TEAM[(n*5+2)%6];return `<svg viewBox="0 0 26 28" aria-hidden="true"><path d="M3 28V21a6 6 0 0 1 6-6h8a6 6 0 0 1 6 6v7Z" fill="${shirt}"/><rect x="5" y="2" width="16" height="15" rx="4" fill="${['#f3c9a5','#e0a578','#f8dcc0'][n%3]}"/><path d="M4 10V6a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v4H4Z" fill="${hair}"/></svg>`;};
const btBody=i=>`${btStall(i)}<span class="bt-name">${escapeText(r.options[i])}</span><span class="bt-crowd" aria-hidden="true">${Array.from({length:r.crowd[i]},(_,n)=>btGuest(n+i*3)).join('')}</span><span class="bt-guest">손님 ${r.crowd[i]}명</span>`;
const btLamps=now=>`<div class="bt-lamps" aria-hidden="true">${Array.from({length:teams},(_,t)=>`<div class="bt-lamp is-small ${t<now?'is-done':t===now?'is-now':'is-off'}" style="--late:-${t*.4}s">${t<now?'✓':t+1}</div>`).join('')}</div>`;
const scene={
  setup(){
    return world('bt bt-secret',`<h2>몇 모둠이 참여하나요?</h2><div class="bt-lamps">${[3,4,5,6].map((n,k)=>`<button class="bt-lamp" data-teams="${n}" style="--late:-${k*.7}s">${n}모둠</button>`).join('')}</div><p>한 기기를 돌려 쓰며 부스를 비공개로 고릅니다. 같은 부스를 고른 모둠끼리 손님을 똑같이 나눕니다.</p>`);
  },
  street(){
    return world('bt',`<h2>오늘의 축제 거리</h2><div class="bt-street">${r.options.map((_,i)=>`<div class="bt-stall">${btBody(i)}</div>`).join('')}</div><div class="bt-foot"><p>먼저 이야기를 나누세요. 약속을 지킬지는 각 모둠의 선택입니다.</p><button class="primary" id="go">비공개로 고르기</button></div>`);
  },
  handoff(team){ return world('bt bt-secret',`${btLamps(team-1)}<h2>${team}모둠이 기기를 받으세요</h2><p>다른 모둠은 화면을 보지 마세요.</p><button class="primary" id="ready">준비됐어요</button>`); },
  choose(team){ return world('bt',`<h2>${team}모둠의 부스를 고르세요</h2><div class="bt-street">${r.options.map((_,i)=>`<button class="bt-stall" data-pick="${i}">${btBody(i)}</button>`).join('')}</div><p>같은 부스를 고른 모둠이 있으면 손님을 똑같이 나눕니다.</p>`); },
  gather(){ return world('bt bt-secret',`${btLamps(teams)}<h2>모든 모둠이 골랐습니다</h2><button class="primary" id="reveal">함께 결과 보기</button>`); },
  reveal(gains){
    let late=0;
    return world('bt',`<h2>부스 공개</h2><div class="bt-street">${r.options.map((_,i)=>{const who=orders.map((o,t)=>o===i?t:-1).filter(t=>t>=0);
      return `<div class="bt-stall${who.length?'':' is-empty'}">${btBody(i)}<span class="bt-flags">${who.map(t=>`<b class="bt-flag" style="--c:${BT_TEAM[t]};--late:${late++*.16}s">${t+1}모둠</b>`).join('')}</span><span class="bt-split">${who.length>1?`${r.crowd[i]} ÷ ${who.length}팀 → ${Math.floor(r.crowd[i]/who.length)}점씩`:who.length?`혼자 ${r.crowd[i]}점`:'빈자리'}</span></div>`;}).join('')}</div>
      <div class="bt-scores" style="--n:${teams}">${totals.map((sum,t)=>`<div class="bt-team" style="--c:${BT_TEAM[t]}"><i></i><span>${t+1}모둠</span><b>+${gains[t]}점</b><span>합계 ${sum}점</span></div>`).join('')}</div>`);
  },
  play(done){ sound((noise,tone)=>{for(let t=0;t<teams;t++){noise(t*.16,.08,'lowpass',1400,500,.35);tone(t*.16,.1,'sine',240+t*50,140,.25);}chime(tone,teams*.16+.2);}); after(teams*160+700,done); },
};
