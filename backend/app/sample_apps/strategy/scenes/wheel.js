// 멈춘 관람차: 문 닫은 밤의 놀이공원. 왼쪽은 제어실의 높이 기록지, 오른쪽 창밖에 불 꺼진 관람차가 서 있습니다. 값을 정하면 관람차의 크기와 높이가 바뀌고, 돌리면 파란 펜이 그 값대로 기록지 위를 지나갑니다.
css(`
:root{--bg:#07080d;--light:#28304a;--lx:80%;--ly:40%;--key:#f3c969;--strip:#0f1118;--go:#d8472f;--go-ink:#fff5ea;--pick:#f3c969;--pick-ink:#1c1503}
/* 창밖: 달 없는 밤하늘과 천막 지붕 */
.wh-sky{position:absolute;left:-50vw;right:-50vw;top:-60vh;bottom:calc(var(--u)*-1.8);z-index:-3;background:linear-gradient(#05060b 30%,#141a30 72%,#3a2b38 94%,#1a1418 94.1%)}
/* 제어실 철판 */
.wh-desk{position:absolute;left:-50vw;width:calc(50vw + var(--u)*64.5);top:-60vh;bottom:-40vh;z-index:-2;background:linear-gradient(90deg,#0000 calc(100% - var(--u)*1),#5b6a5c calc(100% - var(--u)*1) calc(100% - var(--u)*.8),#1b231d calc(100% - var(--u)*.8)),radial-gradient(ellipse 60% 30% at 60% 62%,#5f705a66,#0000),#303b32}
.wh-log{position:absolute;left:0;top:calc(var(--u)*-1);width:calc(var(--u)*62.5);height:calc(var(--u)*24.4);padding:calc(var(--u)*.9);background:linear-gradient(#22262a,#0f1113);box-shadow:0 calc(var(--u)*.6) calc(var(--u)*1.6) #000b,inset 0 1px #ffffff30}
.wh-paper{position:relative;height:100%;overflow:hidden;background:linear-gradient(90deg,#0004,#0000 3% 97%,#0004),#f2ead3;color:#1d2430}.wh-paper svg{position:absolute;inset:0;width:100%;height:100%}
.wh-paper text{font:600 1.65px var(--math);fill:#2a3240}.wh-paper .wh-cap{font:700 1.5px var(--sans);fill:#5b5a4c;paint-order:stroke;stroke:#f2ead3;stroke-width:.7px}.wh-paper .wh-cap.is-dark{fill:#cfcab8;stroke:none}.wh-paper .wh-now{font:700 1.6px var(--sans);fill:#1f4a9c}
/* 식과 손잡이 */
.wh-form{position:absolute;left:0;width:calc(var(--u)*62.5);top:calc(var(--u)*24.6);height:calc(var(--u)*4);display:flex;align-items:center;justify-content:center;gap:.28em;font:600 calc(var(--u)*2.7)/1 var(--math);color:#f6ecd0;white-space:nowrap}.wh-form i{display:grid;place-items:center;min-width:2em;height:1.3em;padding:0 .3em;font-style:normal;color:#ffe08a;background:#12171380;box-shadow:inset 0 calc(var(--u)*-.16) #f3c969}
.wh-set{position:absolute;left:0;width:calc(var(--u)*62.5);top:calc(var(--u)*29);bottom:calc(var(--u)*-.6);display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:calc(var(--u)*1.6)}
.wh-knob{display:grid;grid-template-rows:auto minmax(0,1fr);gap:calc(var(--u)*.6);padding:calc(var(--u)*.7) calc(var(--u)*.9) calc(var(--u)*.9);background:linear-gradient(#1d2520,#141a16);box-shadow:inset 0 1px #ffffff1f}.wh-knob p{font-size:calc(var(--u)*1.75);font-weight:700;line-height:1.2;white-space:nowrap;color:#e8e3d0}.wh-knob p small{font-size:.86em;font-weight:600;color:#b9bca8}
.wh-knob div{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:calc(var(--u)*.45)}
.wh-knob button{min-height:0;padding:0;border:0;font:700 calc(var(--u)*2.1)/1 var(--math);color:#ece7d6;background:linear-gradient(#59645b,#39423b);box-shadow:inset 0 1px #ffffff38,0 calc(var(--u)*.28) 0 #0c100d}.wh-knob button:hover:not(:disabled){background:linear-gradient(#6a776c,#465048)}
.wh-knob button.active,.wh-knob button.active:hover:not(:disabled){color:#1c1503;background:linear-gradient(#ffe7a6,#e6b34a);box-shadow:inset 0 1px #fff8,0 calc(var(--u)*.05) 0 #0c100d;transform:translateY(calc(var(--u)*.22))}
.wh-ride{position:absolute;left:calc(var(--u)*65.5);top:calc(var(--u)*-1.6);width:calc(var(--u)*36);height:calc(var(--u)*38.6);overflow:visible}
.wh-ride text{font:700 1.7px var(--sans);fill:#e8e3d0}.wh-ride .wh-bulb{fill:#4a4a4e}.is-lit .wh-bulb{fill:#ffdf8a}.is-lit .wh-bulb:nth-child(3n){fill:#ff8f6b}.is-lit .wh-bulb:nth-child(3n+1){fill:#fff4d6}
@media(max-width:700px){#stage .play :is(.wh-sky,.wh-desk){display:none}#stage .play .wh-log{height:auto;padding:7px}.wh-paper{height:auto;aspect-ratio:60.7/22.6}.wh-paper text{font-size:2.700px}.wh-paper .wh-cap,.wh-paper .wh-now{font-size:2.500px}#stage .play .wh-form{font-size:25px;height:44px}#stage .play .wh-set{grid-template-columns:1fr;gap:10px}.wh-knob{gap:8px;padding:12px}.wh-knob p{font-size:18px}.wh-knob div{gap:8px}.wh-knob button{min-height:52px;font-size:21px}#stage .play .wh-ride{height:300px}.wh-ride text{font-size:2px}}
`);
// 기록지(60.7 × 22.6)의 자리
const WH={w:60.7,h:22.6,l:5.4,r:58.4,t:1.9,b:19.6,colors:['#c8412f','#d99a2b','#3f7f6a','#3c6aa8','#8a4a86','#c8412f','#d99a2b','#3f7f6a','#3c6aa8','#8a4a86','#d99a2b','#3f7f6a']};
const whSpan=r=>r.T<=6?r.T*2.15:r.T*1.4, whSeen=r=>r.torn?r.T*(r.kind==='-sin'?.82:.6):whSpan(r);
const whTop=r=>r.a+r.c+2, whX=(r,t)=>WH.l+(WH.r-WH.l)*t/whSpan(r), whY=(r,h)=>WH.b-(WH.b-WH.t)*h/whTop(r);
const whLine=(r,to,f)=>{const n=Math.max(2,Math.round(to*24));return 'M'+Array.from({length:n+1},(_,i)=>{const t=to*i/n;return whX(r,t).toFixed(2)+' '+Math.max(-4,Math.min(30,whY(r,f(t)))).toFixed(2);}).join('L');};
const WH_START={sin:0,cos:Math.PI/2,'-cos':-Math.PI/2,'-sin':Math.PI};
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.wh-log','관람차 한 칸의 <mark>높이</mark>를 적은 기록지입니다. 가장 높은 곳과 가장 낮은 곳, 한 바퀴 도는 시간을 읽으세요'],
    ['.wh-set','읽은 값으로 <mark>반지름</mark>, <mark>중심 높이</mark>, <mark>b</mark>를 정합니다'],
    ['.wh-form','고른 값이 삼각함수 식의 빈칸에 들어갑니다. 다 채우면 관람차를 돌려 보세요'],
  ],
  mat:'screen',
  prop:()=>art(280,190,'<rect width="280" height="190" fill="#111728"/><path d="M0 164h280v26H0z" fill="#2a2024"/><path d="M108 172L140 88l32 84" fill="none" stroke="#7c8794" stroke-width="6"/><circle cx="140" cy="88" r="64" fill="none" stroke="#aab3bd" stroke-width="4"/>'+Array.from({length:12},(_,i)=>{const a=i*Math.PI/6,x=140+64*Math.cos(a),y=88+64*Math.sin(a);return `<path d="M140 88L${x} ${y}" stroke="#7c8794" stroke-width="1.500"/><rect x="${x-9}" y="${y-2}" width="18" height="15" rx="3" fill="${WH.colors[i]}"/>`;}).join('')+'<circle cx="140" cy="88" r="7" fill="#d9ab56"/>'),
  view(){
    const top=whTop(ride), span=whSpan(ride), seen=whSeen(ride), ends=[], hs=[]; for(let h=0;h<=top;h+=2)hs.push(h);
    for(let t=0;t<=seen+.001;t+=ride.T/4){const h=heightAt(ride,t);if(Math.abs(Math.abs(h-ride.c)-ride.a)<.01)ends.push([t,Math.round(h)]);}
    const knob=(k,name,unit,label)=>`<div class="wh-knob" role="group" aria-label="${name}"><p>${name} <small>${unit}</small></p><div>${opts[k].map((v,i)=>`<button data-set="${'acT'.indexOf(k)*4+i}" aria-pressed="false">${label(v)}</button>`).join('')}</div></div>`;
    const tear=whX(ride,seen), torn='M'+(tear+.2)+' -1'+Array.from({length:13},(_,i)=>`L${(tear+(i%2?.9:-.1)+scatter(i)*.7).toFixed(2)} ${(i*2).toFixed(1)}`).join('')+'V26H70V-1Z';
    return playfield('wh',{ask:ride.torn?'<mark>찢어진 기록지</mark>로 관람차의 식을 되살리세요':'기록지를 읽고 <mark>관람차의 식</mark>을 완성하세요',go:goButton('관람차 돌리기','commit','세 값을 골라 주세요'),
      tip:START_TEXT[ride.kind]+' 출발했습니다. '+(ride.torn?'한 바퀴를 다 돌기 전에 종이가 찢겼습니다':round?'다시 같은 자리로 올 때까지가 한 바퀴입니다':'꼭대기에서 다음 꼭대기까지가 한 바퀴입니다')},
      `<div class="wh-sky" aria-hidden="true"></div><div class="wh-desk" aria-hidden="true"></div>
      <div class="wh-log"><div class="wh-paper"><svg viewBox="0 0 ${WH.w} ${WH.h}" role="img" aria-label="시간에 따른 높이 그래프. ${ends.map(([t,h])=>t+'분에 '+h+'미터').join(', ')}">
        <path d="${Array.from({length:Math.floor(span)+1},(_,t)=>`M${whX(ride,t).toFixed(2)} ${WH.t}V${WH.b}`).join('')}${hs.map(h=>`M${WH.l} ${whY(ride,h).toFixed(2)}H${WH.r}`).join('')}" stroke="#b9653f" stroke-opacity=".34" stroke-width=".08"/>
        <path d="M${WH.l} ${WH.t-1}V${WH.b}H${WH.r+1.2}" fill="none" stroke="#2a3240" stroke-width=".18"/>
        ${hs.map(h=>`<text x="${WH.l-.6}" y="${(whY(ride,h)+.55).toFixed(2)}" text-anchor="end">${h}</text>`).join('')}${Array.from({length:Math.floor(span)+1},(_,t)=>t%(span>9?2:1)?'':`<text x="${whX(ride,t).toFixed(2)}" y="${WH.b+1.900}" text-anchor="middle">${t}</text>`).join('')}
        <path d="${whLine(ride,seen,t=>heightAt(ride,t))}" fill="none" stroke="#c23a26" stroke-width=".42" stroke-linejoin="round"/>
        ${ends.map(([t,h])=>{const x=whX(ride,t),y=whY(ride,h),up=h>ride.c;return `<path d="M${WH.l} ${y.toFixed(2)}H${x.toFixed(2)}V${WH.b}" fill="none" stroke="#2a3240" stroke-width=".1" stroke-dasharray=".5 .4"/><circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r=".48" fill="#2a3240"/>`;}).join('')}
        ${ride.torn?`<path d="${torn}" fill="#17191b"/><path d="${torn.split('V26')[0]}" fill="none" stroke="#fffdf2" stroke-width=".5"/>`:''}
        <path id="wh-pen" fill="none" stroke="#1f4a9c" stroke-width=".42" stroke-linejoin="round"/><circle id="wh-dot" r=".7" fill="#1f4a9c" visibility="hidden"/>
        <text class="wh-cap" x="${WH.l+.7}" y="${WH.t-.1}">높이(m)</text><text class="wh-cap${ride.torn?' is-dark':''}" x="${WH.r+1.300}" y="${WH.b-.7}" text-anchor="end">시간(분)</text></svg></div></div>
      <div class="wh-form" id="wh-form"></div>
      <div class="wh-set">${knob('a','반지름','(m)',v=>v)}${knob('c','중심 높이','(m)',v=>v)}${knob('T','b','× 한 바퀴 시간 = 2π',v=>RATES[v])}</div>
      <svg class="wh-ride" id="wh-ride" viewBox="0 0 36 38.6" aria-hidden="true"></svg>`);
  },
  // 정한 값대로 관람차를 그립니다. turn 은 돌아간 각도, 노란 칸이 높이를 적은 칸입니다
  wheel(a,c,turn=0){
    const known=set.a&&set.c, m=Math.min(1.5,34/(a+c+1)), gy=36.6, cy=gy-c*m, r=a*m, cx=18, start=WH_START[ride.kind];
    const spot=i=>{const g=start+turn+i*Math.PI/6;return [cx+r*Math.cos(g),cy-r*Math.sin(g)];};
    let s=`<path d="M-.900 ${gy}H90" stroke="#6e5a55" stroke-width=".3"/><path d="M0 ${gy}l1.500-4.500h4l1.500 4.500zM29 ${gy}l3-6 3.500 0 3 6zM45 ${gy}v-7l3-2 3 2v7z" fill="#1b1720"/><path d="M${cx-4.500} ${gy}L${cx} ${cy}L${cx+4.500} ${gy}M${cx-2.700} ${gy-(gy-cy)*.4}H${cx+2.700}" fill="none" stroke="#6f7a88" stroke-width=".7"/>`;
    s+=Array.from({length:12},(_,i)=>{const [x,y]=spot(i);return `M${cx} ${cy.toFixed(2)}L${x.toFixed(2)} ${y.toFixed(2)}`;}).reduce((d,x)=>d+x,'<path d="')+'" stroke="#8b96a3" stroke-width=".16"/>';
    s+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#a7b0bb" stroke-width=".4"/><circle cx="${cx}" cy="${cy}" r="${r*.86}" fill="none" stroke="#7c8794" stroke-width=".18"/><g>${Array.from({length:24},(_,i)=>{const g=turn+i*Math.PI/12+.13;return `<circle class="wh-bulb" cx="${(cx+r*.93*Math.cos(g)).toFixed(2)}" cy="${(cy-r*.93*Math.sin(g)).toFixed(2)}" r=".34"/>`;}).join('')}</g>`;
    s+=Array.from({length:12},(_,j)=>{const i=11-j,[x,y]=spot(i);return i?`<path d="M${(x-1.050).toFixed(2)} ${(y+.5).toFixed(2)}h2.100v1.200q0 .7-.7.7h-.7q-.7 0-.7-.7z" fill="${WH.colors[i]}"/><path d="M${x.toFixed(2)} ${y.toFixed(2)}v.5" stroke="#a7b0bb" stroke-width=".16"/>`:`<path d="M${x.toFixed(2)} ${y.toFixed(2)}v.6" stroke="#fff" stroke-width=".22"/><rect x="${(x-1.500).toFixed(2)}" y="${(y+.6).toFixed(2)}" width="3" height="2.300" rx=".4" fill="#ffd45e" stroke="#5a3d06" stroke-width=".22"/><rect x="${(x-1).toFixed(2)}" y="${(y+1).toFixed(2)}" width="2" height=".9" fill="#3a2b0b"/>`;}).join('');
    s+=`<circle cx="${cx}" cy="${cy}" r=".9" fill="#d9ab56"/>`+(known?`<path d="M${cx} ${cy}h${r}" stroke="#ffe08a" stroke-width=".22" stroke-dasharray=".7 .4"/>`:'');
    $('wh-ride').innerHTML=s;
  },
  sync(click){
    const keys=['a','c','T'], blank='<i>?</i>', [sign,fn]=FORM[ride.kind];
    stage.querySelectorAll('[data-set]').forEach(b=>{const id=Number(b.dataset.set),k=keys[id>>2],on=set[k]===opts[k][id&3];b.classList.toggle('active',on);b.setAttribute('aria-pressed',on);});
    $('wh-form').innerHTML='h(t) = '+(set.c?'<i>'+set.c+'</i>':blank)+' '+sign+' '+(set.a?'<i>'+set.a+'</i>':blank)+' '+fn+' '+(set.T?'<i>'+RATES[set.T]+'</i>':blank)+' t';
    this.wheel(set.a||6,set.c||10);
    bind('set',id=>{const k=keys[id>>2],v=opts[k][id&3];set[k]=set[k]===v?0:v;this.sync(k);});
    $('commit').disabled=!set.a||!set.c||!set.T; on('commit',spin);
    if(click)sound((noise,tone)=>{noise(0,.04,'lowpass',1800,700,.4);tone(.01,.09,'triangle',190,130,.2);if(click!=='T')tone(.08,.4,'sine',92,70,.14);});
  },
  // 고른 값대로 한 바퀴 남짓 돌립니다. 파란 펜이 붉은 기록과 겹치면 불이 켜집니다
  play(ok,last,done){
    const mine={...ride,...set}, span=whSpan(ride), ms=3000, end=()=>{
      if(ok||last){Object.assign(set,{a:ride.a,c:ride.c,T:ride.T});}
      if(ok){this.wheel(ride.a,ride.c,2*Math.PI*span/ride.T);$('wh-ride').classList.add('is-lit');}
      else if(last){$('wh-pen').setAttribute('d',whLine(ride,span,t=>heightAt(ride,t)));$('wh-dot').setAttribute('visibility','hidden');this.wheel(ride.a,ride.c);}
      tell(ok?'파란 펜이 기록과 똑같이 지나갔습니다':last?'파란 펜이 원래 움직임을 다시 그렸습니다':'파란 펜이 기록과 어긋났습니다'); after(ok?900:last?1300:700,done);
    };
    tell('고른 값대로 관람차를 돌립니다');
    sound((noise,tone)=>{noise(0,.2,'lowpass',500,200,.5);noise(.1,ms/1000,'lowpass',190,240,.5);for(let k=0;k<9;k++)tone(.3+k*.32,.05,'square',210,190,.03);ok?chime(tone,ms/1000+.05):buzz(tone,ms/1000+.05);});
    const at=t=>{$('wh-pen').setAttribute('d',whLine(ride,Math.max(t,.05),x=>heightAt(mine,x)));const dot=$('wh-dot');dot.setAttribute('visibility','visible');dot.setAttribute('cx',whX(ride,t));dot.setAttribute('cy',Math.max(0,Math.min(WH.h,whY(ride,heightAt(mine,t)))));this.wheel(set.a,set.c,2*Math.PI*t/set.T);};
    if(calm){at(span);return end();}
    const t0=performance.now(), run=()=>{if(!$('wh-pen'))return;const k=Math.min(1,(performance.now()-t0)/ms);at(span*k);k<1?requestAnimationFrame(run):end();};
    run();
  },
  retry(){ $('wh-pen').setAttribute('d',''); $('wh-dot').setAttribute('visibility','hidden'); stage.querySelectorAll('button').forEach(b=>b.disabled=false); this.sync(); tell('기록지에서 가장 높은 값과 가장 낮은 값을 먼저 적어 보세요'); },
};
