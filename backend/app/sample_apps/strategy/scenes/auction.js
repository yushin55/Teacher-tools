// 새벽 경매장: 알전구가 매달린 어시장. 왼쪽에는 경매사의 칠판과 얼음 상자, 오른쪽에는 방금 들어온 소식과 경매 판이 있습니다. 수요와 공급을 고르면 칠판의 선이 움직이고, 종을 치면 새로 만나는 점이 나타납니다.
css(`
:root{--bg:#060a0d;--light:#4a4630;--lx:24%;--ly:20%;--key:#ffd68a;--strip:#0e1417;--go:#ffd68a;--go-ink:#1d1405;--pick:#ffd68a;--pick-ink:#1d1405}
/* 함석 지붕과 젖은 바닥, 알전구 */
.au-hall{position:absolute;left:-50vw;right:-50vw;top:-60vh;bottom:-40vh;z-index:-3;background:linear-gradient(#080d10 calc(60vh - var(--u)*2.4),#080d1000 calc(60vh + var(--u)*8)),radial-gradient(ellipse 34vw 30vh at 36% 40%,#ffd68a30,#0000),radial-gradient(ellipse 30vw 30vh at 68% 40%,#ffd68a24,#0000),repeating-linear-gradient(90deg,#0c1418 0 calc(var(--u)*1.2),#1a272d calc(var(--u)*1.2) calc(var(--u)*2.4),#111b20 calc(var(--u)*2.4) calc(var(--u)*3.4))}.au-hall::after{content:"";position:absolute;inset:auto 0 0;height:calc(40vh + var(--u)*7);background:linear-gradient(#33474f 0 calc(var(--u)*.2),#17242a 0,#0a1013)}
.au-board{position:absolute;left:0;top:calc(var(--u)*-.8);width:calc(var(--u)*43);height:calc(var(--u)*27.4);border:calc(var(--u)*.9) solid #7a5228;background:radial-gradient(ellipse at 34% 30%,#ffffff14,#0000 60%),#22312c;box-shadow:0 calc(var(--u)*.8) calc(var(--u)*1.8) #000b,inset 0 0 calc(var(--u)*2) #0009}.au-board svg{position:absolute;inset:0;width:100%;height:100%}.au-board text{font:700 1.800px var(--sans);fill:#eef0e6}.au-board .au-n{font:700 2.300px var(--math)}
.au-board g{transition:transform .5s cubic-bezier(.3,.1,.3,1),opacity .3s}.au-board g.is-run{transition:none}
.au-crate{position:absolute;left:0;top:calc(var(--u)*27.6);width:calc(var(--u)*43);height:calc(var(--u)*10);overflow:visible}.au-crate text{font:800 2.700px var(--sign);fill:#24170a}
/* 소식 종이와 경매 판 */
.au-side{position:absolute;left:calc(var(--u)*46);right:0;top:calc(var(--u)*-.8);bottom:calc(var(--u)*-.6);display:grid;grid-template-rows:auto minmax(0,1fr);gap:calc(var(--u)*1.4)}
.au-news{display:grid;gap:calc(var(--u)*.7)}.au-news p{padding:calc(var(--u)*1) calc(var(--u)*1.6);color:#20180c;background:linear-gradient(175deg,#fbf3dc,#e2d3ab);box-shadow:0 calc(var(--u)*.4) calc(var(--u)*1) #000a;font-size:calc(var(--u)*2.050);font-weight:700;line-height:1.42;letter-spacing:-.02em}.au-news p:nth-child(2){margin-left:calc(var(--u)*1.4);margin-right:calc(var(--u)*-1)}
.au-asks{display:grid;grid-auto-rows:minmax(0,1fr);gap:calc(var(--u)*.8);max-height:calc(var(--u)*27)}
.au-ask{display:grid;grid-template-columns:calc(var(--u)*9.400) minmax(0,1fr);align-items:stretch;background:linear-gradient(#3b2a18,#291b0e);box-shadow:inset 0 1px #ffffff26,0 calc(var(--u)*.35) calc(var(--u)*.8) #0009}.au-ask>b{display:grid;place-items:center;font:800 calc(var(--u)*2.4)/1 var(--sign);color:#ffe9bd;white-space:nowrap}
.au-ask div{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:calc(var(--u)*.7);padding:calc(var(--u)*.7) calc(var(--u)*.8) calc(var(--u)*.7) 0}
.au-ask button{min-height:0;padding:0;border:0;color:#efe7d2;background:linear-gradient(#5d4630,#45321f);box-shadow:inset 0 1px #ffffff26;font-size:calc(var(--u)*2);font-weight:700;letter-spacing:-.02em}.au-ask button:hover:not(:disabled){background:linear-gradient(#705539,#523c26)}
.au-ask button.active,.au-ask button.active:hover:not(:disabled){color:#1d1405;background:linear-gradient(#ffecc0,#eec06a)}.au-ask button.is-off{box-shadow:inset 0 0 0 calc(var(--u)*.3) #c8402d}
@media(max-width:700px){#stage .play :is(.au-hall,.au-crate){display:none}#stage .play .au-board{height:auto;aspect-ratio:41/25.6;border-width:7px}.au-board text{font-size:2.100px}.au-board .au-n{font-size:2.500px}#stage .play .au-side{gap:12px}.au-news{gap:8px}.au-news p{padding:12px 14px;font-size:18px}.au-news p:nth-child(2){margin:0}.au-asks{grid-auto-rows:auto;gap:10px;max-height:none}.au-ask{grid-template-columns:1fr;padding:10px}.au-ask>b{justify-content:start;font-size:19px;padding:0 2px 8px}.au-ask div{padding:0;gap:8px}.au-ask button{min-height:50px;font-size:17px}}
`);
const auFish={ // 얼음 위에 누운 것들. 크게 물고기, 게, 조개, 김 네 가지로 나눕니다
  fish:(x,y,c,d)=>`<g transform="translate(${x} ${y})"><path d="M0 0q3.500-1.900 7.600-.3l2-1.300-.5 1.700.5 1.700-2-1.200Q3.500 2 0 0z" fill="${c}"/><path d="M.9-.35Q4-1.700 7.600-.3q-3.600.1-6.700-.05z" fill="${d}"/><circle cx="1.300" cy="-.1" r=".24" fill="#0b0e10"/></g>`,
  crab:(x,y)=>`<g transform="translate(${x} ${y})"><path d="M2-.2L.2-1.500M2 .4L0 .5M2.200 1L.6 2M7-.2l1.800-1.300M7 .4l2 .1M6.800 1l1.600 1" stroke="#a8391f" stroke-width=".5" stroke-linecap="round"/><ellipse cx="4.500" cy=".3" rx="2.900" ry="1.700" fill="#c9502c"/><path d="M2.300-.5q2.200-1.300 4.400 0" stroke="#e88c60" stroke-width=".3" fill="none"/></g>`,
  shell:(x,y,c,d)=>`<g transform="translate(${x} ${y})"><path d="M0 .8Q.6-1.700 3.700-1.700T7.400.8Q3.700 2.400 0 .8z" fill="${c}"/><path d="M1.200.7q.6-1.500 2.500-1.700M3 1.100q.4-1.400 1.900-2M4.900 1.100q.3-.9 1.200-1.400" stroke="${d}" stroke-width=".28" fill="none"/></g>`,
  seaweed:(x,y)=>`<g transform="translate(${x} ${y})"><path d="M0-1.500h8v3H0z" fill="#16231d"/><path d="M0-1.500h8v.5H0z" fill="#31483c"/><path d="M3.700-1.500h.7v3h-.7z" fill="#d9c79a"/></g>`};
const AU_LOOK={고등어:['fish','#5f7f92','#26404f'],조기:['fish','#d8b968','#a88433'],오징어:['fish','#e2c7bd','#a4705f'],새우:['fish','#e08a66','#b4552f'],연어:['fish','#d9826a','#8a99a0'],갈치:['fish','#d5dde2','#93a2ab'],꽃게:['crab'],굴:['shell','#a9a797','#5c5a4e'],김:['seaweed'],전복:['shell','#5d6a55','#2c352a']};
// 칠판: 가로 거래량, 세로 가격. 수요선과 공급선은 (0,0) 에서 만나고 양옆으로 13 만큼 뻗습니다
const AU={x:21,y:11.800};
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.au-news','방금 들어온 <mark>소식</mark>입니다. 사려는 사람 이야기인지, 나온 물건 이야기인지 가르세요'],
    ['.au-asks','<mark>수요와 공급</mark>을 먼저 고르고, 그 결과 <mark>가격과 거래량</mark>이 어떻게 될지 정합니다'],
    ['.au-board','수요와 공급을 고르면 칠판의 선이 움직입니다. 두 선이 <mark>만나는 점</mark>이 어디로 갈지 보세요'],
  ],
  mat:'chalk',
  prop:()=>art(280,190,'<rect width="280" height="190" fill="#7a5228"/><rect x="12" y="12" width="256" height="166" fill="#22312c"/><path d="M52 30v124h186" fill="none" stroke="#eef0e6" stroke-width="4"/><path d="M76 48l130 92" stroke="#ffd68a" stroke-width="6"/><path d="M76 140L206 48" stroke="#9fd0e6" stroke-width="6"/><path d="M112 48l118 84" stroke="#ffd68a" stroke-width="4" stroke-dasharray="9 7"/><circle cx="141" cy="94" r="8" fill="#eef0e6"/>'),
  view(){
    const [kind,c,d]=AU_LOOK[day.item], ask=(a,i)=>`<div class="au-ask" role="group" aria-label="${a.name}"><b>${a.name}</b><div>${optionsOf(a).map((v,j)=>`<button data-pick="${i*3+j}" aria-pressed="false">${a.say[v]}</button>`).join('')}</div></div>`;
    const chalk='stroke-linecap="round" fill="none"', seg=(x1,y1,x2,y2)=>`M${AU.x+x1} ${AU.y+y1}L${AU.x+x2} ${AU.y+y2}`;
    return playfield('au',{ask:`이 소식을 들은 <mark>${day.item}</mark> 시장은 어떻게 될까요?`,go:goButton('경매 종 치기','commit','네 가지를 모두 골라 주세요'),
      tip:day.d&&day.s?'두 가지가 함께 움직입니다. 어느 쪽이 더 크게 움직였는지는 소식에 없습니다':['수요는 사려는 마음, 공급은 팔려고 내놓은 물건입니다','누가 달라졌는지부터 보세요. 사는 사람인가요, 파는 사람인가요?','다른 물건의 값이나 만드는 비용이 바뀌어도 선이 움직입니다','',''][round]},
      `<div class="au-hall" aria-hidden="true"></div>
      <div class="au-board"><svg viewBox="0 0 41.200 25.600" role="img" aria-label="수요와 공급 곡선"><path d="M5.400 2.400v19.700h32" stroke="#eef0e6" stroke-width=".28" ${chalk}/><path d="M4.700 3.400l.7-1.200.7 1.200M36.500 21.400l1.200.7-1.200.7" stroke="#eef0e6" stroke-width=".28" ${chalk}/><text x="1" y="3.600">가격</text><text x="35" y="24.500">거래량</text>
        <path d="${seg(-10,-7.500,11,8.250)}" stroke="#ffd68a" stroke-width=".42" stroke-opacity=".75" ${chalk}/><path d="${seg(-10,7.500,11,-8.250)}" stroke="#9fd0e6" stroke-width=".42" stroke-opacity=".75" ${chalk}/>
        <path d="M5.400 ${AU.y}H${AU.x}V22.100" stroke="#eef0e6" stroke-opacity=".6" stroke-width=".18" stroke-dasharray=".6 .5" fill="none"/>
        <g id="au-d"><path d="${seg(-10,-7.500,11,8.250)}" stroke="#ffd68a" stroke-width=".6" ${chalk}/><text class="au-n" id="au-dn" style="fill:#ffd68a">수요</text></g><g id="au-s"><path d="${seg(-10,7.500,11,-8.250)}" stroke="#9fd0e6" stroke-width=".6" ${chalk}/><text class="au-n" id="au-sn" style="fill:#9fd0e6">공급</text></g><circle cx="${AU.x}" cy="${AU.y}" r=".7" fill="#eef0e6"/><g id="au-new"></g></svg></div>
      <svg class="au-crate" viewBox="0 0 43 10" aria-hidden="true"><path d="M1 3.400h41l-1.600 6.600H2.600z" fill="#7a5a34"/><path d="M1 3.400h41l-.3 1.200H1.300zM2 7h39l-.3 1.200H2.300z" fill="#a37d4c"/><path d="M2 3.600q2-1.900 4-.8 2-1.400 4.500-.2 2.500-1.300 5 0 2.200-1.200 4.600 0 2.400-1.300 5 0 2.300-1.200 4.700 0 2.200-1.200 4.500.1 2.600-1.100 4.700.9z" fill="#dcecf2"/>${[2.500,10.500,18.500,26.500].map((x,i)=>auFish[kind](x,2.200+(i%2)*.7,c,d)).join('')}<path d="M38.200 3.400v5" stroke="#4a3018" stroke-width=".4"/><path d="M34 .3h8.500v4.200H34z" fill="#fff6dc"/><text x="38.250" y="3.300" text-anchor="middle">${day.item}</text></svg>
      <div class="au-side"><div class="au-news">${day.news.map(n=>`<p>${n}</p>`).join('')}</div><div class="au-asks">${ASKS.map(ask).join('')}</div></div>`);
  },
  // 선이 옆으로 얼마나 움직였는지. 소식 하나면 새로 만나는 점도 함께 옮겨 갑니다
  lines(d,s,dot){
    $('au-d').style.transform=`translateX(${d}px)`; $('au-s').style.transform=`translateX(${s}px)`;
    // 이름은 선이 움직인 쪽에 붙여, 처음 선과 겹치지 않게 합니다
    for(const [id,x,y] of [d<0?['au-dn',5.4,9.6]:['au-dn',10,5.6],s>0?['au-sn',10.4,-4.6]:['au-sn',3.8,-7.4]]){$(id).setAttribute('x',AU.x+x);$(id).setAttribute('y',AU.y+y);}
    if(!dot)return $('au-new').innerHTML='';
    const x=AU.x+(d+s)/2, y=AU.y-(d-s)/2*.75; $('au-new').innerHTML=`<path d="M5.400 ${y}H${x}V22.100" fill="none" stroke="#ff9a7a" stroke-width=".26" stroke-dasharray=".7 .5"/><circle cx="${x}" cy="${y}" r=".85" fill="#ff7a55"/>`;
  },
  sync(click){
    stage.querySelectorAll('[data-pick]').forEach(b=>{const id=Number(b.dataset.pick),a=ASKS[Math.floor(id/3)],on=picks[a.key]===optionsOf(a)[id%3];b.classList.toggle('active',on);b.setAttribute('aria-pressed',on);});
    this.lines((picks.d||0)*5,(picks.s||0)*5);
    bind('pick',id=>{const a=ASKS[Math.floor(id/3)],v=optionsOf(a)[id%3];if(picks[a.key]===v)delete picks[a.key];else picks[a.key]=v;this.sync(a.key);});
    $('commit').disabled=ASKS.some(a=>picks[a.key]===undefined); on('commit',strike);
    if(click)sound((noise,tone)=>{noise(0,.05,'lowpass',1500,600,.4);if(click==='d'||click==='s')noise(.05,.34,'bandpass',3400,2500,.14);});
  },
  // 종을 치면 새로 만나는 점이 움직입니다. 둘 다 바뀐 날에는 크기를 이리저리 바꿔 보여 줍니다
  play(ok,last,done){
    const all=ok.every(Boolean), two=day.d&&day.s;
    tell('종이 울리고 경매가 시작됩니다');
    sound((noise,tone)=>{[0,.4].forEach(t=>{noise(t,.03,'highpass',3200,2400,.5);[1180,2360,3190].forEach((f,i)=>tone(t,1.100-i*.25,'sine',f,f,.2-i*.05));});for(let k=0;k<22;k++)noise(.9+scatter(k)*1.200,.06,'bandpass',500+scatter(k+5)*700,480,.08);all?chime(tone,2.500):buzz(tone,last?2.500:1.200);});
    if(!last)return after(1300,done);
    const show=()=>{
      stage.querySelectorAll('[data-pick]').forEach(b=>{const id=Number(b.dataset.pick),i=Math.floor(id/3),v=optionsOf(ASKS[i])[id%3];b.classList.toggle('is-off',!ok[i]&&picks[ASKS[i].key]===v);b.classList.toggle('is-true',v===truth(day)[ASKS[i].key]);});
      tell(two?'어느 쪽이 더 크게 움직이는지에 따라 만나는 점이 달라집니다':'새로 만나는 점이 정해졌습니다'); after(two?300:500,done);
    };
    const at=k=>{const w=two?Math.sin(k*Math.PI*2)*2.600:0;this.lines(day.d*5*Math.min(1,k*3)+(two?day.d*w:0),day.s*5*Math.min(1,k*3)-(two?day.s*w:0),true);};
    if(calm){at(1);return show();}
    ['au-d','au-s'].forEach(id=>$(id).classList.add('is-run'));
    const ms=two?2600:1300; after(700,()=>{const t0=performance.now(),run=()=>{if(!$('au-new'))return;const k=Math.min(1,(performance.now()-t0)/ms);at(k);k<1?requestAnimationFrame(run):show();};run();});
  },
  retry(){ stage.querySelectorAll('button').forEach(b=>b.disabled=false); this.sync(); tell('사려는 사람이 달라졌으면 수요, 나온 물건이 달라졌으면 공급입니다'); },
};
