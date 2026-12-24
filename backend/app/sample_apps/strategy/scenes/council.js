// 열두 칸의 도시: 밤의 시청 회의실. 원탁 위 모형 도시에 사업을 올리면 칸 수만큼 건물이 들어섭니다.
css(`
.cn{gap:calc(var(--u)*1.1)}
.cn-top{display:flex;align-items:center;justify-content:space-between;gap:1em;flex-wrap:wrap}
.cn-top p{color:#e2e7fb;font-size:max(13px,calc(var(--u)*1.5));flex:1;min-width:14em}
.cn-fund{display:flex;align-items:center;gap:.6em;font-weight:800;color:#ffe3a3}
.cn-fund div{display:flex;gap:.22em}
.cn-fund i{width:calc(var(--u)*1.9);height:calc(var(--u)*1.9);border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3c4,#e6b85c 55%,#9a6a1f);box-shadow:0 2px 4px #0008;transition:.35s}
.cn-fund i.is-out{transform:scale(.62);background:#2a3057;box-shadow:inset 0 0 0 2px #4a528a}
.cn-mid{display:grid;grid-template-columns:45fr 53fr;gap:calc(var(--u)*1.6);align-items:center}
.cn-city svg{width:100%}
.cn-lot{transition:opacity .3s}
.cn-lot .cn-build{transform-box:fill-box;transform-origin:50% 100%;animation:cn-pop .5s var(--late,0s) cubic-bezier(.3,1.7,.5,1) backwards}
@keyframes cn-pop{from{transform:scale(0)}to{transform:none}}
.cn-glow{opacity:.25;transition:opacity .8s}.cn.is-passed .cn-glow{opacity:1}
.cn-list{display:grid;grid-template-columns:1fr 1fr;gap:calc(var(--u)*.7)}
button.cn-plan{display:grid;grid-template-columns:calc(var(--u)*5.2) 1fr;align-items:center;gap:0 .7em;min-height:calc(var(--u)*6.1);padding:.3em .7em .3em .4em;text-align:left;border:0;border-radius:10px;color:#eef1ff;background:linear-gradient(#2c3468,#1d2350);box-shadow:inset 0 0 0 2px #5560a8,0 .3em .7em #0007}
button.cn-plan:hover:not(:disabled){border:0;background:linear-gradient(#3a4486,#262e66);box-shadow:inset 0 0 0 2px #ffd98a,0 0 22px #ffd98a44}
button.cn-plan:active:not(:disabled){box-shadow:inset 0 0 0 2px #ffd98a}
button.cn-plan.active{background:linear-gradient(#5a4a1c,#3d3112);box-shadow:inset 0 0 0 3px #ffd45e,0 0 24px #ffd45e55}
button.cn-plan:disabled{opacity:.38}button.cn-plan.active:disabled{opacity:1}
.cn-plan svg{grid-row:1/3;width:100%}
.cn-plan b{display:flex;justify-content:space-between;align-items:center;gap:.4em;font-size:max(14px,calc(var(--u)*1.7));line-height:1.2}
.cn-plan b span{color:#ffe3a3;font-size:.88em;white-space:nowrap}
.cn-get{display:flex;gap:.3em;font-size:max(12px,calc(var(--u)*1.32));font-weight:800;line-height:1.25}
.cn-get i{font-style:normal;padding:.05em .45em;border-radius:99px;color:#0d1233;background:var(--c);white-space:nowrap}.cn-get i.is-zero{color:#aab2dd;background:#ffffff14}
.cn-hall{display:grid;grid-template-columns:repeat(3,1fr) calc(var(--u)*15);gap:calc(var(--u)*1)}
.cn-seat{position:relative;display:grid;grid-template-columns:calc(var(--u)*7.4) 1fr;gap:0 calc(var(--u)*.9);align-items:end;padding:calc(var(--u)*.8) calc(var(--u)*1) 0;height:calc(var(--u)*11.4);border-radius:12px;background:linear-gradient(#1a2050,#12173c);box-shadow:inset 0 0 0 2px var(--c),inset 0 -1.2em 2em #0006;overflow:hidden}
.cn-seat>svg{width:100%;align-self:end}
.cn-face{display:none}.cn-seat:not(.is-met) .cn-face.is-wait,.cn-seat.is-met:not(.is-yes) .cn-face.is-calm,.cn-seat.is-yes .cn-face.is-glad{display:block}
.cn-seat.is-yes .cn-face.is-glad{animation:cn-cheer .5s ease-in-out infinite alternate}@keyframes cn-cheer{to{transform:translateY(-4px)}}
.cn-info{align-self:center;display:grid;gap:.3em;padding-bottom:.5em}
.cn-info strong{display:flex;justify-content:space-between;font-size:max(14px,calc(var(--u)*1.6));line-height:1.2}
.cn-info strong b{color:var(--c)}
.cn-bar{height:calc(var(--u)*1.1);border-radius:99px;background:#0a0d26;box-shadow:inset 0 1px 3px #000;overflow:hidden}
.cn-bar i{display:block;height:100%;width:0;border-radius:99px;background:var(--c);box-shadow:0 0 10px var(--c);transition:width .45s}
button.cn-vote{min-height:32px;padding:.32em .6em;font-size:max(13px,calc(var(--u)*1.55));border:0;border-radius:8px;color:#0d1233;background:#e9edff;box-shadow:0 3px 0 #0008}
button.cn-vote:hover:not(:disabled){border:0;box-shadow:0 4px 0 #0008,0 0 16px var(--c)}button.cn-vote:active:not(:disabled){box-shadow:0 1px 0 #0008}
button.cn-vote.active{background:var(--c);box-shadow:0 3px 0 #0008,0 0 18px var(--c)}
.cn-gavel{display:grid;justify-items:center;align-content:end;gap:.3em;font-weight:900;color:#ffe3a3;font-size:max(14px,calc(var(--u)*1.6))}
.cn-gavel svg{width:calc(var(--u)*10.5);filter:drop-shadow(0 .4em .4em #0009)}
.cn-gavel g{transform-origin:112px 74px;transition:transform .25s}
.cn-gavel:disabled{opacity:.38}
.cn-gavel:not(:disabled) g{animation:cn-ready .8s ease-in-out infinite alternate}@keyframes cn-ready{to{transform:rotate(9deg)}}
.cn-gavel:not(:disabled) svg{filter:drop-shadow(0 0 16px #ffd45e)}
.cn.is-passed .cn-gavel:disabled{opacity:1}.cn.is-passed .cn-gavel g{animation:cn-bang .34s 2 cubic-bezier(.5,0,1,.6) alternate}@keyframes cn-bang{from{transform:rotate(20deg)}to{transform:rotate(-14deg)}}
.cn-burst{position:absolute;left:var(--x);top:var(--y);width:0;height:0;pointer-events:none;z-index:5}
.cn-burst i{position:absolute;width:.8em;height:.8em;box-shadow:0 0 .8em var(--c);border-radius:50%;background:var(--c);opacity:0}
.cn.is-passed .cn-burst i{animation:cn-burst 1.1s var(--late) ease-out}
@keyframes cn-burst{0%{opacity:0;transform:none}8%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(.4)}}
@media(max-width:700px){.cn-mid{grid-template-columns:1fr}.cn-list{grid-template-columns:1fr}.cn-hall{grid-template-columns:1fr}.cn-seat{height:auto;grid-template-columns:62px 1fr}button.cn-plan{grid-template-columns:46px 1fr}.cn-gavel svg{width:120px}}
`);
backdrop(art(1600,900,`
<defs>
  <linearGradient id="cnWall" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#0d1030"/><stop offset="1" stop-color="#1c2152"/></linearGradient>
  <linearGradient id="cnPane" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#0a1440"/><stop offset=".6" stop-color="#22357c"/><stop offset="1" stop-color="#6a4a86"/></linearGradient>
  <radialGradient id="cnLight"><stop stop-color="#ffd98a" stop-opacity=".38"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
</defs>
<rect width="1600" height="900" fill="url(#cnWall)"/>
${Array.from({length:6},(_,k)=>{const x=20+k*268;return `<g transform="translate(${x} 60)"><path d="M0 560V90A110 90 0 0 1 220 90V560Z" fill="#090c24"/><path d="M12 552V92A98 80 0 0 1 208 92V552Z" fill="url(#cnPane)"/>${Array.from({length:6},(_,i)=>{const h=90+scatter(i+k*7)*190;return `<rect x="${14+i*32}" y="${552-h}" width="30" height="${h}" fill="#101944"/>${Array.from({length:Math.floor(h/24)},(_,j)=>scatter(i*9+j*3+k*31)>.42?`<rect x="${19+i*32+(j%2)*12}" y="${552-h+10+j*22}" width="7" height="9" fill="#ffd98a" opacity="${(.35+scatter(j+i*5+k)*.6).toFixed(2)}"/>`:'').join('')}`;}).join('')}<path d="M110 12V552M12 250H208" stroke="#090c24" stroke-width="8"/></g>`;}).join('')}
<circle cx="800" cy="330" r="560" fill="url(#cnLight)"/>
<path d="M0 700H1600V900H0Z" fill="#0b0e2a"/><path d="M0 700H1600" stroke="#c79a45" stroke-width="4"/>${Array.from({length:9},(_,i)=>`<path d="M${800+(i-4)*150} 700 ${800+(i-4)*330} 900" stroke="#1e2558" stroke-width="3"/>`).join('')}`));

const CN_TINT=['#5aa8ff','#5fd083','#ff8d99'];
// 사업마다 땅 색과 그 위에 서는 것. 원점이 칸 가운데입니다
const CN_WIN='#ffe9a8', cnTree=(x,y,s,c='#3fae68')=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="-8" width="6" height="10" fill="#7a5230"/><path d="M0-52 20-18H-20Z" fill="${c}"/><path d="M0-38 25-6H-25Z" fill="${c}"/><path d="M0-52 20-18H8L0-34Z" fill="#fff" opacity=".18"/></g>`;
const CN_BUILD=[
  ['#59627f',`<path d="M-44 6 0-16 44 6 0 28Z" fill="none" stroke="#ffe08a" stroke-width="3" stroke-dasharray="9 7"/><path d="M-32-20 4-38 34-23V0L-2 18-32 3Z" fill="#ffb02e" stroke="#5a3a05" stroke-width="2"/><path d="M-32-20 4-38 34-23-2-5Z" fill="#ffd680"/><path d="M-27-13-6-3V7L-27-3ZM2-3 30-17V-7L2 7Z" fill="#bfe8ff"/><circle cx="-20" cy="8" r="6" fill="#1b1f38"/><circle cx="20" cy="8" r="6" fill="#1b1f38"/>`],
  ['#3f8f56',cnTree(-24,4,.95)+cnTree(22,6,.85,'#55c47c')+cnTree(0,20,1.05,'#2f9c5c')],
  ['#b58a5e',`<path d="M-34-28 0-11V24L-34 7Z" fill="#fff1dc"/><path d="M0-11 34-28V7L0 24Z" fill="#e2c39c"/><path d="M-40-27-2-52 40-27 0-7Z" fill="#ef6b5a" stroke="#8a2f22" stroke-width="2"/><path d="M-26-15-12-8V2L-26-5ZM10-8 26-16V-6L10 2Z" fill="${CN_WIN}"/><path d="M-2-52V-74" stroke="#eee" stroke-width="3"/><path d="M-1-74 18-68-1-61Z" fill="#ff8d99"/>`],
  ['#4a9c7f',`<path d="M-48 2 0-22 48 2 0 26Z" fill="#2f7f66"/><path d="M-30 11 18-13" stroke="#fff" stroke-width="3" stroke-dasharray="8 6"/><g fill="none" stroke="#fff" stroke-width="4" transform="translate(2 -18)"><circle cx="-17" cy="8" r="11"/><circle cx="17" cy="8" r="11"/><path d="M-17 8-5-10H11L17 8M-5-10 3 8H-17M3 8 11-10M-10-14H-1M9-16H17" stroke="#ffd45e"/></g>`],
  ['#6f7fb8',`<path d="M-44 8 10-20 44-3-10 25Z" fill="#c9d4ff"/><path d="M-44 8-10 25V13L-34 1Z" fill="#8c9bd8"/><path d="M-36-12 10-36M-36-12V4M10-36V-20M-13-24V-8" stroke="#ffd45e" stroke-width="3.5" fill="none"/><g transform="translate(14 -26)" stroke="#1d2a6b" stroke-width="5" fill="none" stroke-linecap="round"><circle cx="0" cy="-12" r="4.5" fill="#1d2a6b" stroke="none"/><path d="M0-6V6H11L16 16M0 0H9"/><path d="M-6 2A11 11 0 1 0 8 17"/></g>`],
  ['#7fb069',`<path d="M-26 6V-24M26 6V-24M0 18V-12" stroke="#7a5230" stroke-width="5"/><path d="M-44-22 0-54 44-22 0-2Z" fill="#ffcf6b" stroke="#9a6a1f" stroke-width="2"/><path d="M-44-22 0-54 0-2Z" fill="#ff9f5a"/><path d="M-20 12 6 0 20 6-6 18Z" fill="#a56a3a"/>`],
  ['#5f7396',`<path d="M-30 4V-34L18-54V-14" fill="#a9d8ff" opacity=".6" stroke="#dcefff" stroke-width="3"/><path d="M-38-32 14-56 38-44-14-20Z" fill="#4f9bff" stroke="#173a78" stroke-width="2"/><g stroke="#ffd45e" stroke-width="4" fill="none" stroke-linecap="round"><path d="M-14 14 12 2M12 2 6-22M2-23 10-26"/><path d="M8 24 34 12M34 12 28-12M24-13 32-16"/></g><g fill="#1b1f38"><circle cx="-14" cy="14" r="5"/><circle cx="12" cy="2" r="5"/><circle cx="8" cy="24" r="5"/><circle cx="34" cy="12" r="5"/></g>`],
  ['#8a5f3c',`${[[-16,-8],[4,2],[24,12]].map(([x,y])=>`<path d="M${x-22} ${y+11} ${x+14} ${y-7}" stroke="#5c3c22" stroke-width="8" stroke-linecap="round"/>${[-16,-4,8].map(d=>`<path d="M${x+d} ${y+8-d*.5}q-7-9-2-15q8 5 2 15M${x+d} ${y+8-d*.5}q8-8 11-5q-2 8-11 5" fill="#8fe07a" stroke="#2f7d3a" stroke-width="1.5"/>`).join('')}`).join('')}`],
];
const cnTile=(fill,edge)=>`<path d="M-66 0 0 33V43L-66 10Z" fill="${edge}"/><path d="M66 0 0 33V43L66 10Z" fill="${edge}" /><path d="M66 0 0 33V43L66 10Z" fill="#000" opacity=".25"/><path d="M0-33 66 0 0 33-66 0Z" fill="${fill}"/>`;
const cnIcon=i=>`<svg viewBox="-70 -78 140 130" aria-hidden="true">${cnTile(CN_BUILD[i][0],'#2a3057')}${CN_BUILD[i][1]}</svg>`;
const CN_GAVEL=art(150,100,`<path d="M18 86H92L84 72H26Z" fill="#8a552c" stroke="#3a1f0c" stroke-width="3"/><ellipse cx="55" cy="72" rx="29" ry="6" fill="#c98a4c"/><g><path d="M64 40 136 76" stroke="#8a552c" stroke-width="11" stroke-linecap="round"/><path d="M64 40 136 76" stroke="#d79a58" stroke-width="4" stroke-linecap="round"/><g transform="rotate(27 52 36)"><rect x="22" y="18" width="60" height="36" rx="6" fill="#b06f38" stroke="#3a1f0c" stroke-width="3"/><path d="M34 18V54M70 18V54" stroke="#ffd98a" stroke-width="5"/></g></g>`);
const scene={
  view([title,...needs]){
    this.lots=Array(12).fill(-1); // 칸마다 들어선 사업 번호
    return world('cn',`<div class="cn-top"><h2>${title} 도시 계획</h2><p>세 위원회의 목표를 모두 채우고 동의를 받으세요. 남긴 예산은 한 칸에 1점입니다.</p><div class="cn-fund"><span>남은 예산 <b id="cn-left"></b>칸</span><div aria-hidden="true">${'<i></i>'.repeat(12)}</div></div></div>
      <div class="cn-mid"><div class="cn-city">${art(640,372,`<ellipse cx="320" cy="222" rx="318" ry="146" fill="#0a0d28" opacity=".7"/><ellipse cx="320" cy="206" rx="316" ry="146" fill="#c79a45"/><ellipse cx="320" cy="200" rx="308" ry="141" fill="#4a2f1a"/><ellipse cx="320" cy="196" rx="298" ry="134" fill="#23452f"/><ellipse class="cn-glow" cx="320" cy="196" rx="298" ry="134" fill="url(#cnLight)"/>
      ${Array.from({length:12},(_,n)=>{const c=n%4,r=Math.floor(n/4);return `<g transform="translate(${287+(c-r)*68} ${112+(c+r)*34})">${cnTile('#6b7596','#3b4366')}<path d="M0-22 44 0 0 22-44 0Z" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="2" stroke-dasharray="6 5"/><g class="cn-lot"></g></g>`;}).join('')}`)}</div>
      <div class="cn-list" role="group" aria-label="사업">${projects.map(([name,cost,...gets],i)=>`<button class="cn-plan" data-project="${i}">${cnIcon(i)}<b>${name}<span>${cost}칸</span></b><span class="cn-get">${gets.map((n,g)=>`<i style="--c:${CN_TINT[g]}"${n?'':' class="is-zero"'}>${groups[g]} ${n}</i>`).join('')}</span></button>`).join('')}</div></div>
      <div class="cn-hall">${groups.map((g,i)=>`<div class="cn-seat" style="--c:${CN_TINT[i]}">${`<svg viewBox="0 0 64 76" aria-hidden="true">${[['wait','sad',false],['calm','smile',false],['glad','smile',true]].map(([name,face,up])=>`<g class="cn-face is-${name}">${kid(32,106,104,CN_TINT[i],['#3b2417','#2a2320','#7a3f1c'][i],{skin:['#f3c9a5','#e8b48c','#f6d3b4'][i],face,up})}</g>`).join('')}</svg>`}
        <div class="cn-info"><strong>${g} 위원회 <b data-sum="${i}"></b></strong><div class="cn-bar"><i></i></div><button class="cn-vote" data-vote="${i}"></button></div></div>`).join('')}
      <button class="bare cn-gavel" id="pass">${CN_GAVEL}<span>예산안 확정</span></button></div>
      ${[[24,24,'#ffd45e',0],[40,14,'#7de8ff',.35],[12,36,'#ff8d99',.65],[33,34,'#9dffb0',.95]].map(([x,y,c,late])=>`<div class="cn-burst" style="--x:${x}%;--y:${y}%;--c:${c};--late:${late}s">${Array.from({length:14},(_,i)=>{const a=i/14*Math.PI*2;return `<i style="--dx:calc(var(--u)*${(Math.cos(a)*11).toFixed(1)});--dy:calc(var(--u)*${(Math.sin(a)*11+3).toFixed(1)})"></i>`;}).join('')}</div>`).join('')}`);
  },
  sync({needs,cost,totals,ok}){
    // 취소한 사업의 건물은 허물고, 새 사업은 빈칸을 앞에서부터 채웁니다
    this.lots=this.lots.map(i=>selected.has(i)?i:-1);
    selected.forEach(i=>{for(let k=this.lots.filter(v=>v===i).length;k<projects[i][1];k++)this.lots[this.lots.indexOf(-1)]=i;});
    let late=0;
    stage.querySelectorAll('.cn-lot').forEach((lot,n)=>{
      const i=this.lots[n]; if(lot.dataset.now===String(i))return;
      lot.dataset.now=i;lot.innerHTML=i<0?'':`<g class="cn-build" style="--late:${late++*.07}s">${cnTile(CN_BUILD[i][0],'#2a3057')}${CN_BUILD[i][1]}</g>`;
    });
    if(late)sound((noise,tone)=>{for(let k=0;k<late;k++)tone(k*.07,.1,'triangle',320+k*70,240+k*70,.16);});
    $('cn-left').textContent=12-cost;
    stage.querySelectorAll('.cn-fund i').forEach((c,n)=>c.classList.toggle('is-out',n>=12-cost));
    stage.querySelectorAll('[data-project]').forEach((b,i)=>{const on=selected.has(i);b.classList.toggle('active',on);b.setAttribute('aria-pressed',on);b.disabled=!on&&cost+projects[i][1]>12;});
    stage.querySelectorAll('.cn-seat').forEach((seat,i)=>{
      const met=totals[i]>=needs[i], yes=votes.has(i), vote=seat.querySelector('button');
      seat.classList.toggle('is-met',met);seat.classList.toggle('is-yes',yes);
      seat.querySelector('[data-sum]').textContent=totals[i]+' / '+needs[i];
      seat.querySelector('.cn-bar i').style.width=Math.min(100,totals[i]/needs[i]*100)+'%';
      vote.disabled=!ok;vote.classList.toggle('active',yes);vote.setAttribute('aria-pressed',yes);
      vote.textContent=yes?'✓ 찬성':ok?'동의':met?'다른 위원회 기다림':'목표가 아직 모자라요';
      vote.setAttribute('aria-label',groups[i]+' 위원회 '+vote.textContent);
    });
    $('pass').disabled=votes.size!==3;
  },
  play(done){
    stage.querySelector('.cn').classList.add('is-passed');
    sound((noise,tone)=>{[.3,.98].forEach(d=>{tone(d,.16,'sine',170,60,.8);noise(d,.07,'lowpass',1500,400,.5);});[1.1,1.45,1.8].forEach(d=>{noise(d,.4,'bandpass',900,300,.18);});chime(tone,1.2);});
    after(1900,done);
  },
};
