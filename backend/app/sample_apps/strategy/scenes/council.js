// 열두 칸의 도시: 밤의 시청 회의실. 왼쪽 책상의 도시 모형에서 고른 사업의 땅에 불 켜진 건물이 솟고, 오른쪽 전광판에 세 분야 합계가 바로 쌓입니다.
css(`
:root{--bg:#080a09;--light:#3f4732;--lx:24%;--ly:46%;--key:#ffcf6e;--go:#ffcf6e;--go-ink:#221603;--pick:#ffcf6e;--pick-ink:#221603}
/* 밤의 시청 회의실. 책상 위 도시 모형에 결정한 사업만 불이 켜지고, 오른쪽 전광판에 합계가 쌓입니다 */
.cn-sheet{position:absolute;left:calc(var(--u)*49);right:calc(var(--u)*-1.4);top:calc(var(--u)*-4.6);height:calc(var(--u)*42);z-index:-1;background:linear-gradient(160deg,#171c18,#0c0f0d);border:calc(var(--u)*.25) solid;border-color:#5f6a58 #232a22 #141814 #424b3e;box-shadow:0 calc(var(--u)*1.2) calc(var(--u)*3) #000c}
.ask{font-size:clamp(21px,calc(var(--u)*2.35),44px);max-width:calc(var(--u)*46);justify-self:start;margin-left:calc((100vw - var(--u)*100)/2)}
.cn-roads{position:absolute;left:0;top:calc(var(--u)*1.2);width:calc(var(--u)*46);height:calc(var(--u)*36);z-index:-2}
.cn-lot{position:absolute;left:calc(var(--u)*(1.1 + var(--a)*11.3));top:calc(var(--u)*(3.4 + var(--b)*11.2));display:grid;place-content:center;width:calc(var(--u)*9.8);height:calc(var(--u)*8.6);background:#101511;border:calc(var(--u)*.14) dashed #6d785f8c;font-size:calc(var(--u)*1.75);font-weight:800;line-height:1.2;text-align:center;transition:transform .25s,box-shadow .25s}
/* 켜진 사업은 건물처럼 솟습니다 */
.cn-lot.is-on{color:#0f1712;border:0;background:linear-gradient(135deg,color-mix(in srgb,var(--c) 66%,#efe6d2),color-mix(in srgb,var(--c) 74%,#4a4232));transform:translate(calc(var(--u)*-.55),calc(var(--u)*-1));box-shadow:calc(var(--u)*.14) calc(var(--u)*.25) 0 color-mix(in srgb,var(--c) 55%,#000),calc(var(--u)*.28) calc(var(--u)*.5) 0 color-mix(in srgb,var(--c) 50%,#000),calc(var(--u)*.42) calc(var(--u)*.75) 0 color-mix(in srgb,var(--c) 45%,#000),calc(var(--u)*.55) calc(var(--u)*1) 0 color-mix(in srgb,var(--c) 40%,#000),calc(var(--u)*1) calc(var(--u)*1.8) calc(var(--u)*1.6) #000a}
.cn-table{position:absolute;left:calc(var(--u)*50.6);right:0;top:calc(var(--u)*-3.8);height:calc(var(--u)*40.6);display:grid;grid-template-rows:calc(var(--u)*2.8) repeat(8,1fr) calc(var(--u)*5) calc(var(--u)*4.6)}
.cn-row{display:grid;grid-template-columns:minmax(0,1fr) calc(var(--u)*9.4) repeat(3,calc(var(--u)*7.6));align-items:center;min-height:0;padding:0;border:0;border-bottom:1px solid #ffffff26;border-radius:0;font-size:calc(var(--u)*2);text-align:left}
.cn-row>*{text-align:center}.cn-row>:first-child{padding-left:calc(var(--u)*.8);text-align:left}
.cn-row.is-head{font-size:calc(var(--u)*1.6);color:var(--sub);border-bottom:2px solid #ffffff8c}.cn-row.is-head i{font-style:normal;font-weight:800;color:var(--c);justify-self:center;padding:0 .3em}
button.cn-row span:first-child{font-weight:700}button.cn-row b{padding-top:.12em;font:800 calc(var(--u)*2.4)/1 var(--sign)}button.cn-row b.is-0{opacity:.3}
button.cn-row:hover:not(:disabled){background:#ffffff14}button.cn-row.active,button.cn-row.active:hover:not(:disabled){background:linear-gradient(90deg,#ffcf6e,#e9b04a)}button.cn-row:disabled:not(.active){color:#8d8f85}
.cn-cost{display:flex;gap:3px}.cn-cost i{width:calc(var(--u)*1.5);height:calc(var(--u)*1.5);background:currentColor;opacity:.75}
.cn-row.is-sum{border-top:2px solid #ffffff8c;border-bottom:0;font-weight:800}.cn-row.is-sum b{font:800 calc(var(--u)*3.2)/1 var(--sign)}.cn-row.is-sum small{font-size:calc(var(--u)*1.6);font-weight:500;color:var(--sub)}.cn-row.is-sum .is-met,.cn-row.is-sum .is-met small{color:#6fe0a4}
.cn-row.is-vote{border:0}.cn-row.is-vote>span{font-size:calc(var(--u)*1.7)}
.cn-row.is-vote button{min-height:44px;height:calc(var(--u)*3.8);margin:0 calc(var(--u)*.3);padding:0;border-color:#fff9;font-size:calc(var(--u)*1.7);font-weight:700}.cn-row.is-vote button:disabled{border-color:var(--line);color:var(--sub);font-weight:500}.cn-row.is-vote button.active{color:#06210f;background:#6fe0a4;border-color:#6fe0a4}
.is-passed .cn-lot.is-on{filter:brightness(1.1)}
@media(max-width:700px){.ask{max-width:none;margin:0}#stage .play :is(.cn-sheet,.cn-roads){display:none}#stage .play .cn-map{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.cn-lot{position:static;width:auto;height:56px;font-size:15px}.cn-table{grid-template-rows:none;grid-auto-rows:minmax(48px,auto)}.cn-row{grid-template-columns:1fr 66px repeat(3,46px);font-size:16px}.cn-row.is-head{font-size:15px}.cn-cost i{width:9px;height:9px}button.cn-row b,.cn-row.is-sum b{font-size:18px}.cn-row.is-sum small,.cn-row.is-vote>span,.cn-row.is-vote button{font-size:15px}.cn-row.is-vote{grid-template-columns:repeat(3,1fr)}.cn-row.is-vote>span{display:none}.cn-row.is-vote button{grid-row:1}}
`);
const CN_TINT=['#6db4ff','#74dc8c','#ff9a8c']; // 분야마다 건물에 켜지는 불빛: 교통·환경·복지
const cnMain=i=>{const g=projects[i].slice(2);return g.indexOf(Math.max(...g));};
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.cn-lot','도시에는 빈 땅이 <mark>열두 칸</mark>뿐입니다'],
    ['[data-project]','사업을 누르면 땅을 차지하고, 적힌 만큼 <mark>교통, 환경, 복지</mark> 점수가 오릅니다'],
    ['.cn-row.is-sum','열두 칸 안에서 세 분야의 <mark>목표</mark>를 모두 채우세요'],
    ['.cn-row.is-vote','목표를 채운 분야는 <mark>동의</mark>를 누를 수 있습니다. 세 곳이 모두 동의하면 통과입니다'],
  ],
  prop:()=>art(260,180,'<path d="M130 60 254 116 130 174 6 116Z" fill="#1d241c" stroke="#7d6a43" stroke-width="3"/>'+[[130,84,44,'6db4ff'],[94,102,26,'74dc8c'],[168,102,64,'ff9a8c'],[130,122,34,'ffcf6e'],[60,118,18,'6db4ff'],[204,120,22,'74dc8c'],[130,154,14,'ff9a8c'],[92,138,30,'ffcf6e'],[170,138,20,'6db4ff']].sort((a,b)=>a[1]-b[1]).map(([x,y,h,c])=>`<path d="M${x} ${y-h-10} ${x+20} ${y-h} ${x} ${y-h+10} ${x-20} ${y-h}Z" fill="#${c}"/><path d="M${x-20} ${y-h}V${y}L${x} ${y+10}V${y-h+10}Z" fill="#${c}" opacity=".7"/><path d="M${x+20} ${y-h}V${y}L${x} ${y+10}V${y-h+10}Z" fill="#${c}"/><path d="M${x+20} ${y-h}V${y}L${x} ${y+10}V${y-h+10}Z" fill="#000" opacity=".5"/><path d="M${x-20} ${y-h}V${y}L${x} ${y+10}V${y-h+10}Z" fill="#000" opacity=".2"/>`).join('')),
  view([title]){
    this.lots=Array(12).fill(-1); // 칸마다 들어선 사업 번호
    return playfield('cn',{ask:title+': <mark>세 분야의 목표</mark>를 모두 채우세요',go:goButton('예산안 확정','pass','세 곳의 동의가 필요해요')},
      `${art(46,36,`<path d="M1 0H45L46 1V35L45 36H1L0 35V1Z" fill="#1d241c" stroke="#7d6a43" stroke-width=".5"/><path d="${[11.4,22.7,34].map(x=>`M${x} .5V35.5`).join('')}${[11.5,22.7].map(y=>`M.5 ${y}H45.5`).join('')}" stroke="#0a0d0a" stroke-width="1.7"/><path d="${[11.4,22.7,34].map(x=>`M${x} 1.500V35`).join('')}${[11.5,22.7].map(y=>`M1.500 ${y}H45`).join('')}" stroke="#ffd98a" stroke-width=".3" stroke-dasharray=".3 1.500"/>`,'cn-roads')}<div class="cn-sheet" aria-hidden="true"></div>
      <div class="cn-map">${this.lots.map((_,n)=>`<div class="cn-lot" style="--a:${n%4};--b:${Math.floor(n/4)}"></div>`).join('')}</div>
      <div class="cn-table"><div class="cn-row is-head"><span>사업</span><span>드는 땅</span>${groups.map((g,i)=>`<i style="--c:${CN_TINT[i]}">${g}</i>`).join('')}</div>
      ${projects.map(([name,cost,...gets],i)=>`<button class="cn-row" data-project="${i}" aria-label="${name}, ${cost}칸, ${gets.map((n,g)=>groups[g]+' '+n).join(', ')}"><span>${name}</span><span class="cn-cost">${'<i></i>'.repeat(cost)}</span>${gets.map(n=>`<b${n?'':' class="is-0"'}>${n}</b>`).join('')}</button>`).join('')}
      <div class="cn-row is-sum"><span>합계와 목표</span><span id="cn-cost"></span>${groups.map((_,i)=>`<span data-sum="${i}"></span>`).join('')}</div>
      <div class="cn-row is-vote"><span>위원회 동의</span><span></span>${groups.map((_,i)=>`<button data-vote="${i}"></button>`).join('')}</div></div>`);
  },
  sync({needs,cost,totals,ok}){
    // 취소한 사업의 땅은 비우고, 새 사업은 빈칸을 앞에서부터 채웁니다
    this.lots=this.lots.map(i=>selected.has(i)?i:-1);
    selected.forEach(i=>{for(let k=this.lots.filter(v=>v===i).length;k<projects[i][1];k++)this.lots[this.lots.indexOf(-1)]=i;});
    let late=0;
    stage.querySelectorAll('.cn-lot').forEach((lot,n)=>{
      const i=this.lots[n]; if(lot.dataset.now===String(i))return;
      if(i>=0)late++;
      lot.dataset.now=i;lot.classList.toggle('is-on',i>=0);lot.style.setProperty('--c',i<0?'':CN_TINT[cnMain(i)]);lot.textContent=i<0?'':projects[i][0];
    });
    if(late)sound((noise,tone)=>{for(let k=0;k<late;k++){noise(k*.07,.05,'lowpass',1300,400,.35);tone(k*.07,.09,'triangle',240+k*40,180,.18);}});
    stage.querySelectorAll('[data-project]').forEach((b,i)=>{const on=selected.has(i);b.classList.toggle('active',on);b.setAttribute('aria-pressed',on);b.disabled=!on&&cost+projects[i][1]>12;});
    $('cn-cost').innerHTML='<b>'+cost+'</b><small> / 12칸</small>';
    groups.forEach((g,i)=>{
      const met=totals[i]>=needs[i], yes=votes.has(i), sum=stage.querySelector(`[data-sum="${i}"]`), vote=stage.querySelector(`[data-vote="${i}"]`);
      sum.innerHTML='<b>'+totals[i]+'</b><small> / '+needs[i]+'</small>';sum.className=met?'is-met':'';
      vote.disabled=!ok;vote.classList.toggle('active',yes);vote.setAttribute('aria-pressed',yes);
      vote.textContent=yes?'동의함':ok?'동의':met?'채움':(needs[i]-totals[i])+' 부족';
      vote.setAttribute('aria-label',g+' 위원회 '+vote.textContent);
    });
    const left=12-cost;
    tell(votes.size===3?'세 위원회가 모두 동의했습니다. 남은 땅 '+left+'칸이 점수가 됩니다':ok?'목표를 다 채웠습니다. 위원회마다 까닭을 말하고 동의를 받으세요':'남은 땅 '+left+'칸. 아껴서 남긴 땅은 한 칸에 1점입니다');
    $('pass').disabled=votes.size!==3;
  },
  play(done){
    stage.querySelector('.cn').classList.add('is-passed');
    tell('예산안을 확정했습니다');
    sound((noise,tone)=>{[.1,.5].forEach(d=>{tone(d,.16,'sine',170,60,.8);noise(d,.07,'lowpass',1500,400,.5);});chime(tone,.8);});
    after(1100,done);
  },
};
