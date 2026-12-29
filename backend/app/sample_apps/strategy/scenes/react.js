// 반응식 타일 공장: 교과서의 입자 모형. 유리 반응실이 반응 전과 반응 후 두 칸으로 갈리고 사이에 반응로가 있습니다. 계수를 바꾸면 분자가 그 수만큼 놓입니다. 원자 색은 과학실 분자 모형과 같습니다.
css(`
:root{--bg:#03090b;--light:#14555a;--lx:50%;--ly:44%;--key:#4be3d6;--field:#08191c;--strip:#08191c;--go:#4be3d6;--go-ink:#032321;--pick:#4be3d6;--pick-ink:#032321}
/* 유리 반응실 두 칸과 그 사이의 반응로 */
.rc-half{display:none}
.rc-zone{position:absolute;top:calc(var(--u)*-.6);width:calc(var(--u)*44);height:calc(var(--u)*32);display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:calc(var(--u)*1.4);padding:calc(var(--u)*.4);background:radial-gradient(ellipse at 50% 46%,#1b5054,#0c2a2d 72%);border:calc(var(--u)*.7) solid;border-color:#5f7f80 #2b4849 #18302f #3f5f60;box-shadow:inset 0 0 calc(var(--u)*2) #0009,0 calc(var(--u)*.8) calc(var(--u)*2) #000a}.rc-zone.is-l{left:0}.rc-zone.is-r{right:0;background:radial-gradient(ellipse at 50% 46%,#54391c,#2b1c0f 72%);border-color:#93775a #51402d #33261a #705b43}
.rc-item{display:grid;grid-template-rows:calc(var(--u)*8.6) minmax(0,1fr) calc(var(--u)*6.4);min-width:0;padding-top:calc(var(--u)*.6);text-align:center}
.rc-f b{display:block;font-size:calc(var(--u)*var(--fs));line-height:1.15;font-weight:800;white-space:nowrap}.rc-f em{margin-right:.06em;font-style:normal;color:#ffc65c}.rc-f small{font-size:calc(var(--u)*1.8);color:var(--sub)}
.rc-pile{display:grid;grid-template-columns:repeat(var(--cols),calc(var(--mw)*var(--u)));place-content:center;gap:calc(var(--u)*.4)}.rc-pile svg{width:100%;filter:drop-shadow(0 calc(var(--u)*.4) calc(var(--u)*.5) #000a)}.rc-pile text{font:800 13px var(--sans);text-anchor:middle}
.rc-step{display:grid;grid-template-columns:minmax(0,calc(var(--u)*6.4)) minmax(calc(var(--u)*2.6),calc(var(--u)*6)) minmax(0,calc(var(--u)*6.4));justify-content:center;align-items:start;padding:0 calc(var(--u)*.5)}.rc-step button{min-width:0;height:calc(var(--u)*5);padding:0;font-size:calc(var(--u)*3);line-height:1;background:#04100f}.rc-step output{align-self:center;padding:0 0 calc(var(--u)*.9);font:800 calc(var(--u)*4.2)/1 var(--sign)}
.rc-core{position:absolute;left:50%;top:calc(var(--u)*9);z-index:2;display:grid;place-items:center;width:calc(var(--u)*9);height:calc(var(--u)*9);margin-left:calc(var(--u)*-4.5);border-radius:50%;color:#fff;background:radial-gradient(circle at 50% 40%,#1c4a4c,#071c1e);box-shadow:0 0 0 calc(var(--u)*.8) #57696a,0 0 0 calc(var(--u)*.95) #0b1415,0 calc(var(--u)*1.2) calc(var(--u)*2) #000c}.rc-core svg{width:56%}.rc-core span{padding-top:.1em;font:800 calc(var(--u)*6)/1 var(--sign)}
.rc-core.is-on{animation:rc-burn .5s ease-in-out infinite alternate}@keyframes rc-burn{to{background:radial-gradient(circle,#fff,#4be3d6 50%,#0a2f31);box-shadow:0 0 0 calc(var(--u)*.8) #dff,0 0 calc(var(--u)*6) #4be3d6}}
.rc-core.is-good{background:radial-gradient(circle,#46d58c,#0f6a3c);box-shadow:0 0 0 calc(var(--u)*.8) #4cc988,0 calc(var(--u)*1.2) calc(var(--u)*2) #000c}.rc-core.is-bad{background:radial-gradient(circle,#ff7a66,#8a1a0d);box-shadow:0 0 0 calc(var(--u)*.8) #ff6b57,0 calc(var(--u)*1.2) calc(var(--u)*2) #000c}
.rc-gauge{position:absolute;left:0;right:0;top:calc(var(--u)*32.6);height:calc(var(--u)*4.4);display:flex;align-items:center;justify-content:center;gap:calc(var(--u)*4);font-size:calc(var(--u)*2);background:none}.rc-el b{font-size:1.35em}.rc-el.is-ok{color:var(--ok)}.rc-el.is-off{color:var(--no)}
@media(max-width:700px){#stage .play .rc-zone{height:300px}.rc-item{grid-template-rows:62px 1fr 60px}.rc-f b{font-size:28px}.rc-f small{font-size:15px}.rc-step{grid-template-columns:minmax(0,48px) minmax(22px,40px) minmax(0,48px);padding:0 2px}.rc-step button{height:50px;font-size:24px}.rc-step output{font-size:26px}#stage .play .rc-core{width:64px;height:64px;margin:4px auto 18px}.rc-core span{font-size:36px}#stage .play .rc-gauge{display:flex;flex-wrap:wrap;gap:6px 18px;font-size:17px}.rc-pile text{font-size:14px}}
`);
const RC_INK={H:['#ffffff','#17222e'],O:['#cf2f23','#fff'],N:['#2458b8','#fff'],C:['#4a525b','#fff'],Na:['#7d4aa8','#fff']};
const RC_ARROW=art(60,40,'<path d="M2 20H46M32 6 48 20 32 34" fill="none" stroke="#fff" stroke-width="8"/>');
// 분자 그림: 원자 배치(react.js 의 MATTER)대로 원을 겹쳐 그립니다
const RC_R={H:9.5,O:14,N:14,C:14,Na:16};
const rcSize=m=>{const a=MATTER[m].atoms, s=k=>Math.max(...a.map(q=>q[k]+RC_R[q[0]]))-Math.min(...a.map(q=>q[k]-RC_R[q[0]]));return [s(1)/14,s(2)/14];};
const rcMolecule=m=>{const a=MATTER[m].atoms, lo=k=>Math.min(...a.map(q=>q[k]-RC_R[q[0]]))-1, hi=k=>Math.max(...a.map(q=>q[k]+RC_R[q[0]]))+1;return `<svg viewBox="${lo(1)} ${lo(2)} ${hi(1)-lo(1)} ${hi(2)-lo(2)}" aria-hidden="true">${a.map(([el,x,y])=>`<circle cx="${x}" cy="${y}" r="${RC_R[el]}" fill="${RC_INK[el][0]}"/><circle cx="${x}" cy="${y}" r="${RC_R[el]}" fill="url(#rc-ball)"/><text x="${x}" y="${y+4.6}" fill="${RC_INK[el][1]}">${el}</text>`).join('')}</svg>`;};
// 원자를 공처럼 보이게 하는 빛과 그늘. 모든 원자 위에 한 겹 덧씌웁니다
const RC_BALL='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><radialGradient id="rc-ball" cx=".34" cy=".28" r=".82"><stop stop-color="#fff" stop-opacity=".6"/><stop offset=".36" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".62"/></radialGradient></defs></svg>';
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.rc-zone.is-l','화살표 왼쪽은 <mark>반응하기 전</mark>입니다. −와 +로 분자의 개수를 정합니다'],
    ['.rc-zone.is-r','오른쪽은 <mark>반응한 뒤</mark>입니다. 여기도 분자의 개수를 정합니다'],
    ['#rc-gauge','왼쪽과 오른쪽의 <mark>원자 수가 같아지면</mark> 공장을 가동하세요'],
  ],
  mat:'screen',
  prop:()=>RC_BALL+art(280,150,'<path d="M4 10H112V140H4ZM168 10H276V140H168Z" fill="#071b1e" stroke="#8ff5eb" stroke-opacity=".6" stroke-width="2"/>'+[[36,50,9.5,'H'],[80,100,9.5,'H'],[60,100,9.5,'H'],[56,50,9.5,'H'],[222,66,14,'O'],[206,78,9.5,'H'],[238,78,9.5,'H']].map(([x,y,r,el])=>`<circle cx="${x}" cy="${y}" r="${r*1.500}" fill="${RC_INK[el][0]}"/><circle cx="${x}" cy="${y}" r="${r*1.500}" fill="url(#rc-ball)"/>`).join('')+'<circle cx="140" cy="75" r="30" fill="#0a2f31" stroke="#4be3d6" stroke-width="5"/><path d="M126 75H152M143 64 154 75 143 86" fill="none" stroke="#fff" stroke-width="6"/>'),
  view(r){
    const zone=(list,from,name,side)=>`<div class="rc-zone is-${side}" role="group" aria-label="${name}">${list.map((m,k)=>{const i=from+k;return `<div class="rc-item" id="rc-${i}"><div class="rc-f"><b id="rc-f${i}"></b><small>${MATTER[m].name}</small></div><div class="rc-pile" id="rc-p${i}"></div><div class="rc-step"><button data-less="${i}" aria-label="${MATTER[m].name} 계수 줄이기">−</button><output id="rc-n${i}"></output><button data-more="${i}" aria-label="${MATTER[m].name} 계수 늘리기">+</button></div></div>`;}).join('')}</div>`;
    return playfield('rc',{ask:`${r.name}: 반응 전과 후의 <mark>원자 수를 같게</mark> 맞추세요`,tip:r.fact,go:goButton('공장 가동')},
      '<div class="rc-half" aria-hidden="true"></div>'+RC_BALL+zone(r.left,0,'반응 전','l')+'<div class="rc-core" id="rc-core" aria-hidden="true">'+RC_ARROW+'</div>'+zone(r.right,r.left.length,'반응 후','r')+'<div class="rc-gauge" id="rc-gauge" aria-live="polite"></div>');
  },
  sync(changed){
    const r=REACTIONS[round], names=[...r.left,...r.right];
    names.forEach((m,i)=>{
      const count=(i<r.left.length?r.left:r.right).length, room=(41.8-(count-1)*1.4)/count-1.2, [w,h]=rcSize(m), n=coef[i];
      const text=(n>1?n:'')+MATTER[m].f; $('rc-f'+i).style.setProperty('--fs',Math.min(5.4,room/text.length*1.6).toFixed(2));
      $('rc-f'+i).innerHTML=(n>1?'<em>'+n+'</em>':'')+MATTER[m].f; $('rc-n'+i).textContent=n;
      // 벨트 위 자리(가로 room, 세로 14.6)에 n 개가 가장 크게 들어가는 줄 수를 고릅니다
      const fit=[1,2,3].map(c=>[Math.min((room-(c-1)*.4)/c/w,(16.4-(Math.ceil(n/c)-1)*.4)/Math.ceil(n/c)/h,3.1),c]).sort((a,b)=>b[0]-a[0])[0];
      const pile=$('rc-p'+i); pile.style.setProperty('--cols',Math.min(fit[1],n)); pile.style.setProperty('--mw',(fit[0]*w).toFixed(2));
      while(pile.children.length>n)pile.lastChild.remove(); while(pile.children.length<n)pile.insertAdjacentHTML('beforeend',`<span>${rcMolecule(m)}</span>`);
      stage.querySelector(`[data-less="${i}"]`).disabled=n===1; stage.querySelector(`[data-more="${i}"]`).disabled=n===MAX;
    });
    bind('less',i=>change(i,-1)); bind('more',i=>change(i,1)); on('commit',runPlant); this.gauge();
    if(changed!==undefined)sound((noise,tone)=>{noise(0,.05,'bandpass',1500,900,.25);tone(.01,.09,'triangle',300+coef[changed]*60,280+coef[changed]*60,.16);});
  },
  gauge(live=false){ // 첫 가동 전에는 스스로 세도록 숫자를 감춥니다. 가동한 뒤에는 멈춘 때의 수를 보여 줍니다
    const box=$('rc-gauge'), r=REACTIONS[round];
    if(!seen){box.innerHTML='<p>같은 원자를 왼쪽과 오른쪽에서 하나씩 세어 보세요</p>';return;}
    if(!live&&box.querySelector('.rc-el'))return;
    box.innerHTML=tally(r,coef).map(t=>`<div class="rc-el ${t.before===t.after?'is-ok':'is-off'}">${ELEMENT[t.el]} <b>${t.before} ${t.before===t.after?'=':'≠'} ${t.after}</b></div>`).join('');
  },
  play(ok,done){
    const core=$('rc-core'), n=REACTIONS[round].left.length; core.classList.remove('is-good','is-bad'); core.classList.add('is-on');
    tell('원자들이 다시 짝을 짓는 중');
    stage.querySelectorAll('.rc-pile').forEach((pile,i)=>{if(i<n)[...pile.children].forEach((t,k)=>flyTo(t,core,{ms:600,delay:k*90,scale:.35,lift:0,fade:true}));else if(!calm)[...pile.children].forEach(t=>t.animate([{opacity:0},{opacity:0}],{duration:1500}));});
    sound((noise,tone)=>{noise(.1,1.5,'lowpass',300,700,.4);[.2,.5,.8,1.1].forEach(d=>tone(d,.12,'square',90,70,.08));ok?chime(tone,1.7):buzz(tone,1.7);});
    after(1500,()=>{core.classList.remove('is-on');core.classList.add(ok?'is-good':'is-bad');core.innerHTML='<span>'+(ok?'=':'≠')+'</span>';this.gauge(true);tell(ok?'원자 수가 똑같습니다':'남거나 모자란 원자가 있어 멈췄습니다');
      stage.querySelectorAll('.rc-pile').forEach((pile,i)=>{if(i>=n&&!calm)[...pile.children].forEach((t,k)=>t.animate([{transform:'translateX(-60px) scale(.4)',opacity:0},{transform:'none',opacity:1}],{duration:320,delay:k*60,fill:'backwards',easing:'ease-out'}));});});
    after(2600,done);
  },
  retry(){ stage.querySelectorAll('.rc-pile span').forEach(t=>t.getAnimations().forEach(a=>a.cancel())); $('rc-core').className='rc-core'; $('rc-core').innerHTML=RC_ARROW; stage.querySelectorAll('button').forEach(b=>b.disabled=false); this.sync(); },
};
