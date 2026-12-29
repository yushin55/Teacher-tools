// 사라진 낱말 카드: 붉은 펠트를 깐 카드 테이블에 놓인 낱말 카드 아홉 장. 15초 뒤 뒤집히면 카드 번호만 남습니다.
css(`
:root{--bg:#0b0406;--light:#6a1d2c;--lx:42%;--ly:44%;--key:#ffd58a;--go:#ffe3b0;--go-ink:#2c0b10;--pick:#ffd58a;--pick-ink:#2c0b10;--light-ok:#4c5a2a}
/* 붉은 펠트를 깐 카드 테이블 */
.wd::before{content:"";position:absolute;inset:-60vh -50vw;z-index:-2;background:repeating-linear-gradient(45deg,#ffffff07 0 1px,#0000 1px 4px),repeating-linear-gradient(-45deg,#0000001f 0 1px,#0000 1px 4px)}
.wd-cards{position:absolute;left:0;top:0;width:calc(var(--u)*80);height:calc(var(--u)*37);display:grid;grid-template:repeat(3,1fr)/repeat(3,1fr);gap:calc(var(--u)*1.3);perspective:calc(var(--u)*120)}
.wd-card{position:relative;min-height:0;padding:0;border:0;color:#2c0b10;background:none;transform-style:preserve-3d;transition:transform .16s}
.wd-front,.wd-back{position:absolute;inset:0;display:grid;place-items:center;font:800 calc(var(--u)*5)/1 var(--sign);padding-top:.12em;border-radius:calc(var(--u)*.7);backface-visibility:hidden;transition:transform .4s;box-shadow:0 calc(var(--u)*.6) calc(var(--u)*1.4) #000a}
.wd-front{background:linear-gradient(150deg,#fffdf6,#efe2c9)}.wd-front.is-long{font-size:calc(var(--u)*4)}
.wd-back{color:#ffe3b0;background:radial-gradient(circle,#3d0d17 0 calc(var(--u)*3.6),#0000 calc(var(--u)*3.7)),repeating-linear-gradient(45deg,#e7b56a4d 0 calc(var(--u)*.14),#0000 calc(var(--u)*.16) calc(var(--u)*1.2)),repeating-linear-gradient(-45deg,#e7b56a4d 0 calc(var(--u)*.14),#0000 calc(var(--u)*.16) calc(var(--u)*1.2)),linear-gradient(150deg,#a02a3e,#641422);box-shadow:inset 0 0 0 calc(var(--u)*.7) #7d1a2b,inset 0 0 0 calc(var(--u)*.85) #e7b56a,0 calc(var(--u)*.6) calc(var(--u)*1.4) #000a;transform:rotateX(180deg)}
.is-hidden .wd-card:not(.is-open) .wd-front{transform:rotateX(180deg)}.is-hidden .wd-card:not(.is-open) .wd-back{transform:none}
.wd-card:hover:not(:disabled){background:none;transform:translateY(calc(var(--u)*-.4))}.wd-card.active,.wd-card.active:hover:not(:disabled){background:none}.wd-card.active:not(.is-open){transform:translateY(calc(var(--u)*-.8))}.wd-card.active:not(.is-open) .wd-back{color:#2c0b10;background:linear-gradient(150deg,#fff0c9,#f3c36b);box-shadow:0 0 0 calc(var(--u)*.3) #fff,0 calc(var(--u)*1) calc(var(--u)*2) #000c}
.wd-card.is-right .wd-front{color:#fff;background:linear-gradient(150deg,#2f9b62,#17653b)}.wd-card.is-wrong .wd-front{color:#fff;background:linear-gradient(150deg,#cf4433,#8e2016)}
.wd-side{position:absolute;right:0;top:calc(var(--u)*-.6);width:calc(var(--u)*17);font-size:calc(var(--u)*2);line-height:1.35}
.wd-side b{display:block;padding-top:.08em;font:800 calc(var(--u)*14)/1 var(--sign);letter-spacing:-.04em;color:var(--key)}.wd-side b.is-last{color:#ff8b78}
@media(max-width:700px){#stage .play .wd-cards{grid-auto-rows:92px;grid-template-rows:none;gap:8px}.wd-front,.wd-back{font-size:24px}.wd-front.is-long{font-size:19px}#stage .play .wd-side{display:flex;align-items:center;gap:12px;font-size:17px}.wd-side b{font-size:52px}}
`);
const wdCards=hidden=>`<div class="wd-cards" role="group" aria-label="낱말 카드 아홉 장">${r.options.map((w,i)=>{
  const inner=`<span class="wd-front${w.length>7?' is-long':''}">${escapeText(w)}</span><span class="wd-back">${i+1}</span>`;
  return hidden?`<button class="wd-card" data-pick="${i}" aria-label="${i+1}번 카드">${inner}</button>`:`<div class="wd-card">${inner}</div>`;}).join('')}</div>`;
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.wd-cards','낱말과 <mark>카드의 자리</mark>를 함께 외우세요'],
    ['.wd-side','<mark>15초</mark>가 지나면 카드가 모두 뒤집힙니다'],
    ['.wd-cards','그다음 문제가 나오면, 알맞은 낱말이 있던 <mark>카드 세 장</mark>을 고르세요'],
  ],
  demo(){start();clearInterval(timer);},
  mat:'paper',
  prop:()=>art(260,180,'<defs><linearGradient id="wdp" x2="1" y2="1"><stop stop-color="#a02a3e"/><stop offset="1" stop-color="#5a101d"/></linearGradient><pattern id="wdq" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0h12v12H0z" fill="none" stroke="#e7b56a" stroke-opacity=".5"/></pattern></defs>'+[[74,-13,0],[186,13,0],[130,0,1]].map(([x,t,up])=>`<g transform="translate(${x} ${up?86:98}) rotate(${t})"><path d="M-46-66h92v138h-92z" fill="#000" opacity=".45" transform="translate(3 6)"/><rect x="-46" y="-66" width="92" height="138" rx="8" fill="${up?'#fbf5e6':'url(#wdp)'}"/>${up?'<text y="14" text-anchor="middle" style="font:800 27px var(--sign)" fill="#2c0b10">word</text>':'<rect x="-38" y="-58" width="76" height="122" rx="4" fill="url(#wdq)" stroke="#e7b56a" stroke-width="2"/>'}</g>`).join('')),
  study(){ return playfield('wd',{ask:'카드 아홉 장의 <mark>자리</mark>를 외우세요',tip:'시간이 다 되면 카드가 뒤집히고 문제가 나옵니다',go:goButton('다 외웠어요','skip')},`${wdCards(false)}<div class="wd-side"><b id="wd-time" role="timer"></b>초 뒤에<br>뒤집힙니다</div>`); },
  tick(left){
    const el=$('wd-time');el.textContent=left;el.classList.toggle('is-last',left<=5);
    if(left<=5)sound((noise,tone)=>tone(0,.07,'square',left%2?880:660,left%2?880:660,.05));
  },
  view(){
    // 앞면으로 그린 뒤 뒤집습니다
    after(40,()=>{const wd=stage.querySelector('.wd');if(!wd)return;wd.classList.add('is-hidden');sound(noise=>{noise(0,.12,'highpass',1500,3800,.2);noise(.1,.1,'highpass',1500,3800,.14);});});
    return playfield('wd',{ask:escapeText(r.prompt),go:goButton('세 장 공개하기','commit','카드 세 장을 골라 주세요')},`${wdCards(true)}<div class="wd-side"><b id="wd-left"></b><span id="wd-word"></span></div>`);
  },
  sync(last){
    $('wd-left').textContent=3-picks.length;$('wd-word').innerHTML=picks.length===3?'이제 공개하세요':'장 더<br>고르세요';
    tell(picks.length===3?'자리가 맞는지 한 번 더 떠올려 보세요':'카드를 다시 누르면 고른 것이 풀립니다');
    if(last!==undefined)sound((noise,tone)=>{noise(0,.09,'highpass',1800,3600,.12);if(has(last))tone(.02,.14,'sine',520+picks.length*130,520+picks.length*130,.1);});
  },
  play(gain,done){
    const cards=[...stage.querySelectorAll('[data-pick]')], order=[...picks].sort((a,b)=>a-b);
    tell('고른 카드부터 엽니다');
    sound((noise,tone)=>{order.forEach((i,k)=>{noise(.2+k*.45,.1,'highpass',1500,3800,.2);r.answer.includes(i)?tone(.3+k*.45,.4,'sine',1047+k*180,1047+k*180,.15):tone(.3+k*.45,.25,'square',150,110,.08);});if(gain>=10)chime(tone,1.7);});
    order.forEach((i,k)=>after(200+k*450,()=>cards[i].classList.add('is-open',r.answer.includes(i)?'is-right':'is-wrong')));
    after(1600,()=>{cards.forEach((c,i)=>{if(!picks.includes(i)){c.classList.add('is-open');if(r.answer.includes(i))c.classList.add('is-right');}c.setAttribute('aria-label',r.options[i]);});tell('초록 카드 세 장이 정답입니다');});
    after(2400,done);
  },
};
