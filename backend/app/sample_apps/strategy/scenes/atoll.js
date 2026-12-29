// 좌표 섬 탐사대: 등불 아래 펼친 낡은 해도가 좌표평면이고, 원점 둘레에 섬이 그려져 있습니다. 등대에서 잰 거리로 보물이 묻힌 점을 찾아 가위표를 합니다.
// 점마다 좌표를 적어 두지 않고 축의 눈금만 보여 줍니다. 고른 점과 등대의 좌표만 이름표로 확인합니다.
css(`
:root{--bg:#0c0704;--light:#6d4116;--lx:36%;--ly:52%;--key:#f3b95a;--field:#241407;--strip:#1d1108;--go:#f3b95a;--go-ink:#271303;--pick:#d8402b;--pick-ink:#fff;--light-ok:#6b6a1c}
/* 등불을 켠 선장실 책상 위에 펼친 낡은 해도 */
.atl::before{content:"";position:absolute;inset:-60vh -50vw;z-index:-3;opacity:.75;background:repeating-linear-gradient(91deg,#0000 0 5px,#0000002e 5px 7px,#0000 7px 19px,#ffffff08 19px 20px),repeating-linear-gradient(0deg,#3a200d 0 118px,#120903 118px 121px);mask:radial-gradient(ellipse 60vw 70vh at 42% 50%,#000,#0004)}
.at-map{position:absolute;left:0;top:calc(var(--u)*-.6);width:calc(var(--u)*68);height:calc(var(--u)*38)}.at-map>svg{position:relative;z-index:-1;filter:drop-shadow(0 calc(var(--u)*.9) calc(var(--u)*1.4) #000d)}
.at-map text{font:600 2.2px var(--math);fill:#2b170a}.at-map .at-var{font-style:italic;font-size:3px}
.at-point{position:absolute;left:calc(var(--u)*var(--x));top:calc(var(--u)*var(--y));width:calc(var(--u)*6.4);height:calc(var(--u)*6.4);display:grid;place-items:center;transform:translate(-50%,-50%)}
.at-point::before{content:"";width:calc(var(--u)*1.5);height:calc(var(--u)*1.5);border-radius:50%;background:#2b170a}
.at-point:hover:not(:disabled)::before{width:calc(var(--u)*2.8);height:calc(var(--u)*2.8);background:#a92416}
.at-point svg{position:absolute;width:calc(var(--u)*5);pointer-events:none}
.at-point.is-beacon::after{content:"";position:absolute;z-index:-1;width:calc(var(--u)*13);height:calc(var(--u)*13);border-radius:50%;pointer-events:none;background:radial-gradient(circle,#fff6c4 0,#ffd968a6 28%,#ffd96800 68%)}
.at-point.active::before,.at-point.is-found::before,.at-point.is-beacon::before{opacity:0}
.at-tag{position:absolute;left:50%;top:100%;transform:translate(-50%,-22%);display:none;padding:0 .35em;font:600 calc(var(--u)*2.1)/1.35 var(--math);color:#fff3dc;background:#2b170a;white-space:nowrap;z-index:2}
.at-point:is(.active,.is-beacon,.is-found) .at-tag{display:block}.at-point.active .at-tag{background:#b32717}.at-point.is-found .at-tag{background:#17653b}.at-point.is-empty .at-tag{background:#b32717}
.at-side{display:none}
.at-read{position:absolute;left:calc(var(--u)*73);right:0;top:calc(var(--u)*-.6);height:calc(var(--u)*38);display:flex;flex-direction:column}
.at-read h3{padding-bottom:calc(var(--u)*.8);border-bottom:2px solid var(--key);font:700 calc(var(--u)*2.2)/1.3 var(--myung);color:var(--key)}
.at-clue{padding:calc(var(--u)*.9) 0;border-bottom:1px solid var(--line);font-size:calc(var(--u)*2);line-height:1.25;color:var(--sub)}.at-clue b{display:block;font-size:calc(var(--u)*4.4);color:#fff}.at-clue span{font-family:var(--math);font-size:1.2em;color:var(--ink)}
#hint{margin-top:calc(var(--u)*1.4);font-size:calc(var(--u)*1.8);font-weight:700;border-color:#f3b95a99}
.at-worth{margin-top:auto;font-size:calc(var(--u)*2);color:var(--sub)}.at-worth b{font-size:1.7em;color:var(--key)}
@media(min-width:701px){.dock .tip{max-width:calc(var(--u)*68)}}
@media(max-width:700px){#stage .play .at-map{position:relative;left:0;top:0;--u:calc((100vw - 28px)/68);margin:14px 0 20px}.at-map text{font-size:3px}.at-map .at-var{font-size:4px}.at-point{width:44px;height:44px}.at-tag{font-size:16px}#stage .play .at-side{display:none}#stage .play .at-read{display:block;padding:12px;background:#1d1108}.at-read h3{font-size:17px}.at-clue{font-size:17px}.at-clue b{display:inline;font-size:22px}.at-worth{font-size:17px;margin-top:10px}#hint{font-size:17px}}
`);
const atXY=i=>[33+(i%5-2)*12.4,19+(Math.floor(i/5)-2)*7.6];
const AT_LIGHT=art(50,50,'<path d="M18 47 21 18H29L32 47Z" fill="#fff" stroke="#2b170a" stroke-width="2"/><path d="M20.200 26H29.800L30.600 34H19.400Z" fill="#c8321f"/><path d="M19 18V10L25 5 31 10V18Z" fill="#2b170a"/><path d="M22 11H28V16H22Z" fill="#fff3a6"/>');
const AT_CROSS=art(50,50,'<path d="M10 10 40 40M40 10 10 40" stroke="#c8321f" stroke-width="9"/>');
const AT_HOLE=art(50,50,'<ellipse cx="25" cy="28" rx="21" ry="13" fill="#7a5a2c"/><ellipse cx="25" cy="30" rx="16" ry="9" fill="#3e2b10"/>');
const AT_CHEST=art(50,50,'<path d="M5 22Q5 9 16 9H34Q45 9 45 22V42H5Z" fill="#8a4a1c" stroke="#2c1806" stroke-width="2.400"/><path d="M5 22H45M13 9V42M37 9V42" stroke="#f0b914" stroke-width="3.400"/><path d="M20 18H30V29H20Z" fill="#f0b914" stroke="#2c1806" stroke-width="2"/>');
const atNum=n=>String(n).replace('-','−');
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.at-map','이 섬의 점 가운데 <mark>한 곳에 보물</mark>이 묻혀 있습니다'],
    ['.at-read>div:not(.at-worth)','등대에서 보물까지의 <mark>거리</mark>입니다. 가로로 간 칸과 세로로 간 칸을 더한 수입니다'],
    ['#hint','거리가 맞는 점이 여러 개면 등대를 <mark>하나 더</mark> 켜세요. 대신 2점이 깎입니다'],
    ['.at-map','보물이 있을 <mark>점을 누르고</mark> 땅을 파세요'],
  ],
  mat:'paper',
  prop:()=>art(260,170,'<defs><radialGradient id="atz"><stop stop-color="#f7e6b8"/><stop offset="1" stop-color="#b98a45"/></radialGradient></defs><path d="M12 26 74 14 132 26 192 12 250 24 244 150 190 140 130 154 72 142 16 154Z" fill="url(#atz)"/><path d="M74 14 72 142M132 26 130 154M192 12 190 140" stroke="#7a5222" stroke-opacity=".6" stroke-width="2"/><path d="M52 92C50 62 84 46 126 46S210 60 208 90 170 126 128 126 54 120 52 92Z" fill="#4f8b86" opacity=".45"/><path d="M66 90C66 68 94 58 126 58S194 68 194 90 164 114 128 114 66 112 66 90Z" fill="#fbeec6" stroke="#6b4419" stroke-width="2"/><path d="M26 86H236M130 26V150" stroke="#2b170a" stroke-width="2.400"/><path d="M84 106Q100 82 118 98T154 74" fill="none" stroke="#2b170a" stroke-width="3" stroke-dasharray="6 6"/><path d="M156 60l22 22M178 60l-22 22" stroke="#b32717" stroke-width="7"/>'),
  view(){
    const x=n=>33+n*12.4, y=n=>19-n*7.6, far=[-6,-5,-4,-3,-2,-1,1,2,3,4,5,6];
    return playfield('atl',{ask:'등대에서 잰 거리로 <mark>보물이 묻힌 점</mark>을 찾으세요',go:goButton('여기를 파기','commit','점 하나를 골라 주세요')},`<div class="at-map keep">${art(68,38,`
      <defs><radialGradient id="atp" cx=".46" cy=".46" r=".72"><stop stop-color="#f3dfae"/><stop offset=".62" stop-color="#d9b775"/><stop offset="1" stop-color="#93672f"/></radialGradient><radialGradient id="ati" cy=".44" r=".62"><stop stop-color="#fbeec6"/><stop offset="1" stop-color="#e2bd74"/></radialGradient><clipPath id="atc"><path d="M0 0H68V38H0Z"/></clipPath></defs>
      <path d="M-.4 .5 5-.3 13 .2 24-.4 37 .1 49-.4 60 .2 68.500-.3 68.200 7 68.700 16 68.100 25 68.600 33 68.300 38.400 58 38.100 45 38.600 31 38.100 18 38.500 7 38 -.5 38.400-.1 29-.6 19-.1 9Z" fill="url(#atp)"/>
      <g clip-path="url(#atc)"><path d="M2 14C4 4 14 -1 26 -2S50 -1 60 4 68 20 64 30 46 41 32 40 6 39 2 30 0 20 2 14Z" fill="#4f8b86" opacity=".5"/><path d="M3.400 14.600C6 5 15 1 26.500 0S50 0 59 5 66 20 62.500 29 45.500 39 32 38.500 7.500 37.500 3.600 29.500 1.500 20 3.400 14.600Z" fill="none" stroke="#2c5f5c" stroke-width=".22" stroke-dasharray=".9 .6"/></g>
      <path d="M4.600 15C7 6 16 2 27 1S49 1 58 6 64 20 61 28 45 37.500 32 37 9 36 5 29 3 20 4.600 15Z" fill="url(#ati)" stroke="#6b4419" stroke-width=".4"/>
      <path d="${far.map(n=>`${x(n)>0&&x(n)<68?`M${x(n)} .4V37.800`:''}${y(n)>0&&y(n)<38?`M.4 ${y(n)}H67.800`:''}`).join('')}" stroke="#2b170a" stroke-width=".16" opacity=".5"/><path d="M.4 19H67.600M33 .4V37.800" stroke="#2b170a" stroke-width=".5"/>
      ${[-2,-1,1,2].map(n=>`<text x="${x(n)+.6}" y="21.300">${atNum(n)}</text><text x="32.300" y="${y(n)-.6}" text-anchor="end">${atNum(n)}</text>`).join('')}<text x="32.300" y="21.300" text-anchor="end">0</text><text class="at-var" x="65.400" y="18">x</text><text class="at-var" x="34.200" y="2.800">y</text>`)}
      <div role="group" aria-label="좌표평면">${r.options.map((v,i)=>{const [x,y]=atXY(i);return `<button class="at-point bare" style="--x:${x};--y:${y}" data-pick="${i}" aria-label="${v}"><span class="at-tag">${v}</span></button>`;}).join('')}</div></div>
      <div class="at-side" aria-hidden="true"></div><div class="at-read"><h3>보물까지의 거리</h3><div id="at-clues" aria-live="polite"></div><button id="hint"></button><p class="at-worth">지금 맞히면 <b id="at-now"></b></p></div>`);
  },
  clues(){
    $('at-clues').innerHTML=r.hints.slice(0,used).map(h=>{const m=/^(.*)에서 (\d+)칸$/.exec(h);return m?`<div class="at-clue"><span>${m[1]}</span> 등대에서<b>${m[2]}칸</b></div>`:`<div class="at-clue">${escapeText(h)}</div>`;}).join('');
    $('at-now').textContent=12-2*used+'점';
    $('hint').textContent='다음 등대 켜기 (2점 깎임)';$('hint').hidden=used===3;
    r.beacons.slice(0,used).forEach(i=>{const b=stage.querySelector(`[data-pick="${i}"]`);if(!b.classList.contains('is-beacon')){b.classList.add('is-beacon');b.insertAdjacentHTML('afterbegin',AT_LIGHT);}});
  },
  hint(){ this.clues(); sound((noise,tone)=>{tone(0,.5,'triangle',330,330,.14);tone(.12,.6,'triangle',494,494,.12);}); },
  sync(last){
    tell(picks.length?r.options[picks[0]]+'에서 등대까지 가로 칸과 세로 칸을 더해 보세요':'거리는 가로로 움직인 칸과 세로로 움직인 칸을 더한 수입니다');
    stage.querySelectorAll('.at-x').forEach(x=>x.remove());
    if(picks.length)stage.querySelector(`[data-pick="${picks[0]}"]`).insertAdjacentHTML('beforeend',AT_CROSS.replace('class=""','class="at-x"'));
    if(last===undefined)return this.clues();
    sound((noise,tone)=>{noise(0,.08,'bandpass',1200,700,.25);tone(.02,.08,'sine',260,180,.2);});
  },
  play(gain,done){
    const at=i=>stage.querySelector(`[data-pick="${i}"]`), dig=(b,svg)=>{b.classList.toggle('is-empty',svg===AT_HOLE);b.querySelectorAll('svg').forEach(s=>s.remove());b.insertAdjacentHTML('afterbegin',svg);b.classList.add('is-found');};
    tell('파는 중');
    sound((noise,tone)=>{[.1,.45,.8].forEach(d=>noise(d,.2,'bandpass',900,400,.45));gain>0?chime(tone,1.1):tone(1.1,.35,'sine',300,170,.2);});
    after(1050,()=>{dig(at(picks[0]),gain>0?AT_CHEST:AT_HOLE);tell(gain>0?'보물 상자를 찾았습니다':'여기는 빈 모래였습니다');});
    after(gain>0?1100:1700,()=>{if(gain>0)return;dig(at(r.answer[0]),AT_CHEST);tell('보물은 '+r.options[r.answer[0]]+'에 있었습니다');});
    after(gain>0?1800:2400,done);
  },
};
