// 소리 교환국: 밤 근무 중인 옛 전화 교환대. 검은 판에 구멍 여덟 개가 있고, 책상에서 코드를 뽑아 올려 규칙마다 꽂으면 불이 켜지며 글자가 소리로 바뀝니다.
css(`
:root{--bg:#090504;--light:#6a4a24;--lx:50%;--ly:20%;--key:#ffc562;--strip:#1b120b;--go:#c2362b;--go-ink:#fff;--pick:#ffc562;--pick-ink:#1c1207}
/* 호두나무 몸통, 검은 판, 상아색 이름표. 화면 양옆 끝까지 교환대가 이어집니다 */
.cd-body{position:absolute;left:-50vw;right:-50vw;top:calc(var(--u)*-1.4);bottom:calc(var(--u)*-1.6);z-index:-2;background:linear-gradient(#0009,#0000 12% 60%,#000a),url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='900' height='300'%3E%3Cfilter id='w'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.006 .14' numOctaves='4' seed='9'/%3E%3CfeColorMatrix values='0 0 0 0 .1 0 0 0 0 .04 0 0 0 0 .015 0 0 0 1.4 -.45'/%3E%3C/filter%3E%3Cpath filter='url(%23w)' d='M0 0h900v300H0z'/%3E%3C/svg%3E") 0 0/900px 300px,linear-gradient(#5c3519,#432310 70%,#2c1609)}
.cd-face{position:absolute;left:calc(var(--u)*-1.6);right:calc(var(--u)*-1.6);top:calc(var(--u)*9.8);height:calc(var(--u)*18.2);z-index:-1;border:calc(var(--u)*.28) solid;border-color:#d9b36a #8a6128 #5e3f17 #a67c3a;background:repeating-linear-gradient(90deg,#0000 0 calc(var(--u)*12.500 - 1px),#000 calc(var(--u)*12.500 - 1px) calc(var(--u)*12.500),#ffffff12 calc(var(--u)*12.500) calc(var(--u)*12.500 + 1px)) calc(var(--u)*1.32) 0,linear-gradient(#1d1b19,#100f0e);box-shadow:inset 0 calc(var(--u)*1) calc(var(--u)*2) #000}
.cd-desk{position:absolute;left:-50vw;right:-50vw;top:calc(var(--u)*30);bottom:calc(var(--u)*-1.6);z-index:-1;background:linear-gradient(#e0a86255,#0000 calc(var(--u)*.3)),linear-gradient(#6b3f1e,#3a1e0c);box-shadow:0 calc(var(--u)*-1) calc(var(--u)*1.6) #000a}
/* 위: 왼쪽 놋쇠 틀에 꽂힌 말 카드, 오른쪽 수화기에서 들리는 소리 */
.cd-top{position:absolute;inset:0 0 auto;height:calc(var(--u)*8.6);display:grid;grid-template-columns:calc(var(--u)*25) minmax(0,1fr) auto;align-items:center;gap:calc(var(--u)*2)}
.cd-word{position:relative;height:calc(var(--u)*8.2);display:grid;place-items:center;padding-top:calc(var(--u)*1.5);border:calc(var(--u)*.45) solid;border-color:#e4c280 #94692c #6b4a1c #b98d47;background:linear-gradient(100deg,#f6ecd2,#e6d5ab);color:#20150a;font:700 calc(var(--u)*4.7)/1 var(--myung);letter-spacing:.02em;box-shadow:0 calc(var(--u)*.5) calc(var(--u)*1.2) #000a}
.cd-word small,.cd-heard small{font:600 calc(var(--u)*1.5)/1 var(--sans);letter-spacing:0}.cd-word small{position:absolute;left:calc(var(--u)*.9);top:calc(var(--u)*.7);color:#6d5432}
.cd-run{display:flex;align-items:center;justify-content:center;gap:calc(var(--u)*1.4);min-width:0;font:700 calc(var(--u)*3)/1 var(--myung);white-space:nowrap}
.cd-run i{width:calc(var(--u)*2.2);height:calc(var(--u)*2.2);border-radius:50%;border:calc(var(--u)*.22) solid #b98d47;background:radial-gradient(circle at 40% 34%,#6b4a2a,#2a1a0e 70%)}.cd-run i.is-on{background:radial-gradient(circle at 42% 36%,#fff7df,#ffc562 52%,#d5862a)}
.cd-run b{color:#ffe3ab;animation:cd-say .3s both}@keyframes cd-say{from{opacity:0;transform:translateY(12px)}}
.cd-heard{display:flex;align-items:center;gap:calc(var(--u)*1.4);font:700 calc(var(--u)*5)/1 var(--myung)}.cd-heard svg{width:calc(var(--u)*8)}.cd-heard small{display:block;margin-bottom:calc(var(--u)*.9);color:#e0cda6}
/* 구멍 한 줄. 이름표 아래에 불, 그 아래에 코드 꽂는 구멍 */
.cd-jacks{position:absolute;left:0;top:calc(var(--u)*10.4);width:100%;height:calc(var(--u)*17);display:grid;grid-template-columns:repeat(8,minmax(0,1fr))}
.cd-jacks button,.cd-jacks button.active,.cd-jacks button.active:hover:not(:disabled){position:relative;display:grid;grid-template-rows:calc(var(--u)*8.8) 1fr;min-height:0;padding:calc(var(--u)*.35) calc(var(--u)*.35) 0;border:0;color:#20150a;background:none}
.cd-jacks span{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(var(--u)*.55);padding:0 calc(var(--u)*.3);background:linear-gradient(#f3e8cc,#ddcba0);font-size:calc(var(--u)*1.42);line-height:1.3;font-weight:600;color:#5b4527;text-wrap:balance;text-align:center}
.cd-jacks span b{font-size:calc(var(--u)*1.95);line-height:1.15;color:#20150a}
.cd-jacks button:hover:not(:disabled) span{background:#fff7e2}
.cd-jacks svg{justify-self:center;align-self:end;width:calc(var(--u)*7.6);height:calc(var(--u)*7.6);margin-bottom:calc(var(--u)*.1)}
.cd-lamp{fill:#3b2a1a}.active .cd-lamp,.is-lit .cd-lamp{fill:#ffc562}.is-lit .cd-lamp{fill:#fff0c8;animation:cd-blink .5s 2}@keyframes cd-blink{50%{fill:#ffb03a}}.is-out .cd-lamp{fill:#e2442f}
.cd-tip{display:none}
/* 코드. 천으로 감싼 줄이라 두 겹으로 그립니다 */
.cd-wires{position:absolute;inset:0;z-index:2;pointer-events:none}.cd-wires svg{width:100%;height:100%}.cd-wires path{fill:none;stroke-linecap:round}.cd-wires [stroke-dasharray],.cd-wires .is-pin{stroke-linecap:butt}.cd-wires .is-new{animation:cd-up .28s cubic-bezier(.2,.8,.3,1) both}@keyframes cd-up{from{opacity:.2;transform:translateY(6px)}}
@media(min-width:701px){#stage:has(.cd) .dock{z-index:13}}
@media(max-width:700px){#stage .play :is(.cd-body,.cd-face,.cd-desk,.cd-wires){display:none}#stage .play .cd-top{grid-template-columns:1fr 1fr;gap:10px 14px}.cd-word{height:92px;font-size:32px}.cd-word small,.cd-heard small{font-size:15px}.cd-word small{left:8px;top:7px}.cd-word{padding-top:16px}.cd-heard{font-size:31px;gap:0}.cd-heard svg{display:none}.cd-run{order:3;grid-column:1/-1;gap:10px;font-size:19px;min-height:28px}.cd-run i{width:20px;height:20px}
#stage .play .cd-jacks{grid-template-columns:1fr 1fr;gap:8px}.cd-jacks button,.cd-jacks button.active,.cd-jacks button.active:hover:not(:disabled){grid-template:none/minmax(0,1fr) 44px;align-items:stretch;min-height:88px;padding:0;background:#141210;border:1px solid #6b4a1c}.cd-jacks span{align-items:flex-start;padding:6px 8px;gap:3px;font-size:14px;text-align:left}.cd-jacks span b{font-size:17px}.cd-jacks svg{width:40px;height:auto;align-self:center}.active .cd-tip{display:block}}
`);
const CD_CORDS=['#c2362b','#d79a2b','#4f8a63'], CD_HOME=[41,50,59];
const cdName=i=>RULES[i][0].replace('음절의 ','음절의<br>').replace('자음군 ','자음군<br>').replace('소리되기','<wbr>소리되기');
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.cd-top','왼쪽은 글자로 <mark>적힌 말</mark>, 오른쪽은 실제로 <mark>들리는 소리</mark>입니다'],
    ['.cd-jacks','소리가 바뀌는 까닭이 된 <mark>규칙</mark>을 찾아 누르면 코드가 꽂힙니다'],
    ['.cd-run','불의 개수만큼 규칙이 필요합니다. 4라운드부터는 <mark>몇 개인지</mark>도 직접 알아내야 합니다'],
  ],
  prop:()=>art(280,190,'<path d="M0 0H280V190H0Z" fill="#4a2812"/><path d="M12 14H268V132H12Z" fill="#141210" stroke="#b98d47" stroke-width="5"/>'+[0,1,2,3,4].map(i=>`<path d="M${24+i*48} 26h40v34h-40z" fill="#eadbb6"/><path d="M${30+i*48} 38h28M${34+i*48} 48h20" stroke="#5b4527" stroke-width="4"/><circle cx="${44+i*48}" cy="74" r="5" fill="${[1,3].includes(i)?'#ffc562':'#3b2a1a'}"/><circle cx="${44+i*48}" cy="102" r="13" fill="#b98d47"/><circle cx="${44+i*48}" cy="102" r="6" fill="#000"/>`).join('')+'<path d="M-10 146H290V200H-10Z" fill="#6b3f1e"/><g fill="none" stroke-width="9" stroke-linecap="round"><path d="M92 104C92 150 128 128 128 176" stroke="#c2362b"/><path d="M188 104C188 156 158 132 158 176" stroke="#d79a2b"/></g><path d="M86 96h12v18h-12zM182 96h12v18h-12z" fill="#eadbb6"/>'),
  view(){
    const told=round<TOLD, n=told?call.path.length:0;
    return playfield('cd',{ask:'이 소리가 나려면 <mark>어떤 규칙</mark>을 거쳐야 할까요?',go:goButton('연결하기','commit','규칙을 골라 주세요'),
      tip:told?'이번 말에는 규칙이 '+n+'개 필요합니다'+(n>1?'. 고르는 차례는 상관없습니다':''):'규칙이 몇 개 필요한지 알 수 없습니다. 받침부터 차례로 소리 내어 보세요'},
      `<div class="cd-body" aria-hidden="true"></div><div class="cd-face" aria-hidden="true"></div><div class="cd-desk" aria-hidden="true"></div>
      <div class="cd-top"><div class="cd-word"><small>적힌 말</small>${call.word}</div><div class="cd-run" id="cd-run" aria-live="polite">${Array.from({length:told?n:CORDS},()=>'<i></i>').join('')}${told?'':'<span style="font:600 .5em var(--sans);color:#e0cda6">1~3개</span>'}</div>
      <div class="cd-heard"><div><small>들리는 소리</small>[${soundOf(call)}]</div>${art(100,100,'<circle cx="50" cy="50" r="48" fill="#b98d47"/><circle cx="50" cy="50" r="41" fill="#15120f"/>'+[[0,1],[12,6],[24,12],[34,18]].map(([r,n])=>Array.from({length:n},(_,i)=>`<circle cx="${(50+r*Math.cos(i*2*Math.PI/n)).toFixed(1)}" cy="${(50+r*Math.sin(i*2*Math.PI/n)).toFixed(1)}" r="2.6" fill="#6d5432"/>`).join('')).join(''))}</div></div>
      <div class="cd-jacks" role="group" aria-label="음운 변동 규칙">${RULES.map((r,i)=>`<button data-jack="${i}" aria-pressed="false"><span><b>${cdName(i)}</b>${r[1].length>12?r[1].replace(' → ',' →<br>'):r[1]}</span>${art(76,76,`<circle class="cd-lamp" cx="38" cy="13" r="7" stroke="#8a6128" stroke-width="3"/><circle cx="38" cy="50" r="19" fill="#b98d47"/><circle cx="38" cy="50" r="19" fill="none" stroke="#f3dca6" stroke-width="2" stroke-dasharray="30 90"/><circle cx="38" cy="50" r="10" fill="#000"/><circle class="cd-tip" cx="38" cy="50" r="12" fill="#c2362b" stroke="#f3e8cc" stroke-width="3"/>`)}</button>`).join('')}</div>
      <div class="cd-wires" id="cd-wires" aria-hidden="true"></div>`);
  },
  // 코드는 책상 구멍에서 올라와 규칙 구멍에 꽂힙니다. 쓰지 않는 코드는 책상에 서 있습니다
  wires(fresh=-1){
    const max=round<TOLD?call.path.length:CORDS, home=CD_HOME.slice(max===1?1:0,max===1?2:max), used=this.used||(this.used=[]);
    for(let k=0;k<max;k++)if(!plugs.includes(used[k]))used[k]=undefined;
    for(const i of plugs)if(!used.slice(0,max).includes(i))used[[...Array(max).keys()].find(k=>used[k]===undefined)]=i;
    const wire=(d,c)=>`<path d="${d}" stroke="#0007" stroke-width="1.500" transform="translate(.35 .5)"/><path d="${d}" stroke="${c}" stroke-width="1.150"/><path d="${d}" stroke="#ffffff40" stroke-width="1.150" stroke-dasharray=".14 .55"/>`;
    const pin=(x,y,c)=>`<path class="is-pin" d="M${x} ${y-1.7}v3.2" stroke="#f3dca6" stroke-width="1.100"/><path class="is-pin" d="M${x} ${y-.1}v3.2" stroke="#efe2c2" stroke-width="2"/><path class="is-pin" d="M${x} ${y+2.300}v.8" stroke="${c}" stroke-width="2"/>`;
    $('cd-wires').innerHTML=art(100,37,home.map((x,k)=>{
      const i=used[k], c=CD_CORDS[k], hole=`<ellipse cx="${x}" cy="35.400" rx="2" ry=".9" fill="#1a0c05" stroke="#b98d47" stroke-width=".35"/>`;
      if(i===undefined)return hole+pin(x,31.400,c);
      const jx=6.25+12.5*i, jy=24.75;
      return hole+`<g class="${i===fresh?'is-new':''}">${wire(`M${jx} ${jy+2.8}C${jx} ${jy+9} ${x+(jx-x)*.35} 30 ${x} 35.300`,c)}${pin(jx,jy,c)}</g>`;
    }).join(''));
  },
  sync(fresh){
    if(fresh===undefined)this.used=[];
    this.wires(fresh);
    stage.querySelectorAll('[data-jack]').forEach((b,i)=>{const on=plugs.includes(i);b.classList.toggle('active',on);b.setAttribute('aria-pressed',on);});
    stage.querySelectorAll('#cd-run i').forEach((x,k)=>x.classList.toggle('is-on',k<plugs.length));
    bind('jack',plug);
    $('commit').disabled=round<TOLD?plugs.length<call.path.length:!plugs.length; on('commit',connect);
    if(fresh!==undefined)sound((noise,tone)=>{noise(0,.05,'bandpass',2600,1200,.3);tone(.01,.09,'square',180,120,.1);noise(.06,.03,'highpass',3200,2600,.12);});
  },
  play(ok,last,done){
    const jacks=[...stage.querySelectorAll('[data-jack]')];
    if(!ok&&!last){
      tell('연결음이 이상합니다'); sound((noise,tone)=>{noise(.3,.7,'bandpass',900,700,.25);buzz(tone,.5);});
      return after(1200,done);
    }
    const need=call.path.map(p=>p[0]), run=$('cd-run');
    tell('소리가 규칙을 하나씩 지나갑니다'); run.innerHTML='<b>'+call.word+'</b>';
    if(!ok)plugs.filter(i=>!need.includes(i)).forEach(i=>jacks[i].classList.add('is-out'));
    call.path.forEach(([r,to],k)=>after(500+k*850,()=>{jacks[r].classList.add('is-lit');run.insertAdjacentHTML('beforeend','<span style="color:#c9a763">→</span><b>'+to+'</b>');}));
    sound((noise,tone)=>{call.path.forEach((_,k)=>{tone(.5+k*.85,.14,'sine',620+k*140,620+k*140,.2);noise(.5+k*.85,.04,'highpass',2600,2000,.12);});ok?chime(tone,.7+call.path.length*.85):buzz(tone,.6+call.path.length*.85);});
    after(900+call.path.length*850,done);
  },
  retry(){ stage.querySelectorAll('button').forEach(b=>b.disabled=false); this.sync(-1); tell('구멍에 꽂힌 규칙을 다시 누르면 코드가 빠집니다'); },
};
