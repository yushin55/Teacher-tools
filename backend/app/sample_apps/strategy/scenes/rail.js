// 직선 레일 설계: 밤의 설계실에 켜진 어두운 방안지. 흩어진 별을 가장 많이 지나는 레일을 식으로 정하고 구슬을 굴립니다. 레일은 굴리기 전에는 보이지 않습니다.
css(`
:root{--bg:#0a0503;--light:#6b2a0c;--lx:24%;--ly:46%;--key:#ff9a4a;--field:#1a0c06;--strip:#1a0c06;--go:#ff9a4a;--go-ink:#2a1000;--pick:#ff9a4a;--pick-ink:#2a1000}
/* 밤의 설계실. 어두운 모눈 위에 주황빛 레일이 켜집니다 */
.rl-board{position:absolute;left:0;top:calc(var(--u)*-1);width:calc(var(--u)*43);height:calc(var(--u)*38.6)}.rl-board svg{width:100%;height:100%}
.rl-board text{font:600 .62px var(--math);fill:var(--ink)}.rl-board .rl-axis{font-style:italic;font-size:.95px}.rl-trap path{fill:#0a0503;stroke:#ff6b57;stroke-width:.1}.rl-trap.is-lit path{fill:#b3261e}
.rl-star path{fill:#3a1c0c;stroke:#ffd9b0;stroke-width:.1;stroke-linejoin:round}.rl-star.is-lit path{fill:#ffd23f;stroke:#fff6d0}
.rl-side{position:absolute;left:calc(var(--u)*47.4);right:-50vw;top:calc(var(--u)*-1);bottom:-60vh;background:linear-gradient(90deg,#180b06,#0b0503 60%);border:1px solid #ff9a4a59;border-width:1px 0 0 1px}
.rl-eq{position:absolute;left:calc(var(--u)*51);right:0;top:calc(var(--u)*-1);height:calc(var(--u)*9.4);display:flex;align-items:center;font:600 calc(var(--u)*6.4)/1 var(--math);white-space:pre-wrap;color:var(--key)}.rl-eq em{font-style:italic}
.rl-frac{display:inline-grid;margin:0 .12em;text-align:center;font-size:.62em;line-height:1.05}.rl-frac i{font-style:normal}.rl-frac i:first-child{border-bottom:3px solid}
.rl-knobs{position:absolute;left:calc(var(--u)*51);right:0;top:calc(var(--u)*9);height:calc(var(--u)*19.4);display:grid;grid-auto-rows:1fr;border-top:2px solid var(--key)}
.rl-knob{display:grid;grid-template-columns:minmax(0,1fr) calc(var(--u)*23);align-items:center;border-bottom:1px solid #ffffff2e}.rl-knob strong{font-size:calc(var(--u)*2.2)}.rl-knob small{display:block;font-size:calc(var(--u)*1.7);color:var(--sub)}
.rl-step{display:grid;grid-template-columns:calc(var(--u)*7) 1fr calc(var(--u)*7);align-items:center}.rl-step button{height:calc(var(--u)*4.8);min-height:44px;padding:0;font-size:calc(var(--u)*3);line-height:1}.rl-step output{padding-top:.12em;text-align:center;font:800 calc(var(--u)*3.9)/1 var(--sign);font-variant-numeric:tabular-nums}
.rl-count{text-wrap:balance;position:absolute;left:calc(var(--u)*51);right:0;top:calc(var(--u)*30.6);font:700 calc(var(--u)*2.3)/1.4 var(--myung);color:var(--ink)}
@media(min-width:701px){.ask,.dock{position:relative;z-index:1}#stage:has(.rl) .dock{z-index:13}.dock .tip{max-width:calc(var(--u)*45)}}
@media(max-width:700px){#stage .play .rl-board{overflow:hidden}#stage .play .rl-board{height:330px}#stage .play .rl-side{display:none}.rl-eq{font-size:34px;padding:6px 0}.rl-knob{grid-template-columns:1fr 176px;min-height:72px}.rl-knob strong{font-size:18px}.rl-knob small{font-size:15px}.rl-step{grid-template-columns:54px 1fr 54px}.rl-step button{height:50px;font-size:24px}.rl-step output{font-size:26px}.rl-count{text-wrap:balance;font-size:19px;margin-top:12px}}
`);
const rlY=y=>-y; // 그림의 위아래는 좌표와 반대입니다
// 직선이 모눈 밖으로 나가지 않게 자른 두 끝 [왼쪽, 오른쪽]
function rlEnds(l){
  const [x0,x1]=VIEW.x,[y0,y1]=VIEW.y, xs=[x0,x1];
  if(l.p) for(const y of [y0,y1]) xs.push((y-l.b)*l.q/l.p);
  const ok=[...new Set(xs)].filter(x=>x>=x0-1e-9&&x<=x1+1e-9&&height(l,x)>=y0-1e-9&&height(l,x)<=y1+1e-9).sort((a,b)=>a-b);
  return ok.length>1?[[ok[0],height(l,ok[0])],[ok.at(-1),height(l,ok.at(-1))]]:null;
}
const rlRail=(l,color,dash='')=>{const e=rlEnds(l);if(!e)return '';const [[a,b],[c,d]]=e,at=`x1="${a}" y1="${rlY(b)}" x2="${c}" y2="${rlY(d)}"`;return dash?`<line ${at} stroke="${color}" stroke-width=".16" stroke-dasharray="${dash}"/>`:`<line ${at} stroke="#c94f12" stroke-width=".32"/><line ${at} stroke="${color}" stroke-width=".13"/>`;};
const rlStar=(x,y,r=.62)=>`<path d="M${Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,d=i%2?r*.45:r;return (x+d*Math.cos(a)).toFixed(3)+' '+(y+d*Math.sin(a)).toFixed(3);}).join('L')}Z"/>`;
const rlSpike=(x,y,r=.56)=>`<path d="M${Array.from({length:16},(_,i)=>{const a=i*Math.PI/8,d=i%2?r*.55:r;return (x+d*Math.cos(a)).toFixed(3)+' '+(y+d*Math.sin(a)).toFixed(3);}).join('L')}Z"/>`;
const rlX=text=>text.replace(/[xy]/g,'<em>$&</em>');
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.rl-board','레일 하나로 <mark>별을 가장 많이</mark> 지나게 하세요. 별 세 개를 잇는 직선이 숨어 있습니다'],
    ['.rl-knobs','<mark>기울기와 y절편</mark>을 정하세요. 레일은 구슬을 굴려야 보이니 먼저 계산해야 합니다'],
    ['#commit','모둠이 식에 동의하면 굴리세요. 고칠 기회는 <mark>한 번</mark> 있습니다'],
  ],
  prop:()=>art(260,160,'<path d="'+Array.from({length:9},(_,i)=>`M${10+i*30} 4V156`).join('')+Array.from({length:6},(_,i)=>`M0 ${8+i*29}H260`).join('')+'" stroke="#ff8a3d" stroke-opacity=".38" stroke-width="1.500"/><path d="M0 144 260 28" stroke="#c94f12" stroke-width="13"/><path d="M0 144 260 28" stroke="#ffe9d2" stroke-width="4"/>'+[[70,112.800],[190,59.200]].map(([x,y])=>`<g fill="#ffd23f" stroke="#fff6d0" stroke-width="2.500">${rlStar(x,y,22)}</g>`).join('')+'<circle cx="236" cy="22" r="14" fill="#dfe6ec"/><circle cx="231" cy="17" r="4.500" fill="#fff"/>'),
  view(){
    const [x0,x1]=VIEW.x,[y0,y1]=VIEW.y, xs=Array.from({length:x1-x0+1},(_,i)=>x0+i), ys=Array.from({length:y1-y0+1},(_,i)=>y0+i);
    const top=-y1-.6, low=-y0+.6, grid=(from,to,step)=>Array.from({length:Math.round((to-from)/step)+1},(_,i)=>from+i*step);
    const traps=track.traps||[], most=worth(track,track);
    return playfield('rl',{ask:track.rail?'파란 레일과 <mark>평행하게</mark>, 별을 가장 많이 지나게 놓으세요':'레일 하나로 <mark>별을 가장 많이</mark> 지나게 놓으세요',go:goButton('구슬 굴리기','commit','식을 정해 주세요'),
      tip:track.rail?'파란 레일의 식은 '+lineText(track.rail)+'입니다. 평행하면 무엇이 같을까요?':traps.length?'가시 함정을 밟으면 별 두 개를 잃습니다. 별이 많은 길이 늘 좋은 길은 아닙니다':'레일은 굴려야 보입니다. 별을 둘씩 골라 기울기를 견주어 보세요'},
      `<div class="rl-board"><svg viewBox="${x0-.7} ${-y1-.7} ${x1-x0+1.4} ${y1-y0+1.4}" role="img" aria-label="좌표평면. 별 ${track.stars.map(at).join(' ')}${traps.length?', 함정 '+traps.map(at).join(' '):''}">
        <path d="${grid(-10,8,.2).map(x=>`M${x.toFixed(1)} ${top}V${low}`).join('')}${grid(-y1-.6,-y0+.6,.2).map(y=>`M-10 ${y.toFixed(1)}H8`).join('')}" stroke="#ff8a3d" stroke-opacity=".16" stroke-width=".018"/><path d="${grid(-10,8,1).map(x=>`M${x} ${top}V${low}`).join('')}${ys.map(y=>`M-10 ${-y}H8`).join('')}" stroke="#ff8a3d" stroke-opacity=".42" stroke-width=".035"/><path d="M-10 ${top}H8M-10 ${low}H8" stroke="#ff8a3d" stroke-opacity=".8" stroke-width=".06"/>
        <path d="M-10 0H${x1+.6}M0 ${-y0+.6}V${-y1-.35}" stroke="#f4efe5" stroke-width=".08"/><path d="M${x1+.95} 0l-.42-.2v.4zM0 ${-y1-.7}l-.2.42h.4z" fill="#f4efe5"/>
        ${xs.filter(Boolean).map(x=>`<text x="${x}" y=".72" text-anchor="middle">${num(x)}</text>`).join('')}${ys.filter(Boolean).map(y=>`<text x="-.2" y="${-y+.2}" text-anchor="end">${num(y)}</text>`).join('')}<text class="rl-axis" x="${x1+.6}" y=".95" text-anchor="middle">x</text><text class="rl-axis" x=".3" y="${-y1-.1}">y</text>
        ${track.rail?rlRail(track.rail,'#6cb8ff','.3 .2'):''}<g id="rl-old"></g><g id="rl-rail"></g>${track.stars.map(([x,y],i)=>`<g class="rl-star" id="rl-star${i}">${rlStar(x,rlY(y),.5)}</g>`).join('')}${traps.map(([x,y],i)=>`<g class="rl-trap" id="rl-trap${i}">${rlSpike(x,rlY(y))}</g>`).join('')}<g id="rl-ball"></g></svg></div>
      <div class="rl-side" aria-hidden="true"></div><div class="rl-eq" id="rl-eq" aria-live="polite"></div>
      <div class="rl-knobs"><div class="rl-knob"><span><strong>세로로 몇 칸</strong><small>오르면 +, 내리면 −</small></span>${this.step('p')}</div><div class="rl-knob"><span><strong>가로로 몇 칸</strong><small>기울기 = 세로 ÷ 가로</small></span>${this.step('q')}</div><div class="rl-knob"><span><strong>y절편</strong><small>x가 0일 때의 높이</small></span>${this.step('b')}</div></div>
      <p class="rl-count">별 ${track.stars.length}개 가운데 ${most}개를 지나는 레일이 하나 있습니다</p>`);
  },
  step(name){ const label={p:'세로 칸',q:'가로 칸',b:'y절편'}[name];return `<div class="rl-step"><button id="rl-${name}0" aria-label="${label} 줄이기">−</button><output id="rl-${name}"></output><button id="rl-${name}1" aria-label="${label} 늘리기">+</button></div>`; },
  sync(click){
    for(const name of ['p','q','b']){ $('rl-'+name).textContent=num(line[name]); $('rl-'+name+'0').disabled=line[name]===LIMIT[name][0]; $('rl-'+name+'1').disabled=line[name]===LIMIT[name][1]; on('rl-'+name+'0',()=>turnKnob(name,-1)); on('rl-'+name+'1',()=>turnKnob(name,1)); }
    $('rl-eq').innerHTML='<span>'+rlX(lineText(line)).replace(/\((\d+)\/(\d+)\)/,'<span class="rl-frac"><i>$1</i><i>$2</i></span>')+'</span>';
    $('commit').disabled=!moved; on('commit',roll);
    if(click)sound((noise,tone)=>{noise(0,.03,'highpass',2600,1900,.16);tone(0,.05,'triangle',700,560,.12);});
  },
  play(ok,done){
    $('rl-old').innerHTML=''; $('rl-rail').innerHTML=rlRail(line,'#ffe9d2');
    tell('구슬이 굴러갑니다');
    sound((noise,tone)=>{noise(0,.12,'lowpass',420,160,.7);tone(.02,.12,'sine',160,90,.35);});
    const ends=rlEnds(line);
    if(!ends) return after(900,done);
    const [L,R]=ends, from=L[1]>=R[1]?L:R, to=from===L?R:L, len=Math.hypot(to[0]-from[0],to[1]-from[1]), up=.62;
    const n=[-(R[1]-L[1])/len*up,(R[0]-L[0])/len*up], spot=t=>`translate(${from[0]+(to[0]-from[0])*t+n[0]}px,${rlY(from[1]+(to[1]-from[1])*t+n[1])}px)`; // 레일 위에 얹힌 구슬
    $('rl-ball').innerHTML=`<g id="rl-dot"><circle r=".42" fill="#dfe6ec" stroke="#2a1000" stroke-width=".05"/><circle cx="-.13" cy="-.14" r=".13" fill="#fff"/></g>`;
    const dot=$('rl-dot'); dot.style.transform=spot(0);
    const ms=1900;
    if(!calm&&dot.animate) dot.animate(Array.from({length:21},(_,i)=>({transform:spot((i/20)**2)})),{duration:ms,delay:500,fill:'forwards'}); else dot.style.transform=spot(1);
    const lit=[...track.stars.map((s,i)=>[s,'rl-star'+i]),...(track.traps||[]).map((s,i)=>[s,'rl-trap'+i])].map(([s,id])=>onLine(line,s)?[500+ms*Math.sqrt(Math.abs((s[0]-from[0])/(to[0]-from[0]))),id]:null).filter(Boolean).sort((a,b)=>a[0]-b[0]);
    lit.forEach(([when,id])=>after(when,()=>$(id).classList.add('is-lit')));
    sound((noise,tone)=>{noise(.5,ms/1000,'bandpass',500,1700,.22);lit.forEach(([when,id],k)=>id.startsWith('rl-trap')?tone(when/1000,.4,'sawtooth',120,60,.12):tone(when/1000,.6,'sine',880+k*150,880+k*150,.2));ok?chime(tone,.6+ms/1000):buzz(tone,.7+ms/1000);});
    after(500+ms+400,done);
  },
  // 빗나간 레일은 흐리게 남겨 두고 고칩니다
  retry(){
    $('rl-old').innerHTML=rlRail(line,'#ff6b57','.3 .2'); $('rl-rail').innerHTML=$('rl-ball').innerHTML='';
    tell('빨간 점선이 방금 놓은 레일입니다. 기울기와 y절편 가운데 무엇을 고칠까요?');
    stage.querySelectorAll('.rl-star,.rl-trap').forEach(s=>s.classList.remove('is-lit')); stage.querySelectorAll('button').forEach(b=>b.disabled=false); this.sync();
  },
};
