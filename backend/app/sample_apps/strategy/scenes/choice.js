// 그날의 선택: 화면 왼쪽은 해 질 녘 그 시대에 사는 '나', 오른쪽은 조명을 받는 한지에 적힌 내 결정입니다. 왼쪽 노을빛과 아래 풍경은 연도를 따라 바뀌고, 판정이 나오면 왼쪽에 내 글이 그대로 남아 실제 역사와 나란히 놓입니다.
css(`
:root{--bg:#080605;--light:#3a2414;--lx:24%;--ly:62%;--key:#f0b45a;--field:#7a2e22;--go:#f0b45a;--go-ink:#241203;--pick:#f0b45a;--pick-ink:#241203}
/* 막이 오른 역사극 무대. 왼쪽은 해 질 녘의 그 시대, 오른쪽은 조명을 받는 한지 한 장입니다 */
.ch-me{position:absolute;left:-50vw;width:calc(50vw + var(--u)*47);top:-60vh;bottom:-60vh;z-index:-2;background:radial-gradient(ellipse 34vw 24vh at 74% calc(100% - 60vh - var(--u)*1),color-mix(in srgb,var(--field),#ffc074 72%),#0000),linear-gradient(#0000 55vh,color-mix(in srgb,var(--field),#000 30%) calc(100% - 62vh),var(--field) calc(100% - 60vh));transition:background .5s;mask:linear-gradient(90deg,#000 88%,#0000)}
.ch-land{position:absolute;left:calc((100vw - var(--u)*100)/-2);width:100vw;bottom:calc(var(--foot)*-1);height:calc(var(--foot) + var(--u)*6.4);z-index:-2}.ch-land svg{width:100%;height:100%}.ch-land path{fill:#0a0504}
.ch::before{content:"";position:absolute;left:calc(var(--u)*48);right:-50vw;top:calc(var(--u)*-4.6);bottom:calc(var(--u)*-1.8);z-index:-1;background:radial-gradient(ellipse 70% 60% at 34% 40%,#fff8e5b3,#0000),url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='500' height='500'%3E%3Cfilter id='a'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.012 .16' numOctaves='3' seed='4'/%3E%3CfeColorMatrix values='0 0 0 0 .45 0 0 0 0 .3 0 0 0 0 .12 0 0 0 .5 -.16'/%3E%3C/filter%3E%3Cpath filter='url(%23a)' d='M0 0h500v500H0z'/%3E%3C/svg%3E") 0 0/500px,#ecdfc3;box-shadow:0 0 calc(var(--u)*5) #ffce8540,calc(var(--u)*-1) calc(var(--u)*.8) calc(var(--u)*2.4) #000c}
.ch-facts{position:absolute;left:0;top:calc(var(--u)*2);width:calc(var(--u)*43);height:calc(var(--u)*26);display:grid;grid-auto-rows:minmax(0,1fr);margin:0;padding:0;list-style:none;color:#fff}
.ch-facts li{display:flex;align-items:center;border-top:1px solid #ffffff59;font:700 calc(var(--u)*2.1)/1.45 var(--myung);text-wrap:pretty;text-shadow:0 0 calc(var(--u)*.8) #000}.ch-facts.is-many li{font-size:calc(var(--u)*1.75);line-height:1.35}
.ch-opts,.ch-write,.ch-side{--ink:#22170d;--sub:#5f4f39;--line:#a8926d;--ok:#17703f;--no:#b3261a;--warn:#8f5508;color:var(--ink)}
.ch-opts{position:absolute;left:calc(var(--u)*51);right:calc((100vw - var(--u)*100)/-2);top:calc(var(--u)*-1);bottom:calc(var(--u)*.6);display:grid;grid-auto-rows:minmax(0,1fr)}
.ch-opts button{display:flex;align-items:center;min-height:0;padding:0 calc((100vw - var(--u)*100)/2) 0 0;border:0;border-top:1px solid var(--ink);background:none;color:inherit;font:700 calc(var(--u)*2.8)/1.35 var(--myung);letter-spacing:-.02em;text-align:left;text-wrap:balance;transition:padding .16s}
.ch-opts button:last-child{border-bottom:1px solid var(--ink)}.ch-opts button:hover:not(:disabled){padding-left:calc(var(--u)*1.4);color:#fff3dc;background:#7a1f14}
.ch-write{position:absolute;left:calc(var(--u)*51);right:0;top:calc(var(--u)*-3.6);bottom:0;display:grid;grid-template-rows:auto auto minmax(0,1fr);gap:calc(var(--u)*.6)}
.ch-write>b{font:700 calc(var(--u)*2.8)/1.35 var(--myung);letter-spacing:-.02em;text-wrap:balance}.ch-write>#back{justify-self:start;min-height:44px;padding:0;border:0;background:none;color:inherit;font-size:calc(var(--u)*1.7);text-decoration:underline;text-underline-offset:.25em}
.ch-write label{display:grid;grid-template-rows:auto minmax(0,1fr);font-size:calc(var(--u)*1.8);font-weight:600}
.ch-write textarea{width:100%;height:100%;margin-top:calc(var(--u)*.6);resize:none;padding:0;border:0;border-top:2px solid var(--ink);border-radius:0;font:700 calc(var(--u)*2.2)/calc(var(--u)*4) var(--myung);color:var(--ink);background:repeating-linear-gradient(#0000 0 calc(var(--u)*4 - 1.500px),var(--line) calc(var(--u)*4 - 1.500px) calc(var(--u)*4)) local}
.ch-write textarea:focus{outline:0;border-top:5px solid #7a1f14}.ch-write textarea::placeholder{color:#6d5a40;opacity:1}
.is-waiting .ch-write textarea{color:var(--sub)}
.ch-mine,.ch-side{--u0:var(--u);position:absolute;top:calc(var(--u)*4);bottom:0;overflow:auto}.ch-mine{left:0;width:calc(var(--u)*43);color:#fff;text-shadow:0 0 calc(var(--u)*.8) #000}.ch-side{left:calc(var(--u)*51);right:0;top:calc(var(--u)*-3.6)}
.ch-mine h3{padding-bottom:calc(var(--u)*.8);border-bottom:1px solid #ffffff73;font-size:calc(var(--u)*2.4);font-weight:800;line-height:1.35}.ch-mine p{margin-top:calc(var(--u)*1);font:700 calc(var(--u)*2)/1.6 var(--myung);white-space:pre-line}
.ch-side section{padding:calc(var(--u)*1) 0 calc(var(--u)*1.2);border-bottom:1px solid var(--line)}.ch-side section:last-child{border:0}
.ch-side h3{font-size:calc(var(--u)*1.8);font-weight:600;color:var(--sub)}.ch-side h3 b{margin-left:.5em;font:700 1.85em/1.3 var(--myung);letter-spacing:-.02em}.ch-side p{margin-top:.2em;font-size:calc(var(--u)*1.85);line-height:1.5;text-wrap:pretty}.ch-side .ch-real{font:700 calc(var(--u)*1.95)/1.6 var(--myung)}
.ch-ok{color:var(--ok)}.ch-mid{color:var(--warn)}.ch-no{color:var(--no)}
.ch-side ul{display:grid;grid-template-columns:1fr 1fr;gap:0 1.2em;margin:.3em 0 0;padding:0;list-style:none}.ch-side li{padding:.3em 0;font-size:calc(var(--u)*1.85);line-height:1.3;font-weight:700}
.ch-mark{display:grid;grid-template-columns:repeat(3,1fr);margin-top:calc(var(--u)*.8)}.ch-mark button{min-height:calc(var(--u)*5);margin-right:-1px;padding:0 .3em;border-color:var(--ink);font-size:calc(var(--u)*2);font-weight:700;color:inherit;background:none}.ch-mark button:hover:not(:disabled){background:#22170d1f}.ch-mark button.active,.ch-mark button.active:hover:not(:disabled){color:#fff3dc;background:#7a1f14}
@media(min-width:701px){body:has(.ch) .ask{padding-right:calc(var(--u)*56)}.play.ch{height:calc(var(--u)*34.6)}body:has(.ch) .tip{max-width:calc(var(--u)*43)}}
@media(max-width:700px){#stage .play :is(.ch-me,.ch-land),.ch::before{display:none}#stage .play :is(.ch-facts,.ch-mine){width:calc(100% + 28px);margin:0 -14px;padding:0 14px 14px;overflow:visible}#stage .play .ch-facts{margin-bottom:8px}.ch-facts li,.ch-facts.is-many li{padding:12px 0;font-size:17px}#stage .play :is(.ch-opts,.ch-write,.ch-side){width:calc(100% + 28px);margin:0 -14px;padding:14px;background:#ecdfc3}.ch-opts button{min-height:68px;padding:10px 0;font-size:20px}.ch-write>b{font-size:21px}.ch-write>#back{font-size:16px}.ch-write label{font-size:17px}.ch-write textarea{min-height:180px;font-size:18px;line-height:36px;background:repeating-linear-gradient(#0000 0 34.500px,var(--line) 34.500px 36px) local}.ch-mine h3{font-size:19px;padding-top:12px}.ch-mine p{font-size:17px}#stage .play .ch-side{overflow:visible}.ch-side h3{font-size:16px}.ch-side p,.ch-side .ch-real,.ch-side li{font-size:17px}.ch-mark button{min-height:54px;font-size:16px}}
`);
// 연도에 맞는 색과 지평선: 산성, 초가 마을, 기와집과 팔각정, 공장 지붕
const CH_ERA=[[1800,'#7a2e22','M0 200V96L60 60 110 88 190 30 270 82 330 50 400 92V104H420V92H440V104H460V92H480V104H500V92H520V104H540V92H560V104H580V92H600V2000H0Z'],
  [1900,'#1d4c48','M0 200V130H40Q48 92 96 90T152 130H200Q206 104 244 102T290 130H330Q342 78 396 76T462 130H500Q508 100 548 98T600 122V2000H0Z'],
  [1950,'#453d36','M0 200V120H30L14 108Q64 98 80 76H190Q206 98 256 108L240 120H300V96H284Q340 78 372 46L380 30 388 46Q420 78 476 96H460V120H500L488 110Q536 100 552 82H600V2000H0Z'],
  [9999,'#24497e','M0 200V84L50 56V84L100 56V84L150 56V84L200 56V84H240V20H262V84H300V64H420V96H450V10H470V96H500L540 70V96L580 70V96H600V2000H0Z']];
const chEra=r=>CH_ERA.find(e=>Number((/\d{4}/.exec(r.era||'')||[1592])[0])<e[0]);
const chTone=w=>w==='어울림'||w==='충분'?'ch-ok':w==='있을 법함'||w==='일부'?'ch-mid':'ch-no';
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.ask','오늘은 <mark>이 사람</mark>이 되어 봅니다'],
    ['.ch-facts','이 사람이 <mark>그때 알고 있던 것</mark>입니다. 뒷날 일어날 일은 아직 모릅니다'],
    ['.ch-opts','이 사람이라면 했을 <mark>행동</mark>을 고르세요. 다음 화면에서 까닭을 적으면 판정이 나옵니다'],
  ],
  mat:'paper',
  prop:()=>art(280,180,'<defs><linearGradient id="chp" y2="1" x2="0"><stop stop-color="#1a0b08"/><stop offset=".62" stop-color="#8a3520"/><stop offset="1" stop-color="#ffb765"/></linearGradient></defs><path d="M0 0H280V180H0Z" fill="url(#chp)"/><circle cx="196" cy="118" r="26" fill="#ffe0a0"/><path d="M0 180V128H22L10 116Q52 106 72 78L78 62 84 78Q104 106 146 116L134 128H160V146H280V180Z" fill="#0a0504"/><path d="M206 146v-26q0-6 6-6t6 6v26z" fill="#0a0504"/><circle cx="212" cy="107" r="6" fill="#0a0504"/>'),
  // 왼쪽은 모든 단계에서 같습니다: 언제의 누구인지, 그리고 아는 사실이나 내가 쓴 글
  page(r,opts,left,right){
    const [,color,land]=chEra(r); document.documentElement.style.setProperty('--field',color);
    return playfield('ch',{...opts,ask:escapeText((r.era||'그날').replace(/ · /g,' '))+', 나는 <mark>'+escapeText(r.role)+'</mark>입니다'},`<div class="ch-me" aria-hidden="true"></div><div class="ch-land" aria-hidden="true"><svg viewBox="0 0 600 200" preserveAspectRatio="none"><path d="${land}"/></svg></div>${left}${right}`);
  },
  facts:r=>`<ul class="ch-facts${r.facts.length>4?' is-many':''}" aria-label="내가 아는 것">${r.facts.map(f=>'<li>'+escapeText(f)+'</li>').join('')}</ul>`,
  mine:(r,tip='')=>`<div class="ch-mine"><h3>${escapeText(r.options[pick])}</h3><p>${escapeText(reason.trim())}</p>${tip?`<h3 style="margin-top:1em">근거를 더 탄탄하게 하려면</h3><p>${escapeText(tip)}</p>`:''}</div>`,
  paths(r){
    return this.page(r,{tip:'내가 아는 것은 여기까지입니다. 이 사람이라면 어떻게 했을까요?'},this.facts(r),
      `<div class="ch-opts" role="group" aria-label="행동">${r.options.map((o,i)=>`<button data-option="${i}">${escapeText(o)}</button>`).join('')}</div>`);
  },
  choosing(){ bind('option',i=>{sound((noise,tone)=>{noise(0,.12,'bandpass',700,1500,.2);tone(.02,.2,'triangle',330,494,.2);});choose(i);}); },
  letter(r){
    return this.page(r,{go:goButton('판정 받기','commit','까닭을 적어 주세요')},this.facts(r),
      `<div class="ch-write"><b>${escapeText(r.options[pick])}</b><button id="back">다른 행동 고르기</button><label>그렇게 한 까닭<textarea id="why" maxlength="600" spellcheck="false" placeholder="왼쪽의 사실과 내 처지를 근거로 두세 문장 적어 보세요">${escapeText(reason)}</textarea></label></div>`);
  },
  writing(){
    const why=$('why'), sync=()=>{const n=(reason=why.value).trim().length;$('commit').disabled=n<ENOUGH;tell(n<ENOUGH?'그 뒤에 일어난 일은 이 사람이 몰랐던 일이라 근거가 되지 않습니다':n+'자를 썼습니다. 600자까지 쓸 수 있습니다');};
    why.oninput=sync; sync(); why.focus({preventScroll:true}); on('back',back); on('commit',ask);
  },
  wait(){
    freeze(); $('why').disabled=true; stage.querySelector('.play').classList.add('is-waiting'); $('commit').textContent='판정하는 중';
    tell('AI가 그때의 상황에 비추어 읽고 있습니다'); sound((noise,tone)=>{noise(0,.3,'bandpass',500,1600,.15);tone(.1,.4,'sine',392,523,.12);});
  },
  manual(r,why){
    const mark=(title,name,words)=>`<section><h3>${title}</h3><div class="ch-mark">${words.map(k=>`<button data-${name}="${k}">${k}</button>`).join('')}</div></section>`;
    return this.page(r,{tip:escapeText(why)+' 선생님이 판정해 주세요',go:goButton('판정 확정','decide','두 가지를 골라 주세요')},this.mine(r),
      `<div class="ch-side"><section><h3>이 가운데 무엇이 글에 담겼나요?</h3><ul>${r.keys.map(k=>'<li>'+escapeText(k)+'</li>').join('')}</ul></section>${mark('이 사람이 했을 법한 행동인가요?','fit',Object.keys(FIT))}${mark('근거가 당시 상황에 맞나요?','ground',Object.keys(GROUND))}</div>`);
  },
  marking(marks,done){
    const sync=()=>{for(const name in marks)stage.querySelectorAll('[data-'+name+']').forEach(b=>{const yes=b.dataset[name]===marks[name];b.classList.toggle('active',yes);b.setAttribute('aria-pressed',yes);});$('decide').disabled=!(marks.fit&&marks.ground);};
    for(const name in marks)stage.querySelectorAll('[data-'+name+']').forEach(b=>b.onclick=()=>{marks[name]=b.dataset[name];sync();});
    sync(); on('decide',done);
  },
  judged(r,j){
    const part=(title,word,note)=>`<section><h3>${title}<b class="${chTone(word)}">${escapeText(word)}</b></h3>${note?'<p>'+escapeText(note)+'</p>':''}</section>`;
    return this.page(r,{},this.mine(r,j.tip),
      `<div class="ch-side">${part('행동',j.action,j.action_note)}${part('근거',j.grounds,j.grounds_note)}<section><h3>실제로는</h3><p class="ch-real">${escapeText(r.history)}</p></section></div>`);
  },
  // 글이 길어 넘치면 글자를 조금씩 줄입니다
  fit(){ stage.querySelectorAll('.ch-side,.ch-mine').forEach(box=>{for(let k=.96;k>.7&&box.scrollHeight>box.clientHeight+1;k-=.04)[...box.children].forEach(x=>x.style.setProperty('--u',`calc(var(--u0)*${k})`));}); },
  judging(got){ this.fit(); sound((noise,tone)=>{noise(0,.14,'lowpass',500,140,.8);tone(0,.12,'sine',150,70,.4);got>=8?chime(tone,.4):got>=4?tone(.4,.4,'sine',523,659,.16):buzz(tone,.4);}); },
};
