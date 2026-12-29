// 세 개의 문: 밤의 법원 복도. 참나무 문 세 개가 나란히 서 있고, 문마다 사건을 멈추게 하는 까닭이 놋쇠 판에 새겨져 있습니다. 판결하면 문이 앞에서부터 하나씩 열리다가 사건이 멈춘 문에서 닫힌 채로 남습니다.
css(`
:root{--bg:#050806;--light:#2e4a38;--lx:50%;--ly:34%;--key:#e6c274;--strip:#0d1410;--go:#e6c274;--go-ink:#1a1203;--pick:#e6c274;--pick-ink:#1a1203}
/* 짙은 녹색 벽과 대리석 바닥 */
.ct-wall{position:absolute;left:-50vw;right:-50vw;top:calc(var(--u)*-60);bottom:calc(var(--u)*.4);z-index:-3;background:linear-gradient(#0000 56%,#0006),repeating-linear-gradient(90deg,#0000 0 calc(var(--u)*24.8),#0005 calc(var(--u)*24.8) calc(var(--u)*25)) 50vw 0,#0000}
.ct-floor{position:absolute;left:-50vw;right:-50vw;top:calc(var(--u)*36.6);height:60vh;z-index:-3;background:linear-gradient(#d8c79a40,#0000 calc(var(--u)*.3)),linear-gradient(#2a2f28,#0a0d0a calc(var(--u)*9))}
/* 사건 기록 */
.ct-file{position:absolute;left:0;right:0;top:calc(var(--u)*-1);height:calc(var(--u)*10.4);display:grid;grid-template-columns:calc(var(--u)*19) minmax(0,1fr);align-items:center;padding:0 calc(var(--u)*2.4) 0 0;color:#1d1509;background:linear-gradient(176deg,#f4ead0,#dfcfa6);box-shadow:0 calc(var(--u)*.7) calc(var(--u)*2) #000a}
.ct-file::before{content:"";position:absolute;left:calc(var(--u)*1.2);top:calc(var(--u)*-.8);width:calc(var(--u)*1.5);height:calc(var(--u)*4);border:calc(var(--u)*.28) solid #9aa0a2;border-radius:calc(var(--u)*.8);background:none}
.ct-file div{padding:0 calc(var(--u)*1.4) 0 calc(var(--u)*4);font-size:calc(var(--u)*1.6);line-height:1.35;color:#69573a}.ct-file div b{display:block;font:700 calc(var(--u)*2.3)/1.25 var(--myung);color:#8d1c12;text-wrap:balance}
.ct-file p{padding-left:calc(var(--u)*2.2);border-left:1px solid #a08a5c;font:700 calc(var(--u)*2.25)/1.5 var(--myung);letter-spacing:-.015em;text-wrap:pretty}
/* 문 세 개와 법대 */
.ct-hall{position:absolute;left:0;right:0;top:calc(var(--u)*11);bottom:calc(var(--u)*.4);display:grid;grid-template-columns:23fr 33fr 23fr 17fr;gap:calc(var(--u)*1.6);align-items:end;perspective:calc(var(--u)*90)}
.ct-gate{position:relative;height:100%;border:calc(var(--u)*.7) solid;border-bottom:0;border-color:#6b4a22 #3d2810 #3d2810 #5a3d1b;background:radial-gradient(ellipse 80% 70% at 50% 60%,#fff0c4,#e7b45c 46%,#7a4a12);box-shadow:0 0 calc(var(--u)*1.6) #000a}
.ct-door{position:absolute;inset:0;display:grid;grid-template-rows:calc(var(--u)*6.4) minmax(0,1fr);padding:0 calc(var(--u)*1) calc(var(--u)*1.2);transform-origin:0 50%;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='600'%3E%3Cfilter id='w'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.12 .006' numOctaves='4' seed='5'/%3E%3CfeColorMatrix values='0 0 0 0 .08 0 0 0 0 .035 0 0 0 0 .01 0 0 0 1.3 -.42'/%3E%3C/filter%3E%3Cpath filter='url(%23w)' d='M0 0h300v600H0z'/%3E%3C/svg%3E") 0 0/300px 600px,linear-gradient(90deg,#6d4119,#8a5a28 12% 88%,#5c3513);transition:transform .7s cubic-bezier(.5,0,.3,1)}
.ct-gate.is-open .ct-door{transform:rotateY(-78deg)}.ct-gate.is-shut{animation:ct-thud .3s}@keyframes ct-thud{30%{transform:translateX(calc(var(--u)*.35))}60%{transform:translateX(calc(var(--u)*-.25))}}
.ct-name{align-self:center;display:grid;gap:calc(var(--u)*.35);text-align:center}.ct-name b{font:700 calc(var(--u)*2.9)/1.1 var(--myung);color:#ffe9b8}.ct-name small{font-size:calc(var(--u)*1.55);font-weight:600;line-height:1.2;color:#f0dcb4;letter-spacing:-.02em}
.ct-keys{display:grid;gap:calc(var(--u)*.6);align-content:center;padding:calc(var(--u)*.8);background:#2a16083d;box-shadow:inset calc(var(--u)*.2) calc(var(--u)*.2) calc(var(--u)*.6) #0009,inset calc(var(--u)*-.1) calc(var(--u)*-.1) 0 #ffd9912e}.ct-keys.is-two{grid-template-columns:1fr 1fr}
/* 놋쇠 판. 고르면 닦아 낸 듯 밝아집니다 */
.ct-keys button,.ct-bench button{position:relative;min-height:0;height:calc(var(--u)*4.1);padding:0 calc(var(--u)*1.1);border:0;border-radius:calc(var(--u)*.15);font-size:calc(var(--u)*1.75);font-weight:800;line-height:1.15;letter-spacing:-.03em;color:#2a1904;background:radial-gradient(circle at calc(var(--u)*.55) 50%,#5a3f12 calc(var(--u)*.16),#0000 calc(var(--u)*.2)),radial-gradient(circle at calc(100% - var(--u)*.55) 50%,#5a3f12 calc(var(--u)*.16),#0000 calc(var(--u)*.2)),linear-gradient(170deg,#c9a35a,#9c7430 60%,#b38b43);box-shadow:0 calc(var(--u)*.18) calc(var(--u)*.4) #0009,inset 0 1px #ffe9b880}
.ct-keys button:hover:not(:disabled),.ct-bench button:hover:not(:disabled){filter:brightness(1.12)}
.ct-keys button.active,.ct-bench button.active,.ct-keys button.active:hover:not(:disabled),.ct-bench button.active:hover:not(:disabled){color:#1a0f00;background:radial-gradient(circle at calc(var(--u)*.55) 50%,#6b4a10 calc(var(--u)*.16),#0000 calc(var(--u)*.2)),radial-gradient(circle at calc(100% - var(--u)*.55) 50%,#6b4a10 calc(var(--u)*.16),#0000 calc(var(--u)*.2)),linear-gradient(170deg,#fff3cf,#ffd470 55%,#ffe7a6);box-shadow:0 0 0 calc(var(--u)*.22) #fff3cf,0 calc(var(--u)*.3) calc(var(--u)*1) #000}
.ct-keys button.is-true,.ct-bench button.is-true{outline:calc(var(--u)*.35) solid #5fdc9b}
/* 맨 끝: 세 문을 모두 지난 사건이 닿는 법대 */
.ct-bench{position:relative;height:calc(100% - var(--u)*2);display:grid;grid-template-rows:minmax(0,1fr) auto;text-align:center}.ct-bench svg{width:100%;height:100%}.ct-bench p{font-size:calc(var(--u)*1.55);font-weight:600;line-height:1.35;margin:calc(var(--u)*.5) 0;color:#dfd3b4}.ct-bench button{width:100%;height:calc(var(--u)*5);font-size:calc(var(--u)*2.1)}
@media(max-width:700px){#stage .play :is(.ct-wall,.ct-floor){display:none}#stage .play .ct-file{grid-template-columns:1fr;gap:6px;padding:16px 16px 16px 20px}.ct-file::before{left:auto;right:16px;width:14px;height:34px;border-width:3px}.ct-file div{padding:0 34px 0 0;font-size:16px}.ct-file div b{display:inline;font-size:18px;margin:0 .4em}.ct-file p{padding:8px 0 0;border:0;border-top:1px solid #a08a5c;font-size:18px}
#stage .play .ct-hall{grid-template-columns:1fr;gap:12px}.ct-gate{height:auto;border-width:6px 6px 0}.ct-door{position:relative;grid-template-rows:auto auto;padding:10px}.ct-name{gap:2px;padding-bottom:8px}.ct-name b{font-size:21px}.ct-name small{font-size:16px}.ct-keys,.ct-keys.is-two{grid-template-columns:1fr 1fr;gap:8px;padding:8px}.ct-keys button,.ct-bench button{height:auto;min-height:52px;padding:4px 14px;font-size:16px}.ct-bench{height:auto;grid-template-rows:auto}.ct-bench svg{display:none}.ct-bench p{font-size:16px;margin:4px 0 8px}.ct-bench button{font-size:19px}}
`);
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.ct-file','오늘의 <mark>사건 기록</mark>입니다. 누가 무엇을, 왜 했는지 읽으세요'],
    ['.ct-gate','사건은 문을 <mark>차례로</mark> 지납니다. 문을 닫을 까닭이 있으면 거기서 멈춥니다'],
    ['.ct-bench','멈출 까닭이 하나도 없으면 끝까지 와서 <mark>범죄가 성립</mark>합니다'],
  ],
  mat:'paper',
  prop:()=>art(280,190,'<path d="M0 0H280V190H0Z" fill="#14231a"/>'+[0,1,2].map(i=>{const x=18+i*88,open=i===0;return `<path d="M${x} 24h68v150h-68z" fill="#3d2810"/><path d="M${x+6} 30h56v144h-56z" fill="${open?'#f3cf83':'#7d4f22'}"/>`+(open?`<path d="M${x+6} 30l18 10v126l-18 8z" fill="#5c3513"/>`:`<path d="M${x+14} 44h40v46h-40zM${x+14} 102h40v58h-40z" fill="none" stroke="#4a2c0f" stroke-width="3"/><path d="M${x+19} 60h30v14h-30z" fill="#d8b262"/><circle cx="${x+54}" cy="98" r="4" fill="#e6c274"/>`);}).join('')+'<path d="M0 174H280V190H0Z" fill="#0a0d0a"/>'),
  gate(i){
    const g=GATES[i];
    return `<div class="ct-gate" id="ct-g${i}"><div class="ct-door"><div class="ct-name"><b>${g.name}</b><small>${g.ask}</small></div><div class="ct-keys${g.keys.length>4?' is-two':''}" role="group" aria-label="${g.name}의 문에서 멈추는 까닭">${g.keys.map(k=>`<button data-key="${k}" aria-pressed="false">${k.replace('법에 정한 ','법에 정한<br>')}</button>`).join('')}</div></div></div>`;
  },
  view(){
    return playfield('ct',{ask:'이 사건은 <mark>어느 문에서, 왜</mark> 멈출까요?',go:goButton('판결하기','commit','까닭을 하나 골라 주세요'),
      tip:round?'첫째 문부터 차례로 따져 보세요':'문에 붙은 놋쇠 판은 사건을 거기서 멈추게 하는 까닭입니다. 하나만 고르세요'},
      `<div class="ct-wall" aria-hidden="true"></div><div class="ct-floor" aria-hidden="true"></div>
      <div class="ct-file"><div>신고된 내용<b>${item.charge.split('(')[0]}</b>${item.charge.includes('(')?item.charge.split('(')[1].slice(0,-1):''}</div><p>${escapeText(item.text)}</p></div>
      <div class="ct-hall">${this.gate(0)}${this.gate(1)}${this.gate(2)}
        <div class="ct-bench">${art(160,170,'<path d="M6 92H154V170H6Z" fill="#6d4119"/><path d="M0 82H160V94H0Z" fill="#a5743a"/><path d="M20 106h52v52h-52zM88 106h52v52h-52z" fill="none" stroke="#3d2408" stroke-width="4"/><g transform="translate(80 40)"><path d="M0 -30V38M-22 38H22" stroke="#d8b262" stroke-width="6" stroke-linecap="round"/><path d="M-46 -20H46" stroke="#d8b262" stroke-width="5" stroke-linecap="round"/><path d="M-46 -20l-15 32h30zM46 -20l-15 32h30z" fill="none" stroke="#d8b262" stroke-width="2.500"/><path d="M-63 12h34q-4 12-17 12t-17-12zM29 12h34q-4 12-17 12t-17-12z" fill="#d8b262"/></g>')}<p>세 문을 모두 지나면</p><button data-key="${GUILTY}" aria-pressed="false">${GUILTY}</button></div></div>`);
  },
  sync(click){
    stage.querySelectorAll('[data-key]').forEach(b=>{
      const on=b.dataset.key===choice1; b.classList.toggle('active',on); b.setAttribute('aria-pressed',on);
      b.onclick=()=>{choice1=choice1===b.dataset.key?'':b.dataset.key;this.sync(true);};
    });
    $('commit').disabled=!choice1; on('commit',rule);
    if(click)sound((noise,tone)=>{noise(0,.04,'highpass',3000,2200,.18);tone(0,.18,'sine',980,940,.12);});
  },
  // 앞에서부터 문이 열리다가, 고른 문에서 멈춥니다. 끝까지 가면 법봉이 울립니다
  play(ok,done){
    const stop=gateOf(choice1), open=stop;
    tell('문이 차례로 열립니다');
    sound((noise,tone)=>{
      for(let k=0;k<open;k++){noise(.45+k*.8,.5,'bandpass',260,520,.32);tone(.45+k*.8,.4,'sawtooth',72,96,.05);}
      const t=.5+open*.8; if(stop===3)for(const d of [0,.32]){tone(t+d,.2,'sine',210,90,.55);noise(t+d,.07,'lowpass',1600,300,.5);} else {tone(t,.35,'sine',96,40,.6);noise(t,.16,'lowpass',700,140,.5);}
      ok?chime(tone,t+.5):buzz(tone,t+.5);
    });
    for(let k=0;k<open;k++)after(400+k*800,()=>$('ct-g'+k).classList.add('is-open'));
    after(500+open*800,()=>{if(stop<3)$('ct-g'+stop).classList.add('is-shut');tell(stop===3?'사건이 법대 앞까지 왔습니다':'‘'+GATES[stop].name+'’의 문이 닫혀 있습니다');});
    after(1500+open*800,()=>{stage.querySelector('[data-key="'+item.key+'"]').classList.toggle('is-true',ok||tries===1);done();});
  },
  retry(){ stage.querySelectorAll('.ct-gate').forEach(g=>g.classList.remove('is-open','is-shut')); stage.querySelectorAll('button').forEach(b=>b.disabled=false); this.sync(); tell('사건 기록을 다시 읽고 까닭을 바꾸어 보세요'); },
};
