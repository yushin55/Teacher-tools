// 공동 어장의 겨울: 눈 내리는 바다의 단면. 물속 물고기 한 마리가 자원 1입니다.
css(`
.ct{gap:calc(var(--u)*1.1)}
.ct-top{position:relative;display:flex;align-items:baseline;justify-content:space-between;gap:.3em 1.2em;flex-wrap:wrap}
.ct-top p{color:#c4e4ee;font-size:max(13px,calc(var(--u)*1.55))}.ct-top p b{color:#ffe08a}
.ct-sea{position:relative;height:calc(var(--u)*35);border-radius:16px;overflow:hidden;box-shadow:inset 0 0 0 3px #bfe9f455,0 1em 2.4em #0009;isolation:isolate}
.ct-sea>svg{position:absolute;inset:0;width:100%;height:100%}
.ct-fish{transition:transform .9s cubic-bezier(.5,0,.3,1) var(--late,0s),opacity .35s calc(var(--late,0s) + .6s)}
.ct-fish.is-gone{opacity:0}.ct-fish.is-new{animation:ct-new .55s var(--late,0s) cubic-bezier(.3,1.7,.5,1) backwards}
@keyframes ct-new{from{opacity:0;transform:translate(var(--x),var(--y)) scale(0)}}
.ct-fish>g{animation:ct-swim var(--t) ease-in-out infinite alternate}@keyframes ct-swim{from{transform:translateX(-7px)}to{transform:translate(9px,3px)}}
.ct-boat{transition:transform 1s cubic-bezier(.4,0,.3,1)}.ct-boat>g{animation:ct-rock 2.4s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 80%}@keyframes ct-rock{from{transform:rotate(-2.5deg)}to{transform:rotate(2.5deg)}}
.ct-line{stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset .6s .9s}.ct-sea.is-out .ct-line{stroke-dashoffset:0}
.ct-wave{animation:ct-wave 5s ease-in-out infinite alternate}@keyframes ct-wave{to{transform:translateX(-46px)}}
.ct-sign{position:absolute;top:4%;left:var(--x);translate:-50% 0;min-width:calc(var(--u)*17);padding:.3em .8em .45em;border-radius:10px;color:#eafaff;background:#0b2c3ddd;box-shadow:0 0 0 2px var(--c),0 .3em .8em #0007;font-weight:800;font-size:max(13px,calc(var(--u)*1.6));line-height:1.3}
.ct-sign span{display:flex;justify-content:space-between;gap:.8em}.ct-sign span b{color:var(--c)}
.ct-bar{position:relative;height:.62em;margin-top:.25em;border-radius:99px;background:#041620;overflow:hidden}
.ct-bar i{display:block;height:100%;border-radius:99px;background:var(--c);transition:width .6s}
.ct-catch{position:absolute;left:var(--x);top:24%;translate:-50% 0;padding:.05em .7em;border-radius:99px;font-weight:900;font-size:max(16px,calc(var(--u)*2.3));color:#0b2c3d;background:var(--c);box-shadow:0 .2em .6em #0008;animation:ct-tag .45s cubic-bezier(.3,1.6,.5,1)}
@keyframes ct-tag{from{opacity:0;transform:scale(.3)}}
/* 자원 눈금: 5계절 뒤 목표는 15 이상 */
.ct-gauge{position:absolute;right:1.2%;top:4%;bottom:4%;padding:.4em 0 .6em;border-radius:12px;background:#0b2c3db8;width:calc(var(--u)*7.4);display:grid;grid-template-rows:auto 1fr;gap:.3em;justify-items:center;font-weight:900;color:#eafaff;font-size:max(13px,calc(var(--u)*1.5));line-height:1.15;text-align:center}
.ct-gauge b{font-size:1.7em;color:#8ff0ff}
.ct-tube{position:relative;width:calc(var(--u)*3);border-radius:99px;background:#041620cc;box-shadow:inset 0 0 0 3px #bfe9f4aa}
.ct-tube i{position:absolute;left:4px;right:4px;bottom:4px;border-radius:99px;background:linear-gradient(#8ff0ff,#2f9bc4);transition:height .8s}
.ct-tube span{position:absolute;right:100%;bottom:37.5%;margin-right:.35em;translate:0 50%;white-space:nowrap;padding:.05em .5em;border-radius:99px;background:#ffe08a;color:#1b1408;font-size:.92em}
.ct-tube::after{content:'';position:absolute;left:-.35em;right:-.35em;bottom:37.5%;height:3px;background:#ffe08a}
.ct-sea.is-closed{filter:grayscale(.75) brightness(.72)}
.ct-foot{display:grid;grid-template-columns:repeat(3,1fr) auto;gap:calc(var(--u)*1);align-items:stretch}
.ct-rule{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:.7em;padding:.5em .9em;border-radius:12px;background:#0b2c3dcc;box-shadow:inset 0 0 0 2px #7fd0e455;color:#d8f2fa;font-weight:700;font-size:max(13px,calc(var(--u)*1.5));line-height:1.35}
.ct-rule svg{width:calc(var(--u)*4);height:calc(var(--u)*4)}.ct-rule b{color:#ffe08a}
/* 지난 계절 기록: 제목 옆 단추를 누르면 바다 위로 펼쳐집니다 */
.ct-top details{margin:0 auto 0 0;padding:0;border:0;background:none}
.ct-top summary{padding:.35em 1.1em;border-radius:99px;background:#0b2c3dcc;box-shadow:inset 0 0 0 2px #7fd0e455;color:#d8f2fa;font-weight:800;font-size:max(13px,calc(var(--u)*1.5));cursor:pointer}
.ct-top summary:hover,.ct-top details[open] summary{box-shadow:inset 0 0 0 2px #8ff0ff}
.ct-log{position:absolute;z-index:4;left:0;top:calc(100% + .5em);max-width:100%;max-height:calc(var(--u)*33);overflow:auto;padding:.3em 1.4em 1em;border-radius:14px;background:#08222ff5;box-shadow:0 0 0 2px #7fd0e4,0 1em 2.4em #000b}
.ct-top .ct-log p{color:#eafaff;line-height:1.5}
/* 비공개 선택: 세 마을의 봉투 */
.ct-secret{min-height:calc(var(--u)*39);align-content:center;justify-items:center;text-align:center}
.ct-secret h2{font-size:max(24px,calc(var(--u)*4))}
.ct-secret p{color:#eafaff;text-shadow:0 1px 4px #04141e;font-size:max(15px,calc(var(--u)*1.9))}
.ct-mails{display:flex;gap:calc(var(--u)*3);justify-content:center}
.ct-mail{display:grid;justify-items:center;gap:.4em;font-weight:900;color:#d5ecf5;font-size:max(14px,calc(var(--u)*1.7));opacity:.62}
.ct-mail svg{width:calc(var(--u)*15)}
.ct-mail.is-now{opacity:1;color:#ffe08a;transform:translateY(calc(var(--u)*-1))}.ct-mail.is-now svg{filter:drop-shadow(0 0 22px var(--c))}
.ct-mail.is-shut{opacity:1;color:#eafaff}
.ct-mail .ct-seal{opacity:0;transform-box:fill-box;transform-origin:center;transform:scale(2);transition:.3s cubic-bezier(.5,0,.8,.6)}.ct-mail.is-shut .ct-seal{opacity:1;transform:none}
.ct-nets{display:grid;grid-template-columns:repeat(5,1fr);gap:calc(var(--u)*1.4);width:100%}
button.ct-net{display:grid;justify-items:center;gap:.2em;padding:calc(var(--u)*1.2) .3em calc(var(--u)*1);border:0;border-radius:16px;color:#eafaff;background:linear-gradient(#15506a,#0b2c3d);box-shadow:inset 0 0 0 2px #7fd0e477,0 .5em 1em #0007;font-size:max(18px,calc(var(--u)*2.7));font-weight:900}
button.ct-net:hover:not(:disabled){border:0;box-shadow:inset 0 0 0 3px #ffe08a,0 0 34px #7fd0e488;background:linear-gradient(#1c6584,#0f3a50)}
button.ct-net:active:not(:disabled){box-shadow:inset 0 0 0 3px #ffe08a}
.ct-net svg{width:calc(var(--u)*14);height:calc(var(--u)*13)}
.ct-facts{display:flex;gap:.8em;justify-content:center;flex-wrap:wrap}
.ct-facts span{padding:.25em 1em;border-radius:99px;background:#0b2c3dcc;color:#d8f2fa;font-weight:800;font-size:max(14px,calc(var(--u)*1.8))}.ct-facts b{color:#8ff0ff}
@media(max-width:700px){.ct-sea{height:270px}.ct-sign{min-width:0;font-size:11px;padding:.3em .5em}.ct-foot{grid-template-columns:1fr}.ct-rule svg{width:34px;height:34px}.ct-nets{grid-template-columns:repeat(3,1fr)}.ct-net svg{width:80px;height:74px}.ct-mail svg{width:84px}.ct-gauge{width:46px}.ct-tube{width:20px}}
`);
backdrop(art(1600,900,`
<defs>
  <linearGradient id="ctSky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#0d2536"/><stop offset=".6" stop-color="#24566d"/><stop offset="1" stop-color="#0c2b3d"/></linearGradient>
  <linearGradient id="ctDay" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#3d6d86"/><stop offset="1" stop-color="#b9d9e2"/></linearGradient>
  <linearGradient id="ctDeep" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2f9bbd"/><stop offset=".5" stop-color="#14607f"/><stop offset="1" stop-color="#07293f"/></linearGradient>
  <linearGradient id="ctGold" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff0b8"/><stop offset=".5" stop-color="#f2bd4b"/><stop offset="1" stop-color="#c07a1c"/></linearGradient>
</defs>
<rect width="1600" height="900" fill="url(#ctSky)"/>
<path d="M0 470 150 350 260 420 400 300 560 450 760 370 900 440 1080 310 1260 450 1400 370 1600 470V900H0Z" fill="#33718c"/><path d="M400 300 452 349 420 344 396 362 366 340 345 353ZM1080 310 1140 357 1110 352 1084 372 1050 346 1030 354ZM150 350 190 376 160 374 128 386 112 382Z" fill="#dff2f8" opacity=".75"/>
<path d="M0 520H1600V900H0Z" fill="#0d3347"/>${Array.from({length:26},(_,i)=>`<path d="M${(scatter(i)*1560).toFixed(0)} ${(540+scatter(i+50)*340).toFixed(0)}q18-9 36 0t36 0" stroke="#8fd3e6" stroke-opacity=".2" stroke-width="3" fill="none"/>`).join('')}
${Array.from({length:70},(_,i)=>`<circle class="ct-snow" cx="${(scatter(i+7)*1600).toFixed(0)}" cy="-10" r="${(1.6+scatter(i+80)*3).toFixed(1)}" fill="#fff" opacity="${(.35+scatter(i+160)*.55).toFixed(2)}" style="animation-duration:${(7+scatter(i+240)*9).toFixed(1)}s;animation-delay:-${(scatter(i+320)*16).toFixed(1)}s"/>`).join('')}`));
css(`.ct-snow{animation:ct-snow linear infinite}@keyframes ct-snow{to{transform:translate(70px,930px)}}`);

const CT_TINT=['#ff9d8a','#ffd97a','#9df0b4'], CT_X=[150,430,710];
const ctShape=(k=1)=>`<path d="M-15 0Q-4-11 11-3L20-10V10L11 3Q-4 11-15 0Z" transform="scale(${k})" fill="url(#ctGold)" stroke="#7a4a0c" stroke-width="1.4" stroke-linejoin="round"/><circle cx="${-8*k}" cy="${-1.5*k}" r="${1.7*k}" fill="#3a1f05"/>`;
// 마흔 마리의 자리. 늘 같은 자리에서 헤엄칩니다
const CT_SPOT=Array.from({length:40},(_,i)=>{const k=(i*17+5)%40;return [36+(k%10)*84+scatter(k)*34,150+Math.floor(k/10)*35+scatter(k+60)*16];});
const ctIsland=(x,i)=>`<g transform="translate(${x} 0)"><path d="M-104 128Q-84 92-38 88T40 82 104 128Z" fill="#7d8fa0"/><path d="M-96 116Q-78 90-38 86T42 80 92 112Q60 98 30 104T-40 104-96 116Z" fill="#f2fbff"/><path d="M-58 88V68H-28V90Z" fill="#c9794f"/><path d="M-64 70-43 52-22 70Z" fill="#f2fbff"/><rect x="-48" y="75" width="10" height="13" fill="#ffe08a"/><path d="M-10 90V62H26V88Z" fill="${['#b3574a','#d09a3c','#4f9468'][i]}"/><path d="M-17 65 8 42 33 65Z" fill="#f2fbff"/><rect x="0" y="70" width="12" height="11" fill="#ffe08a"/><path d="M50 88 62 58 74 88ZM52 74 62 50 72 74Z" fill="#2f6b57"/><path d="M57 62 62 50 67 62Z" fill="#fff"/></g>`;
const ctBoat=(x,i)=>`<g class="ct-boat" data-boat="${i}" style="transform:translate(${x+118}px,124px)"><path class="ct-line" pathLength="1" d="M0 6V74" stroke="#eafaff" stroke-width="2.500" fill="none"/><g><path d="M-30-8H30L20 11H-20Z" fill="${CT_TINT[i]}" stroke="#0b2c3d" stroke-width="2.500"/><path d="M-30-8H30V-3H-30Z" fill="#fff" opacity=".6"/><path d="M-6-8V-26H12V-8Z" fill="#eafaff" stroke="#0b2c3d" stroke-width="2"/><rect x="-1" y="-21" width="8" height="7" fill="#2f9bbd"/><path d="M-14-8V-38" stroke="#0b2c3d" stroke-width="3"/><path d="M-14-38-30-31-14-26Z" fill="${CT_TINT[i]}"/></g></g>`;
const ctSea=(fish,catches)=>`<div class="ct-sea" role="group" aria-label="어장 자원 ${fish}마리"><svg viewBox="0 -50 1000 350" preserveAspectRatio="none" aria-hidden="true"><rect y="-50" width="1000" height="180" fill="url(#ctDay)"/><path d="M0 96 90 60 170 92 300 48 420 90 560 58 700 94 840 50 1000 92V130H0Z" fill="#7fa9bb" opacity=".6"/>${CT_X.map(ctIsland).join('')}<path class="ct-wave" d="M0 126${'q23-9 46 0t46 0'.repeat(12)}V300H0Z" fill="url(#ctDeep)"/><path d="M0 300V276Q120 262 260 278T560 272 1000 280V300Z" fill="#c9b98a" opacity=".55"/><g stroke="#2f8f6a" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"><path d="M70 286q-12-18 0-32t0-26M86 288q10-16 0-28M610 284q-10-18 2-32t-2-22M628 286q10-12 0-26"/></g>
  ${CT_SPOT.map(([x,y],i)=>`<g class="ct-fish${i<fish?'':' is-gone'}" style="--x:${x.toFixed(0)}px;--y:${y.toFixed(0)}px;transform:translate(${x.toFixed(0)}px,${y.toFixed(0)}px)"><g style="--t:${(1.8+scatter(i+9)*2).toFixed(1)}s"><g${i%3?'':' transform="scale(-1 1)"'}>${ctShape(.92)}</g></g></g>`).join('')}${CT_X.map(ctBoat).join('')}</svg>
  ${villages.map((v,i)=>`<div class="ct-sign" style="--x:${CT_X[i]/10}%;--c:${CT_TINT[i]}"><span>${v} 소득 <b>${earnings[i]-(catches?catches[i]:0)} / 12</b></span><div class="ct-bar"><i style="width:${Math.min(100,(earnings[i]-(catches?catches[i]:0))/12*100)}%"></i></div></div>`).join('')}
  <div class="ct-gauge"><div>자원<br><b id="ct-stock">${fish}</b> / 40</div><div class="ct-tube"><i style="height:calc(${fish/40*100}% - 8px)"></i><span>목표 15</span></div></div></div>`;
const ctMail=(i,state)=>`<div class="ct-mail ${state}" style="--c:${CT_TINT[i]}">${art(150,104,`<rect x="5" y="14" width="140" height="86" rx="7" fill="#f6ead0" stroke="#8a6a3c" stroke-width="3"/><path d="M6 98 58 54M144 98 92 54" stroke="#c9ab74" stroke-width="3"/><path d="M6 17 75 68 144 17Z" fill="#fff6df" stroke="#8a6a3c" stroke-width="3" stroke-linejoin="round"/><g class="ct-seal"><circle cx="75" cy="60" r="18" fill="${CT_TINT[i]}" stroke="#0b2c3d" stroke-opacity=".5" stroke-width="3"/><g transform="translate(76 60)" opacity=".85">${ctShape(.75)}</g></g>`)}<span>${villages[i]}</span></div>`;
const ctMails=now=>`<div class="ct-mails" aria-hidden="true">${[0,1,2].map(i=>ctMail(i,i<orders.length?'is-shut':i===now?'is-now':'')).join('')}</div>`;
const CT_NET=n=>art(140,130,`<path d="M20 30Q70 4 120 30" stroke="#e6b85c" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M20 30Q22 120 70 124T120 30Q70 50 20 30Z" fill="#0b2c3d88" stroke="#bfe9f4" stroke-width="3"/><g stroke="#bfe9f4" stroke-opacity=".5" stroke-width="2" fill="none"><path d="M36 38Q42 96 70 123M54 42Q58 90 70 123M86 42Q82 90 70 123M104 38Q98 96 70 123M22 56Q70 74 118 56M28 80Q70 98 112 80M40 101Q70 114 100 101"/></g>${[[70,72],[48,60],[92,60],[56,90],[86,92]].slice(0,n).map(([x,y],i)=>`<g transform="translate(${x} ${y}) rotate(${[-8,14,-16,10,-10][i]})">${ctShape(1)}</g>`).join('')}`);
const scene={
  council(){
    return world('ct',`<div class="ct-top"><h2>어촌 회의</h2>${history.length?`<details><summary>지난 계절 기록</summary><div class="ct-log">${history.join('')}</div></details>`:''}<p>공동 목표: 5계절 뒤 <b>자원 15 이상</b>, 각 마을 <b>소득 12 이상</b></p></div>${ctSea(stock)}
      <div class="ct-foot"><div class="ct-rule"><svg viewBox="-24 -16 48 32" aria-hidden="true">${ctShape(1)}</svg><span>마을마다 <b>1~5마리</b>를 잡고, 한 마리가 소득 1입니다.</span></div>
      <div class="ct-rule"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4V36M4 20H36M9 9 31 31M31 9 9 31" stroke="#8ff0ff" stroke-width="4" stroke-linecap="round"/></svg><span>계절이 바뀌면 <b>10마리 이상</b> 남았을 때 8마리, 적으면 2마리 늘어요.</span></div>
      <div class="ct-rule"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="none" stroke="#ff9d8a" stroke-width="5"/><path d="M9 31 31 9" stroke="#ff9d8a" stroke-width="5"/></svg><span>한 마리도 안 남으면 <b>어장이 닫힙니다.</b> 최대 40마리입니다.</span></div>
      <button id="choose" class="primary">협상 마치고<br>비공개 선택</button></div>`);
  },
  handoff(i){
    return world('ct ct-secret',`${ctMails(i)}<h2>${villages[i]} 모둠이 기기를 받으세요</h2><p>다른 모둠은 화면을 보지 마세요. 선택은 세 마을이 모두 결정한 뒤 공개합니다.</p><button class="primary" id="ready">준비됐어요</button>`);
  },
  choose(i){
    return world('ct ct-secret',`<h2>${villages[i]}의 어획량 선택</h2><div class="ct-facts"><span>현재 자원 <b>${stock}마리</b></span><span>우리 마을 소득 <b>${earnings[i]}</b></span><span>남은 계절 <b>${6-season}</b></span></div>
      <div class="ct-nets">${[1,2,3,4,5].map(n=>`<button class="ct-net" data-catch="${n}">${CT_NET(n)}${n}마리</button>`).join('')}</div>`);
  },
  // 고른 수는 드러내지 않고, 봉투를 봉하는 소리만 냅니다
  sealed(n,done){ sound((noise,tone)=>{noise(0,.18,'highpass',1800,3600,.12);tone(.16,.14,'sine',150,60,.5);}); after(180,done); },
  gather(){
    return world('ct ct-secret',`${ctMails(-1)}<h2>세 모둠의 결정이 끝났습니다</h2><p>봉투를 함께 열어 볼까요?</p><button class="primary" id="reveal">함께 결과 보기</button>`);
  },
  haul(before,total){
    return world('ct',`<div class="ct-top"><h2>어획량 공개</h2><p>${total>before?'':'배가 돌아오면 새 물고기가 늘어납니다'}</p></div>${ctSea(before,total>before?null:orders)}`);
  },
  play(before,left,growth,done){
    const sea=stage.querySelector('.ct-sea'), fish=[...sea.querySelectorAll('.ct-fish')], total=orders.reduce((a,b)=>a+b,0), spot=i=>`translate(${CT_SPOT[i][0].toFixed(0)}px,${CT_SPOT[i][1].toFixed(0)}px)`;
    const gauge=n=>{$('ct-stock').textContent=n;sea.querySelector('.ct-tube i').style.height=`calc(${n/40*100}% - 8px)`;};
    sound((noise,tone)=>{noise(0,1.4,'lowpass',300,900,.3);[1.3,1.42,1.54,1.66].forEach((d,k)=>tone(d,.1,'sine',380+k*80,700+k*80,.09));
      if(growth)[2.7,2.82,2.94,3.06].forEach((d,k)=>tone(d,.16,'sine',523+k*131,523+k*131,.1));else buzz(tone,2.6);});
    // 배가 나가 그물을 내리고
    after(60,()=>{sea.classList.add('is-out');sea.querySelectorAll('.ct-boat').forEach((b,i)=>b.style.transform=`translate(${CT_X[i]+30}px,124px)`);});
    // 마을별로 잡은 만큼 배로 끌어 올립니다
    after(1350,()=>{
      let next=before-1;
      orders.forEach((n,i)=>{for(let k=0;k<n&&next>=0;k++,next--){const f=fish[next];f.style.setProperty('--late',k*.09+'s');f.style.transform=`translate(${CT_X[i]+30}px,126px) scale(.7)`;f.classList.add('is-gone');}});
      villages.forEach((v,i)=>{
        sea.insertAdjacentHTML('beforeend',`<span class="ct-catch" style="--x:${CT_X[i]/10}%;--c:${CT_TINT[i]}">${orders[i]}마리</span>`);
        const sign=sea.querySelectorAll('.ct-sign')[i];
        sign.querySelector('b').textContent=earnings[i]+' / 12';sign.querySelector('.ct-bar i').style.width=Math.min(100,earnings[i]/12*100)+'%';
      });
      gauge(left);
    });
    // 남은 물고기가 새끼를 칩니다
    after(2700,()=>{
      for(let i=left;i<left+growth;i++){const f=fish[i];f.style.transition='none';f.style.transform=spot(i);f.style.setProperty('--late',(i-left)*.07+'s');f.classList.remove('is-gone');f.classList.add('is-new');}
      gauge(left+growth);
      if(total>before||!left)sea.classList.add('is-closed');
    });
    after(3700,done);
  },
};
