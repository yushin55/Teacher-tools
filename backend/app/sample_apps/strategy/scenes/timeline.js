// 빈칸 연표 대결: 문을 닫은 역사관의 벽을 가로지르는 놋쇠 연표 한 줄. 이미 걸린 두 사건 사이의 빈자리 가운데 새 사건이 들어갈 곳을 고르고, 뒤집어 연도를 확인합니다.
css(`
:root{--bg:#0c0407;--light:#6e1e30;--lx:50%;--ly:24%;--key:#e8b866;--field:#1d080e;--strip:#1d080e;--go:#e8b866;--go-ink:#2a0a12;--pick:#e8b866;--pick-ink:#2a0a12;--light-ok:#5a4a1e}
/* 문을 닫은 역사관. 놋쇠 레일에 걸린 사건들과, 아래 진열대에 놓인 새 사건의 명패 */
.tl::before{content:"";position:absolute;left:-50vw;right:-50vw;top:-60vh;height:calc(60vh + var(--u)*20.4);z-index:-2;background:repeating-linear-gradient(90deg,#0000 0 calc(var(--u)*1.6),#00000038 calc(var(--u)*1.6) calc(var(--u)*3.2));border-bottom:calc(var(--u)*.4) solid #3b1219;box-shadow:0 calc(var(--u)*.3) 0 #000}
.tl-axis{position:absolute;left:-50vw;right:-50vw;top:calc(var(--u)*11.4);height:calc(var(--u)*.7);background:linear-gradient(#fff0c4,#d29a45 40%,#6b4312);box-shadow:0 calc(var(--u)*.5) calc(var(--u)*.8) #000b}
.tl-wall{position:absolute;left:0;right:0;top:0;height:calc(var(--u)*19);display:flex;justify-content:center}
.tl-event{position:relative;flex:0 0 calc(var(--u)*13.4);display:grid;grid-template-rows:calc(var(--u)*9.6) calc(var(--u)*4.4) 1fr;text-align:center}
.tl-event::before{content:"";position:absolute;z-index:-1;left:-12%;right:-12%;top:calc(var(--u)*-4);height:calc(var(--u)*22);pointer-events:none;background:radial-gradient(ellipse 50% 50%,#ffd38a38,#0000)}
.tl-event b{align-self:end;padding:0 calc(var(--u)*.3);font:700 calc(var(--u)*2.6)/1.3 var(--myung);text-wrap:balance}
.tl-event::after{content:"";grid-row:2;grid-column:1;place-self:center;width:calc(var(--u)*2.8);height:calc(var(--u)*2.8);border-radius:50%;background:radial-gradient(circle at 34% 28%,#fff6d8,#e2ad57 46%,#7a4c14);box-shadow:0 calc(var(--u)*.4) calc(var(--u)*.7) #000b}
.tl-year{grid-row:3;font-size:calc(var(--u)*2.2);font-weight:700;line-height:1.3;word-break:keep-all;color:var(--key)}
.tl-event.is-good::after{background:radial-gradient(circle at 34% 28%,#dcffe9,#4cc988 50%,#14683c);box-shadow:0 0 calc(var(--u)*2) #4cc988}.tl-event.is-bad::after{background:radial-gradient(circle at 34% 28%,#ffe1db,#ff6b57 50%,#8a1a0d);box-shadow:0 0 calc(var(--u)*2) #ff6b57}.tl-event.is-shut .tl-year{visibility:hidden}
.tl-event.is-good .tl-year{color:#8af0b5}.tl-event.is-bad .tl-year{color:#ff9f90}
.tl-gap{flex:0 1 calc(var(--u)*13);display:grid;place-items:center;align-self:start;min-width:0;height:calc(var(--u)*7);margin:calc(var(--u)*8.2) calc(var(--u)*.4) 0;padding:0;border:calc(var(--u)*.24) dashed var(--key);font-size:calc(var(--u)*1.9);font-weight:700;color:var(--key);background:#1d080e}
.tl-gap:hover:not(:disabled){color:var(--pick-ink);background:var(--key);border-style:solid;box-shadow:0 0 calc(var(--u)*2.4) #e8b86699}
.is-busy .tl-gap{visibility:hidden}
.tl-hand{position:absolute;left:-50vw;right:-50vw;top:calc(var(--u)*20.8);bottom:-70vh;z-index:-1;background:radial-gradient(ellipse 60vw calc(var(--u)*11) at 50% calc(var(--u)*8),#5b1c29,#0000),linear-gradient(#22090f,#080205 70%)}
.tl-note{position:absolute;left:0;right:0;top:calc(var(--u)*23);min-height:calc(var(--u)*11.4);padding:calc(var(--u)*1.6) calc(var(--u)*2.6);color:#2a0f12;display:grid;grid-template-columns:calc(var(--u)*32) minmax(0,1fr);gap:calc(var(--u)*3);align-items:center;background:radial-gradient(ellipse at 40% 20%,#fffaf0,#ecdcbe);box-shadow:0 calc(var(--u)*.35) 0 #a87a3a,0 calc(var(--u)*1.6) calc(var(--u)*2.6) #000c,0 0 calc(var(--u)*5) #ffce8533}
.tl-note b{font:700 calc(var(--u)*4.2)/1.25 var(--myung)}.tl-note p{padding-left:calc(var(--u)*3);border-left:1px solid #a87a3a;font-size:calc(var(--u)*2.4);line-height:1.5}.tl-note.is-gone{visibility:hidden}
.tl-marks{display:inline-flex;gap:.35em;vertical-align:-.1em}.tl-marks i{width:1em;height:1em;border:2px solid #ffffff8c;border-radius:50%}.tl-marks .is-good{background:var(--ok);border-color:var(--ok)}.tl-marks .is-bad{background:var(--no);border-color:var(--no)}
@media(max-width:700px){#stage .play .tl-axis,#stage .play .tl-hand,.tl::before,.tl-event::before{display:none}#stage .play .tl-wall{flex-direction:column;gap:8px}.tl-event{flex:none;grid-template:auto/20px minmax(0,1fr) auto;align-items:center;gap:10px;text-align:left}.tl-event b{grid-area:1/2;font-size:20px}.tl-event::after{grid-area:1/1;width:16px;height:16px}.tl-year{grid-area:1/3;font-size:17px}.tl-gap{align-self:stretch;height:48px;margin:0;font-size:16px;flex:none}#stage .play .tl-note{order:-1;display:block;min-height:0;padding:14px}.tl-note b{font-size:24px}.tl-note p{padding:0;border:0;font-size:17px}}
`);
let marks=[]; // 이번 시대에서 카드마다 맞혔는지
const tlEvent=(e,mark='')=>`<div class="tl-event ${mark}"><b>${e.t}</b><span class="tl-year">${e.when}</span></div>`;
const tlTitle=()=>ERAS[round].name+': 새 사건이 들어갈 <mark>자리</mark>를 누르세요';
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.tl-note','새로 들어온 <mark>사건</mark>입니다. 설명 속에 앞뒤를 알 수 있는 단서가 있습니다'],
    ['.tl-wall','이미 걸린 사건의 <mark>앞, 사이, 뒤</mark> 가운데 알맞은 자리를 누르세요. 맞히면 3점입니다'],
  ],
  mat:'paper',
  prop:()=>art(280,150,'<defs><linearGradient id="tla" x2="0" y2="1"><stop stop-color="#fff0c4"/><stop offset=".4" stop-color="#d29a45"/><stop offset="1" stop-color="#6b4312"/></linearGradient><radialGradient id="tlb" cx=".34" cy=".28" r=".8"><stop stop-color="#fff6d8"/><stop offset=".46" stop-color="#e2ad57"/><stop offset="1" stop-color="#7a4c14"/></radialGradient></defs><path d="M-60 70H340V79H-60Z" fill="url(#tla)"/>'+[[40,'1919'],[240,'1950']].map(([x,y])=>`<circle cx="${x}" cy="74" r="18" fill="url(#tlb)"/><text x="${x}" y="124" text-anchor="middle" style="font:800 28px var(--sign)" fill="#e8b866">${y}</text>`).join('')+'<path d="M100 42h80v64h-80z" fill="#1d080e" stroke="#e8b866" stroke-width="3" stroke-dasharray="9 7"/><text x="140" y="90" text-anchor="middle" style="font:800 42px var(--sign)" fill="#e8b866">?</text>'),
  view(era){
    marks=[];
    return playfield('tl',{ask:tlTitle(),tip:'연도를 몰라도 괜찮습니다. 무엇이 먼저 일어나야 이 일이 생길 수 있을까요?',go:'<div class="worth"><span>이번 시대</span> <span class="tl-marks" id="tl-marks"></span></div>'},
      '<div class="tl-axis" aria-hidden="true"></div><div class="tl-wall" id="tl-wall"></div><div class="tl-hand" aria-hidden="true"></div><div class="tl-note" id="tl-hand" aria-live="polite"></div>');
  },
  wall(busy){
    const wall=$('tl-wall'); wall.classList.toggle('is-busy',!!busy);
    wall.innerHTML=line.map((e,i)=>`<button class="tl-gap" data-gap="${i}" aria-label="${i?line[i-1].t+', '+e.t+' 사이':e.t+' 앞'}에 놓기">여기</button>`+tlEvent(e,e.ok===undefined?'':e.ok?'is-good':'is-bad')).join('')+
      `<button class="tl-gap" data-gap="${line.length}" aria-label="${line.at(-1).t} 뒤에 놓기">여기</button>`;
    bind('gap',hang);
  },
  score(){ $('tl-marks').innerHTML=deck.map((_,i)=>`<i class="${i<marks.length?(marks[i]?'is-good':'is-bad'):''}"></i>`).join(''); },
  sync(){
    line=line.map(e=>({...e,ok:undefined}));
    this.wall(); this.score();
    const card=deck[turn], box=$('tl-hand'); box.classList.remove('is-gone');
    box.innerHTML=`<b>${card.t}</b><p>${card.d}</p>`;
    sound((noise,tone)=>{noise(0,.12,'bandpass',1600,900,.18);tone(.03,.1,'triangle',420,420,.1);});
  },
  // 고른 자리에 걸고 → 연도를 밝히고 → 틀렸으면 원래 자리로 옮깁니다
  play(card,gap,to,ok,done){
    const wall=$('tl-wall'); $('tl-hand').classList.add('is-gone');
    const before=line; line=[...before.slice(0,gap),{...card},...before.slice(gap)]; this.wall(true);
    const el=wall.querySelectorAll('.tl-event')[gap]; el.classList.add('is-shut'); line=before;
    sound((noise,tone)=>{noise(.02,.1,'lowpass',500,200,.5);tone(.05,.12,'sine',170,110,.3);ok?chime(tone,.65):(tone(.65,.3,'sine',240,150,.22),noise(1.5,.25,'bandpass',700,1500,.2));});
    after(600,()=>{el.classList.remove('is-shut');el.classList.add(ok?'is-good':'is-bad');marks[turn]=ok;this.score();stage.querySelector('.ask').textContent=ok?`${card.when}. 자리가 맞았습니다`:`${card.when}이라 이 자리가 아닙니다`;
      if(turn<deck.length-1)flash(ok?'right':'wrong',ok?'맞았어요':'다른 자리예요',card.t+', '+card.when,1050);}); // 마지막 카드는 곧바로 시대 판정이 뜹니다
    const back=()=>{stage.querySelector('.ask').innerHTML=tlTitle();done();};
    if(ok) return after(1700,back);
    after(1800,()=>{ // 원래 자리로
      const from=el.getBoundingClientRect(); line=[...before.slice(0,to),{...card,ok:false},...before.slice(to)]; this.wall(true); line=before;
      const next=wall.querySelectorAll('.tl-event')[to], at=next.getBoundingClientRect();
      if(!calm&&next.animate)next.animate([{transform:`translate(${from.left-at.left}px,${from.top-at.top}px)`},{transform:'none'}],{duration:600,easing:'cubic-bezier(.4,0,.2,1)'});
    });
    after(3100,back);
  },
  close(){ line=line.map(e=>{const k=deck.findIndex(h=>h.t===e.t);return {...e,ok:k<0?undefined:marks[k]};}); this.wall(true); $('tl-hand').remove(); stage.querySelector('.ask').textContent=ERAS[round].name+' 연표가 완성되었습니다'; },
};
