// 신호탑의 비밀: 밤바다 섬에 불을 켠 신호탑 열두 개. 단서를 들을수록 후보가 아닌 탑의 불이 꺼지고, 고른 탑에 탐조등을 비춥니다. 맞으면 잡음이 또렷한 신호로 바뀝니다.
css(`
:root{--bg:#030711;--light:#1b3d74;--lx:50%;--ly:24%;--key:#ffd27a;--light-ok:#4f5a24;
  --tower:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 150'%3E%3Cpath d='M34 34 14 148M46 34l20 114M31 52h18M27 74h26M23 98h34M19 122h42M31 52l22 22M49 52 27 74M27 74l30 24M53 74 23 98M23 98l38 24M57 98l-38 24' stroke='%23546f9c' stroke-width='3.2' fill='none'/%3E%3Cpath d='M28 34h24v-4H28zM31 30V16h18v14z' fill='%23384d72'/%3E%3Cpath d='M27 16h26L40 5z' fill='%23546f9c'/%3E%3C/svg%3E")}
/* 별이 뜬 밤바다와, 섬 위에 줄지어 선 신호탑 열두 개 */
.sg::before{content:"";position:absolute;left:-50vw;right:-50vw;top:-60vh;height:calc(60vh + var(--u)*14);z-index:-2;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='420' height='260' fill='%23fff'%3E%3Ccircle cx='24' cy='40' r='1.2'/%3E%3Ccircle cx='96' cy='112' r='.8' opacity='.6'/%3E%3Ccircle cx='150' cy='22' r='.9' opacity='.8'/%3E%3Ccircle cx='212' cy='78' r='1.5'/%3E%3Ccircle cx='262' cy='190' r='.8' opacity='.5'/%3E%3Ccircle cx='318' cy='52' r='1' opacity='.7'/%3E%3Ccircle cx='372' cy='132' r='1.3' opacity='.9'/%3E%3Ccircle cx='58' cy='206' r='1' opacity='.6'/%3E%3Ccircle cx='404' cy='226' r='.8' opacity='.6'/%3E%3C/svg%3E")}
.sg-dial{position:absolute;left:-50vw;right:-50vw;top:calc(var(--u)*15.4);height:calc(var(--u)*4);z-index:-1;background:linear-gradient(#1a2c4d,#081121);clip-path:polygon(0 60%,14% 34%,31% 48%,45% 8%,58% 30%,72% 4%,86% 36%,100% 20%,100% 100%,0 100%)}
.sg-nums{position:absolute;left:0;right:0;top:calc(var(--u)*-1.6);height:calc(var(--u)*20.4);display:grid;grid-template-columns:repeat(12,1fr)}
.sg-num{position:relative;display:flex;align-items:end;justify-content:center;padding:0 0 calc(var(--u)*.2);min-height:0;border:0;font:800 calc(var(--u)*3.5)/1 var(--sign);color:#fff;background:var(--tower) 50% 0/auto calc(var(--u)*15.6) no-repeat}
.sg-num::before{content:"";position:absolute;left:50%;top:calc(var(--u)*2.4);width:calc(var(--u)*6);height:calc(var(--u)*6);margin:calc(var(--u)*-3) 0 0 calc(var(--u)*-3);transform:translateY(0);border-radius:50%;background:radial-gradient(circle,#fff8e0 0 10%,#ffd27a 16%,#ffb84a66 34%,#0000 68%);transition:opacity .5s,scale .5s}
.sg-num:hover:not(:disabled){color:var(--key)}.sg-num:hover:not(:disabled)::before{scale:1.4}
.sg-num.is-off{color:#6d7f9f}.sg-num.is-off::before{opacity:0}.sg-num.is-off{opacity:.55}
.sg-num.is-found{color:var(--key);opacity:1}.sg-num.is-found::before{opacity:1;scale:1.7}
/* 번호를 고르면 하늘에서 탐조등이 그 탑으로 옮겨 옵니다 */
.sg-needle{position:absolute;left:calc(var(--u)*(100/12)*(var(--at) + .5));top:calc(var(--u)*-1.6);width:calc(var(--u)*13);height:calc(var(--u)*19.6);margin-left:calc(var(--u)*-6.5);z-index:-1;background:linear-gradient(#ffe9b200,#ffe9b288);clip-path:polygon(40% 0,60% 0,100% 100%,0 100%);pointer-events:none;opacity:var(--seen,1);transition:left .7s cubic-bezier(.3,.9,.3,1)}
.sg-wave{position:absolute;left:0;right:0;top:calc(var(--u)*20.2);height:calc(var(--u)*5.4);background:linear-gradient(90deg,#7fb6ff1f 1px,#0000 1px) 0 0/calc(var(--u)*5) 100%,#02060d;border:calc(var(--u)*.45) solid;border-color:#0b1220 #1b2740 #33435f #16203a}.sg-wave svg{width:100%;height:100%}
.sg-keys{position:absolute;left:0;right:0;top:calc(var(--u)*27);height:calc(var(--u)*9.6);display:grid;grid-template-columns:repeat(4,1fr);gap:calc(var(--u)*1.2)}
.sg-key{position:relative;display:grid;align-content:center;gap:calc(var(--u)*.3);min-height:0;padding:0 calc(var(--u)*1.6);border:0;border-radius:calc(var(--u)*.4);background:linear-gradient(#33405a,#273249 14%,#1d2639);box-shadow:inset 0 calc(var(--u)*-.5) 0 #121927,0 calc(var(--u)*.5) calc(var(--u)*1.2) #000b;text-align:left}
/* 단추마다 달린 작은 등. 단서를 들으면 켜집니다 */
.sg-key::after{content:"";position:absolute;right:calc(var(--u)*1.4);top:calc(var(--u)*1.4);width:calc(var(--u)*1.1);height:calc(var(--u)*1.1);border-radius:50%;background:#0a0e17;box-shadow:0 1px 0 #ffffff33}.sg-key.is-on::after{background:#d8361f}
.sg-key:hover:not(:disabled){background:linear-gradient(#475778,#36435f 14%,#2a354d)}.sg-key b{font-size:calc(var(--u)*2.4)}.sg-key small{font-size:calc(var(--u)*1.65);color:#a9b9d6}
.sg-key.is-on{color:#201503;background:linear-gradient(#f7e6bd,#e6c98a);box-shadow:none}.sg-key.is-on b{font-size:calc(var(--u)*1.65);font-weight:600}.sg-key.is-on small{font-size:calc(var(--u)*2.25);font-weight:800;line-height:1.25;color:inherit}
@media(max-width:700px){#stage .play .sg-dial,#stage .play .sg-needle{display:none}#stage .play .sg-nums{grid-template-columns:repeat(6,1fr);gap:10px 0;height:auto;margin:0 0 14px}.sg-num{height:118px;font-size:24px;background-size:auto 88px}.sg-num::before{top:14px;width:40px;height:40px;margin:-20px 0 0 -20px}#stage .play .sg-wave{height:36px}#stage .play .sg-keys{grid-template-columns:1fr 1fr;gap:8px}.sg-key{min-height:78px;padding:8px 12px}.sg-key b,.sg-key.is-on small{font-size:18px}.sg-key small,.sg-key.is-on b{font-size:16px}}
`);
// 잡음(clear 0)에서 또렷한 물결(clear 1)로
const sgWave=clear=>`<svg viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true"><path d="M${Array.from({length:251},(_,i)=>i*4+' '+(30+(clear?20*Math.sin(i/250*Math.PI*2*14):(scatter(i)-.5)*(10+34*scatter(i+300)))).toFixed(1)).join('L')}" fill="none" stroke="${clear?'#ffd27a':'#6fa8ff'}" stroke-width="${clear?4:2.5}" vector-effect="non-scaling-stroke"/></svg>`;
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.sg-num','열두 탑 가운데 <mark>하나만</mark> 진짜 신호를 보냈습니다'],
    ['.sg-key','단서를 들으면 <mark>후보가 아닌 탑</mark>의 불이 꺼집니다. 대신 점수가 조금 깎입니다'],
    ['.sg-num','알겠으면 <mark>탑의 번호</mark>를 누르세요. 단서를 적게 들을수록 점수가 높습니다'],
  ],
  mat:'screen',
  prop:()=>art(260,200,'<defs><radialGradient id="sgp"><stop stop-color="#fff8e0"/><stop offset=".2" stop-color="#ffd27a"/><stop offset="1" stop-color="#ffb84a" stop-opacity="0"/></radialGradient></defs><ellipse cx="130" cy="164" rx="142" ry="20" fill="#0d1a33"/>'+[[60,.72],[130,1],[204,.66]].map(([x,s],i)=>`<g transform="translate(${x} 156) scale(${s})"><path d="M-6-116-28 0M6-116 28 0M-10-92H10M-15-66H15M-20-38H20M-10-92 15-66M10-92-15-66M-15-66 20-38M15-66-20-38" stroke="#6f8cbd" stroke-width="3.500" fill="none"/><path d="M-13-116h26v-20h-26z" fill="#384d72"/><circle cy="-126" r="${i===1?64:26}" fill="url(#sgp)"/></g>`).join('')),
  view(){
    return playfield('sg',{ask:'<mark>신호를 보낸 번호</mark> 하나를 찾으세요',go:'<div class="worth"><span>지금 찾으면</span><b id="sg-now"></b></div>'},
      `<div class="sg-dial" aria-hidden="true"></div><div class="sg-nums" role="group" aria-label="신호탑 번호">${numbers.map(n=>`<button class="sg-num" data-num="${n}" aria-label="${n}번 탑">${n}</button>`).join('')}</div><i class="sg-needle" style="--at:5.5;--seen:0"></i>
      <div class="sg-wave" id="sg-wave">${sgWave(0)}</div>
      <div class="sg-keys" role="group" aria-label="단서 듣기">${clues.map(([name],i)=>`<button class="sg-key" data-clue="${i}"><b>${name}</b><small>듣기, ${price(i)}점 깎임</small></button>`).join('')}</div>`);
  },
  sync(){
    stage.querySelectorAll('[data-num]').forEach((b,i)=>{const on=possible(numbers[i]);b.disabled=!on;b.classList.toggle('is-off',!on);});
    stage.querySelectorAll('[data-clue]').forEach((b,i)=>{
      if(!opened.includes(i)||b.classList.contains('is-on'))return;
      b.disabled=true;b.classList.add('is-on');b.querySelector('small').textContent=clues[i][1];
      sound((noise,tone)=>{noise(0,.3,'bandpass',900,2600,.1);[.32,.45,.58].forEach(d=>tone(d,.07,'sine',880,880,.14));});
    });
    const left=numbers.filter(possible).length;
    $('sg-now').textContent=signalPoints()+'점';
    tell(left===numbers.length?'단서를 들으면 후보가 아닌 번호가 지워집니다. 틀린 번호를 누르면 2점이 깎입니다':left===1?'번호가 하나만 남았습니다':'번호가 '+left+'개 남았습니다. 더 들을까요, 지금 누를까요?');
  },
  tune(n){ const beam=stage.querySelector('.sg-needle').style; beam.setProperty('--at',numbers.indexOf(n)); beam.removeProperty('--seen'); },
  miss(n){
    this.tune(n);
    sound((noise,tone)=>{noise(0,.7,'lowpass',1800,300,.35);tone(0,.4,'sawtooth',150,60,.06);});
  },
  play(done){
    this.tune(target);tell('신호가 잡혔습니다');
    after(650,()=>{$('sg-wave').innerHTML=sgWave(1);stage.querySelectorAll('[data-num]').forEach(b=>{const hit=b.dataset.num==target;b.classList.toggle('is-off',!hit);b.classList.toggle('is-found',hit);});tell(target+'번 신호탑입니다');});
    sound((noise,tone)=>{noise(0,.7,'bandpass',600,3000,.2);[.7,.84,.98,1.2,1.48,1.76].forEach((d,i)=>tone(d,i>2?.24:.1,'sine',988,988,.16));});
    after(1900,done);
  },
};
