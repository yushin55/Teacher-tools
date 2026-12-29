// 종이 울린 뒤: 불 꺼진 학교의 조사실 책상. 갓등 아래 왼쪽에 사건 기록, 오른쪽에 도장이 찍히는 진술서, 앞쪽에 네 가지 설명이 든 서류철이 놓입니다.
css(`
:root{--bg:#0a0806;--light:#6a5229;--lx:42%;--ly:34%;--key:#e2b45c;--go:#f1d79c;--go-ink:#241806;--light-ok:#5f6a2c}
/* 조사실 책상. 갓등 하나가 사건 기록과 진술서를 비춥니다 */
.cs-margin{position:absolute;left:calc(var(--u)*-6);top:-60vh;width:calc(var(--u)*112);height:calc(60vh + var(--u)*40);z-index:-1;background:linear-gradient(#ffe3a000 calc(60vh - var(--u)*2),#ffe3a02b calc(60vh + var(--u)*2),#ffe3a000);clip-path:polygon(43% 0,57% 0,104% 100%,-4% 100%)}
.cs-story{position:absolute;left:0;top:calc(var(--u)*.4);width:calc(var(--u)*42.5);height:calc(var(--u)*21.6);padding:calc(var(--u)*3) calc(var(--u)*2.6) calc(var(--u)*1.4);font:700 calc(var(--u)*2.35)/1.62 var(--myung);color:#2a2115;text-wrap:pretty;background:linear-gradient(112deg,#f6ecd2,#e6d5ae 62%,#cdb888);box-shadow:0 calc(var(--u)*1) calc(var(--u)*2.4) #000c,0 1px 0 #fff8 inset;transform:rotate(-1.1deg)}
.cs-story::before{content:"";position:absolute;left:calc(var(--u)*4);top:calc(var(--u)*-1.2);width:calc(var(--u)*2);height:calc(var(--u)*4.6);border:calc(var(--u)*.32) solid #aeb6bd;border-radius:calc(var(--u)*1);box-shadow:1px 2px 2px #0006}
.cs-story::after{content:"사건 기록";position:absolute;right:calc(var(--u)*2);top:calc(var(--u)*.7);padding:0 .5em;border:2px solid #b5301f;font:700 calc(var(--u)*1.5)/1.7 var(--myung);letter-spacing:.12em;color:#b5301f;transform:rotate(3deg);opacity:.8}
.cs-asks{position:absolute;left:calc(var(--u)*46.5);right:0;top:calc(var(--u)*-.4);height:calc(var(--u)*22.6);padding:calc(var(--u)*.4) calc(var(--u)*2);display:grid;grid-auto-rows:1fr;color:#2a2115;background:linear-gradient(100deg,#e9dcbb,#f4ebd3 40%,#d8c698);box-shadow:0 calc(var(--u)*1) calc(var(--u)*2.4) #000c}
.cs-ask{display:grid;grid-template-columns:minmax(0,1fr) calc(var(--u)*10);align-items:center;min-height:0;padding:0;border:0;border-bottom:1.5px solid #7a653b66;border-radius:0;font-size:calc(var(--u)*2.15);font-weight:600;text-align:left}.cs-ask:last-child{border:0}
.cs-ask:hover:not(:disabled){background:#7a653b1f}
.cs-ask b{justify-self:end;font-size:calc(var(--u)*1.7);font-weight:700;color:#5b4413;text-decoration:underline;text-underline-offset:.25em}
.cs-ask.known b{padding:0 .5em;border:calc(var(--u)*.26) solid;font:700 calc(var(--u)*2.1)/1.45 var(--myung);text-decoration:none;color:#b5301f;transform:rotate(-4deg);animation:cs-stamp .25s cubic-bezier(.3,1.6,.5,1)}.cs-ask.known b.is-yes{color:#17653b;transform:rotate(3deg)}@keyframes cs-stamp{from{scale:1.8;opacity:0}}
.cs-ask:disabled:not(.known) b{visibility:hidden}.cs-ask:disabled:not(.known){color:#2a2115a6}
/* 용의 선상의 설명 넷: 책상 앞쪽의 서류철 */
.cs-files{position:absolute;left:0;right:0;bottom:calc(var(--u)*-.6);height:calc(var(--u)*11);display:grid;grid-template-columns:repeat(var(--n),1fr);gap:calc(var(--u)*1.2)}
.cs-file{position:relative;display:grid;align-content:center;padding:calc(var(--u)*.6) calc(var(--u)*1.6);border:0;font-size:calc(var(--u)*2.25);font-weight:800;line-height:1.3;text-align:left;color:#2b1d07;background:linear-gradient(#d8b06a,#b98c45 70%,#9c7233);box-shadow:0 calc(var(--u)*.7) calc(var(--u)*1.8) #000c,0 1px 0 #ffffff80 inset;transition:transform .2s}
.cs-file i{position:absolute;left:0;bottom:calc(100% - 1px);padding:0 calc(var(--u)*1.6);font:800 calc(var(--u)*1.7)/1.45 var(--sign);font-style:normal;background:#d8b06a;border-radius:calc(var(--u)*.5) calc(var(--u)*.9) 0 0}
.cs-file:hover:not(:disabled){background:linear-gradient(#e4bf7c,#c79a52)}.cs-file.active,.cs-file.active:hover:not(:disabled){color:#1c1203;background:linear-gradient(#ffedc4,#f0d08c);transform:translateY(calc(var(--u)*-1.4))}.cs-file.active i{background:#ffedc4}
.cs-file.is-miss{opacity:.6}.cs-file.is-miss span{text-decoration:line-through 3px #b5301f}.cs-file.correct{color:#fff;background:#17653b;opacity:1}.cs-file.correct i{background:#17653b}
@media(max-width:700px){#stage .play .cs-margin{display:none}#stage .play .cs-story{padding:40px 18px 18px;font-size:18px;transform:none}.cs-story::before{display:none}.cs-story::after{font-size:13px;top:10px}#stage .play .cs-asks{padding:4px 14px;grid-auto-rows:54px}.cs-ask{grid-template-columns:1fr 90px;font-size:17px}.cs-ask b{font-size:16px}.cs-ask.known b{font-size:17px}#stage .play .cs-files{grid-template-columns:1fr 1fr;gap:34px 12px;padding-top:26px}.cs-file{min-height:86px;padding:10px;font-size:17px}.cs-file i{font-size:15px}}
`);
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.cs-story','학교에서 <mark>이상한 일</mark>이 생겼습니다. 사건 기록부터 읽으세요'],
    ['.cs-asks','목격자에게 <mark>세 번까지</mark> 물을 수 있습니다. 누르면 ‘예’나 ‘아니요’로 답합니다'],
    ['.cs-files','대답과 맞지 않는 설명을 지우고, 남은 <mark>설명 하나</mark>를 고르세요'],
  ],
  mat:'paper',
  prop:()=>art(260,190,'<defs><linearGradient id="csp" x2="1" y2="1"><stop stop-color="#fbf2db"/><stop offset="1" stop-color="#cdb888"/></linearGradient></defs><path d="M30 34h84l12 18h108v128H30z" fill="#a87d3a"/><g transform="rotate(-5 120 90)"><path d="M52 22h140v130H52z" fill="url(#csp)"/><path d="M70 52h100M70 72h104M70 92h84M70 112h98" stroke="#5a4826" stroke-width="5"/><path d="M118 118h64v24h-64z" fill="none" stroke="#b5301f" stroke-width="4" transform="rotate(-7 150 130)"/></g><path d="M30 70h204v110H30z" fill="#d8b06a"/><path d="M30 70h204v6H30z" fill="#fff" opacity=".45"/><circle cx="184" cy="120" r="31" fill="#cfe3ea" fill-opacity=".35" stroke="#3a3f45" stroke-width="8"/><path d="m206 143 34 34" stroke="#2a1d10" stroke-width="14" stroke-linecap="round"/>'),
  view(r){
    const [,title,story]=/^(.*?)(?: — |\. )(.*)$/s.exec(r.prompt)||[,r.prompt,''];
    return playfield('cs',{ask:'<mark>'+escapeText(title)+'</mark>, 왜 생겼을까요?',go:goButton('이 설명으로 결론 내리기','commit','설명 하나를 골라 주세요')},
      `<div class="cs-margin" aria-hidden="true"></div><p class="cs-story">${escapeText(story)}</p>
      <div class="cs-asks" role="group" aria-label="목격자에게 물을 질문">${r.questions.map((q,i)=>`<button class="cs-ask" data-ask="${i}"><span>${escapeText(q)}</span><b class="${r.evidence[i]==='예'?'is-yes':'is-no'}">물어보기</b></button>`).join('')}</div>
      <div class="cs-files" style="--n:${r.options.length}" role="group" aria-label="네 가지 설명">${r.options.map((o,i)=>`<button class="cs-file" data-option="${i}"><i>${'ABCDEF'[i]}</i><span>${escapeText(o)}</span></button>`).join('')}</div>`);
  },
  sync(){
    const left=3-asked.length;
    tell(picks.length?'이 설명이 들은 대답과 모두 맞는지 확인하세요':left?'목격자에게 '+(left===3?'세 번까지':left+'번 더')+' 물을 수 있습니다. 어떤 질문이 설명을 가장 많이 지울까요?':'질문을 다 썼습니다. 대답과 맞는 설명을 고르세요');
  },
  ask(r,i){
    stage.querySelector(`[data-ask="${i}"] b`).textContent=r.evidence[i];
    sound((noise,tone)=>{for(let k=0;k<4;k++)noise(k*.07,.05,'highpass',3000,4200,.08);tone(.3,.18,'sine',r.evidence[i]==='예'?520:260,r.evidence[i]==='예'?700:200,.2);});
  },
  play(r,pick,gain,done){
    const file=stage.querySelector(`[data-option="${pick}"]`);
    tell('대답과 맞춰 보는 중');
    // 묻지 않은 질문의 대답까지 차례로 적힙니다
    r.questions.forEach((_,i)=>after(150+i*170,()=>{const b=stage.querySelector(`[data-ask="${i}"]`);b.classList.add('known');b.querySelector('b').textContent=r.evidence[i];}));
    sound((noise,tone)=>{r.questions.forEach((_,i)=>noise(.15+i*.17,.05,'highpass',3000,4200,.08));gain>0?chime(tone,1.1):buzz(tone,1.1);});
    after(1150,()=>{file.classList.remove('active');file.classList.add(gain>0?'correct':'is-miss');});
    after(1700,done);
  },
};
