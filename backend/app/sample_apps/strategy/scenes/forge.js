// 셈 대장간: 화덕의 불빛 앞에 놓인 모루. 차가운 쇳조각을 모루에 올리면 달궈지고, 두드려서 주문받은 수가 되는지 봅니다.
css(`
:root{--bg:#0a0504;--light:#7a2a0c;--lx:20%;--ly:78%;--key:#ffb347;--strip:#1d100b;--go:#ffb347;--go-ink:#2a1002;--light-ok:#7a5a12}
/* 불 꺼진 대장간. 왼쪽 화덕의 불빛만 모루와 쇳조각을 비춥니다 */
.fg::before{content:"";position:absolute;inset:-60vh -50vw;z-index:-2;background:radial-gradient(ellipse 46vw 50vh at 12% 92%,#ff7a1f8c,#0000),url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='150' height='76' fill='none' stroke='%23000' stroke-opacity='.5' stroke-width='5'%3E%3Cpath d='M0 2h150M0 40h150M36 2v38M112 40v36'/%3E%3C/svg%3E") 0 0/calc(var(--u)*15);animation:fg-glow 3.4s ease-in-out infinite alternate}@keyframes fg-glow{40%{opacity:.86}70%{opacity:1}to{opacity:.92}}
.fg-anvil{position:absolute;left:0;top:calc(var(--u)*16.6);width:calc(var(--u)*100);height:calc(var(--u)*20);z-index:-1}
.fg-bed{position:absolute;left:0;right:0;top:calc(var(--u)*1);height:calc(var(--u)*15.8);display:flex;align-items:flex-end;gap:calc(var(--u)*1)}
.fg-slot{display:grid;place-items:center;flex:0 0 calc(var(--u)*13.4);height:calc(var(--u)*13);padding-top:.12em;font:800 calc(var(--u)*8)/1 var(--sign);color:#3a1202;background:#0006;box-shadow:inset 0 0 0 calc(var(--u)*.2) #ffb34759}
.fg-slot.is-op{flex-basis:calc(var(--u)*8);height:calc(var(--u)*8);font-size:calc(var(--u)*5.6)}.fg-slot.is-next{box-shadow:inset 0 0 0 calc(var(--u)*.4) #ffd9a0,0 0 calc(var(--u)*2) #ff8a2b66}
.fg-slot.is-hot{background:radial-gradient(circle at 50% 62%,#fff4c0,#ffc233 38%,#ff7a1a 80%,#e24a08);box-shadow:0 0 calc(var(--u)*3) #ff7a1fb3,inset 0 calc(var(--u)*.3) 0 #fff6cf}
.fg-eq{flex:0 0 calc(var(--u)*7);align-self:center;padding-top:.12em;font:800 calc(var(--u)*7)/1 var(--sign);text-align:center}
.fg-order{flex:1;align-self:center;padding-top:.1em;font:800 calc(var(--u)*12.5)/1 var(--sign);letter-spacing:-.04em;white-space:nowrap;color:#fff}.fg-order.is-big{font-size:calc(var(--u)*9)}
.fg-rack{position:absolute;top:calc(var(--u)*25);height:calc(var(--u)*11);display:flex;align-items:center;gap:calc(var(--u)*1.2)}.fg-nums{left:0}.fg-ops{right:0}
.fg-iron{display:grid;place-items:center;width:calc(var(--u)*10.2);height:calc(var(--u)*10.2);padding:.12em 0 0;border:0;border-radius:calc(var(--u)*.3);font:800 calc(var(--u)*5.8)/1 var(--sign);color:#17191c;background:linear-gradient(150deg,#eef2f5,#a9b2ba 45%,#6a737c);box-shadow:inset 0 calc(var(--u)*-.6) 0 #3f474e,inset 0 calc(var(--u)*.2) 0 #fff,0 calc(var(--u)*.7) calc(var(--u)*1.4) #000b;transition:transform .15s}
.fg-iron.is-op{width:calc(var(--u)*8);height:calc(var(--u)*8);font-size:calc(var(--u)*4.8);border-radius:50%}.fg-iron:hover:not(:disabled){background:linear-gradient(150deg,#fff,#c6ced5 45%,#8b949d);transform:translateY(calc(var(--u)*-.4))}.fg-iron.active,.fg-iron.active:hover:not(:disabled){color:transparent;background:#0006;box-shadow:inset 0 0 0 calc(var(--u)*.2) #ffffff40;transform:none}.fg-iron:disabled:not(.active){color:#2b3035;background:linear-gradient(150deg,#7c848b,#51585f);box-shadow:inset 0 calc(var(--u)*-.6) 0 #2b3136}
.is-strike .fg-slot.is-hot{animation:fg-hit .18s}@keyframes fg-hit{40%{transform:scaleY(.86);background:#fff}}.fg-bed>*{transform-origin:50% 100%}
.is-strike .fg-anvil{animation:fg-jolt .18s}@keyframes fg-jolt{40%{transform:translateY(calc(var(--u)*.4))}}
/* 두드릴 때마다 튀는 불티 */
.fg::after{content:"";position:absolute;left:calc(var(--u)*4);top:calc(var(--u)*-8);width:calc(var(--u)*50);height:calc(var(--u)*28);pointer-events:none;opacity:0;transform-origin:50% 86%;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 250 140' stroke-linecap='round' stroke-width='2.6' fill='none'%3E%3Cpath stroke='%23ffe39a' d='M96 78 74 44M118 66l-6-34M142 68l16-38M168 82l34-26M72 96 34 78M184 100l40-10'/%3E%3Cpath stroke='%23ff9a3c' d='M84 62 52 22M130 50l4-30M156 58l36-42M58 88 12 60M196 76l42-28M106 48 96 10'/%3E%3C/svg%3E") 50%/100% 100% no-repeat}
.is-strike.fg::after{animation:fg-spark .38s ease-out}@keyframes fg-spark{0%{opacity:1;transform:scale(.3)}100%{opacity:0;transform:scale(1.25)}}
.is-done .fg-slot.is-hot{color:#17191c;background:linear-gradient(150deg,#eef2f5,#a9b2ba 45%,#6a737c);box-shadow:inset 0 calc(var(--u)*-.6) 0 #3f474e;transition:background .6s}
@media(max-width:700px){#stage .play .fg-anvil{display:none}#stage .play .fg-bed{display:flex;flex-wrap:wrap;align-items:center;gap:6px}.fg-slot{flex:0 0 62px;height:62px;font-size:34px}.fg-slot.is-op{flex-basis:46px;height:46px;font-size:26px}.fg-eq{flex-basis:30px;font-size:32px}.fg-order,.fg-order.is-big{flex:none;font-size:46px}#stage .play .fg-rack{display:flex;gap:8px}.fg-iron{width:62px;height:62px;font-size:30px}.fg-iron.is-op{width:58px;height:58px}}
`);
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.fg-order','손님이 <mark>이 수</mark>를 주문했습니다'],
    ['.fg-rack','<mark>수, 기호, 수, 기호, 수</mark> 순서로 눌러 식을 만드세요. 곱셈과 나눗셈을 먼저 계산합니다'],
    ['.dock-go','다 만들면 두드려서 확인합니다. 딱 맞지 않아도 <mark>가까우면</mark> 점수를 받습니다'],
  ],
  prop:()=>art(260,170,'<defs><radialGradient id="fgh" cy=".62"><stop stop-color="#fff4c0"/><stop offset=".45" stop-color="#ffc233"/><stop offset="1" stop-color="#e24a08"/></radialGradient><linearGradient id="fgi" x2="0" y2="1"><stop stop-color="#9aa3ab"/><stop offset=".12" stop-color="#464c53"/><stop offset="1" stop-color="#0c0d0f"/></linearGradient></defs><path d="M4 84Q40 82 62 80H240V98H196Q168 100 164 122L176 168H92L104 122Q100 100 72 98 30 98 4 84Z" fill="url(#fgi)"/><path d="M4 84Q40 82 62 80H240" fill="none" stroke="#ffb27a" stroke-width="3"/><path d="M108 24h58v56h-58z" fill="url(#fgh)"/><text x="137" y="66" text-anchor="middle" style="font:800 40px var(--sign)" fill="#3a1202">8</text><g stroke="#ffcf7a" stroke-width="3" stroke-linecap="round"><path d="M96 58 74 40M92 34 78 12M180 58l24-16M184 32l16-22M100 76 70 68M176 76l32-6"/></g>'),
  view(){
    const iron=(v,i)=>`<button class="fg-iron${i>4?' is-op':''}" data-pick="${i}">${v}</button>`;
    return playfield('fg',{ask:`주문받은 수 ${josa(r.target,'이','가').replace(/^\d+/,'<mark>$&</mark>')} 되도록 식을 완성하세요`,go:goButton('두드리기','commit','식을 끝까지 채워 주세요')},
      `${art(100,20,'<defs><linearGradient id="fga" y2="1" x2="0"><stop stop-color="#8b949d"/><stop offset=".07" stop-color="#4a5057"/><stop offset=".3" stop-color="#23262a"/><stop offset="1" stop-color="#0c0d0f"/></linearGradient></defs><path d="M-12 .6C2 .6 6 0 12 0H104V6H84C74 6 70 9 69 13L74 90H30L35 13C34 9 30 6 22 6H16C4 6-6 4-12 .6Z" fill="url(#fga)"/><path d="M-12 .6C2 .6 6 0 12 0H104" fill="none" stroke="#ffb27a" stroke-width=".35"/><path d="M35 13C34 9 30 6 22 6H16C4 6-6 4-12 .6M35 13 30 90" fill="none" stroke="#ff7a1f" stroke-opacity=".7" stroke-width=".3"/>','fg-anvil')}
      <div class="fg-bed" role="group" aria-label="만든 식">${[0,1,2,3,4].map(i=>`<div class="fg-slot${i%2?' is-op':''}"></div>`).join('')}<span class="fg-eq" id="fg-eq">=</span><div class="fg-order${String(r.target).length>2?' is-big':''}">${r.target}</div></div>
      <div class="fg-rack fg-nums" role="group" aria-label="수">${r.options.slice(0,5).map(iron).join('')}</div><div class="fg-rack fg-ops" role="group" aria-label="기호">${r.options.slice(5).map((v,i)=>iron(v,i+5)).join('')}</div>`);
  },
  sync(last){
    const turn=picks.length%2, end=picks[picks.length-1];
    // 수와 기호를 번갈아 놓고, 되돌리기는 마지막 것만
    stage.querySelectorAll('[data-pick]').forEach((b,i)=>{b.disabled=has(i)?i!==end:picks.length===5||(i>=5)!==(turn===1);});
    stage.querySelectorAll('.fg-slot').forEach((s,n)=>{const v=picks[n];s.textContent=v===undefined?'':r.options[v];s.classList.toggle('is-hot',v!==undefined);s.classList.toggle('is-next',n===picks.length);});
    tell(picks.length===5?'곱셈과 나눗셈을 먼저 계산합니다. 다 됐으면 두드리세요':turn?'이번에는 기호를 하나 고르세요':picks.length?'수를 하나 고르세요. 마지막에 놓은 것은 다시 눌러 뺄 수 있습니다':'수를 하나 골라 모루에 올리세요');
    if(last===undefined)return;
    const on=has(last), slot=stage.querySelectorAll('.fg-slot')[picks.length-1];
    sound((noise,tone)=>{if(on){noise(0,.25,'highpass',2500,5200,.14);tone(.05,.3,'triangle',1250,1180,.16);}else noise(0,.18,'lowpass',900,300,.25);});
    if(!on||calm)return;
    const from=stage.querySelector(`[data-pick="${last}"]`).getBoundingClientRect(), to=slot.getBoundingClientRect();
    slot.animate([{transform:`translate(${from.left+from.width/2-to.left-to.width/2}px,${from.top+from.height/2-to.top-to.height/2}px) scale(.8)`},{transform:'none'}],{duration:300,easing:'cubic-bezier(.3,.9,.3,1)'});
  },
  play(gain,done){
    const fg=stage.querySelector('.fg'), value=Math.round(evaluate(picks.map(i=>r.options[i]))*100)/100;
    tell('두드리는 중');
    sound((noise,tone)=>{[.1,.5,.9].forEach(d=>{tone(d,.5,'triangle',1480,1380,.2);tone(d,.12,'sine',190,70,.6);noise(d,.12,'highpass',3000,6000,.35);});gain>=10?chime(tone,1.3):tone(1.3,.5,'triangle',gain>=6?520:330,gain>=6?500:300,.16);});
    [100,500,900].forEach(ms=>after(ms,()=>{fg.classList.remove('is-strike');void fg.offsetWidth;fg.classList.add('is-strike');}));
    after(1300,()=>{fg.classList.add('is-done');if(gain<10)$('fg-eq').textContent='≠';tell(gain>=10?'주문대로 완성했습니다':'우리가 만든 수는 '+value+', 주문은 '+r.target+'입니다');});
    after(2000,done);
  },
};
