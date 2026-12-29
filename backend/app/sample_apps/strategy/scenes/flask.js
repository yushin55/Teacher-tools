// 기울어진 플라스크: 한밤의 오래된 실험실. 흰 타일 벽 앞 나무 실험대 위에서 반응이 평형을 이루고 있습니다. 오른쪽 사기 손잡이 세 개로 조건을 바꾸면 불꽃과 피스톤, 스포이트가 움직이고, 반응을 시작하면 색과 저울이 한쪽으로 기웁니다.
css(`
:root{--bg:#090a09;--light:#4b4a3a;--lx:26%;--ly:34%;--key:#f1d9a0;--strip:#141512;--go:#f1d9a0;--go-ink:#1c1606;--pick:#f1d9a0;--pick-ink:#1c1606}
/* 이가 나간 타일과 실험대 */
.fl-wall{position:absolute;left:-50vw;right:-50vw;top:-60vh;bottom:calc(var(--u)*5.4);z-index:-3;background:radial-gradient(ellipse 38vw 40vh at 34% 72%,#ffe9b34d,#0000),linear-gradient(#0f100d calc(60vh - var(--u)*2.4),#0f100d00 calc(60vh + var(--u)*22)),repeating-linear-gradient(#0000 0 calc(var(--u)*4.6),#1b1c19 calc(var(--u)*4.6) calc(var(--u)*4.8)),repeating-linear-gradient(90deg,#0000 0 calc(var(--u)*4.6),#1b1c19 calc(var(--u)*4.6) calc(var(--u)*4.8)),#8b8c80}
.fl-bench{position:absolute;left:-50vw;right:-50vw;bottom:-40vh;height:calc(40vh + var(--u)*5.6);z-index:-2;background:linear-gradient(#a8743c 0 calc(var(--u)*.5),#3c2410 calc(var(--u)*.5) calc(var(--u)*.8),#5e3a1b calc(var(--u)*.8),#2a190b)}
/* 놋쇠 명판: 반응식과 열 */
.fl-plate{position:absolute;left:0;right:0;top:calc(var(--u)*-.8);height:calc(var(--u)*7);display:flex;align-items:center;justify-content:space-between;gap:calc(var(--u)*2);padding:0 calc(var(--u)*2.6);color:#241a06;background:linear-gradient(#e4c47c,#b48c42 60%,#c9a155);box-shadow:0 calc(var(--u)*.5) calc(var(--u)*1.2) #000a,inset 0 1px #fff3cf}
.fl-eq{font:600 calc(var(--u)*3.4)/1.1 var(--math);white-space:nowrap}.fl-eq b{padding:0 .35em;font-weight:600;color:#7a2413}
.fl-plate p{font-size:calc(var(--u)*1.9);font-weight:700;line-height:1.36;text-align:right;white-space:nowrap}
/* 그릇 */
.fl-set{position:absolute;left:0;top:calc(var(--u)*7);width:calc(var(--u)*45);height:calc(var(--u)*30.6);overflow:visible}.fl-set text{font:700 1.5px var(--sans);fill:#241a06}
#fl-piston,#fl-needle,#fl-drop{transition:transform .7s cubic-bezier(.4,0,.3,1)}#fl-drop{transform:translateY(-5px);opacity:0;transition:transform .5s,opacity .3s}#fl-drop.is-in{transform:translateY(-1.500px);opacity:1}#fl-hot,#fl-cold{opacity:0;transition:opacity .4s}.fl-set.is-hot #fl-hot,.fl-set.is-cold #fl-cold{opacity:1}
#fl-needle{transform-origin:22.5px 27.600px}.fl-tint{transition:fill 1.300s,fill-opacity 1.300s}.fl-dot{transition:fill .5s}
/* 손잡이 판 */
.fl-knobs{position:absolute;left:calc(var(--u)*49);right:0;top:calc(var(--u)*7.6);bottom:calc(var(--u)*.2);display:grid;grid-auto-rows:minmax(0,1fr);gap:calc(var(--u)*1.1)}
.fl-knob{display:grid;grid-template-rows:auto minmax(0,1fr);gap:calc(var(--u)*.6);padding:calc(var(--u)*.8) calc(var(--u)*1.2) calc(var(--u)*1.1);background:linear-gradient(#26241f,#191815);box-shadow:inset 0 1px #ffffff26,0 calc(var(--u)*.5) calc(var(--u)*1) #0008}
.fl-knob p{font-size:calc(var(--u)*2.1);font-weight:700;line-height:1.25;color:#f1e7cd}.fl-knob p b{font-family:var(--math);font-size:1.1em}
.fl-knob div{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:calc(var(--u)*.8)}
.fl-knob button{min-height:0;padding:0;border:0;font-size:calc(var(--u)*1.95);font-weight:700;color:#e9e4d4;background:linear-gradient(#4b4a43,#34332e);box-shadow:inset 0 1px #ffffff2e,0 calc(var(--u)*.28) 0 #0b0b09}.fl-knob button:hover:not(:disabled){background:linear-gradient(#5c5b52,#403f38)}
.fl-knob button.active,.fl-knob button.active:hover:not(:disabled){color:#1c1606;background:linear-gradient(#fffdf3,#dfd4b4);box-shadow:inset 0 1px #fff,0 calc(var(--u)*.05) 0 #0b0b09;transform:translateY(calc(var(--u)*.22))}.fl-knob button.is-off{box-shadow:inset 0 0 0 calc(var(--u)*.3) #c8402d}
@media(max-width:700px){#stage .play :is(.fl-wall,.fl-bench){display:none}#stage .play .fl-plate{display:grid;justify-content:stretch;gap:6px;padding:14px 16px}.fl-eq{font-size:26px;white-space:normal}.fl-plate p{font-size:17px;text-align:left;white-space:normal}#stage .play .fl-set{height:auto;background:#5d5e55}#stage .play .fl-knobs{grid-auto-rows:auto;gap:10px}.fl-knob{gap:8px;padding:12px}.fl-knob p{font-size:18px}.fl-knob div{gap:8px}.fl-knob button{min-height:52px;font-size:17px}.fl-set text{font-size:1.800px}}
`);
const flMix=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.fl-plate','지금 평형을 이룬 반응입니다. 정반응이 <mark>열을 내놓는지 흡수하는지</mark> 확인하세요'],
    ['.fl-knobs','조건 세 가지를 어떻게 바꿀지 정합니다. 바꿔도 평형이 그대로인 것은 <mark>소용없다</mark>를 고릅니다'],
    ['.fl-set','반응은 <mark>바꾼 조건을 줄이는 쪽</mark>으로 움직입니다. 저울 바늘이 어느 쪽으로 기울지 떠올려 보세요'],
  ],
  mat:'chalk',
  prop:()=>art(280,190,'<rect width="280" height="190" fill="#4a4b43"/><path d="M0 47h280M0 95h280M0 143h280M56 0v190M112 0v190M168 0v190M224 0v190" stroke="#2b2c27" stroke-width="3"/><path d="M0 166h280v24H0z" fill="#7a4d24"/><g transform="rotate(9 140 110)"><path d="M126 20h28v50q44 16 44 54 0 40-58 40t-58-40q0-38 44-54z" fill="#eef4f0" fill-opacity=".25" stroke="#eef4f0" stroke-width="5"/><path d="M86 112q54 -16 108 4 2 44-54 44t-54-48z" fill="#a4501c"/><path d="M120 20h40" stroke="#eef4f0" stroke-width="7" stroke-linecap="round"/></g>'),
  view(){
    const vol=rx.knobs.includes('vol')||rx.gas;
    const dots=Array.from({length:22},(_,i)=>{const a=scatter(i)*6.283,d=Math.sqrt(scatter(i+50));return [22.5+(vol?(scatter(i)-.5)*10.4:Math.cos(a)*d*6.200),vol?10.6+scatter(i+80)*8:14.400+Math.sin(a)*d*4.200];});
    const glass=vol
      ?`<rect x="16.200" y="3" width="12.600" height="17" fill="#f4fbf7" fill-opacity=".1"/><rect class="fl-tint" id="fl-fill" x="16.500" y="8.400" width="12" height="11.300" fill="${flMix(...rx.tint,.5)}" fill-opacity=".72"/>`
      :`<path class="fl-tint" id="fl-fill" d="M14.600 13.200q7.900-1.300 15.800 0 1.600 6.700-7.900 6.700t-7.900-6.700z" fill="${flMix(...rx.tint,.5)}" fill-opacity=".92"/>`;
    const shell=vol
      ?`<g id="fl-piston"><rect x="16.500" y="7" width="12" height="1.500" fill="#33383a"/><rect x="16.500" y="7" width="12" height=".4" fill="#8a9496"/><rect x="21.700" y="2.900" width="1.600" height="4.200" fill="#aab3b4"/><rect x="19.200" y="2.200" width="6.600" height="1" fill="#7d4a20"/></g><path d="M16.200 2.600V20h12.600V2.600" fill="none" stroke="#eef6f2" stroke-width=".5" stroke-linejoin="round"/><path d="M17.500 5v13.500" stroke="#fff" stroke-opacity=".5" stroke-width=".45"/><path d="M27 ${[6,8.500,11,13.500,16].join('h1.500M27 ')}h1.500" stroke="#eef6f2" stroke-width=".14"/>`
      :`<path d="M20.300 1.500h4.400v7.200q6.900 2 6.900 7.100 0 4.500-9.100 4.500t-9.100-4.500q0-5.100 6.900-7.100z" fill="#f4fbf7" fill-opacity=".12" stroke="#eef6f2" stroke-width=".5" stroke-linejoin="round"/><path d="M19.600 1.500h5.800" stroke="#eef6f2" stroke-width=".8" stroke-linecap="round"/><path d="M15.300 14.500q.5-3.300 3.800-4.700" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width=".5" stroke-linecap="round"/>`;
    return playfield('fl',{ask:`평형을 <mark>${rx.to==='left'?'왼쪽':'오른쪽'}</mark>으로 옮기려면 조건을 어떻게 바꿀까요?`,go:goButton('반응 시작','commit','손잡이 세 개를 정해 주세요'),
      tip:['조건을 바꾸면 반응은 그 변화를 줄이는 쪽으로 움직입니다','넣으면 없애는 쪽으로, 빼면 다시 만드는 쪽으로 움직입니다','부피를 줄이면 압력이 높아집니다. 기체의 계수를 세어 보세요','반응 전과 후의 기체 계수를 꼭 비교해 보세요','고체의 양은 평형에 어떤 영향을 줄까요?'][round]},
      `<div class="fl-wall" aria-hidden="true"></div><div class="fl-bench" aria-hidden="true"></div>
      <div class="fl-plate"><div class="fl-eq">${rx.left}<b>⇌</b>${rx.right}</div><p>정반응(→)은 열을 ${rx.exo?'내놓습니다 · 발열':'흡수합니다 · 흡열'}<br>많이 얻고 싶은 것: ${rx.want}</p></div>
      <svg class="fl-set" id="fl-set" viewBox="0 0 45 30.600" aria-hidden="true">
        <path d="M4 25.500V1h1v24.500zM5 6.500h${vol?11:15.500}v.9H5z" fill="#6d7678"/><path d="M1 25.500h9v1H1z" fill="#3f4648"/>
        ${glass}${dots.map(([x,y],i)=>`<circle class="fl-dot" cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r=".52" fill="${rx.tint[i%2]}" stroke="#0007" stroke-width=".12"/>`).join('')}${shell}
        <g id="fl-hot"><path d="M19 22.700q-1.500-1.600 0-3.200.1 1.100.9 1.300 0-1.700 1.400-2.600-.2 1.700.8 2.300.6-.8.4-1.700 1.700 1.300 1.500 2.700.8-.2 1-1.200 1.100 1.300 0 2.400z" fill="#ff8a2b" transform="translate(-5 -4.600) scale(1.200)"/></g>
        <g id="fl-cold"><path d="M13.500 20.300h18l-1.200 2.500H14.700z" fill="#bfe3ee"/><path d="M15 20.500l1.500-1 1.600 1.200 1.700-1.300 1.500 1.200 1.700-1.200 1.500 1.200 1.700-1.200 1.500 1.100 1.600-.9" fill="none" stroke="#fff" stroke-width=".4"/></g>
        <path d="M14 20.200h17v.8H14zM15.500 21v1.700h-1V21zM30.500 21v1.700h-1V21z" fill="#4e5759"/>
        <g id="fl-drop"><path d="M${vol?31.5:35} 5.500q0-2 1.300-2t1.300 2v1.800h-2.600z" fill="#a33a24"/><path d="M${vol?31.7:35.2} 7.300h2.200v6l-.7 3h-.8l-.7-3z" fill="#eef6f2" fill-opacity=".5" stroke="#eef6f2" stroke-width=".2"/></g>
        <rect x="6" y="23" width="33" height="6.600" fill="#c9a155"/><rect x="6" y="23" width="33" height=".35" fill="#fff0c4"/><path d="M12 24.800h21" stroke="#241a06" stroke-width=".16"/>${[-3,-2,-1,0,1,2,3].map(k=>`<path d="M${22.5+k*3.400} 24.200v${k?.9:1.500}" stroke="#241a06" stroke-width="${k?.16:.3}"/>`).join('')}
        <path id="fl-needle" d="M22.500 24.200l.55 3.400h-1.100z" fill="#a3231a"/><circle cx="22.500" cy="27.600" r=".7" fill="#241a06"/><text x="7" y="28.500">← ${rx.names[0].length>10?'왼쪽 물질':rx.names[0]}</text><text x="38" y="28.500" text-anchor="end">${rx.names[1].length>10?'오른쪽 물질':rx.names[1]} →</text>
      </svg>
      <div class="fl-knobs">${rx.knobs.map((k,i)=>`<div class="fl-knob" role="group" aria-label="${knobName(k)}"><p>${knobName(k)}</p><div>${knobOptions(k).map((v,j)=>`<button data-turn="${i*3+j}" aria-pressed="false">${v}</button>`).join('')}</div></div>`).join('')}</div>`);
  },
  sync(click){
    const box=$('fl-set'), pick=k=>turns[rx.knobs.indexOf(k)];
    stage.querySelectorAll('[data-turn]').forEach(b=>{const id=Number(b.dataset.turn),on=turns[Math.floor(id/3)]===knobOptions(rx.knobs[Math.floor(id/3)])[id%3];b.classList.toggle('active',on);b.setAttribute('aria-pressed',on);});
    box.classList.toggle('is-hot',pick('temp')==='올린다'); box.classList.toggle('is-cold',pick('temp')==='내린다');
    if($('fl-piston'))$('fl-piston').style.transform='translateY('+({늘린다:-2.600,줄인다:3.600}[pick('vol')]||0)+'px)';
    this.level({늘린다:-2.600,줄인다:3.600}[pick('vol')]||0);
    $('fl-drop').classList.toggle('is-in',rx.knobs.some((k,i)=>k.add&&turns[i]&&turns[i]!==NONE));
    bind('turn',id=>{const i=Math.floor(id/3),v=knobOptions(rx.knobs[i])[id%3];turns[i]=turns[i]===v?'':v;this.sync(v);});
    $('commit').disabled=turns.includes(''); on('commit',react);
    if(click)sound((noise,tone)=>{noise(0,.05,'lowpass',1500,600,.4);if(click==='올린다')noise(.05,.5,'bandpass',500,900,.2);else if(click==='내린다')[0,.07,.15].forEach(d=>tone(.05+d,.1,'sine',2300-d*2000,2000,.07));else if(click==='늘린다'||click==='줄인다')noise(.04,.3,'bandpass',click==='늘린다'?500:1100,click==='늘린다'?1100:500,.18);else if(click!==NONE)tone(.06,.14,'sine',620,980,.12);});
  },
  // 피스톤이 움직이면 기체가 찬 자리도 함께 늘고 줍니다
  level(by){
    const fill=$('fl-fill'); if(!$('fl-piston'))return;
    fill.setAttribute('y',8.400+by); fill.setAttribute('height',11.300-by);
    stage.querySelectorAll('.fl-dot').forEach((d,i)=>d.setAttribute('cy',(9.200+by+scatter(i+80)*(9.800-by)).toFixed(2)));
  },
  // 바꾼 조건대로 평형이 움직입니다. k 는 오른쪽 물질의 비율, 0.5 가 처음입니다
  lean(k){
    $('fl-fill').setAttribute('fill',flMix(...rx.tint,k));
    stage.querySelectorAll('.fl-dot').forEach((d,i)=>d.setAttribute('fill',rx.tint[(i*7%22+.5)/22<k?1:0]));
    $('fl-needle').style.transform='rotate('+(k-.5)*150+'deg)';
  },
  play(ok,last,done){
    const push=ok.reduce((n,x,i)=>{const truth=answerFor(rx,rx.knobs[i]);return truth===NONE||turns[i]===NONE?n:n+(x?1:-1);},0), all=ok.every(Boolean), way=rx.to==='right'?1:-1;
    tell('조건을 바꾸고 새 평형을 기다립니다');
    sound((noise,tone)=>{for(let k=0;k<16;k++)tone(.1+k*.1+scatter(k)*.06,.07,'sine',300+scatter(k+9)*500,600+scatter(k)*600,.09);noise(0,1.700,'lowpass',400,700,.16);all?chime(tone,1.900):buzz(tone,1.900);});
    after(250,()=>this.lean(.5+way*(all?.36:Math.max(-.3,Math.min(.24,push*.12)))));
    after(2000,()=>{
      if(last&&!all){ // 옳은 조건으로 되돌려 보여 줍니다
        stage.querySelectorAll('[data-turn]').forEach(b=>{const id=Number(b.dataset.turn),i=Math.floor(id/3),v=knobOptions(rx.knobs[i])[id%3];b.classList.toggle('is-off',v===turns[i]&&!ok[i]);b.classList.toggle('is-true',v===answerFor(rx,rx.knobs[i]));});
        this.lean(.5+way*.36);
      }
      tell(all?'저울이 원하는 쪽으로 기울었습니다':last?'알맞은 조건이면 저울이 이쪽으로 기웁니다':'저울이 원하는 만큼 기울지 않았습니다');
    });
    after(last&&!all?3300:2500,done);
  },
  retry(){ this.lean(.5); stage.querySelectorAll('button').forEach(b=>b.disabled=false); this.sync(); tell('손잡이마다 따로 생각해 보세요. 이것 하나만 바꾸면 어느 쪽으로 움직일까요?'); },
};
