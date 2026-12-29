// 뒤섞인 호외: 마감 직전의 편집국 책상. 왼쪽에 흩어진 원고 조각을 누르면 조명 아래 신문 지면에 차례로 앉고, 인쇄하면 연필로 앉힌 글이 먹으로 찍힙니다.
css(`
:root{--bg:#0b0a09;--light:#5b4930;--lx:70%;--ly:40%;--key:#e8432e;--go:#f3ecda;--go-ink:#16130d;--light-ok:#5f6a3a}
/* 마감 직전의 편집국. 책상 위 원고 조각과, 조명 아래 펼친 신문 지면 */
.ps::before{content:"";position:absolute;inset:-60vh -50vw;z-index:-2;background:repeating-linear-gradient(1.5deg,#0000 0 calc(var(--u)*1.6),#0000002e calc(var(--u)*1.7) calc(var(--u)*1.9),#ffffff08 calc(var(--u)*2.1))}
.ps-page{display:none}
.ps-strips{position:absolute;left:0;top:calc(var(--u)*1);width:calc(var(--u)*41);height:calc(var(--u)*34.4);display:grid;grid-auto-rows:1fr;gap:calc(var(--u)*1.5)}
.ps-strip{padding:calc(var(--u)*.6) calc(var(--u)*1.8);border:0;border-radius:0;color:#241d10;background:linear-gradient(100deg,#f3ead2,#dccca4);font:700 calc(var(--u)*2.2)/1.42 var(--myung);text-align:left;transform:rotate(var(--tilt));clip-path:polygon(0 3%,38% 0,71% 2%,100% 0,99.4% 52%,100% 97%,62% 100%,24% 98%,0 100%,.7% 48%);transition:transform .15s}
.ps-strip:hover:not(:disabled){background:#fffaea;transform:translateX(calc(var(--u)*.8))}.ps-strip.is-used{visibility:hidden}
.ps-news{position:absolute;left:calc(var(--u)*45);right:calc(var(--u)*-1);top:calc(var(--u)*-1.6);height:calc(var(--u)*38.6);padding:calc(var(--u)*2) calc(var(--u)*2.4);display:grid;grid-template-columns:minmax(0,1fr) calc(var(--u)*9.4);gap:0 calc(var(--u)*2);color:#16130d;background:linear-gradient(200deg,#fdf8ea,#efe6cd 50%,#cdbf99);box-shadow:0 calc(var(--u)*1.4) calc(var(--u)*3.4) #000d,calc(var(--u)*-.5) calc(var(--u)*.5) 0 calc(var(--u)*-.1) #a89a75}
.ps-mast{grid-column:2;display:grid;place-content:center;padding:calc(var(--u)*1.4) 0;color:#fbf5e4;background:#16130d;font:700 calc(var(--u)*7.4)/1.08 var(--myung);text-align:center}
.ps-mast small{display:block;margin-top:calc(var(--u)*1.4);font:500 calc(var(--u)*1.4)/1.4 var(--sans)}
.ps-slots{grid-column:1;grid-row:1;display:grid;grid-auto-rows:1fr;border-top:4px solid #16130d}
.ps-slot{display:grid;grid-template-columns:calc(var(--u)*4) minmax(0,1fr);align-items:center;padding:0;border:0;border-bottom:1.5px solid #16130d8c;border-radius:0;font:700 calc(var(--u)*2.15)/1.42 var(--myung);color:#6d6550;text-align:left}
.ps-slot b{font:800 calc(var(--u)*2.4)/1 var(--sign);color:#16130d}
.ps-slot:hover:not(:disabled){background:#16130d14}
.ps-slot.is-empty{font:500 calc(var(--u)*1.75) var(--sans);color:#5c5441}.ps-slot.is-next{background:linear-gradient(#f2c14a,#f2c14a) calc(var(--u)*3.6) 50%/calc(100% - var(--u)*3.6) 62% no-repeat;color:#2a1d02}
.ps-slot.is-wrong{color:#b5241a;text-decoration:line-through 3px}.ps-slot.is-after{opacity:.4}
.is-printed .ps-slot{color:#16130d}
.is-printed .ps-mast{background:#b5241a;transition:background .3s}
.is-rolling .ps-news{animation:ps-roll .16s 9 linear}@keyframes ps-roll{50%{transform:translateY(calc(var(--u)*-.35))}}
.ps-ink{position:absolute;left:0;right:0;top:0;height:0;background:linear-gradient(#0000,#0e0c08 30% 70%,#0000)}.is-rolling .ps-ink{animation:ps-ink 1.45s linear}@keyframes ps-ink{0%{top:0;height:0}12%{height:calc(var(--u)*6)}88%{height:calc(var(--u)*6)}100%{top:100%;height:0}}
@media(max-width:700px){.ps-strip{padding:12px 16px;font-size:18px}.ps-strips{gap:10px}#stage .play .ps-news{display:block;padding:14px}.ps-mast{padding:8px;font-size:34px}.ps-mast small{margin:0;font-size:15px}.ps-slot{width:100%;min-height:58px;grid-template-columns:34px 1fr;font-size:18px}.ps-slot b{font-size:19px}.ps-slot.is-empty{font-size:16px}}
`);
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.ps-strips','기사의 <mark>문장이 뒤섞였습니다</mark>. 첫 문장부터 차례로 누르세요'],
    ['.ps-news','누른 순서대로 <mark>신문</mark>에 실립니다. 실린 문장을 누르면 다시 빠집니다'],
    ['.dock-go','다 놓으면 인쇄합니다. <mark>한 번에 맞히면 3점</mark>, 다시 고칠 때마다 1점씩 줄어듭니다'],
  ],
  mat:'paper',
  prop:()=>art(230,190,'<defs><linearGradient id="psp" x2="1" y2="1"><stop stop-color="#fffaf0"/><stop offset="1" stop-color="#cdbf99"/></linearGradient></defs><g transform="rotate(-4 115 95)"><path d="M26 14h186v168H26z" fill="#8f8263"/><path d="M20 8h186v168H20z" fill="url(#psp)"/><path d="M158 20h36v144h-36z" fill="#b5241a"/><text x="176" y="74" text-anchor="middle" style="font:700 34px var(--myung)" fill="#fff">호</text><text x="176" y="114" text-anchor="middle" style="font:700 34px var(--myung)" fill="#fff">외</text><path d="M34 26h110M34 58h110M34 74h110M34 90h72M34 122h110M34 138h110M34 154h84" stroke="#16130d" stroke-width="5"/></g>'),
  view(lines){
    this.shown=[];
    return playfield('ps',{ask:'뒤섞인 문장을 <mark>알맞은 순서</mark>로 놓으세요',go:'<div class="worth"><span>지금 맞히면</span><b id="ps-points"></b></div>'+goButton('인쇄하기','check','문장을 모두 놓아 주세요')},
      `<div class="ps-page" aria-hidden="true"></div><div class="ps-strips">${order.map((i,k)=>`<button class="ps-strip" data-pick="${i}" style="--tilt:${[-.7,.5,-.3,.8,-.5][k%5]}deg">${escapeText(lines[i])}</button>`).join('')}</div>
      <div class="ps-news"><div class="ps-mast">호<br>외<small>쌤메이드 신문<br>제${round+1}호</small></div>
      <div class="ps-slots" role="group" aria-label="편집한 기사">${lines.map((_,k)=>`<button class="ps-slot" data-undo="${k}"><b>${k+1}</b><span></span></button>`).join('')}</div><i class="ps-ink" aria-hidden="true"></i></div>`);
  },
  sync(lines){
    stage.querySelectorAll('[data-pick]').forEach(b=>{const used=picked.includes(Number(b.dataset.pick));b.classList.toggle('is-used',used);b.disabled=used;});
    stage.querySelectorAll('[data-undo]').forEach((b,k)=>{
      const i=picked[k], empty=i===undefined, fresh=!empty&&!this.shown.includes(i);
      b.disabled=empty;b.classList.toggle('is-empty',empty);b.classList.toggle('is-next',k===picked.length);b.classList.remove('is-wrong','is-after');
      b.lastElementChild.textContent=empty?(k===picked.length?(k?'다음 문장이 들어갈 자리':'첫 문장이 들어갈 자리'):''):lines[i];
      if(empty)b.setAttribute('aria-label',(k+1)+'번째 빈칸');else b.removeAttribute('aria-label');
      if(!fresh||calm)return;
      // 책상 위 문장이 있던 자리에서 지면으로 옮겨 옵니다
      const from=stage.querySelector(`[data-pick="${i}"]`).getBoundingClientRect(), to=b.getBoundingClientRect();
      b.animate([{transform:`translate(${from.left-to.left}px,${from.top-to.top}px)`,zIndex:5},{transform:'none',zIndex:5}],{duration:320,easing:'cubic-bezier(.3,.9,.3,1)'});
      sound(noise=>noise(0,.16,'highpass',1800,4200,.12));
    });
    this.shown=[...picked];
    $('ps-points').textContent=pressPoints()+'점';
    tell(picked.length===lines.length?'처음부터 소리 내어 읽어 보세요. 바꾸려면 지면의 문장을 누르세요':'그래서, 그, 다음 날처럼 앞 문장을 가리키는 말을 찾아보세요');
  },
  wrong(k){
    stage.querySelectorAll('[data-undo]').forEach((b,i)=>{b.classList.toggle('is-wrong',i===k);b.classList.toggle('is-after',i>k);});
    $('ps-points').textContent=pressPoints()+'점';
    tell('줄이 그어진 문장부터 눌러 떼어 내고 다시 앉히세요');
    sound((noise,tone)=>{noise(0,.35,'lowpass',900,200,.4);buzz(tone,.2);});
  },
  play(done){
    tell('찍는 중');
    stage.querySelector('.ps').classList.add('is-rolling');
    sound((noise,tone)=>{for(let i=0;i<9;i++){noise(i*.13,.09,'bandpass',500,900,.3);tone(i*.13,.06,'square',95,70,.07);}tone(1.5,.09,'sine',190,60,.6);chime(tone,1.65);});
    after(1450,()=>stage.querySelector('.ps').classList.add('is-printed'));
    after(1900,done);
  },
};
