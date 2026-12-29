// 깊이를 잃은 잠수정: 왼쪽은 붉은 펜이 속도를 그려 둔 기록지, 오른쪽은 두꺼운 창 너머의 심해입니다. 순간과 깊이를 정하면 기록지를 따라 바늘이 움직이고 잠수정이 그대로 내려갑니다.
css(`
:root{--bg:#04080a;--light:#1d4a50;--lx:78%;--ly:36%;--key:#e9c46a;--strip:#0b1517;--go:#e9c46a;--go-ink:#1b1404;--pick:#e9c46a;--pick-ink:#1b1404}
/* 칠이 벗겨진 회녹색 철판 벽. 기록기와 창이 볼트로 박혀 있습니다 */
.dv-wall{position:absolute;left:-50vw;right:-50vw;top:calc(var(--u)*-2);bottom:calc(var(--u)*-1.6);z-index:-3;background:linear-gradient(#0000 62%,#0008),url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='400'%3E%3Cfilter id='w'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.02 .035' numOctaves='5' seed='3'/%3E%3CfeColorMatrix values='0 0 0 0 .02 0 0 0 0 .05 0 0 0 0 .05 0 0 0 1.1 -.42'/%3E%3C/filter%3E%3Cpath filter='url(%23w)' d='M0 0h600v400H0z'/%3E%3C/svg%3E") 0 0/600px 400px,#2f4a49}
.dv-log{position:absolute;left:0;top:calc(var(--u)*-.4);width:calc(var(--u)*62);height:calc(var(--u)*36.6);padding:calc(var(--u)*1.1);background:linear-gradient(#a9823f,#6d5022 50%,#8d6b32);box-shadow:0 calc(var(--u)*.8) calc(var(--u)*2) #000b,inset 0 1px #f3dca680}
.dv-paper{position:relative;height:100%;background:linear-gradient(90deg,#0004,#0000 3% 97%,#0004),#ece2c6;color:#1c2a2c;box-shadow:inset 0 calc(var(--u)*.6) calc(var(--u)*1.2) #0006}
.dv-paper>svg{position:absolute;inset:0;width:100%;height:100%}.dv-paper text{font:600 1.6px var(--math);fill:#24383a}.dv-paper .dv-f{font-size:3.300px;fill:#8d1c12}.dv-paper .dv-cap{font:700 1.5px var(--sans);fill:#4a5c57}
.dv-times button,.dv-times button.active,.dv-times button.active:hover:not(:disabled){position:absolute;top:0;bottom:0;min-height:0;padding:0;border:0;display:grid;align-items:end;justify-items:center;color:#24383a;background:none}
.dv-times button b{display:grid;place-items:center;width:calc(var(--u)*3.1);height:calc(var(--u)*3.1);margin-bottom:calc(var(--u)*.5);border-radius:50%;font:800 calc(var(--u)*1.9)/1 var(--sign)}
.dv-times button:hover:not(:disabled){background:linear-gradient(90deg,#0000 calc(50% - 1px),#1c2a2c80 calc(50% - 1px) calc(50% + 1px),#0000 calc(50% + 1px)) 0 0/100% calc(100% - var(--u)*3.8) no-repeat}
.dv-times button.active b{color:#fff4d8;background:#8d1c12}
/* 기록지 위의 바늘 */
#dv-hand{position:absolute;top:calc(var(--u)*-1.1);bottom:calc(var(--u)*3.8);width:calc(var(--u)*.36);margin-left:calc(var(--u)*-.18);background:linear-gradient(90deg,#c43a28,#7c170d);pointer-events:none;transition:left .18s;visibility:hidden}#dv-hand::before{content:"";position:absolute;left:50%;top:0;width:calc(var(--u)*2.4);height:calc(var(--u)*1.5);translate:-50% 0;background:linear-gradient(#f3dca6,#a9823f)}#dv-hand.is-low{top:17%}#dv-hand.is-set{visibility:visible}#dv-hand.is-run{transition:none}
/* 창 너머의 바다. 오른쪽 화면 끝까지 */
.dv-sea{position:absolute;left:calc(var(--u)*66);right:-50vw;top:calc(var(--u)*-2);height:calc(var(--u)*28);z-index:-1;border:calc(var(--u)*1) solid;border-width:calc(var(--u)*1) 0 calc(var(--u)*1) calc(var(--u)*1);border-color:#4c6b69 #0000 #182a2b #33514f;background:radial-gradient(ellipse 60% 26% at 22% 0,#9fe6df66,#0000),linear-gradient(#1f8f94,#0d4a55 32%,#04202b 68%,#010a10);box-shadow:inset calc(var(--u)*1) calc(var(--u)*1) calc(var(--u)*2.4) #000c,0 calc(var(--u)*.8) calc(var(--u)*2) #000a;overflow:hidden}
.dv-sea svg{position:absolute;left:0;top:0;width:calc(var(--u)*33);height:calc(var(--u)*26)}.dv-sea text{font:700 1.5px var(--sans);fill:#c9efe9}.dv-sea .dv-deep{font-size:2.3px;font-weight:800;fill:#ffe7a8}
#dv-sub{transition:transform .5s cubic-bezier(.3,.1,.3,1)}#dv-sub.is-run{transition:none}
/* 고장 난 깊이 계기: 숫자 통 두 개와 손잡이 */
.dv-meter{position:absolute;left:calc(var(--u)*66);right:0;top:calc(var(--u)*27.4);height:calc(var(--u)*9)}.dv-meter p{font-size:calc(var(--u)*1.9);font-weight:700;line-height:1.3;white-space:nowrap}.dv-meter p b{color:var(--key)}
.dv-dial{display:grid;grid-template-columns:repeat(2,calc(var(--u)*5.2)) 1fr repeat(2,calc(var(--u)*5.2));gap:calc(var(--u)*.5);margin-top:calc(var(--u)*.6);height:calc(var(--u)*5.6)}
.dv-dial button{min-height:0;padding:0;border:0;border-radius:calc(var(--u)*.4);font:800 calc(var(--u)*2.1)/1 var(--sign);color:#eadfc4;background:linear-gradient(#56716e,#2c4442);box-shadow:inset 0 1px #ffffff40,0 calc(var(--u)*.3) 0 #111f20}.dv-dial button:hover:not(:disabled){background:linear-gradient(#66837f,#365250)}.dv-dial button:active:not(:disabled){transform:translateY(calc(var(--u)*.25));box-shadow:inset 0 1px #ffffff40}
.dv-dial output{display:flex;align-items:center;justify-content:center;gap:calc(var(--u)*.25);font:800 calc(var(--u)*3.6)/1 var(--sign);font-variant-numeric:tabular-nums;color:#f7f0dc}.dv-dial output i{display:grid;place-items:center;width:calc(var(--u)*3.3);height:100%;font-style:normal;background:linear-gradient(#000,#3a3a38 45% 55%,#000)}.dv-dial output small{font:700 .55em var(--sans);color:#d8cba9}
@media(max-width:700px){#stage .play .dv-wall{display:none}#stage .play .dv-log{height:auto;padding:8px}.dv-paper{height:auto;aspect-ratio:59.8/34.4}.dv-times button b{width:26px;height:26px;margin-bottom:1px;font-size:17px}#dv-hand{top:-8px;bottom:28px;width:4px;margin-left:-2px}#dv-hand::before{width:22px;height:12px}.dv-times button:hover:not(:disabled){background:none}
.dv-paper text{font-size:2.6px}.dv-paper .dv-f{font-size:4.4px}.dv-paper .dv-cap{font-size:2.5px}#stage .play .dv-sea{height:210px;border-width:6px;border-right-width:6px}.dv-sea svg{width:100%;height:100%}.dv-sea text{font-size:1.600px}.dv-sea .dv-deep{font-size:2.600px}.dv-meter p{font-size:18px;white-space:normal}.dv-dial{grid-template-columns:54px 54px 1fr 54px 54px;gap:6px;height:56px;margin-top:8px}.dv-dial button{font-size:19px;border-radius:5px}.dv-dial output{font-size:30px}.dv-dial output i{width:30px}}
`);
// 기록지(59.8 × 34.4)의 자리. 가로 6~57, 세로 2~30
const DV={w:59.8,h:34.4,l:6.6,r:56.6,b:29.6};
const dvTop=l=>l.poly?8:2.400; // 식이 있는 라운드는 위쪽에 식을 적을 자리를 비웁니다
const dvRange=l=>{const v=Array.from({length:l.end*20+1},(_,i)=>speed(l,i/20)),hi=Math.max(...v),lo=Math.max(Math.min(...v),-hi*.75);const step=hi>8?3:1;return {hi:hi+step*.6,lo:Math.min(lo,-step)-step*.4,step};};
const dvX=(l,t)=>DV.l+(DV.r-DV.l)*t/l.end;
const dvY=(l,v)=>{const {hi,lo}=l.range||(l.range=dvRange(l));const t=dvTop(l);return t+(DV.b-t)*(hi-v)/(hi-lo);};
// 0초부터 t초까지 그래프와 가로축 사이. 위는 푸른 잉크, 아래는 붉은 잉크로 칠합니다
const dvArea=(l,t)=>{const n=Math.max(2,Math.round(t*20)),p=sign=>'M'+dvX(l,0)+' '+dvY(l,0)+Array.from({length:n+1},(_,i)=>{const s=t*i/n,v=speed(l,s);return 'L'+dvX(l,s).toFixed(2)+' '+dvY(l,sign>0?Math.max(v,0):Math.min(v,0)).toFixed(2);}).join('')+'L'+dvX(l,t)+' '+dvY(l,0)+'Z';return `<path d="${p(1)}" fill="#1b7f8a" fill-opacity=".5"/><path d="${p(-1)}" fill="#c4452f" fill-opacity=".42"/>`;};
const dvSub='<path d="M2.400 0q0-1.700 2.400-1.700h5.200q2.800 0 2.800 1.900t-2.800 1.900H4.800Q2.400 2.100 2.400.2z" fill="#e2a72e"/><path d="M6-1.600l.4-1.500h2.800l.4 1.500z" fill="#b87f18"/><path d="M2.500.2L.6-1.200v2.800z" fill="#b87f18"/><circle cx="10.400" cy="-.1" r="1.050" fill="#bff3ee" stroke="#5f430c" stroke-width=".3"/><path d="M4 .9h5" stroke="#7a5610" stroke-width=".3"/>';
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.dv-log','그래프가 가로축 <mark>위</mark>면 내려가는 중, <mark>아래</mark>면 올라오는 중입니다'],
    ['.dv-times button b','찾는 순간의 <mark>초</mark>를 누르면 바늘이 놓입니다'],
    ['.dv-meter','그래프와 가로축 사이의 <mark>넓이</mark>를 구해 숫자를 맞추세요'],
  ],
  prop:()=>art(280,180,'<defs><linearGradient id="dvp" x2="0" y2="1"><stop stop-color="#1f8f94"/><stop offset=".5" stop-color="#06303c"/><stop offset="1" stop-color="#010a10"/></linearGradient></defs><rect width="280" height="180" rx="10" fill="#4c6b69"/><rect x="12" y="12" width="256" height="156" fill="url(#dvp)"/><path d="M196 108l72 -16v60z" fill="#ffeeb8" fill-opacity=".3"/><g transform="translate(58 106) scale(11)">'+dvSub+'</g>'+[[84,70,4],[74,54,6],[88,34,8]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#c9efe9" stroke-width="2"/>`).join('')+[[8,8],[272,8],[8,172],[272,172]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4" fill="#182a2b"/>`).join('')),
  view(){
    const back=log.ask==='back', {hi,lo,step}=log.range||(log.range=dvRange(log)), ys=[]; for(let v=Math.ceil(lo/step)*step;v<=hi;v+=step)ys.push(v);
    const zero=dvY(log,0), wide=(DV.r-DV.l)/log.end, curve=Array.from({length:log.end*20+1},(_,i)=>[i/20,speed(log,i/20)]).filter(([,v])=>v>=lo).map(([t,v])=>dvX(log,t).toFixed(2)+' '+dvY(log,v).toFixed(2)).join('L');
    const pct=x=>(x/DV.w*100).toFixed(3)+'%';
    return playfield('dv',{ask:back?'처음 깊이로 <mark>돌아온 순간</mark>과 그동안 <mark>움직인 거리</mark>는?':'<mark>가장 깊이</mark> 내려간 순간과 그때의 깊이는?',go:goButton('잠수정 움직이기','commit','순간과 '+(back?'거리':'깊이')+'를 정해 주세요'),
      tip:back?'내려간 거리와 올라온 거리를 모두 더합니다. 식을 적분해 깊이가 다시 0이 되는 순간을 찾으세요':log.poly?'이번에는 식이 있습니다. v(t) = 0이 되는 순간을 찾고, 거기까지 적분하세요':round?'기록을 시작한 곳의 깊이를 0 m로 셉니다':'모눈 한 칸은 1초 동안 1 m/s, 그러니까 깊이 1 m입니다'},
      `<div class="dv-wall" aria-hidden="true"></div>
      <div class="dv-log"><div class="dv-paper" id="dv-paper"><svg viewBox="0 0 ${DV.w} ${DV.h}" role="img" aria-label="시간에 따른 속도 그래프${log.poly?'. '+speedText(log):''}">
        <path d="${ticks(log).map(t=>`M${dvX(log,t)} ${dvTop(log)}V${DV.b}`).join('')}${ys.map(v=>`M${DV.l} ${dvY(log,v).toFixed(2)}H${DV.r}`).join('')}" stroke="#3a8d8a" stroke-opacity=".45" stroke-width=".07"/>
        <g id="dv-area"></g><path d="M${DV.l} ${dvTop(log)-1}V${DV.b}M${DV.l} ${zero}H${DV.r+1.4}" stroke="#24383a" stroke-width=".2"/><path d="M${DV.r+2.4} ${zero}l-1.200-.6v1.200z" fill="#24383a"/>
        ${ys.map(v=>`<text x="${DV.l-.7}" y="${dvY(log,v)+.55}" text-anchor="end">${minus(v)}</text>`).join('')}<text class="dv-cap" x="${DV.l+.8}" y="${dvTop(log)-.700}">속도(m/s)</text><text class="dv-cap" x="${DV.r+2.400}" y="${zero-1.100}" text-anchor="end">시간(초)</text>
        <path d="M${curve}" fill="none" stroke="#b3261a" stroke-width=".36" stroke-linejoin="round"/>${log.poly?`<text class="dv-f" x="${(DV.l+DV.r)/2}" y="4.700" text-anchor="middle">${speedText(log)}</text>`:''}</svg>
        <div class="dv-times" role="group" aria-label="순간 고르기">${ticks(log).map(t=>`<button data-t="${t}" aria-label="${t}초" aria-pressed="false" style="left:${pct(dvX(log,t)-wide/2)};width:${pct(wide)}"><b>${t}</b></button>`).join('')}</div><i id="dv-hand"${log.poly?' class="is-low"':''}></i></div></div>
      <div class="dv-sea"><svg viewBox="0 0 33 26" id="dv-water" aria-hidden="true">${[[9,1,30],[15,2.500,34],[23,1.500,26]].map(([x,w,h])=>`<path d="M${x} 0h${w}l${w*2} ${h*.5}h-${w*3}z" fill="#c9fff6" fill-opacity=".07"/>`).join('')}<path d="M2 4.500H33" stroke="#c9efe9" stroke-opacity=".7" stroke-width=".12" stroke-dasharray=".8 .5"/><text x="2" y="3.700">기록을 시작한 깊이</text>
        ${Array.from({length:26},(_,i)=>`<circle cx="${(scatter(i)*33).toFixed(1)}" cy="${(5+scatter(i+90)*21).toFixed(1)}" r="${(.06+scatter(i+40)*.12).toFixed(2)}" fill="#d8fff8" fill-opacity=".5"/>`).join('')}<g id="dv-marks"></g><g id="dv-sub" style="transform:translate(14px,4.500px)"><path d="M12 -.2l20-3.600v9z" fill="#ffeeb8" fill-opacity=".2"/>${dvSub}</g></svg></div>
      <div class="dv-meter"><p id="dv-said"></p><div class="dv-dial"><button data-dial="-10">−10</button><button data-dial="-1">−1</button><output id="dv-num"></output><button data-dial="1">+1</button><button data-dial="10">+10</button></div></div>`);
  },
  sync(click){
    const back=log.ask==='back', hand=$('dv-hand');
    stage.querySelectorAll('[data-t]').forEach((b,t)=>{b.classList.toggle('active',t===mark0);b.setAttribute('aria-pressed',t===mark0);});
    hand.classList.toggle('is-set',mark0>=0); if(mark0>=0)hand.style.left=dvX(log,mark0)/DV.w*100+'%';
    $('dv-said').innerHTML=(mark0<0?'그 순간':'<b>'+mark0+'초</b>')+(back?'까지 움직인 거리는?':'의 깊이는?');
    $('dv-num').innerHTML='<i>'+Math.floor(dial/10)+'</i><i>'+dial%10+'</i><small>m</small>'; $('dv-num').setAttribute('aria-label',dial+'미터');
    bind('t',t=>{mark0=mark0===t?-1:t;this.sync('hand');}); bind('dial',by=>turnDial(by));
    stage.querySelectorAll('[data-dial]').forEach(b=>{const v=dial+Number(b.dataset.dial);b.disabled=v<0||v>99;});
    $('commit').disabled=mark0<0||!dial; on('commit',dive);
    if(click)sound((noise,tone)=>{noise(0,.03,'highpass',2600,1900,.16);tone(0,.05,'triangle',click==='dial'?420:760,360,.14);});
  },
  // 바늘이 t초까지 기록을 훑는 동안 잠수정이 그대로 움직입니다
  sail(to,ms,then){
    const deepest=Math.max(...ticks(log).map(t=>Math.abs(depthAt(log,t)))), hand=$('dv-hand'), sub=$('dv-sub');
    hand.classList.add('is-set','is-run'); sub.classList.add('is-run');
    const at=t=>{hand.style.left=dvX(log,t)/DV.w*100+'%';$('dv-area').innerHTML=dvArea(log,t);sub.style.transform=`translate(14px,${4.5+Math.max(-2.5,depthAt(log,t)/deepest*17.500)}px)`;};
    this.spot=v=>4.500+v/deepest*17.500;
    if(calm){at(to);return then();}
    const t0=performance.now(), run=()=>{if(!hand.isConnected)return;const k=Math.min(1,(performance.now()-t0)/ms);at(to*k||.001);k<1?requestAnimationFrame(run):then();};
    run();
  },
  play(ok,last,done){
    const {at,value}=answerOf(log), to=last?at:mark0, ms=2300;
    tell('속도 기록을 따라 움직입니다');
    sound((noise,tone)=>{noise(0,ms/1000,'lowpass',160,260,.5);for(let k=0;k<3;k++)tone(.2+k*.9,.7,'sine',1180,1160,.13);ok?chime(tone,ms/1000+.1):buzz(tone,ms/1000+.1);});
    this.sail(Math.max(to,.001),ms,()=>{
      if(last){
        const deep=log.ask==='back'?Math.max(...ticks(log).filter(t=>t<=at).map(t=>depthAt(log,t))):value, y=this.spot(deep);
        $('dv-marks').innerHTML=`<path d="M2 ${y+2.300}H31" stroke="#ffe7a8" stroke-width=".16"/><text class="dv-deep" x="2" y="${y+1.700}">${deep} m</text>`;
        stage.querySelectorAll('[data-t]').forEach((b,t)=>b.classList.toggle('active',t===at));
      }
      after(500,done);
    });
  },
  retry(){
    $('dv-area').innerHTML=''; $('dv-hand').classList.remove('is-run'); const sub=$('dv-sub'); sub.classList.remove('is-run'); sub.style.transform='translate(14px,4.500px)';
    stage.querySelectorAll('button').forEach(b=>b.disabled=false); this.sync(); tell(log.poly?'v(t)를 적분한 식에 고른 순간을 넣어 확인해 보세요':'가로축 위의 넓이는 더하고, 아래의 넓이는 빼 보세요');
  },
};
