// 빙판 위의 충돌: 위에서 내려다본 컬링장. 얼음에 1 m마다 줄이 그어져 있고, 두 스톤이 한가운데에서 만납니다. 전광판의 숫자를 돌려 운동량의 합을 맞추고, 1초 뒤의 자리에 깃발을 꽂습니다.
css(`
:root{--bg:#070a0c;--light:#5d7884;--lx:50%;--ly:32%;--key:#ffc35a;--strip:#101417;--go:#ffc35a;--go-ink:#1d1302;--pick:#ffc35a;--pick-ink:#1d1302}
.rk-stand{position:absolute;left:-50vw;right:-50vw;top:-60vh;bottom:-40vh;z-index:-3;background:#0b0e10}
/* 얼음판: 잔 알갱이와 닳은 자국, 나무 울타리 */
.rk-ice{position:absolute;left:-50vw;right:-50vw;top:calc(var(--u)*-1.2);height:calc(var(--u)*23.4);z-index:-2;border-block:calc(var(--u)*.9) solid #6b4422;background:radial-gradient(ellipse 60vw 80% at 50% 40%,#ffffffb0,#0000 72%),url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='500' height='300'%3E%3Cfilter id='i'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.012 .35' numOctaves='3' seed='8'/%3E%3CfeColorMatrix values='0 0 0 0 .3 0 0 0 0 .45 0 0 0 0 .52 0 0 0 .7 -.26'/%3E%3C/filter%3E%3Cpath filter='url(%23i)' d='M0 0h500v300H0z'/%3E%3C/svg%3E") 0 0/500px 300px,linear-gradient(90deg,#5f7f8d,#bfd3da 30% 70%,#5f7f8d);box-shadow:0 calc(var(--u)*.7) calc(var(--u)*1.6) #000b,inset 0 calc(var(--u)*.8) calc(var(--u)*1.6) #0b1a2266}
.rk-lane{position:absolute;left:0;top:calc(var(--u)*-.3);width:calc(var(--u)*100);height:calc(var(--u)*21.6);overflow:visible;pointer-events:none}.rk-lane text{font:800 2px var(--sans);fill:#12242c}.rk-lane .rk-kg{fill:#fff;font-size:1.900px}.rk-lane .rk-v{font-size:2.300px}
/* 1 m마다 깃발 자리 */
.rk-spots{position:absolute;left:calc(var(--u)*4.500);width:calc(var(--u)*91);top:calc(var(--u)*14.600);height:calc(var(--u)*6.600);display:grid;grid-template-columns:repeat(13,minmax(0,1fr))}
.rk-spots button,.rk-spots button.active,.rk-spots button.active:hover:not(:disabled){position:relative;min-height:0;padding:0;border:0;display:grid;align-items:end;justify-items:center;color:#12242c;background:none}
.rk-spots b{display:grid;place-items:center;min-width:2.1em;height:1.5em;font:800 calc(var(--u)*2.1)/1 var(--sign);background:#eaf4f7cc}.rk-spots button:hover:not(:disabled) b{background:#fff}.rk-spots button.active b{color:#fff;background:#b3281a}
.rk-spots button.active::before{content:"";position:absolute;left:50%;bottom:calc(var(--u)*3.4);width:calc(var(--u)*3);height:calc(var(--u)*4.2);background:linear-gradient(#b3281a,#b3281a) 0 0/100% 48% no-repeat,linear-gradient(#22262a,#22262a) 0 0/12% 100% no-repeat;clip-path:polygon(0 0,100% 24%,12% 48%,12% 100%,0 100%);animation:rk-flag .22s ease-out}@keyframes rk-flag{from{transform:translateY(calc(var(--u)*-3));opacity:0}}
.rk-spots button.is-true b{color:#06281a;background:#5fdc9b}
/* 전광판 */
.rk-board{position:absolute;left:0;right:0;top:calc(var(--u)*23.6);bottom:calc(var(--u)*-.8);display:grid;grid-template-columns:calc(var(--u)*43) minmax(0,1fr);gap:calc(var(--u)*1.6)}
.rk-info,.rk-sum{padding:calc(var(--u)*1.1) calc(var(--u)*1.7);background:linear-gradient(#1c2124,#121618);box-shadow:inset 0 1px #ffffff24,0 0 0 calc(var(--u)*.25) #2e363a}
.rk-info{display:grid;align-content:space-evenly}.rk-info p{display:flex;align-items:center;gap:calc(var(--u)*1);font-size:calc(var(--u)*2.050);font-weight:700;line-height:1.3;white-space:nowrap;color:#eef1f1}.rk-info p::before{content:"";flex:none;width:calc(var(--u)*1.7);height:calc(var(--u)*1.7);border-radius:50%;background:var(--c,#0000)}.rk-info p.is-after{color:#ffd993}
.rk-sum{display:grid;grid-template-rows:auto minmax(0,1fr);gap:calc(var(--u)*.7)}.rk-sum p{font-size:calc(var(--u)*2.050);font-weight:700;color:#eef1f1;line-height:1.25;white-space:nowrap}.rk-sum p small{font-size:.84em;font-weight:600;color:#a9b3b6}
.rk-dial{display:grid;grid-template-columns:repeat(2,calc(var(--u)*5.6)) 1fr repeat(2,calc(var(--u)*5.6));gap:calc(var(--u)*.6)}
.rk-dial button{min-height:0;padding:0;border:0;font:800 calc(var(--u)*2.3)/1 var(--sign);color:#eef1f1;background:linear-gradient(#48535a,#2d363b);box-shadow:inset 0 1px #ffffff38,0 calc(var(--u)*.3) 0 #090b0c}.rk-dial button:hover:not(:disabled){background:linear-gradient(#58656d,#374249)}.rk-dial button:active:not(:disabled){transform:translateY(calc(var(--u)*.24));box-shadow:inset 0 1px #ffffff38}
.rk-dial output{display:flex;align-items:center;justify-content:center;gap:.3em;font:800 calc(var(--u)*4.4)/1 var(--sign);font-variant-numeric:tabular-nums;color:#ffc35a;background:radial-gradient(circle,#2a2112 32%,#0000 36%) 0 0/calc(var(--u)*.55) calc(var(--u)*.55),#0a0906}.rk-dial output small{font:700 calc(var(--u)*1.7)/1 var(--sans);color:#c9a262}
@media(max-width:700px){#stage .play :is(.rk-stand,.rk-ice){display:none}#stage .play .rk-lane{height:auto;background:linear-gradient(90deg,#8fabb6,#d5e4ea 30% 70%,#8fabb6);margin-bottom:0}.rk-lane .rk-kg,.rk-lane .rk-plate{display:none}.rk-lane .rk-v{font-size:3.800px;transform:translateY(-.200px)}#stage .play .rk-lane{border-top:14px solid #a9c1cb}
#stage .play .rk-spots{grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;padding:10px;background:#c3d6dd}.rk-spots button{min-height:48px}.rk-spots b{width:100%;height:48px;font-size:19px}.rk-spots button.active::before{display:none}
#stage .play .rk-board{grid-template-columns:1fr;gap:10px}.rk-info,.rk-sum{padding:12px 14px}.rk-info{gap:8px}.rk-info p,.rk-sum p{font-size:18px;white-space:normal;gap:10px}.rk-info p::before{width:16px;height:16px}.rk-dial{grid-template-columns:52px 52px 1fr 52px 52px;gap:6px;height:56px;margin-top:6px}.rk-dial button{font-size:19px}.rk-dial output{font-size:32px;background:#0a0906}.rk-dial output small{font-size:16px}}
`);
// 얼음 위의 길이: 1 m = 7u, 0 m 는 한가운데
const RK={x:v=>50+v*7,y:9.200,r:m=>1.900+m*.28};
const rkStone=(m,color,dark,id)=>{const r=RK.r(m);return `<g id="${id}"><ellipse cx=".5" cy=".9" rx="${r*1.04}" ry="${r}" fill="#0d2029" fill-opacity=".35"/><circle r="${r}" fill="#6d747a"/><circle r="${r}" fill="none" stroke="#9aa3a9" stroke-width=".3"/><circle r="${r*.74}" fill="${color}"/><path d="M${-r*.5} ${-r*.42}q${r*.5} ${-r*.36} ${r} 0" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width=".35" stroke-linecap="round"/><rect class="rk-plate" x="${-r*.62}" y="-1.150" width="${r*1.240}" height="2.300" rx=".9" fill="${dark}"/><text class="rk-kg" text-anchor="middle" y=".700">${m} kg</text></g>`;};
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.rk-info','두 스톤의 <mark>질량과 속도</mark>입니다. 오른쪽으로 가면 +, 왼쪽으로 가면 −입니다'],
    ['.rk-sum','질량 × 속도를 더한 <mark>운동량의 합</mark>을 전광판에 맞춥니다'],
    ['.rk-spots','부딪치고 1초 뒤에 스톤이 있을 자리에 <mark>깃발</mark>을 꽂으세요. 1초에 2 m를 가면 2 m 자리입니다'],
  ],
  mat:'screen',
  prop:()=>art(280,190,'<rect width="280" height="190" fill="#c6d9e0"/><circle cx="140" cy="95" r="80" fill="#3f7fae" fill-opacity=".55"/><circle cx="140" cy="95" r="54" fill="#dfeaee"/><circle cx="140" cy="95" r="30" fill="#b8382a" fill-opacity=".6"/><path d="M0 95h280" stroke="#7b98a4" stroke-width="2"/><g transform="translate(98 95) scale(11)">'+rkStone(3,'#c33322','#7f1a10','a').replaceAll('id="a"','')+'</g><g transform="translate(182 95) scale(11)">'+rkStone(2,'#2c5fa8','#163a70','b').replaceAll('id="b"','')+'</g>'),
  view(){
    const h=hit, burst=h.kind==='burst', what=h.kind==='stick'?'붙은 두 스톤':'파란 스톤';
    const say=v=>v?(v>0?'오른쪽':'왼쪽')+'으로 '+Math.abs(v)+' m/s':'멈춰 있음';
    const arrow=(v,y,id,c)=>v?`<g id="${id}"><path d="M${RK.x(-v)} ${y}H${RK.x(-v)+(v>0?1:-1)*(Math.abs(v)*7-6.500)}" stroke="${c}" stroke-width=".7"/><path d="M${RK.x(0)-(v>0?1:-1)*5} ${y}l${v>0?-2:2} -1.200v2.400z" fill="${c}"/><text class="rk-v" x="${RK.x(-v)}" y="${y-1.200}" text-anchor="${v>0?'start':'end'}">${signed(v)} m/s</text></g>`:'';
    return playfield('rk',{ask:burst?'서로 밀어낸 뒤 1초, <mark>파란 스톤</mark>은 어디에 있을까요?':`부딪치고 1초 뒤, <mark>${what}</mark>은 어디에 있을까요?`,go:goButton('스톤 밀기','commit','깃발을 꽂아 주세요'),
      tip:{stick:'두 스톤은 부딪친 뒤 한 덩어리로 붙어서 움직입니다',bounce:'부딪친 뒤 빨간 스톤의 속도를 쟀습니다. 파란 스톤의 속도를 구해 보세요',burst:'붙어 있던 두 스톤이 용수철에 밀려 갈라집니다'}[h.kind]},
      `<div class="rk-stand" aria-hidden="true"></div><div class="rk-ice" aria-hidden="true"></div>
      <svg class="rk-lane" viewBox="0 0 100 21.600" aria-hidden="true"><circle cx="50" cy="${RK.y}" r="8.600" fill="#3f7fae" fill-opacity=".34"/><circle cx="50" cy="${RK.y}" r="5.600" fill="#e3eef2"/><circle cx="50" cy="${RK.y}" r="2.800" fill="#b8382a" fill-opacity=".34"/>
        <path d="${Array.from({length:13},(_,i)=>`M${RK.x(i-6)} 1V18`).join('')}" stroke="#2d5566" stroke-opacity=".34" stroke-width=".14"/><path d="M50 .6V18" stroke="#8d2115" stroke-opacity=".7" stroke-width=".3"/>
        ${arrow(h.v1,burst?3.600:3.400,'rk-a1','#a62618')}${burst?'':arrow(h.v2,3.400,'rk-a2','#1f4d92')}<g id="rk-trail"></g>${rkStone(h.m1,'#c33322','#7f1a10','rk-s1')}${rkStone(h.m2,'#2c5fa8','#163a70','rk-s2')}</svg>
      <div class="rk-spots" role="group" aria-label="1초 뒤의 자리">${Array.from({length:13},(_,i)=>`<button data-spot="${i-6}" aria-pressed="false" aria-label="${signed(i-6)} 미터"><b>${signed(i-6)}</b></button>`).join('')}</div>
      <div class="rk-board"><div class="rk-info"><p style="--c:#c33322">빨간 스톤 ${h.m1} kg, ${say(h.v1)}</p><p style="--c:#2c5fa8">파란 스톤 ${h.m2} kg, ${say(h.v2)}</p>${h.kind==='stick'?'<p class="is-after">부딪친 뒤 둘이 붙어서 움직임</p>':`<p class="is-after">${burst?'밀어낸 뒤':'부딪친 뒤'} 빨간 스톤은 ${say(h.after)}</p>`}</div>
        <div class="rk-sum"><p>${burst?'갈라지기':'부딪치기'} 전 운동량의 합 <small>오른쪽이 +</small></p><div class="rk-dial"><button data-dial="-5">−5</button><button data-dial="-1">−1</button><output id="rk-num"></output><button data-dial="1">+1</button><button data-dial="5">+5</button></div></div></div>`);
  },
  // 스톤의 자리. t < 0 이면 부딪치기 전, 0 에서 만나고, 1 초 뒤에 깃발 자리에 닿습니다
  put(t){
    const h=hit, r1=RK.r(h.m1), r2=RK.r(h.m2), v=speedAfter(h), stick=h.kind==='stick';
    // 만나기 전에는 스톤의 가운데가 출발 자리에 있다가 서로 맞닿고, 만난 뒤에는 가운데가 깃발 자리에 옵니다. 붙은 스톤은 맞닿은 곳이 깃발 자리입니다
    const near=vel=>h.kind!=='burst'&&vel?1+t:1, x1=t<0?h.v1*7*t-r1*near(h.v1):(stick?v:h.after)*7*t-r1*(stick?1:1-t), x2=t<0?h.v2*7*t+r2*near(h.v2):v*7*t+r2*(stick?1:1-t);
    $('rk-s1').setAttribute('transform',`translate(${50+x1} ${RK.y})`); $('rk-s2').setAttribute('transform',`translate(${50+x2} ${RK.y})`);
  },
  sync(click){
    stage.querySelectorAll('[data-spot]').forEach(b=>{const on=Number(b.dataset.spot)===flag;b.classList.toggle('active',on);b.setAttribute('aria-pressed',on);});
    $('rk-num').innerHTML=signed(sum)+'<small>kg·m/s</small>'; this.put(-1);
    bind('spot',v=>{flag=flag===v?null:v;this.sync('flag');}); bind('dial',by=>turnSum(by));
    $('commit').disabled=flag===null; on('commit',slide);
    if(click)sound((noise,tone)=>{click==='dial'?(noise(0,.03,'highpass',2400,1800,.2),tone(0,.05,'square',520,520,.06)):(noise(0,.12,'highpass',4200,2400,.3),tone(.02,.08,'triangle',700,420,.16));});
  },
  play(ok,last,done){
    const v=speedAfter(hit), ms=2300, burst=hit.kind==='burst', still=burst&&!hit.v1;
    tell('스톤이 얼음 위를 미끄러집니다'); ['rk-a1','rk-a2'].forEach(id=>$(id)&&$(id).setAttribute('visibility','hidden'));
    sound((noise,tone)=>{noise(0,1.100,'bandpass',900,700,.28);noise(1.150,.06,'highpass',2600,1500,.7);tone(1.150,.18,'triangle',980,520,.4);noise(1.200,1.100,'bandpass',760,420,.24);ok?chime(tone,2.400):buzz(tone,2.400);});
    const end=()=>{
      if(ok||last){const x=50+v*7;$('rk-trail').innerHTML=`<path d="M50 ${RK.y}H${x}" stroke="#ffb02e" stroke-width=".5" stroke-dasharray="1.200 .8"/><path d="M${x} ${RK.y+3.200}V17.600" stroke="#12242c" stroke-width=".3" stroke-dasharray=".7 .5"/>`;stage.querySelectorAll('[data-spot]').forEach(b=>{const on=Number(b.dataset.spot)===v;b.classList.toggle('active',on);b.classList.toggle('is-true',on);});}
      tell(ok?'깃발을 꽂은 자리에 정확히 왔습니다':last?'1초 뒤 스톤은 '+signed(v)+' m 자리에 있습니다':'깃발이나 전광판의 숫자가 맞지 않습니다'); after(last?900:300,done);
    };
    // 기회가 남았으면 부딪친 뒤를 다 보여 주지 않고 멈춥니다. 답이 드러나기 때문입니다
    const stop=ok||last?1:0; if(calm){this.put(stop||-1);return end();}
    const t0=performance.now(), run=()=>{if(!$('rk-s1'))return;const t=Math.min(stop,-1+2*(performance.now()-t0)/ms);this.put(t||.0001);t<stop?requestAnimationFrame(run):end();};
    run();
  },
  retry(){ $('rk-trail').innerHTML=''; ['rk-a1','rk-a2'].forEach(id=>$(id)&&$(id).setAttribute('visibility','visible')); stage.querySelectorAll('button').forEach(b=>b.disabled=false); this.sync(); tell('부딪치기 전에 두 스톤이 가진 질량 × 속도를 하나씩 적어 보세요'); },
};
