// 공동 어장의 겨울: 눈 내리는 밤바다를 위에서 내려다봅니다. 점선 안이 공동 어장이고 물고기 한 마리가 자원 1입니다. 몰래 고르는 동안에는 바다가 사라지고 등불만 남습니다.
css(`
:root{--bg:#030a14;--light:#1b466b;--lx:38%;--ly:40%;--key:#ffc46b;--go:#ffc46b;--go-ink:#241504;--strip:#0b1a29;--light-ok:#1f5e5a}
/* 눈 내리는 밤바다. 섬마다 창에 불을 켠 마을이 있고, 점선 안이 함께 쓰는 어장입니다 */
.ct::before{content:"";position:absolute;inset:calc(-60vh - 400px) -50vw -60vh;z-index:2;pointer-events:none;opacity:.55;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='360' height='400' fill='%23fff'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3Ccircle cx='120' cy='90' r='1.3' opacity='.7'/%3E%3Ccircle cx='210' cy='40' r='1.6' opacity='.8'/%3E%3Ccircle cx='300' cy='130' r='2.1' opacity='.6'/%3E%3Ccircle cx='70' cy='190' r='1.5' opacity='.7'/%3E%3Ccircle cx='180' cy='240' r='2.2' opacity='.5'/%3E%3Ccircle cx='330' cy='280' r='1.4' opacity='.8'/%3E%3Ccircle cx='110' cy='330' r='1.8' opacity='.6'/%3E%3Ccircle cx='250' cy='370' r='1.3' opacity='.7'/%3E%3C/svg%3E");animation:ct-snow 26s linear infinite}@keyframes ct-snow{to{transform:translateY(400px)}}
.ct-chart{position:absolute;left:0;top:0;width:calc(var(--u)*100);height:calc(var(--u)*37);z-index:-1}
.ct-land{position:absolute;left:calc(var(--u)*var(--x));top:calc(var(--u)*.5);width:calc(var(--u)*20);text-align:center;font-size:calc(var(--u)*1.9);font-weight:600;color:#12283b}.ct-land strong{display:block;font:700 calc(var(--u)*2.8)/1.3 var(--myung)}
.ct-fish{position:absolute;left:calc(var(--u)*var(--x));top:calc(var(--u)*var(--y));width:calc(var(--u)*4.6);transition:left .8s var(--late),top .8s var(--late),opacity .2s calc(var(--late) + .6s)}.ct-fish.is-gone{opacity:0}
.ct-one .ct-body{fill:#cfe9fb}.ct-one .ct-dark{fill:#6fa6cc}.ct-fish.is-new .ct-body{fill:#8df0b8}.ct-fish.is-new .ct-dark{fill:#3aa871}
.ct-got{position:absolute;left:calc(var(--u)*(var(--x) + 5));top:calc(var(--u)*8.3);width:calc(var(--u)*10);text-align:center;font-size:calc(var(--u)*2.6);font-weight:800;color:var(--key)}
.ct-side{position:absolute;left:calc(var(--u)*76);right:0;top:calc(var(--u)*.6)}
.ct-stock{font-size:calc(var(--u)*2);color:var(--sub)}.ct-stock b{display:block;padding-top:.08em;font:800 calc(var(--u)*12)/1 var(--sign);letter-spacing:-.04em;font-variant-numeric:tabular-nums;color:#fff}.ct-stock b.is-low{color:#ff8b78}
.ct-rules{margin-top:calc(var(--u)*2);border-top:2px solid #fff9;font-size:calc(var(--u)*1.9)}.ct-rules p{display:flex;justify-content:space-between;padding:calc(var(--u)*.55) 0;border-bottom:1px solid var(--line)}.ct-rules strong{font-size:1.15em;color:var(--key)}
.ct-log{margin-top:calc(var(--u)*1.2);font-size:calc(var(--u)*1.8)}
@media(min-width:701px){.play.ct:not(.ct-secret){top:calc(var(--u)*1)}}
/* 몰래 고르는 동안에는 바다가 사라지고 등불 하나만 남습니다 */
body:has(.ct-secret){--light:#5a3a14;--lx:50%;--ly:42%}.ct-secret::before{display:none}
.ct-crews{position:absolute;inset:calc(var(--u)*3) 0 calc(var(--u)*4);display:grid;grid-template-rows:repeat(3,1fr);gap:calc(var(--u)*1)}
.ct-crew{display:flex;align-items:center;justify-content:space-between;padding:0 calc(var(--u)*3);border:calc(var(--u)*.16) solid #ffffff24;background:#0b0f1499;font-size:calc(var(--u)*2.5);color:var(--sub)}.ct-crew strong{font:700 calc(var(--u)*4.8)/1.2 var(--myung)}.ct-crew.is-now{color:#2a1804;border-color:#ffe6b8;background:linear-gradient(90deg,#ffe1a6,#f0b552);box-shadow:0 0 calc(var(--u)*4) #ffb84a66}
.ct-nets{position:absolute;inset:calc(var(--u)*1) 0 0;display:grid;grid-template-columns:repeat(5,1fr);gap:calc(var(--u)*1.4)}
.ct-pick{display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:calc(var(--u)*.7);padding:calc(var(--u)*1.2);border:calc(var(--u)*.18) solid #b98a4a8c;background:linear-gradient(#241a10,#120d08);box-shadow:0 calc(var(--u)*.8) calc(var(--u)*2) #000b;font-size:calc(var(--u)*3);transition:transform .15s}.ct-pick .ct-one{width:calc(var(--u)*9)}.ct-pick b{margin-top:calc(var(--u)*1)}.ct-pick:hover:not(:disabled){background:linear-gradient(#4a3216,#241708);transform:translateY(calc(var(--u)*-.6))}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:0 24px}.tile{padding:8px 0;border-bottom:1px solid var(--line)}.tile b{float:right}.meter{height:10px;margin-top:6px;background:#ffffff26}.meter i{display:block;height:100%;background:var(--key)}
@media(max-width:700px){#stage .play .ct-chart{position:absolute;left:14px;top:8px;--u:calc((100vw - 28px)/72);width:calc(var(--u)*100);height:calc(var(--u)*37)}#stage .play .ct-sea{--u:calc((100vw - 28px)/72);height:calc(var(--u)*37)}.ct-land{top:calc(var(--u)*-.5);font-size:13px;line-height:1.1}.ct-land strong{font-size:16px;line-height:1.2}.ct-stock b{font-size:64px}.ct-stock,.ct-rules,.ct-log{font-size:17px}.ct-crews{grid-auto-rows:84px;grid-template-rows:none}.ct-crew{padding:0 16px;font-size:18px}.ct-crew strong{font-size:30px}.ct-nets{grid-template-columns:1fr}.ct-pick{flex-direction:row;justify-content:flex-start;min-height:62px;font-size:20px}.ct-pick .ct-one{width:42px}.ct-pick b{margin:0 0 0 auto}.grid{grid-template-columns:1fr}}
`);
const CT_X=[1,26,51];
// 물고기 40마리의 자리: 여덟 마리씩 다섯 줄. 앞 번호부터 채워 적게 남으면 어장이 비어 보입니다
const CT_SPOT=Array.from({length:40},(_,i)=>{const c=(i*5)%8, row=Math.floor(i/8);return [4+c*8.2+(row%2)*3+scatter(i)*1.4,14+row*4.2+scatter(i+60)*.9];});
const ctFish=art(60,30,'<path class="ct-body" d="M2 15Q18-1 42 9L58 1Q53 15 58 29L42 21Q18 31 2 15Z"/><path class="ct-dark" d="M2 15Q22 19 42 15L56 15Q56 22 58 29L42 21Q18 31 2 15Z"/><circle cx="13" cy="11.500" r="2.400" fill="#07182a"/>','ct-one');
const ctSpot=(i,on)=>`<i class="ct-fish${on?'':' is-gone'}" style="--x:${CT_SPOT[i][0].toFixed(1)};--y:${CT_SPOT[i][1].toFixed(1)};--late:0s">${ctFish}</i>`;
// 눈 덮인 섬 셋과 창에 불을 켠 집들, 달빛이 비치는 공동 어장
const CT_HOUSE=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-1.300 0V-1.700H1.300V0Z" fill="#5a3a22"/><path d="M-1.700-1.500 0-3 1.700-1.500Z" fill="#f6fbff"/><path d="M-.500-.300V-1.200H.500V-.300Z" fill="#ffd27a"/></g>`;
const CT_CHART=art(100,37,`<defs><linearGradient id="cti" x2=".3" y2="1"><stop stop-color="#ffffff"/><stop offset=".6" stop-color="#cfdde9"/><stop offset="1" stop-color="#7e98b0"/></linearGradient><radialGradient id="ctm" cx=".42" cy=".1" r=".95"><stop stop-color="#3f97c4"/><stop offset=".5" stop-color="#17537c"/><stop offset="1" stop-color="#0a2c49"/></radialGradient><radialGradient id="ctw"><stop stop-color="#ffc46b" stop-opacity=".55"/><stop offset="1" stop-color="#ffc46b" stop-opacity="0"/></radialGradient></defs>
  <path d="M1 12.600H72V35.600H1Z" fill="url(#ctm)" stroke="#a9dcff" stroke-width=".28" stroke-dasharray="1.600 .9"/>
  ${Array.from({length:15},(_,i)=>`<path d="M${(4+scatter(i)*62).toFixed(1)} ${(14.500+scatter(i+40)*19).toFixed(1)}q1.200-.600 2.400 0t2.400 0" fill="none" stroke="#c9ebff" stroke-opacity=".22" stroke-width=".2"/>`).join('')}
  ${[11,36,61].map((x,i)=>`<g transform="translate(${x} ${i*.3})"><ellipse cx="7" cy="-.9" rx="5" ry="2.700" fill="url(#ctw)"/><path d="M-9.500 4C-10-.4-4-1.200 0-.6S10-1 9.600 3.600 4 8.200-1 7.600-9 8-9.500 4Z" fill="#061524" transform="translate(.4 1)"/><path d="M-9.500 3.400C-10-1-4-1.600 0-1S10-1.400 9.600 3 4 7.600-1 7-9 7.400-9.500 3.400Z" fill="url(#cti)"/>${CT_HOUSE(7.4,.5,1.1)}${CT_HOUSE(-7.6,.4,.95)}${CT_HOUSE(4.6,-.2,.8)}</g>`).join('')}`,'ct-chart');
const ctSea=(n,income=earnings)=>`${CT_CHART}<div class="ct-sea" role="img" aria-label="어장에 물고기 ${n}마리">${villages.map((v,i)=>`<div class="ct-land" style="--x:${CT_X[i]}"><strong>${v}</strong><span data-income>소득 ${income[i]} / 12</span></div>`).join('')}${Array.from({length:40},(_,i)=>ctSpot(i,i<n)).join('')}</div>`;
const ctStock=n=>`<div class="ct-stock">어장에 남은 물고기<b id="ct-stock" class="${n<15?'is-low':''}">${n}</b>많아도 40마리까지만 삽니다</div>`;
const ctCrews=now=>`<div class="ct-crews">${villages.map((v,i)=>`<div class="ct-crew ${i===now?'is-now':''}"><strong>${v}</strong><span>${i<now?'결정했음':i===now?'지금 차례':'기다리는 중'}</span></div>`).join('')}</div>`;
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.ct-stock','세 마을이 함께 쓰는 <mark>어장</mark>입니다. 지금 물고기가 이만큼 있습니다'],
    ['.ct-sea>*','계절마다 <mark>몇 마리를 잡을지</mark> 이야기한 뒤, 마을마다 몰래 정합니다. 잡은 만큼 소득이 됩니다'],
    ['.ct-rules','<mark>남긴 물고기</mark>가 많아야 다시 많이 늘어납니다'],
    ['.ask','다섯 계절 뒤 세 마을의 소득이 모두 <mark>12 이상</mark>, 어장에 <mark>15마리 이상</mark> 남으면 함께 성공입니다'],
  ],
  prop:()=>art(250,170,`<svg x="0" y="6" width="250" height="130" viewBox="-11 -5 22 13"><path d="M-9.500 4C-10-.4-4-1.200 0-.6S10-1 9.600 3.600 4 8.200-1 7.600-9 8-9.500 4Z" fill="#0a2c49" transform="translate(.3 .9)"/><path d="M-9.500 3.400C-10-1-4-1.600 0-1S10-1.400 9.600 3 4 7.600-1 7-9 7.400-9.500 3.400Z" fill="#dbe7f1"/>${CT_HOUSE(-4.6,2.6,1.7)}${CT_HOUSE(3.4,3.6,2)}${CT_HOUSE(-.4,1,1.3)}</svg>${[[34,132],[104,146],[176,130]].map(([x,y])=>`<svg x="${x}" y="${y}" width="52" height="26" viewBox="0 0 60 30"><path d="M2 15Q18-1 42 9L58 1Q53 15 58 29L42 21Q18 31 2 15Z" fill="#cfe9fb"/></svg>`).join('')}`),
  council(){
    const past=[30,...history.map(h=>Number((/= (\d+)<\/p>$/.exec(h)||[])[1])).filter(n=>n>=0)];
    return playfield('ct',{ask:'세 마을이 <mark>얼마씩 잡을지</mark> 먼저 의논하세요',tip:'한 마을이 1~5마리를 잡습니다. 약속을 지킬지는 각 마을이 몰래 정합니다',go:goButton('몰래 고르기','choose')},
      `${ctSea(stock)}<div class="ct-side">${ctStock(stock)}<div class="ct-rules"><p>10마리 이상 남기면<strong>+8</strong></p><p>그보다 적게 남기면<strong>+2</strong></p><p>다 잡으면<strong>어장이 닫힘</strong></p></div>${past.length>1?`<div class="ct-log">계절마다 남은 수<br>${past.join(', ')}</div>`:''}</div>`);
  },
  handoff(i){ return playfield('ct ct-secret',{ask:`${villages[i]} 모둠이 기기를 받으세요`,tip:'다른 모둠은 고개를 돌려 주세요. 셋이 모두 고른 뒤 함께 공개합니다',go:goButton('준비됐어요','ready')},ctCrews(i)); },
  choose(i){
    return playfield('ct ct-secret',{ask:`${villages[i]}은 몇 마리를 잡을까요?`,tip:`어장에 ${stock}마리, 우리 마을 소득은 ${earnings[i]} / 12입니다. 이번을 포함해 ${6-season}계절이 남았습니다`},
      `<div class="ct-nets">${[1,2,3,4,5].map(n=>`<button class="ct-pick" data-catch="${n}">${ctFish.repeat(n)}<b>${n}마리</b></button>`).join('')}</div>`);
  },
  // 고른 수는 드러내지 않고, 접는 소리만 냅니다
  sealed(n,done){ sound((noise,tone)=>{noise(0,.18,'highpass',1800,3600,.12);tone(.16,.14,'sine',150,60,.5);}); after(180,done); },
  gather(){ return playfield('ct ct-secret',{ask:'세 마을의 결정이 모두 끝났습니다',tip:'의논한 대로 골랐을까요?',go:goButton('함께 열어 보기','reveal')},ctCrews(3)); },
  haul(before,total){ return playfield('ct',{ask:'세 마을이 잡은 물고기는 모두 '+total+'마리입니다'},`${ctSea(before,total>before?earnings:earnings.map((v,i)=>v-orders[i]))}<div class="ct-side">${ctStock(before)}</div>`); },
  play(before,left,growth,done){
    const sea=stage.querySelector('.ct-sea'), fish=[...sea.querySelectorAll('.ct-fish')], total=orders.reduce((a,b)=>a+b,0);
    const gauge=n=>{$('ct-stock').textContent=n;$('ct-stock').classList.toggle('is-low',n<15);};
    sound((noise,tone)=>{noise(0,1.1,'lowpass',300,900,.3);[.7,.82,.94,1.06].forEach((d,k)=>tone(d,.1,'sine',380+k*80,700+k*80,.09));
      if(growth)[2.3,2.42,2.54,2.66].forEach((d,k)=>tone(d,.16,'sine',523+k*131,523+k*131,.1));else buzz(tone,2.2);});
    // 마을별로 잡은 만큼 그 섬으로 옮겨 갑니다
    after(700,()=>{
      let next=before-1;
      orders.forEach((n,i)=>{
        for(let k=0;k<n&&next>=0;k++,next--){const f=fish[next];f.style.setProperty('--late',k*.09+'s');f.style.setProperty('--x',CT_X[i]+7.6);f.style.setProperty('--y',2);f.classList.add('is-gone');}
        sea.insertAdjacentHTML('beforeend',`<span class="ct-got" style="--x:${CT_X[i]}">${n}마리</span>`);
      });
      sea.querySelectorAll('[data-income]').forEach((s,i)=>{s.textContent='소득 '+earnings[i]+' / 12';});
      gauge(left);
      tell(total>before?'어장에 있던 것보다 많이 잡으려 했습니다':'어장에 '+left+'마리가 남았습니다');
    });
    // 남은 물고기가 새끼를 칩니다
    after(2300,()=>{
      for(let i=left;i<left+growth;i++){const f=fish[i];f.style.setProperty('--x',CT_SPOT[i][0].toFixed(1));f.style.setProperty('--y',CT_SPOT[i][1].toFixed(1));f.style.setProperty('--late','0s');f.classList.remove('is-gone');f.classList.add('is-new');}
      gauge(left+growth);
      tell(growth?'봄이 오고 '+growth+'마리가 태어났습니다. 초록 물고기입니다':'어장이 닫혔습니다');
    });
    after(3400,done);
  },
};
