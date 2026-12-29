// 마지막 종가: 불 꺼진 거래소의 전광판. 왼쪽에 세 종목을 견주는 꺾은선그래프, 오른쪽에 시세판이 켜져 있고, 장을 마감하면 선이 오늘 종가까지 이어집니다.
css(`
:root{--bg:#04070c;--light:#12304a;--lx:50%;--ly:60%;--key:#ffb02e;--pick:#ffb02e;--pick-ink:#1a1002;--go:#ffb02e;--go-ink:#1a1002}
/* 불 꺼진 거래소. 벽 전체가 전광판입니다 */
.mk::before{content:"";position:absolute;inset:-60vh -50vw;z-index:-2;background:radial-gradient(circle,#7fb6ff24 0 1px,#0000 1.4px) 0 0/calc(var(--u)*.9) calc(var(--u)*.9)}
.mk-flash{margin-right:.5em;padding:.02em .4em;font:800 .82em/1.4 var(--sans);color:#fff;background:#d3221c;animation:mk-on .5s steps(2) 2}@keyframes mk-on{from{opacity:.2}}
.mk-graph{position:absolute;left:0;top:calc(var(--u)*1.6);width:calc(var(--u)*58);height:calc(var(--u)*34);background:#060c14e6;outline:calc(var(--u)*.25) solid #26384d;outline-offset:calc(var(--u)*.4)}
.mk-graph text{font:600 17px var(--sans);fill:#9fb4cb}.mk-graph .is-now{font-weight:800;fill:#ffb02e}
.mk-next{stroke-dasharray:1;stroke-dashoffset:1}.is-closed .mk-next{stroke-dashoffset:0;transition:stroke-dashoffset 1s linear}
.mk-end{opacity:0}.is-closed .mk-end{opacity:1;transition:opacity .1s 1s}
.mk-table{position:absolute;right:0;top:calc(var(--u)*1.3);width:calc(var(--u)*38.6);height:calc(var(--u)*34.4);display:grid;grid-template-rows:repeat(4,1fr);gap:calc(var(--u)*.7)}
.mk-row{display:grid;grid-template-columns:calc(var(--u)*5) minmax(0,1fr) auto calc(var(--u)*7);align-items:center;padding:0 calc(var(--u)*1.4);border:calc(var(--u)*.16) solid #26384d;background:repeating-linear-gradient(#0000 0 3px,#0000004d 3px 4px),#0a131e;font-size:calc(var(--u)*2.4);font-weight:700;text-align:left}
.mk-row:hover:not(:disabled){background:#10202f}
.mk-row.active,.mk-row.active:hover:not(:disabled){color:#fff;border-color:var(--key);background:repeating-linear-gradient(#0000 0 3px,#00000040 3px 4px),#4a3003}
.mk-row svg{width:calc(var(--u)*3.2)}
.mk-row b{font:800 calc(var(--u)*4.5)/1 var(--sign);position:relative;top:.09em;font-variant-numeric:tabular-nums;color:#ffc65c}.mk-row small{margin-left:.2em;font-size:calc(var(--u)*1.7);font-weight:500;color:var(--sub)}
.mk-move{font-size:calc(var(--u)*2.8);font-weight:800;text-align:right;visibility:hidden}.is-closed .mk-move{visibility:visible;transition:visibility 0s 1s}
.is-up{color:#ff6a61}.is-down{color:#6cb0ff}
.mk-row.correct{border-color:var(--ok)}
@media(max-width:700px){.mk-graph text{font-size:22px}#stage .play .mk-table{grid-auto-rows:66px;grid-template-rows:none;gap:8px}.mk-row{grid-template-columns:38px 1fr auto 62px;padding:0 10px;font-size:18px}.mk-row svg{width:26px}.mk-row b{font-size:30px}.mk-row small{font-size:15px}.mk-move{font-size:20px}}
`);
// 종목마다 선의 색과 점의 모양이 함께 달라, 색을 구별하기 어려워도 읽을 수 있습니다
const MK_INK=['#46dccb','#ff9a3c','#c893ff'];
const mkDot=(i,x,y,s=9)=>[`<circle cx="${x}" cy="${y}" r="${s}" fill="${MK_INK[0]}"/>`,`<rect x="${x-s}" y="${y-s}" width="${s*2}" height="${s*2}" fill="${MK_INK[1]}"/>`,`<path d="M${x} ${y-s*1.25}L${x+s*1.2} ${y+s}H${x-s*1.2}Z" fill="${MK_INK[2]}"/>`][i];
const mkMark=d=>d>0?['is-up','▲ '+d]:d<0?['is-down','▼ '+-d]:['','0'];
// 가로축은 닷새 전체입니다. 날이 갈수록 선이 오른쪽으로 자라고, 오늘 칸은 희게 비워 둡니다
function mkGraph(lines,delta){
  const n=lines[0].length, days=rounds.length, start=lines.map(l=>l[0]), all=start.flatMap((v,i)=>rounds.reduce((list,r)=>[...list,list.at(-1)+r.delta[i]],[v]));
  const low=Math.floor((Math.min(...all)-1)/5)*5, high=Math.ceil((Math.max(...all)+1)/5)*5;
  const x=i=>62+i*(500/days), y=v=>286-(v-low)/(high-low)*262, marks=[];
  for(let v=low;v<=high;v+=5)marks.push(v);
  return art(580,340,`<rect x="${x(n-1)}" y="8" width="${500/days}" height="310" fill="#ffb02e" opacity=".12"/>${marks.map(v=>`<path d="M62 ${y(v)}H562" stroke="#22354a" stroke-width="1.5"/><text x="50" y="${y(v)+6}" text-anchor="end">${v}</text>`).join('')}
    ${Array.from({length:days},(_,i)=>`<text x="${(x(i)+x(i+1))/2}" y="310" text-anchor="middle"${i===n-1?' class="is-now"':''}>${i===n-1?'오늘':i+1+'일'}</text>`).join('')}${Array.from({length:days+1},(_,i)=>`<path d="M${x(i)} 16V292" stroke="#22354a" stroke-width="1.5"/>`).join('')}
    ${lines.map((l,i)=>`<path d="M${l.map((v,k)=>x(k)+' '+y(v)).join('L')}" fill="none" stroke="${MK_INK[i]}" stroke-opacity=".22" stroke-width="14" stroke-linejoin="round" stroke-linecap="round"/><path d="M${l.map((v,k)=>x(k)+' '+y(v)).join('L')}" fill="none" stroke="${MK_INK[i]}" stroke-width="4.500" stroke-linejoin="round"/><path class="mk-next" pathLength="1" d="M${x(n-1)} ${y(l[n-1])}L${x(n)} ${y(l[n-1]+delta[i])}" stroke="${MK_INK[i]}" stroke-width="4.500"/>${l.map((v,k)=>mkDot(i,x(k),y(v))).join('')}<g class="mk-end">${mkDot(i,x(n),y(l[n-1]+delta[i]),11)}</g>`).join('')}`,'mk-graph');
}
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.ask','오늘의 <mark>속보</mark>입니다. 어느 가게에 좋은 소식일지 생각하세요'],
    ['.mk-table','가격이 <mark>오를 것 같은 곳</mark>을 하나 고르세요. 모두 내릴 것 같으면 현금으로 둡니다'],
    ['.mk-graph','장을 마감하면 <mark>가격</mark>이 움직입니다. 오른 만큼 점수를 얻고, 내린 만큼 잃습니다'],
  ],
  mat:'screen',
  prop:()=>art(300,170,'<path d="M4 4h292v162H4z" fill="#060c14" stroke="#2f4660" stroke-width="5"/><path d="M4 46h292M4 86h292M4 126h292M78 4v162M152 4v162M226 4v162" stroke="#1b2b3d" stroke-width="2"/>'+[['46dccb','20 118L78 100 152 112 226 84 280 90'],['ff9a3c','20 126L78 108 152 72 226 58 280 24'],['c893ff','20 70L78 84 152 60 226 104 280 134']].map(([c,d])=>'<path d="M'+d+'" fill="none" stroke="#'+c+'" stroke-opacity=".25" stroke-width="14" stroke-linejoin="round"/><path d="M'+d+'" fill="none" stroke="#'+c+'" stroke-width="5" stroke-linejoin="round"/>').join('')),
  view(r){
    const today=r.options.slice(0,3).map(o=>{const m=/^(.*) · (\d+)칩$/.exec(o);return [m[1],Number(m[2])];});
    this.names=[...today.map(([name])=>name),'현금 보유'];
    const past=i=>{let v=today[i][1];const list=[v];for(let k=index-1;k>=0;k--)list.unshift(v-=rounds[k].delta[i]);return list;};
    return playfield('mk',{ask:'<b class="mk-flash">속보</b>'+escapeText(r.prompt)+'<small>이 뉴스가 나온 날, 어느 가격이 오를까요?</small>',go:goButton('장 마감하기','commit','오를 곳을 골라 주세요')},
      `${mkGraph(today.map((_,i)=>past(i)),r.delta)}
      <div class="mk-table">${today.map(([name,price],i)=>{const [tone,text]=mkMark(r.delta[i]);return `<button class="mk-row" data-option="${i}" aria-label="${escapeText(name)}, 지금 ${price}칩">${art(24,24,mkDot(i,12,12,10))}<span>${escapeText(name)}</span><span><b data-price="${price}">${price}</b><small>칩</small></span><span class="mk-move ${tone}" aria-hidden="true">${text}</span></button>`;}).join('')}
      <button class="mk-row" data-option="3"><span></span><span>사지 않고 현금으로 두기</span><span></span><span class="mk-move" aria-hidden="true">0</span></button></div>`);
  },
  sync(){ tell(picks.length?escapeText(josa(this.names[picks[0]],'을','를'))+' 고른 까닭을 한 문장으로 말해 보세요':'뉴스 때문에 찾는 사람이나 드는 돈이 달라지는 곳을 찾으세요. 오른 만큼 점수를 얻습니다'); },
  play(r,pick,gain,done){
    stage.querySelector('.mk').classList.add('is-closed');
    tell('장을 마감했습니다');
    sound((noise,tone)=>{[0,.34,.68].forEach(d=>{tone(d,1,'sine',1175,1170,.2);tone(d,.7,'triangle',2350,2340,.07);});if(gain>0)chime(tone,1.3);else if(gain<0)tone(1.3,.6,'triangle',320,140,.18);});
    const cells=stage.querySelectorAll('[data-price]'), steps=Math.max(...r.delta.map(Math.abs),1);
    for(let k=1;k<=steps;k++)after(1000*k/steps,()=>cells.forEach((el,i)=>{el.textContent=Number(el.dataset.price)+Math.sign(r.delta[i])*Math.min(k,Math.abs(r.delta[i]));}));
    after(1500,done);
  },
};
