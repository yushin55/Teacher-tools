// 정체를 밝혀라: 화면 전체가 등 하나만 켜진 밤 교실의 칠판. 왼쪽에 적힌 질문을 고르면 옆에 대답이 적히고, 오른쪽의 후보를 하나씩 줄 그어 지웁니다. 남은 질문은 분필 받침에 놓인 분필 개수입니다.
css(`
:root{--bg:#050d0a;--light:#2f7a5c;--lx:44%;--ly:34%;--key:#ffd84a;--field:#0d231b;--ink:#f7f7ee;--sub:#a9c6b8;--line:#7ea89459;--go:#ffd84a;--go-ink:#1d1700;--pick:#ffd84a;--pick-ink:#1d1700;--strip:#0a1a14}
/* 수업이 끝난 밤의 교실. 칠판 등 하나만 켜져 있습니다 */
.rd::before{content:"";position:absolute;inset:-60vh -50vw 0;z-index:-2;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='900' height='600'%3E%3Cfilter id='a'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.004 .02' numOctaves='4' seed='8'/%3E%3CfeColorMatrix values='0 0 0 0 .9 0 0 0 0 1 0 0 0 0 .95 0 0 0 .55 -.2'/%3E%3C/filter%3E%3Cpath filter='url(%23a)' opacity='.5' d='M0 0h900v600H0z'/%3E%3C/svg%3E") 0 0/900px;mask:radial-gradient(ellipse 60vw 60vh at 46% 60%,#000,#0003)}
.rd-tray{position:absolute;left:-50vw;right:-50vw;top:100%;height:60vh;z-index:-1;background:linear-gradient(#6b431f,#2a1708 calc(var(--u)*3),#120903 calc(var(--u)*9));border-top:calc(var(--u)*.6) solid #a8743d;box-shadow:0 calc(var(--u)*-1) calc(var(--u)*2) #0009}
.rd-asks{position:absolute;left:0;top:calc(var(--u)*-1);width:calc(var(--u)*47);height:calc(var(--u)*34.6);display:grid;grid-auto-rows:minmax(0,1fr)}
.rd-ask{display:grid;grid-template-columns:minmax(0,1fr) calc(var(--u)*9);align-items:center;gap:calc(var(--u)*1);min-height:0;padding:0;border:0;border-bottom:1px solid #9cc3b14d;background:none;font-size:calc(var(--u)*2.4);font-weight:700;line-height:1.25;text-align:left}
.rd-asks.is-many .rd-ask{font-size:calc(var(--u)*2)}.rd-ask:hover:not(:disabled){background:none;color:var(--pick)}
.rd-ask em{font:700 calc(var(--u)*2.8)/1.3 var(--myung);text-align:right;white-space:nowrap}.rd-ask .yes{color:var(--pick)}.rd-ask .no{color:#ff9f8f}
.rd-ask:disabled{color:var(--sub);opacity:1}.rd-ask.is-known:disabled{color:var(--ink)}
.rd-rule{position:absolute;left:calc(var(--u)*50.5);top:calc(var(--u)*-1);height:calc(var(--u)*34.6);border-left:calc(var(--u)*.25) solid #ffffff70}
.rd-cards{position:absolute;left:calc(var(--u)*53.500);right:0;top:calc(var(--u)*-1);height:calc(var(--u)*34.6);display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:minmax(0,1fr);gap:0 calc(var(--u)*2)}
.rd-card{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center}
.rd-card button{border:0;background:none}.rd-card button:hover:not(:disabled),.rd-pick.active,.rd-pick.active:hover:not(:disabled){background:none}
.rd-pick{position:relative;justify-self:start;min-height:calc(var(--u)*6);padding:0 calc(var(--u)*1.2);font:700 calc(var(--u)*3.6)/1.15 var(--myung);letter-spacing:-.02em;text-align:left}.rd-pick:hover:not(:disabled){color:var(--pick)}
.rd-pick.is-long{font-size:calc(var(--u)*2.7)}.rd-pick i{display:block;font-size:.72em;font-style:normal;white-space:nowrap}
.rd-pick.active,.rd-pick.active:hover:not(:disabled){color:var(--pick)}
.rd-pick svg{position:absolute;pointer-events:none;fill:none;stroke-linecap:round}.rd-ring{inset:calc(var(--u)*-.9) calc(var(--u)*-.9);width:calc(100% + var(--u)*1.8);height:calc(100% + var(--u)*1.8);stroke:var(--pick);stroke-width:3.4;opacity:0}.rd-pick.active .rd-ring{opacity:1}
.rd-line{left:0;top:0;width:100%;height:100%;stroke:var(--ink);stroke-width:5;opacity:0}.is-out .rd-line{opacity:.8}.is-out .rd-pick{color:#7d9d8e}
.rd-x{display:grid;place-items:center;width:calc(var(--u)*4.4);min-width:44px;min-height:44px;height:calc(var(--u)*4.4);padding:0;color:var(--sub)}.rd-x svg{width:calc(var(--u)*2);min-width:18px;fill:none;stroke:currentColor;stroke-width:5;stroke-linecap:round}.rd-x:hover:not(:disabled){color:#ff9f8f}.rd-x:disabled,.is-out .rd-x{display:none}
.rd-back{display:none}.is-out .rd-back{display:block;grid-area:1/2;min-width:44px;min-height:44px;padding:0;font-size:calc(var(--u)*1.6);color:var(--sub);white-space:nowrap;text-decoration:underline;text-underline-offset:.2em}.is-out .rd-back:disabled{display:none}
.is-answer .rd-pick{color:var(--pick);opacity:1}.is-answer .rd-ring{opacity:1!important}.is-answer .rd-line{opacity:0!important}.is-miss .rd-pick{color:#ff9f8f}.is-miss .rd-ring{opacity:0!important}.is-miss .rd-line{opacity:1;stroke:#ff9f8f}
.rd-ring path,.rd-line path{vector-effect:non-scaling-stroke}
.rd-chalk{display:flex;align-items:flex-end;gap:calc(var(--u)*1.1);height:calc(var(--u)*3)}.rd-chalk i{width:calc(var(--u)*5);height:calc(var(--u)*1.5);background:linear-gradient(#fff,#cfcfc2);box-shadow:0 calc(var(--u)*.4) calc(var(--u)*.6) #000a}.rd-chalk i:nth-child(2n){background:linear-gradient(#ffe88a,#d9ae1c)}.rd-chalk i.is-off{background:none;box-shadow:inset 0 0 0 1px #c79a7099}.rd-chalk.is-many i{width:calc(var(--u)*3)}
@media(max-width:700px){#stage .play :is(.rd-tray,.rd-rule){display:none}.rd-ask,.rd-asks.is-many .rd-ask{grid-template-columns:1fr 70px;min-height:56px;font-size:18px}.rd-ask em{font-size:19px}.rd-card{min-height:62px}.rd-pick{min-height:44px;padding:0 8px;font-size:22px}.rd-pick.is-long{font-size:18px}.rd-back{font-size:15px!important}#stage .dock{background:#2a1708}.rd-chalk{flex:0 0 auto!important;height:auto;gap:6px}.rd-chalk i,.rd-chalk.is-many i{width:26px;height:11px}}
`);
// 괄호로 덧붙인 말은 통째로 다음 줄로 내립니다: 승화(고체→기체)
const rdName=name=>escapeText(name).replace(/(\(.{1,8}\))$/,'<i>$1</i>');
const RD_RING='<svg class="rd-ring" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path d="M70 5C40-1 6 6 3 29S28 58 55 57 98 47 97 27 72 4 38 7"/></svg>', RD_LINE='<svg class="rd-line" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path d="M1 34Q30 28 52 32T99 27"/></svg>', RD_X='<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M4 5 26 26M25 4 5 25"/></svg>';
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.rd-cards','이 가운데 <mark>하나가 정답</mark>입니다'],
    ['.rd-asks','질문을 누르면 ‘예’나 ‘아니요’로 답합니다. <mark>적게 물을수록</mark> 점수가 높습니다'],
    ['.rd-card:first-child','대답과 맞지 않는 후보는 <mark>✕로 지우고</mark>, 정답이라고 생각하는 말을 누르세요'],
  ],
  mat:'chalk',
  prop:()=>art(260,170,'<g fill="none" stroke-linecap="round"><path d="M22 34H118M22 66H98M22 98H124M22 130H88" stroke="#f7f7ee" stroke-width="4" opacity=".55"/><path d="M150 40H224M150 84H206M150 128H232" stroke="#f7f7ee" stroke-width="7"/><path d="M142 46Q188 32 236 38M144 134Q190 122 240 126" stroke="#f7f7ee" stroke-width="4"/><path d="M214 58C176 52 138 60 136 84S166 112 194 110 226 100 224 82 200 60 160 64" stroke="#ffd84a" stroke-width="5"/></g><path d="M-10 156H270V166H-10Z" fill="#a8743d"/><path d="M36 146h40v10H36z" fill="#fff"/><path d="M84 146h30v10H84z" fill="#ffd84a"/>'),
  view(r){
    const limit=limitOf(r), word=n=>escapeText(n);
    return playfield('rd',{ask:word(r.prompt)+': 숨은 <mark>정답 하나</mark>를 찾아내세요',go:`<div class="rd-chalk${limit>3?' is-many':''}" id="rd-chalk" role="img">${'<i></i>'.repeat(limit)}</div>`+goButton('정답 확정','commit','정답을 골라 주세요')},
      `<div class="rd-tray" aria-hidden="true"></div><div class="rd-asks${r.questions.length>6?' is-many':''}" role="group" aria-label="질문">${r.questions.map((q,i)=>`<button class="rd-ask" data-ask="${i}"><span>${escapeText(q)}</span><em></em></button>`).join('')}</div>
      <div class="rd-rule" aria-hidden="true"></div>
      <div class="rd-cards" role="group" aria-label="후보">${r.options.map((name,i)=>`<div class="rd-card"><button class="rd-pick${name.length>6?' is-long':''}" data-option="${i}">${rdName(name)}${RD_RING}${RD_LINE}</button><button class="rd-x" data-cross="${i}" aria-label="${word(name)} 지우기">${RD_X}</button><button class="rd-back" data-back="${i}" aria-label="${word(name)} 되살리기">되살리기</button></div>`).join('')}</div>`);
  },
  sync(kind,i){
    const r=rounds[index], limit=limitOf(r), left=limit-asked.length, rest=r.options.length-crossed.length;
    stage.querySelectorAll('.rd-ask').forEach((b,k)=>{const known=asked.includes(k);b.disabled=known||left<=0;b.classList.toggle('is-known',known);if(known)this.say(b,r.evidence[k]);});
    stage.querySelectorAll('.rd-card').forEach((c,k)=>{c.classList.toggle('is-out',crossed.includes(k));const b=c.querySelector('.rd-pick');b.classList.toggle('active',k===pick);b.setAttribute('aria-pressed',k===pick);});
    const chalk=$('rd-chalk'); chalk.setAttribute('aria-label','남은 질문 '+left+'번'); [...chalk.children].forEach((b,k)=>b.classList.toggle('is-off',k>=left));
    $('commit').disabled=pick<0; $('commit').textContent=pick<0?'정답 확정':'정답 확정 ('+gain(true,asked.length)+'점)';
    tell(pick>=0?josa(escapeText(r.options[pick]),'이','가')+' 맞는지 대답을 다시 맞춰 보세요':!asked.length?'분필 하나로 질문을 한 번 할 수 있습니다. 후보를 절반으로 줄일 질문부터 하세요':'후보가 '+rest+'개 남았습니다. 대답과 어긋나는 후보를 지우세요'+(left?'':'. 분필은 다 썼습니다'));
    bind('ask',askOne); bind('option',choose); bind('cross',cross); bind('back',cross); on('commit',reveal);
    if(kind==='ask'){const yes=r.evidence[i]==='예';sound((noise,tone)=>{[0,.12,.22].forEach(t=>noise(t,.08,'highpass',2600,3400,.12));yes?chime(tone,.35):tone(.35,.35,'sine',300,190,.24);});}
    if(kind==='cross')sound(noise=>noise(0,.2,'highpass',2400,3600,.16));
    if(kind==='pick')sound((noise,tone)=>{noise(0,.24,'highpass',2800,3400,.12);tone(.05,.12,'triangle',520,760,.12);});
  },
  say(b,text){ const em=b.querySelector('em'); if(!em.textContent){em.textContent=text;em.className=text==='예'?'yes':'no';} },
  play(right,done){
    const r=rounds[index]; tell('질문마다의 대답을 모두 적습니다');
    const rows=[...stage.querySelectorAll('.rd-ask')].filter(b=>!b.querySelector('em').textContent);
    sound((noise,tone)=>{rows.forEach((_,k)=>noise(k*.18,.1,'highpass',2600,3400,.14));right?chime(tone,1.25):buzz(tone,1.25);});
    rows.forEach((b,k)=>after(k*180,()=>this.say(b,r.evidence[Number(b.dataset.ask)])));
    after(1300,()=>stage.querySelectorAll('.rd-card').forEach((c,k)=>{if(r.answer.includes(k))c.classList.add('is-answer');else if(k===pick)c.classList.add('is-miss');}));
    after(2300,done);
  },
};
