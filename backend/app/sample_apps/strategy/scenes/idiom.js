// 네 글자 해결사: 옻칠한 검은 상 위의 한지 네 장. 두 사람의 말을 읽고 아래 글자 가운데 넷을 골라 차례로 찍으면, 맞은 글자는 붉은 인주로 남습니다.
css(`
:root{--bg:#080303;--light:#6a150c;--lx:70%;--ly:34%;--key:#e8bd6a;--field:#170706;--strip:#170706;--go:#c92a1a;--go-ink:#fff;--pick:#e8bd6a;--pick-ink:#2a0c04}
/* 옻칠한 검은 상 위의 한지 네 장과 붉은 인주 */
.im::before{content:"";position:absolute;inset:-60vh -50vw;z-index:-2;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' fill='none' stroke='%23e8bd6a' stroke-opacity='.07' stroke-width='2'%3E%3Cpath d='M0 60h36V36h48v48H60V60M60 0v12h48v48M120 60h-12v48H60v12M12 120v-12h24V84H12V12h24V0'/%3E%3C/svg%3E") 50% 50%/calc(var(--u)*9)}
.im-say{position:absolute;left:0;top:0;width:calc(var(--u)*42);height:calc(var(--u)*21);display:grid;align-content:space-evenly}
.im-say p{display:grid;grid-template-columns:calc(var(--u)*3.6) minmax(0,1fr);font-size:calc(var(--u)*2.35);line-height:1.5}.im-say b{font:700 1em/1.5 var(--myung);color:var(--key)}
.im-say u{text-decoration:none;padding:0 .15em;border-bottom:2px solid var(--key);letter-spacing:.1em;color:var(--key);font-weight:800}
.im-sheet{position:absolute;right:0;top:calc(var(--u)*.6);width:calc(var(--u)*54);height:calc(var(--u)*19.4);display:grid;grid-template-columns:repeat(4,1fr);gap:calc(var(--u)*1)}
.im-slot{display:grid;grid-template-rows:minmax(0,1fr) calc(var(--u)*4);place-items:center;min-height:0;padding:0;border:0;color:#1a0f08}
.im-slot.is-set,.im-slot.is-set:hover:not(:disabled){background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='a'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.02 .2' numOctaves='3' seed='9'/%3E%3CfeColorMatrix values='0 0 0 0 .45 0 0 0 0 .3 0 0 0 0 .12 0 0 0 .5 -.16'/%3E%3C/filter%3E%3Cpath filter='url(%23a)' d='M0 0h300v300H0z'/%3E%3C/svg%3E"),radial-gradient(ellipse at 40% 30%,#fffaf0,#ead9b8);box-shadow:0 calc(var(--u)*.7) calc(var(--u)*1.6) #000b,0 0 calc(var(--u)*3) #ffce8526}
.im-slot:not(.is-set){color:#fff;background:#0006;box-shadow:inset 0 0 0 1px #e8bd6a66}.im-slot.is-next{box-shadow:inset 0 0 0 calc(var(--u)*.35) var(--key),0 0 calc(var(--u)*2) #e8bd6a4d}
.im-slot b{font:700 calc(var(--u)*10.4)/1 var(--myung)}.im-slot small{font-size:calc(var(--u)*2);font-weight:600}.im-slot i{grid-row:1/3;padding-top:.12em;font:800 calc(var(--u)*3.4)/1 var(--sign);color:#e8bd6a99}
.im-slot.is-good b{color:#c0200f}.im-slot.is-bad{filter:brightness(.55) saturate(.4)}.im-slot.is-bad b{opacity:.55}
.im-tray{position:absolute;left:0;right:0;top:calc(var(--u)*24);height:calc(var(--u)*12.6);display:grid;grid-template-columns:repeat(8,1fr);gap:calc(var(--u)*.8)}
.im-tile{display:grid;align-content:center;justify-items:center;min-height:0;padding:0;border:0;color:var(--key);background:linear-gradient(150deg,#3a1a14,#140806 50%,#090303);box-shadow:inset 0 0 0 1px #e8bd6a80,inset 0 calc(var(--u)*.2) 0 #ffffff1f,0 calc(var(--u)*.6) calc(var(--u)*1.2) #000b;transition:transform .15s}
.im-tile b{font:700 calc(var(--u)*5.8)/1.2 var(--myung)}.im-tile small{font-size:calc(var(--u)*1.75);color:var(--ink)}.im-tile small:empty{display:none}.im-tile:hover:not(:disabled){background:linear-gradient(150deg,#6b2a1c,#2c100b);transform:translateY(calc(var(--u)*-.4))}.im-tile.is-used{opacity:.22}
@media(max-width:700px){.im-say p{font-size:18px;grid-template-columns:28px 1fr;margin-bottom:8px}#stage .play .im-sheet{height:132px;gap:6px}.im-slot{grid-template-rows:1fr 34px}.im-slot b{font-size:50px}.im-slot small{font-size:15px}#stage .play .im-tray{grid-template-columns:repeat(4,1fr);grid-auto-rows:92px;gap:8px}.im-tile b{font-size:36px}.im-tile small{font-size:15px}}
`);
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.im-say','두 사람의 <mark>대화</mark>를 읽고, 빈칸에 어울리는 사자성어를 떠올리세요'],
    ['.im-tray','뜻과 음을 보고 <mark>도장 네 개</mark>를 순서대로 고르세요'],
    ['.im-sheet','고른 도장이 <mark>여기</mark>에 놓입니다. 누르면 다시 빠집니다'],
  ],
  mat:'paper',
  prop:()=>art(240,180,'<defs><radialGradient id="imp" cx=".4" cy=".3" r=".9"><stop stop-color="#fffaf0"/><stop offset="1" stop-color="#e2cda4"/></radialGradient></defs><path d="M34 4H206V176H34Z" fill="url(#imp)"/><path d="M58 28H182V152H58Z" fill="#c0200f"/><path d="M68 38H172V142H68ZM120 38V142M68 90H172" fill="none" stroke="#fbeed2" stroke-width="5"/><g style="font:700 40px var(--myung)" fill="#fbeed2" text-anchor="middle"><text x="146" y="79">四</text><text x="146" y="131">字</text><text x="94" y="79">成</text><text x="94" y="131">語</text></g>'),
  view(){
    const [ask,reply]=q.talk;
    return playfield('im',{ask:'이 상황에 꼭 맞는 <mark>네 글자</mark>를 순서대로 고르세요',go:(round>=HIDE?'<button id="im-peek">음과 뜻 보기 (2점 깎임)</button>':'')+goButton('도장 찍기','commit','네 글자를 골라 주세요')},
      `<div class="im-say"><p><b>가</b><span>${ask}</span></p><p><b>나</b><span>${reply.replace('____','<u id="im-blank">○○○○</u>')}</span></p></div>
      <div class="im-sheet" id="im-scroll">${[0,1,2,3].map(k=>`<button class="im-slot" data-undo="${k}"></button>`).join('')}</div>
      <div class="im-tray" role="group" aria-label="한자">${tiles.map((c,i)=>`<button class="im-tile" data-pick="${i}"><b>${c[0]}</b><small></small></button>`).join('')}</div>`);
  },
  sync(kind){
    const open=round<HIDE||peeked;
    stage.querySelectorAll('[data-pick]').forEach((b,i)=>{b.classList.toggle('is-used',picks.includes(i));b.querySelector('small').textContent=open?tiles[i][1]+' '+tiles[i][2]:'';b.setAttribute('aria-label',open?tiles[i].join(' '):tiles[i][0]);});
    stage.querySelectorAll('[data-undo]').forEach((b,k)=>{
      const c=tiles[picks[k]];
      b.className='im-slot'+(c?' is-set':k===picks.length?' is-next':'');b.disabled=!c;
      b.innerHTML=c?`<b>${c[0]}</b><small>${open?c[1]+' '+c[2]:''}</small>`:`<i>${k+1}</i>`;b.setAttribute('aria-label',c?c[0]+' 빼기':k+1+'번째 자리');});
    $('commit').disabled=picks.length<4;
    tell(picks.length===4?'네 글자를 이어 읽어 보고 찍으세요':picks.length?'잘못 놓은 글자는 누르면 빠집니다':open?'글자 아래에 뜻과 음이 적혀 있습니다':'이번에는 음과 뜻이 가려져 있습니다');
    bind('pick',pickTile); bind('undo',undo); on('commit',stamp);
    if($('im-peek')){$('im-peek').disabled=peeked;on('im-peek',()=>{peeked=true;this.sync('peek');});}
    if(kind)sound((noise,tone)=>{noise(0,.05,'bandpass',kind==='undo'?700:1300,600,.35);tone(.01,.08,'triangle',kind==='undo'?200:330,180,.2);});
  },
  play(right,ok,done){
    const slots=[...stage.querySelectorAll('.im-slot')], found=()=>{$('im-blank').textContent=sounds(q);};
    // 한 글자씩 눌러 찍습니다
    sound((noise,tone)=>{slots.forEach((_,k)=>{noise(k*.22,.12,'lowpass',500,140,.8);tone(k*.22,.1,'sine',150,70,.45);});ok?chime(tone,1.05):buzz(tone,1.05);});
    slots.forEach((b,k)=>after(k*220,()=>{b.classList.add(right[k]?'is-good':'is-bad');if(!calm)b.animate([{transform:'scale(1.12)'},{transform:'none'}],{duration:140});}));
    if(ok)after(1000,found);
    after(ok?1700:1500,()=>{if(!ok&&tries===1){picks=q.chars.map(c=>tiles.indexOf(c));peeked=true;this.sync();freeze();found();}done();});
  },
  retry(){ stage.querySelectorAll('button').forEach(b=>b.disabled=false); this.sync(); },
};
