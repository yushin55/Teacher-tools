// 축제 거리의 빈자리: 축제의 밤, 알전구 줄 아래 늘어선 천막 다섯 동. 천막마다 줄 선 사람 한 명이 손님 한 명입니다. 공개하면 줄이 고른 모둠의 수만큼 갈라집니다.
css(`
:root{--bg:#070817;--light:#46265c;--lx:50%;--ly:30%;--key:#ffc861;--field:#120f2b;--strip:#110e26;--go:#ffc861;--go-ink:#2b1500;--pick:#ffc861;--light-ok:#6a4a1c}
/* 축제의 밤. 알전구 줄 아래 천막 다섯 동이 안쪽 불빛으로 빛납니다 */
.bt-ground{position:absolute;left:-50vw;right:-50vw;top:calc(var(--u)*13);bottom:-70vh;z-index:-1;background:radial-gradient(ellipse 50vw calc(var(--u)*17) at 50% 0,#c9772e99,#5a2f2f66 55%,#0000),linear-gradient(#2a1a33,#0c0a18 60%)}
.bt-ground::before{content:"";position:absolute;left:0;right:0;top:calc(var(--u)*-16.4);height:calc(var(--u)*6);background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 60'%3E%3Cdefs%3E%3CradialGradient id='a'%3E%3Cstop stop-color='%23fff3c4'/%3E%3Cstop offset='.3' stop-color='%23ffc861' stop-opacity='.6'/%3E%3Cstop offset='1' stop-color='%23ffc861' stop-opacity='0'/%3E%3C/radialGradient%3E%3C/defs%3E%3Cpath d='M0 8Q100 52 200 8' fill='none' stroke='%23000' stroke-width='1.6'/%3E%3Cg fill='url(%23a)'%3E%3Ccircle cx='0' cy='12' r='13'/%3E%3Ccircle cx='33' cy='22' r='13'/%3E%3Ccircle cx='66' cy='31' r='13'/%3E%3Ccircle cx='100' cy='34' r='13'/%3E%3Ccircle cx='134' cy='31' r='13'/%3E%3Ccircle cx='167' cy='22' r='13'/%3E%3Ccircle cx='200' cy='12' r='13'/%3E%3C/g%3E%3Cg fill='%23fff6d8'%3E%3Ccircle cx='0' cy='12' r='3'/%3E%3Ccircle cx='33' cy='22' r='3'/%3E%3Ccircle cx='66' cy='31' r='3'/%3E%3Ccircle cx='100' cy='34' r='3'/%3E%3Ccircle cx='134' cy='31' r='3'/%3E%3Ccircle cx='167' cy='22' r='3'/%3E%3Ccircle cx='200' cy='12' r='3'/%3E%3C/g%3E%3C/svg%3E") 50% 0/calc(var(--u)*20) auto repeat-x}
.bt-street{position:absolute;left:0;right:0;top:0;height:calc(var(--u)*37);display:grid;grid-template-columns:repeat(5,1fr);gap:calc(var(--u)*1.6)}
.bt-stall{display:grid;grid-template-rows:calc(var(--u)*15.4) auto 1fr;align-content:start;text-align:left}
.bt-tent{position:relative}.bt-tent svg{width:100%;height:100%;filter:drop-shadow(0 0 calc(var(--u)*1.6) #ff9d3a59);transition:filter .2s}
.bt-name{position:absolute;left:0;right:0;bottom:calc(var(--u)*.9);text-align:center;font:700 calc(var(--u)*2.3)/1.5 var(--myung);color:#2b1500}
.bt-count{padding:calc(var(--u)*.8) 0 calc(var(--u)*.5);font-size:calc(var(--u)*2);line-height:1}.bt-count b{font-size:calc(var(--u)*4.6);letter-spacing:-.03em;color:var(--key)}
.bt-line{display:flex;flex-wrap:wrap;align-content:flex-start;gap:calc(var(--u)*.35);color:#ffe2b4}.bt-line svg{fill:currentColor;width:calc(var(--u)*2.45);filter:drop-shadow(0 calc(var(--u)*.2) 0 #0009)}
button.bt-stall:hover:not(:disabled){background:none}button.bt-stall:hover:not(:disabled) .bt-tent svg{filter:drop-shadow(0 0 calc(var(--u)*2.4) #ffb347) brightness(1.12)}button.bt-stall:hover:not(:disabled) .bt-name{text-decoration:underline;text-decoration-thickness:.12em;text-underline-offset:.2em}
.bt-who{font-size:calc(var(--u)*2.5);font-weight:800;line-height:1.25;padding-top:calc(var(--u)*.8)}.bt-split{font-size:calc(var(--u)*1.9);line-height:1.35;margin-top:calc(var(--u)*.3);color:var(--sub)}.bt-split b{color:var(--key);font-size:1.35em}
.bt-stall.is-empty .bt-tent{filter:brightness(.4) saturate(.6)}.bt-stall.is-empty .bt-who{font-weight:500;color:var(--sub)}
.bt-scores{position:absolute;left:0;right:0;bottom:0;display:grid;grid-template-columns:repeat(var(--n),1fr);border-top:2px solid var(--key)}.bt-team{padding-top:calc(var(--u)*.6);font-size:calc(var(--u)*1.9);line-height:1.3}.bt-team b{font-size:calc(var(--u)*3.4);color:var(--key)}
/* 기기를 넘기는 동안에는 거리의 불이 꺼집니다 */
body:has(.bt-secret){--bg:#050509;--light:#3b2a14;--lx:50%;--ly:42%}
.bt-teams{position:absolute;inset:calc(var(--u)*4) 0 calc(var(--u)*9);display:grid;grid-template-columns:repeat(4,1fr);gap:calc(var(--u)*1.6)}
/* 모둠 수는 입장권으로 고릅니다. 절취선 아래에 '모둠'이 적혀 있습니다 */
.bt-teams{filter:drop-shadow(0 calc(var(--u)*1) calc(var(--u)*1.6) #000b)}
.bt-teams button{--n:calc(var(--u)*1.3);position:relative;display:grid;grid-template-rows:72% 28%;place-items:center;padding:0;border:0;color:#3b2208;background:linear-gradient(100deg,#f6e7c3,#e9d3a0 70%,#d8bb7e);font:700 calc(var(--u)*2.8)/1 var(--myung);mask:radial-gradient(circle at 0 72%,#0000 var(--n),#000 calc(var(--n) + 1px)) 0 0/51% 100% no-repeat,radial-gradient(circle at 100% 72%,#0000 var(--n),#000 calc(var(--n) + 1px)) 100% 0/51% 100% no-repeat;transition:translate .15s}
.bt-teams button::after{content:"";position:absolute;left:calc(var(--n)*1.5);right:calc(var(--n)*1.5);top:72%;border-top:2px dashed #3b220873}
.bt-teams b{padding-top:.1em;font:800 calc(var(--u)*13)/1 var(--sign);letter-spacing:-.04em;color:#a92a19}.bt-teams button:hover:not(:disabled){background:linear-gradient(100deg,#fff5da,#f5e0b0 70%,#e6ca8d);translate:0 calc(var(--u)*-.8)}
.bt-turns{position:absolute;inset:calc(var(--u)*2) 0;display:grid;grid-auto-rows:1fr;border-top:1px solid var(--line)}.bt-turn{display:flex;align-items:center;justify-content:space-between;padding:0 calc(var(--u)*1.4);border-bottom:1px solid var(--line);font-size:calc(var(--u)*2.2);color:var(--sub)}.bt-turn b{font:700 calc(var(--u)*3.6)/1.4 var(--myung)}.bt-turn.is-now{color:#2b1500;background:var(--key);font-weight:700}
@media(max-width:700px){#stage .play .bt-ground{display:none}#stage .play .bt-street{grid-template-columns:1fr 1fr;gap:16px}.bt-stall{grid-template-rows:96px auto auto}.bt-name{font-size:17px}.bt-count{font-size:16px}.bt-count b{font-size:26px}.bt-line svg{width:15px}.bt-who{font-size:19px}.bt-split{font-size:16px}.bt-teams{grid-template-columns:1fr 1fr}.bt-teams b{font-size:52px}.bt-teams button{font-size:20px;min-height:128px}.bt-turn{min-height:58px;padding:0 12px;font-size:17px}.bt-turn b{font-size:22px}.bt-team{font-size:16px}.bt-team b{font-size:24px}#stage .play .bt-scores{grid-template-columns:repeat(3,1fr)}}
`);
const BT_TINT=['#d23a2a','#2c6fd0','#1f8a55','#9a49b8','#d9731a'];
const BT_MAN=art(20,38,'<circle cx="10" cy="6" r="5.600"/><path d="M2 14H18V27H15V38H11V28H9V38H5V27H2Z"/>');
// 천막: 색 줄무늬 지붕과 물결 자락, 안쪽 등불, 불 켜진 간판
const btTent=(i,name)=>`<span class="bt-tent">${art(180,154,`<defs><radialGradient id="bti${i}" cy=".2" r=".9"><stop stop-color="#fff0b8"/><stop offset=".45" stop-color="#ffab3d"/><stop offset="1" stop-color="#7a2f10"/></radialGradient><linearGradient id="btr${i}" x2="0" y2="1"><stop stop-color="#000" stop-opacity=".5"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#ffb44a" stop-opacity=".4"/></linearGradient></defs><path d="M12 60H168V154H12Z" fill="url(#bti${i})"/><path d="M12 60V154M168 60V154" stroke="#1a0d14" stroke-width="6"/><path d="M15 112H165V151H15Z" fill="#fff1cc" stroke="#7a3d12" stroke-width="3"/>${Array.from({length:6},(_,k)=>`<path d="M${48+k*14} 4H${62+k*14}L${30*(k+1)} 62V74Q${30*k+15} 90 ${30*k} 74V62Z" fill="${k%2?'#f6e6cf':BT_TINT[i%5]}"/>`).join('')}<path d="M48 4H132L180 62V78H0V62Z" fill="url(#btr${i})"/>`).replace('<svg','<svg preserveAspectRatio="none"')}<span class="bt-name">${escapeText(name)}</span></span>`;
const btProp=()=>art(260,170,'<defs><radialGradient id="btp" cy=".3" r=".9"><stop stop-color="#fff0b8"/><stop offset=".5" stop-color="#ffab3d"/><stop offset="1" stop-color="#7a2f10"/></radialGradient></defs>'+[[-4,'#2c6fd0',.72],[152,'#1f8a55',.72],[56,'#d23a2a',1]].map(([x,tint,k])=>`<g transform="translate(${x} ${168-154*k}) scale(${k*.82} ${k})"><path d="M12 60H168V154H12Z" fill="url(#btp)"/><path d="M12 60V154M168 60V154" stroke="#1a0d14" stroke-width="7"/>${Array.from({length:6},(_,n)=>`<path d="M${48+n*14} 4H${62+n*14}L${30*(n+1)} 62V74Q${30*n+15} 90 ${30*n} 74V62Z" fill="${n%2?'#f6e6cf':tint}"/>`).join('')}<path d="M90 154V104a16 16 0 0 1 32 0v50z" fill="#2a1009" opacity="${k===1?.9:0}" transform="translate(-16 0)"/></g>`).join(''));
const btBody=i=>`${btTent(i,r.options[i])}<span class="bt-count">손님 <b>${r.crowd[i]}</b>명</span><span class="bt-line" aria-hidden="true">${BT_MAN.repeat(r.crowd[i])}</span>`;
const btTurns=now=>`<div class="bt-turns">${Array.from({length:teams},(_,t)=>`<div class="bt-turn ${t===now?'is-now':''}"><b>${t+1}모둠</b>${t<now?'골랐음':t===now?'지금 차례':'기다리는 중'}</div>`).join('')}</div>`;
const btGround='<div class="bt-ground" aria-hidden="true"></div>';
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.bt-street','천막마다 찾아올 <mark>손님 수</mark>가 다릅니다'],
    ['.bt-street','같은 천막을 고른 모둠은 손님을 <mark>똑같이 나눠</mark> 가집니다. 남들이 안 고를 곳을 노리세요'],
    ['.dock-go','이야기를 나눈 뒤, 모둠마다 <mark>몰래</mark> 하나씩 고릅니다. 손님 한 명이 1점입니다'],
  ],
  demo(){start();stage.querySelector('[data-teams="4"]').click();},
  prop:btProp,
  setup(){ return playfield('bt bt-secret',{ask:'몇 모둠이 참여하나요?',tip:'같은 천막을 고른 모둠끼리 손님을 똑같이 나눕니다. 손님 한 명이 1점입니다'},`<div class="bt-teams">${[3,4,5,6].map(n=>`<button data-teams="${n}"><b>${n}</b>모둠</button>`).join('')}</div>`); },
  street(){ return playfield('bt',{ask:'어느 천막을 열지 먼저 <mark>이야기</mark>를 나누세요',tip:'거짓으로 예고해도 됩니다. 진짜 선택은 모둠마다 몰래 합니다',go:goButton('몰래 고르기','go')},`${btGround}<div class="bt-street">${r.options.map((_,i)=>`<div class="bt-stall">${btBody(i)}</div>`).join('')}</div>`); },
  handoff(team){ return playfield('bt bt-secret',{ask:`${team}모둠이 기기를 받으세요`,tip:'다른 모둠은 고개를 돌려 주세요',go:goButton('준비됐어요','ready')},btTurns(team-1)); },
  choose(team){ return playfield('bt',{ask:`${team}모둠, 열고 싶은 <mark>천막</mark>을 누르세요`,tip:'같은 천막을 고른 모둠이 있으면 손님을 똑같이 나눕니다'},`${btGround}<div class="bt-street">${r.options.map((_,i)=>`<button class="bt-stall bare" data-pick="${i}">${btBody(i)}</button>`).join('')}</div>`); },
  gather(){ return playfield('bt bt-secret',{ask:'모든 모둠이 골랐습니다',tip:'비어 있는 천막이 있을까요?',go:goButton('함께 열어 보기','reveal')},btTurns(teams)); },
  reveal(gains){
    return playfield('bt',{ask:'천막마다 고른 모둠이 손님을 나눠 가집니다'},`${btGround}<div class="bt-street">${r.options.map((name,i)=>{const who=orders.map((o,t)=>o===i?t+1:0).filter(Boolean);
      return `<div class="bt-stall${who.length?'':' is-empty'}">${btTent(i,name)}<span class="bt-who">${who.length?who.join(', ')+'모둠':'아무도 없음'}</span><span class="bt-split">${who.length>1?`손님 ${r.crowd[i]}명 ÷ ${who.length}모둠<br><b>${Math.floor(r.crowd[i]/who.length)}점씩</b>`:who.length?`손님 ${r.crowd[i]}명을 혼자서<br><b>${r.crowd[i]}점</b>`:`손님 ${r.crowd[i]}명이 기다리는 중`}</span></div>`;}).join('')}</div>
      <div class="bt-scores" style="--n:${teams}">${totals.map((sum,t)=>`<div class="bt-team">${t+1}모둠 <b>+${gains[t]}</b><br>모두 ${sum}점</div>`).join('')}</div>`);
  },
  play(done){ sound((noise,tone)=>{for(let t=0;t<teams;t++){noise(t*.12,.08,'lowpass',1400,500,.35);tone(t*.12,.1,'sine',240+t*50,140,.25);}chime(tone,teams*.12+.1);}); after(teams*120+400,done); },
};
