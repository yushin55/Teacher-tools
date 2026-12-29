// 궤변가의 무대: 붉은 막이 걷힌 낡은 극장. 세 연사가 연단에 서 있고, 연단 앞에 이름표를 겁니다. 손잡이를 당기면 궤변을 늘어놓은 연사의 발밑이 열려 무대 아래로 떨어집니다.
css(`
:root{--bg:#0b0405;--light:#6d2a1c;--lx:50%;--ly:40%;--key:#f2c879;--strip:#160809;--go:#f2c879;--go-ink:#210d05;--pick:#f2c879;--pick-ink:#210d05}
/* 주름진 막과 마룻바닥 */
.so-back{position:absolute;left:-50vw;right:-50vw;top:-60vh;bottom:calc(var(--u)*7.6);z-index:-3;background:radial-gradient(ellipse 46vw 44vh at 50% 84%,#ffdca03d,#0000),repeating-linear-gradient(90deg,#2d0a0c 0,#5a1417 calc(var(--u)*1.5),#7c1d1e calc(var(--u)*2.4),#4a1012 calc(var(--u)*3.3),#2d0a0c calc(var(--u)*4.4))}
.so-back::after{content:"";position:absolute;inset:0;background:linear-gradient(#000c,#0000 46%),linear-gradient(90deg,#000b,#0000 22% 78%,#000b)}
.so-floor{position:absolute;left:-50vw;right:-50vw;bottom:calc(var(--u)*-1.8);height:calc(var(--u)*9.8);z-index:-2;background:linear-gradient(#ffdb9a66,#0000 calc(var(--u)*.35)),repeating-linear-gradient(90deg,#0000 0 calc(var(--u)*7.8),#0006 calc(var(--u)*7.8) calc(var(--u)*8)) 50vw 0,linear-gradient(#7b4a22,#3c210d)}
.so-topic{position:absolute;left:50%;top:calc(var(--u)*-1.5);translate:-50% 0;display:flex;align-items:center;gap:.7em;height:calc(var(--u)*4.2);padding:0 calc(var(--u)*2.4);white-space:nowrap;color:#2a1206;background:linear-gradient(#f0d9a6,#d2b06f);box-shadow:0 calc(var(--u)*.5) calc(var(--u)*1.4) #000a;font:700 calc(var(--u)*2.3)/1 var(--myung)}
.so-topic small{font:700 calc(var(--u)*1.6)/1 var(--sans);color:#7a4a1c}.so-topic::before,.so-topic::after{content:"";position:absolute;top:50%;width:calc(var(--u)*.7);height:calc(var(--u)*.7);translate:0 -50%;border-radius:50%;background:radial-gradient(circle at 36% 30%,#fff3cf,#8f6424)}.so-topic::before{left:calc(var(--u)*.7)}.so-topic::after{right:calc(var(--u)*.7)}
.so-men{position:absolute;inset:calc(var(--u)*3.4) 0 calc(var(--u)*7.2);display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:calc(var(--u)*2)}
/* 연사 한 사람: 대본, 사람, 연단과 이름표 */
button.so-man{position:relative;display:grid;grid-template-rows:calc(var(--u)*13.2) minmax(0,1fr);min-height:0;padding:0;border:0;text-align:left;background:none}button.so-man:hover:not(:disabled),button.so-man.active,button.so-man.active:hover:not(:disabled){color:inherit;background:none}
.so-say{position:relative;z-index:2;display:flex;align-items:center;gap:calc(var(--u)*1.1);padding:calc(var(--u)*.8) calc(var(--u)*1.5);color:#21150a;background:linear-gradient(174deg,#fbf3de,#e6d7b2);box-shadow:0 calc(var(--u)*.6) calc(var(--u)*1.4) #000b;font-size:calc(var(--u)*1.92);font-weight:600;line-height:1.46;letter-spacing:-.02em;transition:background .15s}.so-say i{align-self:start;font:800 calc(var(--u)*3)/1.1 var(--sign);color:#8c2418}
.so-say::after{content:"";position:absolute;left:50%;top:99.500%;translate:-50% 0;border:solid #0000;border-width:calc(var(--u)*1.3) calc(var(--u)*1) 0;border-top-color:#e6d7b2}
.so-man.active .so-say{background:linear-gradient(174deg,#fffdf5,#ffe6a8);box-shadow:0 0 0 calc(var(--u)*.3) #f2c879,0 calc(var(--u)*.6) calc(var(--u)*1.8) #000}.so-man.active .so-say::after{border-top-color:#ffe6a8}
.so-spot{position:relative;overflow:hidden}.so-spot::before{content:"";position:absolute;inset:0 6% 0;background:radial-gradient(ellipse 34% 62% at 50% 46%,#ffc98a,#e0793a80 46%,#0000 100%),linear-gradient(#ffe3aa10,#ffe3aa38);clip-path:polygon(34% 0,66% 0,100% 100%,0 100%);opacity:.55;transition:opacity .2s}.so-man.active .so-spot::before{opacity:1}
.so-body{position:absolute;left:50%;bottom:0;width:calc(var(--u)*22);height:calc(var(--u)*13);translate:-50% 0;transition:transform .62s cubic-bezier(.6,0,.9,.5)}.so-body>svg{position:absolute;left:50%;bottom:calc(var(--u)*1.4);height:calc(var(--u)*10.6);translate:-50% 0}
.so-desk{position:absolute;inset:auto 0 0;height:calc(var(--u)*4.9);display:grid;place-items:center;background:linear-gradient(#a9692f 0 calc(var(--u)*.5),#5d3414 calc(var(--u)*.5),#47260d);clip-path:polygon(0 0,100% 0,96% 100%,4% 100%)}
.so-tag{min-width:72%;padding:.32em .8em;text-align:center;font-size:calc(var(--u)*2);font-weight:800;line-height:1.2;color:#e8cfa2;box-shadow:inset 0 0 0 calc(var(--u)*.14) #d2a96080;white-space:nowrap}.so-tag.is-on{color:#241003;background:linear-gradient(#ffeec4,#e0b35c);box-shadow:0 calc(var(--u)*.25) calc(var(--u)*.6) #0009}
.so-man.is-gone .so-body{transform:translateY(130%) rotate(7deg)}.so-man::after{content:"";position:absolute;left:16%;right:16%;bottom:calc(var(--u)*-1.5);height:calc(var(--u)*1.6);background:#000;clip-path:polygon(8% 0,92% 0,100% 100%,0 100%);transform:scaleY(0);transform-origin:50% 0;transition:transform .16s}.so-man.is-gone::after{transform:none}
.so-man.is-off .so-tag{color:#fff;background:#a52a1c}
/* 이름표 걸이 */
.so-rack{position:absolute;left:0;right:0;bottom:calc(var(--u)*-.6);height:calc(var(--u)*6.3);display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:calc(var(--u)*1)}
.so-rack button{display:grid;align-content:center;justify-items:center;gap:calc(var(--u)*.2);min-height:0;padding:0 calc(var(--u)*.4);border:0;color:#241003;background:linear-gradient(#ffeec4,#dcae57);box-shadow:0 calc(var(--u)*.35) calc(var(--u)*.8) #0009;font-size:calc(var(--u)*1.42);font-weight:600;line-height:1.24;letter-spacing:-.035em;text-align:center;text-wrap:balance}.so-rack b{font-size:calc(var(--u)*2.05);letter-spacing:-.02em}
.so-rack button:hover:not(:disabled){background:linear-gradient(#fff6dd,#eac273)}.so-rack button.is-used{color:#e9d3a7;background:#4a2a10;box-shadow:inset 0 0 0 calc(var(--u)*.14) #d2a96070}
@media(max-width:700px){#stage .play :is(.so-back,.so-floor){display:none}#stage .play .so-topic{left:0;translate:none;display:grid;gap:4px;height:auto;padding:12px 16px;font-size:20px;white-space:normal;line-height:1.35}.so-topic small{font-size:16px}.so-topic::before,.so-topic::after{display:none}
#stage .play .so-men{grid-template-columns:1fr;gap:12px}button.so-man{grid-template-rows:auto auto}.so-say{padding:14px;gap:12px;font-size:17px}.so-say i{font-size:24px}.so-say::after,.so-spot::before,.so-man::after{display:none}.so-spot{overflow:visible}.so-body{position:static;width:auto;height:auto;translate:none}.so-body>svg{display:none}.so-desk{position:static;height:48px;clip-path:none}.so-tag{font-size:17px}.so-man.is-gone .so-body{transform:none;opacity:.45}
#stage .play .so-rack{grid-auto-flow:row;grid-template-columns:1fr 1fr;grid-auto-columns:auto;gap:8px}.so-rack button{min-height:70px;padding:8px 6px;font-size:16px;letter-spacing:-.04em}.so-rack b{font-size:18px}}
`);
// 연사 세 사람의 그림자. 뒤에서 불을 비춥니다
const SO_MEN=['<path d="M35 25l-1-22q16-5 32 0l-1 22zM24 25q26-7 52 0l-2 5q-24-6-48 0z"/><path d="M36 28h28q2 21-8 27v6q27 4 31 39H13q4-35 31-39v-6Q34 49 36 28z"/><path d="M50 62l-9 6 9 5 9-5z"/>',
  '<path d="M50 6q22 0 23 26 0 16 6 25-9 4-15 2v3q24 5 27 38H9q3-33 27-38v-3q-6 2-15-2 6-9 6-25Q28 6 50 6z"/>',
  '<path d="M33 30Q30 8 52 8q19 1 16 24 0 17-9 22v6q12 2 19 9l7-28-2-14q1-6 6-5l4 3 2 13-11 44q-1 9-3 18H13q3-36 30-40v-6Q34 48 33 30z"/>'];
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.so-say','세 연사가 같은 주제로 말합니다. <mark>무엇을 근거로</mark> 들었는지 찾으세요'],
    ['.so-rack','말마다 알맞은 <mark>이름표</mark>를 겁니다. 제대로 말한 사람에게는 올바른 논증을 겁니다'],
    ['.so-man .so-spot','이름표는 불이 켜진 <mark>연단</mark>에 걸립니다. 다른 연사를 누르면 불이 옮겨 갑니다'],
  ],
  mat:'paper',
  prop:()=>art(280,190,'<path d="M0 0H280V160H0Z" fill="#4a1012"/>'+[0,1,2,3,4,5,6].map(i=>`<path d="M${i*42} 0h20v160h-20z" fill="#7c1d1e"/>`).join('')+'<path d="M0 156H280V190H0Z" fill="#7b4a22"/><path d="M96 0h88l46 160H50z" fill="#ffe3aa" opacity=".22"/><g transform="translate(92 36)" fill="#120706">'+SO_MEN[0]+'</g><path d="M80 112h120l-8 50H88z" fill="#8a5526"/><path d="M80 112h120v8H80z" fill="#c58440"/><rect x="100" y="126" width="80" height="24" fill="#f0c878"/><text x="140" y="144" text-anchor="middle" font-size="17" font-weight="800" fill="#241003">?</text>'),
  view(){
    return playfield('so',{ask:'세 사람의 말에 알맞은 <mark>이름표</mark>를 거세요',go:goButton('손잡이 당기기','commit','이름표 세 개를 걸어 주세요'),
      tip:round===4?'이번에는 올바른 논증이 없을 수도 있습니다':round?'말이 그럴듯한지보다 근거가 주장을 뒷받침하는지 보세요':'한 사람만 제대로 말했습니다. 나머지 두 사람은 어떤 함정에 빠졌을까요?'},
      `<div class="so-back" aria-hidden="true"></div><div class="so-floor" aria-hidden="true"></div>
      <div class="so-topic"><small>오늘의 주제</small>${show.topic}</div>
      <div class="so-men">${talks.map((t,i)=>`<button class="so-man" data-man="${i}"><span class="so-say"><i>${i+1}</i><span>${escapeText(t[0])}</span></span><span class="so-spot"><span class="so-body">${art(100,100,`<g fill="#120605">${SO_MEN[i]}</g>`)}<span class="so-desk"><span class="so-tag" id="so-t${i}"></span></span></span></span></button>`).join('')}</div>
      <div class="so-rack" role="group" aria-label="이름표">${show.labels.map((n,i)=>`<button data-tag="${i}"><b>${n}</b>${TRICKS[n]}</button>`).join('')}</div>`);
  },
  sync(click){
    talks.forEach((t,i)=>{const man=stage.querySelector('[data-man="'+i+'"]'),tag=$('so-t'+i);man.classList.toggle('active',i===turn&&names.some(n=>!n)||i===turn);man.setAttribute('aria-pressed',i===turn);tag.textContent=names[i]||'이름표를 거세요';tag.classList.toggle('is-on',!!names[i]);});
    stage.querySelectorAll('[data-tag]').forEach(b=>b.classList.toggle('is-used',names.includes(show.labels[b.dataset.tag])));
    bind('man',i=>{turn=i;this.sync(true);}); bind('tag',i=>label(show.labels[i]));
    $('commit').disabled=names.some(n=>!n); on('commit',pull);
    if(click)sound((noise,tone)=>{noise(0,.05,'lowpass',1500,500,.35);tone(.02,.1,'triangle',420,300,.12);});
  },
  // 북소리가 나고, 함정에 빠진 연사가 하나씩 떨어집니다. 기회가 남았으면 무대만 흔들립니다
  play(ok,last,done){
    tell('손잡이를 당겼습니다');
    sound((noise,tone)=>{for(let k=0;k<12;k++)noise(k*.075,.07,'bandpass',260,190,.16+k*.015);});
    if(!last)return after(1100,()=>{sound((noise,tone)=>buzz(tone));done();});
    talks.forEach((t,i)=>after(950+i*560,()=>{
      const man=stage.querySelector('[data-man="'+i+'"]'); man.classList.remove('active'); $('so-t'+i).textContent=t[1]; $('so-t'+i).classList.add('is-on');
      if(!ok[i])man.classList.add('is-off');
      if(t[1]!==SOUND){after(ok[i]?0:260,()=>man.classList.add('is-gone'));sound((noise,tone)=>{noise(0,.1,'lowpass',1600,300,.5);tone(.05,.5,'sine',420,70,.26);noise(.55,.2,'lowpass',500,90,.5);});}
      else{man.classList.add('active');sound((noise,tone)=>tone(0,.7,'sine',784,784,.18));}
    }));
    after(3050,done);
  },
  retry(){ stage.querySelectorAll('button').forEach(b=>b.disabled=false); this.sync(); tell('주장과 근거를 한 문장씩 나누어 적어 보세요'); },
};
