// 종이 울린 뒤: 불 꺼진 학교. 손전등이 비추는 수사 게시판에서 질문 세 개로 사건을 풉니다.
css(`
.cs{grid-template-columns:42fr 55fr;padding:calc(var(--u)*1.8);gap:calc(var(--u)*1.5) calc(var(--u)*1.8);border-radius:12px;background:
  radial-gradient(ellipse 60% 70% at 50% 34%,#ffe2ae40,transparent 72%),url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='c'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.7' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .22 0 0 0 0 .12 0 0 0 0 .05 0 0 0 .9 -.25'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23c)'/%3E%3C/svg%3E"),linear-gradient(#8d6038,#6d4526);
  border:calc(var(--u)*.9) solid;border-color:#7a4d2b #5d381d #4a2b14 #69401f;box-shadow:0 24px 60px #000c,inset 0 0 50px #2a1405cc}
.cs-pin{position:absolute;z-index:3;top:calc(var(--u)*-.5);left:50%;width:calc(var(--u)*1.5);height:calc(var(--u)*1.5);margin-left:calc(var(--u)*-.75);border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffb0a4,#d8362a 45%,#7d130d);box-shadow:0 .3em .35em #0009}
.cs-photo{position:relative;align-self:start;padding:calc(var(--u)*.9) calc(var(--u)*.9) calc(var(--u)*1.2);background:linear-gradient(#fffdf6,#efe6d2);color:#2b2318;box-shadow:0 .6em 1.4em #0009;transform:rotate(-1.1deg)}
.cs-photo svg{width:100%;height:auto;background:#1a2440}
.cs-photo h2{margin:calc(var(--u)*.9) 0 .2em;font-size:max(18px,calc(var(--u)*2.25));color:#8f1d18;text-shadow:none}
.cs-photo p{color:#2b2318;font-size:max(14px,calc(var(--u)*1.62));font-weight:600;line-height:1.5}
.cs-asks{display:grid;align-content:start;gap:calc(var(--u)*.85)}
.cs-left{display:flex;align-items:center;justify-content:space-between;gap:1em;color:#fff2da;font-weight:800;text-shadow:0 1px 3px #000}
.cs-lens{display:inline-flex;gap:.25em}.cs-lens svg{width:calc(var(--u)*2.7);transition:.35s}
.cs-lens .is-used{opacity:.22;transform:scale(.82) rotate(20deg)}
button.cs-ask{position:relative;display:flex;align-items:center;justify-content:space-between;gap:.8em;text-align:left;width:100%;min-height:calc(var(--u)*4.35);padding:.35em 1em .35em 1.9em;border:0;border-radius:3px;color:#2b2318;font-size:max(14px,calc(var(--u)*1.75));line-height:1.3;
  background:linear-gradient(90deg,#e2604f 0 .35em,#0000 .35em),repeating-linear-gradient(#0000 0 1.35em,#8fb2d455 1.35em 1.42em),#fff8e6;box-shadow:0 .3em .7em #0007}
button.cs-ask:nth-child(odd){transform:rotate(.35deg)}button.cs-ask:nth-child(even){transform:rotate(-.35deg)}
button.cs-ask:hover:not(:disabled){transform:translateX(.35em);box-shadow:0 .5em 1em #0008,0 0 0 2px #ffd98a;border:0}
button.cs-ask:disabled{opacity:.5}button.cs-ask.known:disabled{opacity:1}
.cs-yes{flex:none;min-width:4.2em;padding:.08em .5em;text-align:center;border:.16em solid;border-radius:.35em;font-weight:900;transform:rotate(-6deg) scale(0);transition:transform .28s .15s cubic-bezier(.3,1.9,.5,1);mix-blend-mode:multiply}
.known .cs-yes{transform:rotate(-6deg)}
.cs-yes.is-yes{color:#1d7a43}.cs-yes.is-no{color:#c22a1e}
.cs-foot{grid-column:1/-1;display:grid;grid-template-columns:repeat(4,1fr) calc(var(--u)*13);gap:calc(var(--u)*1.2);align-items:stretch}
/* 가설 파일: 탭이 달린 서류철 */
button.cs-file{position:relative;min-height:calc(var(--u)*8.6);margin-top:calc(var(--u)*1.7);padding:.5em .7em;border:0;border-radius:0 8px 6px 6px;color:#33230f;font-size:max(14px,calc(var(--u)*1.8));line-height:1.28;background:linear-gradient(#f3d79a,#dcb469);box-shadow:0 .4em .9em #0008,inset 0 1px 0 #fff8}
button.cs-file::before{content:attr(data-tab);position:absolute;left:0;bottom:100%;width:3.4em;padding:.12em 0 .05em;border-radius:7px 9px 0 0;background:#f3d79a;font:900 max(14px,calc(var(--u)*1.6))/1.2 var(--serif);color:#8f1d18;text-align:center;margin-bottom:-1px}
button.cs-file:hover:not(:disabled){border:0;transform:translateY(-4px)}
button.cs-file.active{background:linear-gradient(#fff3cf,#f5d58c);box-shadow:0 0 0 3px #d8362a,0 .8em 1.6em #000a;transform:translateY(-5px)}
button.cs-file.active::before{background:#fff3cf}
button.cs-file:disabled{opacity:.72}button.cs-file.active:disabled,button.cs-file.correct:disabled{opacity:1}
button.cs-file.correct:disabled{box-shadow:0 0 0 4px #2f9e5c,0 0 2em #6fe09a88}
.cs-mark{position:absolute;right:-.35em;top:-.85em;z-index:3;pointer-events:none;font:900 calc(var(--u)*2.7)/1 var(--serif);animation:cs-slam .32s cubic-bezier(.2,1.4,.4,1) both}
.cs-mark span{display:block;padding:.12em .35em;border:.12em solid;border-radius:.18em;transform:rotate(9deg);background:#fff6dfee}
.cs-mark.is-ok{color:#c22a1e}.cs-mark.is-no{color:#4d5563}
@keyframes cs-slam{from{opacity:0;transform:scale(3)}to{opacity:1;transform:none}}
/* 도장 */
.cs-stamp{display:grid;justify-items:center;align-content:end;gap:.2em;font-weight:900;font-size:max(13px,calc(var(--u)*1.5));color:#fff2da;text-shadow:0 1px 3px #000}
.cs-stamp svg{height:calc(var(--u)*7.6);transition:transform .2s;filter:drop-shadow(0 .4em .4em #0009)}
.cs-stamp:disabled{opacity:.45}
.cs-stamp:hover:not(:disabled) svg{transform:translateY(-8px) rotate(-4deg)}
.cs-stamp:not(:disabled) svg{animation:cs-ready 1.2s ease-in-out infinite alternate}
@keyframes cs-ready{to{filter:drop-shadow(0 0 14px #ff8a6e)}}
.cs-thread{position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none;overflow:visible}
.cs-thread path{fill:none;stroke:#d5342a;stroke-width:2.6;stroke-linecap:round;stroke-dasharray:1;animation:cs-thread .55s ease-out both;filter:drop-shadow(0 3px 2px #0007)}
@keyframes cs-thread{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.cs.is-solved{animation:cs-lamp .9s both}
@keyframes cs-lamp{0%,30%{filter:brightness(1)}35%{filter:brightness(1.35)}42%{filter:brightness(1)}50%,100%{filter:brightness(1.14)}}
#cs-torch{position:absolute;inset:0;background:radial-gradient(circle min(60vw,860px) at var(--x,50%) var(--y,36%),#0000,#030611b8 80%)}
@media(max-width:700px){.cs{grid-template-columns:1fr}.cs-foot{grid-template-columns:1fr 1fr}.cs-stamp{grid-column:1/-1}.cs-stamp svg{height:70px}.cs-thread{display:none}}
`);
backdrop(art(1600,900,`
<defs>
  <linearGradient id="csWall" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#16233f"/><stop offset="1" stop-color="#0d1629"/></linearGradient>
  <linearGradient id="csMoon" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#cfe2ff" stop-opacity=".5"/><stop offset="1" stop-color="#cfe2ff" stop-opacity="0"/></linearGradient>
  <linearGradient id="csWood" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#b98654"/><stop offset="1" stop-color="#5c3a1e"/></linearGradient>
</defs>
<rect width="1600" height="900" fill="url(#csWall)"/><rect y="720" width="1600" height="180" fill="#0a1120"/><path d="M0 720H1600" stroke="#22365c" stroke-width="6"/>
<g><rect x="36" y="120" width="230" height="300" rx="6" fill="#0a1a3a" stroke="#2b426f" stroke-width="12"/><circle cx="190" cy="205" r="42" fill="#f4f0d8"/><circle cx="172" cy="195" r="38" fill="#0a1a3a"/>
${Array.from({length:16},(_,i)=>`<circle cx="${50+scatter(i)*200}" cy="${134+scatter(i+40)*270}" r="${1+scatter(i+9)*1.6}" fill="#dfe9ff"/>`).join('')}<path d="M151 120V420M36 270H266" stroke="#2b426f" stroke-width="9"/></g>
<path d="M60 430H270L620 900H210Z" fill="url(#csMoon)" opacity=".5"/>
<g fill="#0c1730" stroke="#223a66" stroke-width="5"><rect x="1330" y="150" width="240" height="14"/><rect x="1330" y="290" width="240" height="14"/><rect x="1330" y="430" width="240" height="14"/></g>
${[[1360,150,'#4fd0a8'],[1420,150,'#e27a9b'],[1480,150,'#5aa7ff'],[1380,290,'#e6b85c'],[1450,290,'#4fd0a8'],[1520,290,'#b38cff'],[1360,430,'#5aa7ff'],[1470,430,'#e27a9b']].map(([x,y,c])=>`<path d="M${x} ${y-62}h20v22l18 40H${x-18}l18-40z" fill="${c}" opacity=".32" stroke="#9db7e6" stroke-opacity=".5" stroke-width="3"/>`).join('')}
<g transform="translate(1440 720)"><path d="M-150-90H150V-74H-150ZM-130-74h16V80h-16zM114-74h16V80h-16z" fill="#1a2744"/><circle cy="-128" r="34" fill="#c99a3a"/><path d="M-34-120a34 34 0 0 1 68 0z" fill="#e6bd5e"/><rect x="-38" y="-112" width="76" height="9" rx="4" fill="#8f6a1e"/></g>`)+'<div id="cs-torch"></div>');
// 손전등 불빛이 포인터를 따라다닙니다
if(!calm)addEventListener('pointermove',e=>{const torch=$('cs-torch').style;torch.setProperty('--x',e.clientX+'px');torch.setProperty('--y',e.clientY+'px');},{passive:true});

const CS_STAMP=art(80,96,`<ellipse cx="40" cy="90" rx="36" ry="5" fill="#0006"/><path d="M30 40Q34 24 26 16A15 15 0 0 1 54 16Q46 24 50 40V56H30Z" fill="url(#csWood)" stroke="#3a210d" stroke-width="2"/><path d="M8 58H72L76 80H4Z" fill="url(#csWood)" stroke="#3a210d" stroke-width="2"/><rect x="4" y="80" width="72" height="9" rx="2" fill="#c22a1e"/><path d="M32 12a10 10 0 0 1 8-5" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none" stroke-linecap="round"/>`);
const CS_LENS=art(32,32,`<path d="M20 20 29 29" stroke="#3a210d" stroke-width="6" stroke-linecap="round"/><circle cx="13" cy="13" r="10" fill="#bfe3ff" fill-opacity=".75" stroke="#f0c763" stroke-width="3.5"/><path d="M7 11a7 7 0 0 1 5-4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>`);
// 현장 사진. 답을 알려 주지 않도록 본 것만 그립니다.
const CS_PHOTO={
  '빈 과학실의 물웅덩이':`<rect width="440" height="190" fill="#1d2c4e"/><rect x="300" y="14" width="104" height="92" fill="#0c1a38" stroke="#4a6496" stroke-width="7"/><circle cx="372" cy="42" r="15" fill="#f4f0d8"/><path d="M352 14v92M300 60h104" stroke="#4a6496" stroke-width="5"/><rect x="344" y="54" width="16" height="13" rx="2" fill="#e6b85c"/>
    <path d="M26 70h170v7H26z" fill="#4c3a2c"/>${[[48,'#4fd0a8'],[92,'#e27a9b'],[136,'#5aa7ff'],[172,'#e6b85c']].map(([x,c])=>`<path d="M${x-6} 34h12v14l11 22h-34l11-22z" fill="${c}" opacity=".75" stroke="#dbe7ff" stroke-opacity=".7" stroke-width="2"/>`).join('')}
    <path d="M20 122H420L440 190H0Z" fill="#8b5e38"/><path d="M20 122H420" stroke="#c08a57" stroke-width="5"/><path d="M118 152q20-16 78-13t116-3q46 6 24 22t-98 12-88 6-32-24z" fill="#8fd0f5" opacity=".9"/><path d="M150 150q40-8 82-5" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M236 160q14-15 34-10-9 19-34 10zM236 160l-9 5" fill="#5fae4e" stroke="#2f6b2a" stroke-width="2"/>`,
  '사라진 운동장 글씨':`<rect width="440" height="190" fill="#a9dcf5"/><circle cx="60" cy="34" r="20" fill="#fff2b0"/><path d="M150 40H420V96H150Z" fill="#f0e2c4"/><path d="M144 34H426V44H144Z" fill="#b5553f"/>${Array.from({length:7},(_,i)=>`<rect x="${166+i*36}" y="54" width="22" height="22" fill="#6fa3c7" stroke="#fff" stroke-width="2"/>`).join('')}<path d="M0 94H440V190H0Z" fill="#e0b984"/><path d="M0 94H440" stroke="#c79a62" stroke-width="4"/>
    <ellipse cx="220" cy="146" rx="150" ry="30" fill="#e9c795"/><path d="M130 146h60M160 128v38M250 128h44v38M250 146h30" stroke="#a5784a" stroke-opacity=".34" stroke-width="7" stroke-dasharray="3 9" stroke-linecap="round" fill="none"/>${kid(370,178,74,'#3f7fd0','#3a2418',{face:'oh'})}`,
  '두 번 울린 박수':`<rect width="440" height="190" fill="#d8c7a4"/><path d="M0 0H440V112H0Z" fill="#b9a27c"/><path d="M0 30H440M0 66H440" stroke="#a58d66" stroke-width="3"/><rect x="186" y="12" width="68" height="44" fill="#fdf8ea" stroke="#c24a35" stroke-width="5"/><ellipse cx="220" cy="60" rx="20" ry="5" fill="none" stroke="#e2703a" stroke-width="5"/><path d="M204 62l5 20h22l5-20" fill="none" stroke="#fff" stroke-width="2"/>
    <path d="M0 112H440V190H0Z" fill="#c98f52"/>${Array.from({length:8},(_,i)=>`<path d="M${i*64} 112l-30 78" stroke="#a9743c" stroke-width="2"/>`).join('')}${kid(96,182,86,'#e2604f','#2c1c14',{up:true})}<path d="M128 92q16 14 0 30M144 80q28 26 0 54M160 68q40 38 0 78" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>${kid(372,178,74,'#4f9d6b','#5a351d',{face:'oh'})}<text x="404" y="104" style="font:900 34px var(--serif)" fill="#8f1d18">?</text>`,
  '짧아진 깃대':`<rect width="440" height="190" fill="#9fd3f2"/><path d="M0 60q60-18 120 0t120 0 120 0 80 0V104H0Z" fill="#fff" opacity=".45"/><path d="M0 96H440V190H0Z" fill="#86bf72"/><path d="M0 96H440" stroke="#6ba358" stroke-width="4"/><path d="M204 148 372 164" stroke="#23402a" stroke-opacity=".5" stroke-width="7" stroke-dasharray="10 9" stroke-linecap="round"/><path d="M204 148 276 155" stroke="#23402a" stroke-width="10" stroke-linecap="round"/>
    <rect x="199" y="14" width="10" height="136" rx="4" fill="#e8ecf2" stroke="#8792a5" stroke-width="2"/><circle cx="204" cy="12" r="7" fill="#e6b85c"/><path d="M209 22q26-10 50 0t44-2v40q-24 10-46 1t-48 1z" fill="#e2604f"/><text x="286" y="142" style="font:800 15px Pretendard,sans-serif" fill="#1f3a25">낮</text><text x="372" y="154" style="font:800 15px Pretendard,sans-serif" fill="#1f3a25">오전</text>`,
};
// 교과서로 만든 사건에는 사건 봉투를 그립니다
const CS_ANY=`<rect width="440" height="190" fill="#24365e"/><path d="M0 130H440V190H0Z" fill="#7d5432"/><path d="M110 36H330V156H110Z" fill="#e2bd78" stroke="#8a6227" stroke-width="4" transform="rotate(-4 220 96)"/><path d="M110 42 222 108 330 28" fill="none" stroke="#8a6227" stroke-width="4"/><text x="196" y="138" style="font:900 26px var(--serif)" fill="#b02c20" transform="rotate(-4 220 96)">미해결</text><circle cx="318" cy="104" r="38" fill="#cfe9ff" fill-opacity=".55" stroke="#f0c763" stroke-width="9"/><path d="M346 132 384 170" stroke="#3a210d" stroke-width="15" stroke-linecap="round"/>`;
const scene={
  view(r){
    const [title,...rest]=r.prompt.split(' — '), story=rest.join(' — ');
    return world('cs',`<div class="cs-photo"><i class="cs-pin"></i>${art(440,190,CS_PHOTO[title]||CS_ANY)}<h2>사건 ${index+1}. ${escapeText(title)}</h2><p>${escapeText(story)}</p></div>
      <div class="cs-asks"><div class="cs-left"><span>목격자에게 물을 수 있는 질문은 세 개</span><span class="cs-lens" aria-hidden="true">${CS_LENS.repeat(3)}</span></div>
      ${r.questions.map((q,i)=>`<button class="cs-ask" data-ask="${i}"><span>${escapeText(q)}</span><b class="cs-yes ${r.evidence[i]==='예'?'is-yes':'is-no'}"></b></button>`).join('')}</div>
      <div class="cs-foot">${r.options.map((o,i)=>`<button class="cs-file" data-option="${i}" data-tab="${'ABCD'[i]}">${escapeText(o)}</button>`).join('')}
      <button class="bare cs-stamp" id="commit">${CS_STAMP}<span>사건 종결</span></button></div><svg class="cs-thread" preserveAspectRatio="none" aria-hidden="true"></svg>`);
  },
  // 답 도장을 찍고, 사진에서 질문까지 붉은 실을 잇습니다
  ask(r,i){
    const card=stage.querySelector(`[data-ask="${i}"]`), board=stage.querySelector('.cs').getBoundingClientRect(), pin=stage.querySelector('.cs-photo .cs-pin').getBoundingClientRect(), to=card.getBoundingClientRect();
    card.querySelector('.cs-yes').textContent=r.evidence[i];
    stage.querySelectorAll('.cs-lens svg')[3-asked.length].classList.add('is-used');
    const thread=stage.querySelector('.cs-thread');
    if(!thread.hasAttribute('viewBox'))thread.setAttribute('viewBox',`0 0 1000 ${Math.round(board.height/board.width*1000)}`); // 창 크기가 바뀌어도 실이 따라 늘어나도록
    const at=(x,y)=>[(x-board.left)/board.width*1000,(y-board.top)/board.height*thread.viewBox.baseVal.height], [x,y]=at(pin.left+pin.width/2,pin.top+pin.height/2), [u,v]=at(to.left+to.width*.02,to.top+to.height/2);
    thread.insertAdjacentHTML('beforeend',`<path pathLength="1" d="M${x} ${y}Q${(x+u)/2} ${(y+v)/2+45} ${u} ${v}"/>`);
    sound((noise,tone)=>{noise(0,.12,'highpass',2500,5000,.12);tone(.16,.12,'sine',170,70,.4);});
  },
  play(r,pick,gain,done){
    const file=stage.querySelector(`[data-option="${pick}"]`), stamp=stage.querySelector('.cs-stamp svg');
    flyTo(stamp,file,{ms:520,scale:1.25,lift:70});
    sound((noise,tone)=>{noise(.1,.35,'bandpass',500,1800,.12);tone(.52,.2,'sine',130,45,.8);noise(.52,.09,'lowpass',1200,300,.5);gain>0?chime(tone,1):buzz(tone,.95);});
    after(560,()=>file.insertAdjacentHTML('beforeend',`<span class="cs-mark ${gain>0?'is-ok':'is-no'}"><span>${gain>0?'해결':'기각'}</span></span>`));
    after(760,()=>{stamp.style.visibility='hidden';if(gain>0)stage.querySelector('.cs').classList.add('is-solved');});
    after(1700,done);
  },
};
