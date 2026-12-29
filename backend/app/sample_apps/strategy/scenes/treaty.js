// 불탄 조약문: 불이 난 기록 보관실의 책상. 촛불 아래 그을린 조약문이 펼쳐져 있고, 떨어져 나온 조항 조각이 재 위에 놓여 있습니다. 조각을 집어 제 조약문에 올려놓습니다.
css(`
:root{--bg:#080503;--light:#5c3714;--lx:50%;--ly:30%;--key:#f0c27a;--strip:#150d07;--go:#9b2a1a;--go-ink:#fff3e0;--pick:#f0c27a;--pick-ink:#231204}
.tr-desk{position:absolute;left:-50vw;right:-50vw;top:-60vh;bottom:-40vh;z-index:-3;background:radial-gradient(ellipse 52vw 46vh at 50% 46%,#ffb45a40,#0000),linear-gradient(#1a0e06 calc(60vh - var(--u)*2.4),#1a0e0600 calc(60vh + var(--u)*8)),repeating-linear-gradient(1deg,#0000 0 calc(var(--u)*5.8),#0007 calc(var(--u)*5.8) calc(var(--u)*6)),url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='900' height='300'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.006 .14' numOctaves='4' seed='5'/%3E%3CfeColorMatrix values='0 0 0 0 .05 0 0 0 0 .02 0 0 0 0 0 0 0 0 1.300 -.5'/%3E%3C/filter%3E%3Cpath filter='url(%23g)' d='M0 0h900v300H0z'/%3E%3C/svg%3E") 0 0/900px 300px,#4a2a12}
.tr-docs{position:absolute;left:0;right:0;top:calc(var(--u)*-1);height:calc(var(--u)*26.4);display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:calc(var(--u)*2)}
.tr-doc{position:relative;filter:drop-shadow(0 calc(var(--u)*.7) calc(var(--u)*1.2) #000b)}
/* 가장자리가 타 들어간 종이 */
.tr-page{position:absolute;inset:0;background:radial-gradient(ellipse 74% 70% at 50% 40%,#0000 62%,#7a4a1c80 82%,#2a1206 100%),linear-gradient(170deg,#f3e5c0,#d9c08a);clip-path:var(--burn)}
.tr-doc:nth-child(2) .tr-page{background-image:radial-gradient(ellipse 78% 66% at 46% 44%,#0000 62%,#7a4a1c80 82%,#2a1206 100%),linear-gradient(190deg,#efdfb6,#d5bb83)}
button.tr-drop{position:absolute;inset:0;width:100%;height:100%;min-height:0;padding:calc(var(--u)*1.500) calc(var(--u)*2.2) 0;border:0;display:grid;align-content:start;justify-items:center;gap:calc(var(--u)*.2);text-align:center;color:#2a1708;background:none}button.tr-drop:hover:not(:disabled){background:none}.tr-drop:hover:not(:disabled) b{text-decoration:underline;text-decoration-thickness:calc(var(--u)*.2);text-underline-offset:.24em}
.tr-drop b{font:700 calc(var(--u)*2.5)/1.16 var(--myung);letter-spacing:-.02em;white-space:nowrap}.tr-drop span{font-size:calc(var(--u)*1.75);font-weight:700;line-height:1.3;color:#7a3318}.tr-drop small{font-size:calc(var(--u)*1.6);font-weight:600;line-height:1.35;color:#5a4020;letter-spacing:-.02em}
.tr-hole{display:block;width:calc(var(--u)*21);height:calc(var(--u)*3);background:radial-gradient(ellipse at 40% 50%,#0b0502 52%,#4a210a 64%,#8b551f80 74%,#0000 80%)}
.tr-in{position:absolute;left:calc(var(--u)*1.9);right:calc(var(--u)*1.9);top:calc(var(--u)*9.700);bottom:calc(var(--u)*1.500);display:grid;grid-auto-rows:minmax(0,auto);align-content:start;gap:calc(var(--u)*.6);pointer-events:none}.tr-in:empty::before{content:"여기에 조각을 올려놓으세요";justify-self:center;margin-top:calc(var(--u)*2);padding:.4em 1em;font-size:calc(var(--u)*1.6);font-weight:600;color:#6a4a24;border:calc(var(--u)*.14) dashed #8b6a3a99}
/* 조각 */
.tr-bit{pointer-events:auto;min-height:0;padding:calc(var(--u)*.7) calc(var(--u)*1.5);border:0;color:#20130a;background:radial-gradient(ellipse 80% 90% at 50% 50%,#0000 66%,#5a2c0c80 96%),linear-gradient(175deg,#fff8e2,#ecd9ab);clip-path:var(--burn);font-size:calc(var(--u)*1.720);font-weight:700;line-height:1.34;letter-spacing:-.025em;text-align:center;text-wrap:balance;word-break:keep-all}
.tr-bit:hover:not(:disabled){background-color:#fff;filter:brightness(1.06)}.tr-in .tr-bit{padding-block:calc(var(--u)*.5)}.tr-in.is-many .tr-bit{padding-block:calc(var(--u)*.25);font-size:calc(var(--u)*1.550);line-height:1.22}.tr-in.is-full .tr-bit{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.tr-tray{position:absolute;left:0;right:0;top:calc(var(--u)*27);bottom:calc(var(--u)*-1);display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:calc(var(--u)*1.1);align-items:center}.tr-slot{height:calc(var(--u)*9.4);display:grid;filter:drop-shadow(0 calc(var(--u)*.4) calc(var(--u)*.7) #000b)}.tr-slot:nth-child(2n){rotate:.8deg}.tr-slot:nth-child(2n+1){rotate:-.7deg}
.tr-slot .tr-bit.active,.tr-slot .tr-bit.active:hover:not(:disabled){color:#20130a;background:radial-gradient(ellipse 80% 90% at 50% 50%,#0000 70%,#5a2c0c80 98%),linear-gradient(175deg,#ffe9ab,#f2c560);transform:translateY(calc(var(--u)*-.9)) scale(1.03)}
.tr-doc.is-good .tr-page{background-image:linear-gradient(170deg,#fbf1d4,#e8d3a0)}.tr-bit.is-off{color:#fff;background:#9b2a1a}.tr-bit.is-true{background:#a9e6c3}
@media(max-width:700px){#stage .play .tr-desk{display:none}#stage .play .tr-docs{grid-auto-flow:row;gap:12px}.tr-page{clip-path:none}.tr-doc{display:grid;padding:14px 12px 12px;min-height:150px}button.tr-drop{position:relative;inset:auto;height:auto;padding:0 0 8px;gap:4px;z-index:1}.tr-drop b{font-size:21px;white-space:normal}.tr-drop span{font-size:17px}.tr-drop small{font-size:16px}.tr-hole{width:200px;height:30px}.tr-in{position:relative;inset:auto;gap:8px;z-index:1}.tr-in:empty::before{font-size:16px;margin-top:0;border-width:1.5px}.tr-bit,.tr-in.is-many .tr-bit{padding:10px 12px;white-space:normal;font-size:17px;line-height:1.35;clip-path:none;min-height:48px}.tr-in .tr-bit{padding-block:8px}
#stage .play.tr{display:flex;flex-direction:column}#stage .play .tr-tray{order:-1;grid-template-columns:1fr;gap:9px}.tr-slot{height:auto;rotate:none!important}.tr-slot:empty{display:none}.tr-slot .tr-bit.active,.tr-slot .tr-bit.active:hover:not(:disabled){transform:none}}
`);
// 타 들어간 가장자리. 자리마다 다르지만 늘 같은 모양입니다
const trBurn=(seed,rough,n=11,side=.6)=>{const p=[],k=i=>scatter(seed*31+i)*rough;for(let i=0;i<=n;i++)p.push([i/n*100,k(i)]);for(let i=1;i<=n;i++)p.push([100-k(i+40)*side,i/n*100]);for(let i=1;i<=n;i++)p.push([100-i/n*100,100-k(i+80)*1.300]);for(let i=1;i<n;i++)p.push([k(i+120)*side,100-i/n*100]);return 'polygon('+p.map(([x,y])=>x.toFixed(1)+'% '+y.toFixed(1)+'%').join(',')+')';};
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.tr-tray','불에 타 떨어져 나온 <mark>조항</mark>입니다. 하나를 눌러 집으세요'],
    ['.tr-docs','원래 있던 <mark>조약문</mark>을 누르면 그 위에 놓입니다. 맺은 해와 배경이 실마리입니다'],
    ['#commit','놓은 조각을 다시 누르면 집어 들 수 있습니다. 모두 놓은 다음 <mark>복원하기</mark>를 누르세요'],
  ],
  mat:'paper',
  prop:()=>art(280,190,'<rect width="280" height="190" fill="#4a2a12"/><path d="M34 22l44-6 40 7 44-5 30 5-4 40 6 40-7 44 4 30-40-6-38 8-44-7-30 5 4-44-7-38 5-40z" fill="#2a1206"/><path d="M42 30l80-5 62 5-3 66 3 70-66-3-72 4 3-72z" fill="#ecd9a8"/><path d="M64 52h90" stroke="#5a2c0c" stroke-width="9"/><path d="M62 78h100M62 96h88M62 114h98" stroke="#a98d5a" stroke-width="5"/><path d="M196 100l54-8 14 44-8 30-52 4-12-34z" fill="#fff3d2" stroke="#5a2c0c" stroke-width="5"/><path d="M208 118h42M206 134h44M208 150h34" stroke="#a98d5a" stroke-width="5"/><path d="M232 8q18 22 0 44-18-22 0-44z" fill="#ffb347"/>'),
  view(){
    return playfield('tr',{ask:'떨어져 나온 조항을 <mark>원래 조약문</mark>에 되돌려 놓으세요',go:goButton('복원하기','commit','조각을 모두 놓아 주세요'),
      tip:fire.bare?'이름까지 타서 맺은 해만 남았습니다. 그해에 무슨 일이 있었나요?':['무엇을 여는 조약인지, 어느 나라와 맺었는지 보세요','청은 조선을 어떤 나라로 적으려 했을까요?','전쟁에 필요한 것, 고문, 외교권. 세 문서가 노린 것이 다릅니다','외교권, 나라 안의 정치, 국권. 빼앗긴 차례를 떠올려 보세요',''][round]},
      `<div class="tr-desk" aria-hidden="true"></div>
      <div class="tr-docs">${fire.docs.map((d,i)=>`<div class="tr-doc" id="tr-d${i}" style="--burn:${trBurn(i+round*3,3.4)}"><div class="tr-page"></div><button class="tr-drop" data-doc="${i}" aria-label="${fire.bare?DOCS[d].year+'년에 맺은 조약':DOCS[d].name}">${fire.bare?`<i class="tr-hole"></i><span>${DOCS[d].year}년</span><small>이름은 불에 타 읽을 수 없음</small>`:`<b>${DOCS[d].name}</b><span>${DOCS[d].year}년</span><small>${DOCS[d].note}</small>`}</button><div class="tr-in" id="tr-in${i}"></div></div>`).join('')}</div>
      <div class="tr-tray" style="--n:${scraps.length}">${scraps.map((c,i)=>`<div class="tr-slot" id="tr-s${i}" style="--burn:${trBurn(i+40,9,7,.4)}"><button class="tr-bit" id="tr-b${i}" data-bit="${i}">${CLAUSES[c].t}</button></div>`).join('')}</div>`);
  },
  sync(click){
    scraps.forEach((c,i)=>{ // 조각은 놓인 자리로 옮겨 갑니다
      const bit=$('tr-b'+i), home=placed[i]<0?$('tr-s'+i):$('tr-in'+placed[i]); if(bit.parentNode===home)return;
      const a=bit.getBoundingClientRect(); bit.style.setProperty('--burn',trBurn(i+40,placed[i]<0?9:5,7,placed[i]<0?.4:.3)); home.append(bit); const b=bit.getBoundingClientRect();
      if(!calm&&click)bit.animate([{transform:`translate(${a.left+a.width/2-b.left-b.width/2}px,${a.top+a.height/2-b.top-b.height/2}px)`},{transform:'none'}],{duration:320,easing:'cubic-bezier(.3,.1,.2,1)'});
    });
    fire.docs.forEach((_,i)=>{const n=placed.filter(x=>x===i).length;$('tr-in'+i).classList.toggle('is-many',n>2);$('tr-in'+i).classList.toggle('is-full',n>3);});
    stage.querySelectorAll('[data-bit]').forEach(b=>{const on=Number(b.dataset.bit)===held;b.classList.toggle('active',on);b.setAttribute('aria-pressed',on);});
    bind('bit',i=>lift(i)); bind('doc',i=>drop(i));
    $('commit').disabled=placed.includes(-1); on('commit',restore);
    if(click)sound((noise,tone)=>{noise(0,click==='drop'?.16:.1,'bandpass',click==='drop'?1500:2600,click==='drop'?800:1900,.26);if(click==='drop')tone(.06,.08,'sine',150,90,.24);});
  },
  // 제자리에 놓인 조각은 종이에 붙고, 잘못 놓인 조각은 떨어져 나옵니다
  play(ok,last,done){
    const all=ok.every(Boolean); tell('조각의 결을 하나씩 맞춰 봅니다');
    sound((noise,tone)=>{ok.forEach((x,i)=>{noise(.3+i*.26,.12,'bandpass',1800,900,.3);if(last)x?tone(.36+i*.26,.3,'sine',620+i*60,620+i*60,.14):tone(.36+i*.26,.2,'square',140,110,.07);});if(!last)buzz(tone,1.300);else if(all)chime(tone,1.900);});
    if(!last)return after(1400,done);
    ok.forEach((x,i)=>after(300+i*260,()=>$('tr-b'+i).classList.add(x?'is-true':'is-off')));
    after(1900,()=>{ // 틀린 조각은 원래 조약문으로 옮겨 놓습니다
      ok.forEach((x,i)=>{if(!x){placed[i]=fire.docs.indexOf(CLAUSES[scraps[i]].d);$('tr-in'+placed[i]).append($('tr-b'+i));}});
      fire.docs.forEach((d,i)=>{$('tr-d'+i).classList.add('is-good');if(fire.bare)stage.querySelector('[data-doc="'+i+'"]').innerHTML='<b>'+DOCS[d].name+'</b><span>'+DOCS[d].year+'년</span><small>'+DOCS[d].note+'</small>';});
      tell('조약문이 모두 복원되었습니다');
    });
    after(all?2500:3000,done);
  },
  retry(){ stage.querySelectorAll('button').forEach(b=>b.disabled=false); this.sync(); tell('조각을 다시 눌러 집어 든 다음 옮겨 놓으세요'); },
};
