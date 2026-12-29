// 궤도 설계국: 관측창 너머의 우주. 왼쪽 지구에서 오른쪽 행성까지 세 항로가 있고, 항로를 분모만큼 나눈 칸 가운데 불 켜진 칸이 성공 확률입니다. 로켓은 실패하면 꺼진 칸에서 멈춥니다.
css(`
:root{--bg:#04050d;--light:#2a2460;--lx:62%;--ly:36%;--key:#8fe0ff;--strip:#0b0d1e;--light-ok:#1f5a5c}
/* 관측창 너머의 우주. 밤에 잠긴 지구에서 세 항로가 뻗어 나갑니다 */
.ob::before{content:"";position:absolute;inset:-60vh -50vw;z-index:-3;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='460' height='380' fill='%23fff'%3E%3Ccircle cx='30' cy='44' r='1.3'/%3E%3Ccircle cx='110' cy='150' r='.8' opacity='.6'/%3E%3Ccircle cx='172' cy='28' r='1' opacity='.8'/%3E%3Ccircle cx='238' cy='98' r='1.6' fill='%23ffd9b0'/%3E%3Ccircle cx='286' cy='236' r='.9' opacity='.6'/%3E%3Ccircle cx='348' cy='62' r='1.1' opacity='.7'/%3E%3Ccircle cx='418' cy='172' r='1.4' fill='%23bfe2ff'/%3E%3Ccircle cx='64' cy='262' r='1.1' opacity='.7'/%3E%3Ccircle cx='150' cy='330' r='1.5'/%3E%3Ccircle cx='392' cy='330' r='.9' opacity='.6'/%3E%3C/svg%3E")}
.ob-earth{position:absolute;left:calc(var(--u)*-31);top:calc(var(--u)*-3.6);width:calc(var(--u)*44);z-index:-1}
.ob-route{position:absolute;left:calc(var(--u)*17);right:0;top:calc(var(--u)*var(--k)*12.7);height:calc(var(--u)*11.6);display:grid;grid-template-columns:minmax(0,1fr) calc(var(--u)*11) calc(var(--u)*12);align-items:center;gap:0 calc(var(--u)*1);padding:0 calc(var(--u)*1.6) 0 calc(var(--u)*2.6);border:0;border-radius:0;background:linear-gradient(#242a4a,#171c36 12%,#10142a);box-shadow:inset calc(var(--u)*.7) 0 #39426f,0 calc(var(--u)*.5) calc(var(--u)*1.4) #000a;text-align:left}
.ob-route:hover:not(:disabled){background:linear-gradient(#3a4377,#262d55 12%,#1a2042)}
.ob-top{display:flex;align-items:center;gap:calc(var(--u)*1.4);font-size:calc(var(--u)*2)}.ob-top strong{padding-top:.1em;font:800 calc(var(--u)*3.6)/1 var(--sign);color:var(--key)}
.ob-frac{display:inline-grid;text-align:center;font:800 calc(var(--u)*2.7)/1.16 var(--sign)}.ob-frac i{font-style:normal}.ob-frac i:first-child{border-bottom:3px solid}
.ob-track{display:flex;gap:calc(var(--u)*.4);height:calc(var(--u)*2.2);margin-top:calc(var(--u)*.8)}.ob-track i{flex:1;background:#04060f;box-shadow:inset 0 calc(var(--u)*.25) calc(var(--u)*.4) #000,0 1px 0 #ffffff24}.ob-track i.is-on{background:linear-gradient(#eefaff,#9ed8ee);box-shadow:0 1px 0 #ffffff24}
.ob-planet{width:calc(var(--u)*10)}
.ob-pay{font-size:calc(var(--u)*1.8);line-height:1.35;color:var(--sub)}.ob-pay b{font:800 calc(var(--u)*3)/1.2 var(--sign);color:#fff}
.ob-plan{display:none;font-size:calc(var(--u)*2.4);font-weight:700}
.ob-rocket{position:absolute;left:0;bottom:calc(var(--u)*-.9);width:calc(var(--u)*6.4);transform:translateX(0);z-index:3;pointer-events:none}
.ob-line{position:relative}
.is-solved .ob-word{display:none}.is-solved .ob-plan{display:block}
.ob-route.is-mine{box-shadow:inset calc(var(--u)*.7) 0 #fff,0 calc(var(--u)*.5) calc(var(--u)*1.4) #000a;background:linear-gradient(#3a4377,#262d55 12%,#1a2042)}.ob-route.is-best{color:#08203a;background:linear-gradient(#f4fbff,#c6dfea)}.ob-route.is-best :is(.ob-top strong,.ob-pay,.ob-pay b){color:inherit}.ob-route.is-best .ob-track i{background:#08203a33;box-shadow:none}.ob-route.is-best .ob-track i.is-on{background:#1f6fc4}
@media(max-width:700px){#stage .play .ob-earth{display:none}.ob-route{padding:12px 10px 12px 16px;grid-template-columns:1fr 64px 86px}.ob-top{font-size:16px;gap:10px}.ob-top strong{font-size:24px}.ob-frac{font-size:19px}.ob-track{height:16px;margin-top:8px}.ob-planet{width:58px}.ob-pay{font-size:16px}.ob-pay b{font-size:21px}.ob-plan{font-size:16px}}
`);
const OB_ROCKET='<path d="M14 25-40 14-26 25-40 36Z" fill="#ffb44a"/><path d="M14 25-14 19-6 25-14 31Z" fill="#fff3c8"/><path d="M2 25 16 8H52Q78 10 88 25 78 40 52 42H16Z" fill="#eef3f8"/><path d="M2 25H88Q78 40 52 42H16Z" fill="#9fb0c4"/><path d="M16 8 6 2H30L40 8ZM16 42 6 48H30L40 42Z" fill="#e2483a"/><circle cx="58" cy="24" r="7" fill="#17457f" stroke="#fff" stroke-width="2"/>';
const obSign=n=>(n>0?'+':'')+String(n).replace('-','−');
// 왼쪽 위에서 햇빛을 받고 반대쪽은 그늘에 잠긴 행성들
const OB_SHADE='<defs><radialGradient id="obs" cx=".3" cy=".28" r=".8"><stop stop-color="#fff" stop-opacity=".6"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".6" stop-color="#04050d" stop-opacity=".1"/><stop offset="1" stop-color="#04050d" stop-opacity=".9"/></radialGradient></defs>';
const OB_PLANET=[OB_SHADE+'<clipPath id="ob0"><circle cx="50" cy="50" r="35"/></clipPath><g clip-path="url(#ob0)"><path d="M10 10h80v80H10z" fill="#eeb060"/><path d="M10 30q40 6 80-2v8q-40 8-80 2zM10 48q40 7 80-1v12q-40 8-80 1zM10 70q40 6 80-2v7q-40 7-80 2z" fill="#b8651f"/><ellipse cx="62" cy="54" rx="9" ry="4.500" fill="#8f3f14"/></g><circle cx="50" cy="50" r="35" fill="url(#obs)"/>',
  OB_SHADE+'<circle cx="50" cy="50" r="30" fill="#e0604a"/><g fill="#8c2c22"><circle cx="40" cy="42" r="6"/><circle cx="62" cy="58" r="8"/><circle cx="60" cy="35" r="4"/><circle cx="38" cy="64" r="4"/><circle cx="51" cy="51" r="2.500"/></g><circle cx="50" cy="50" r="30" fill="url(#obs)"/>',
  OB_SHADE+'<g transform="rotate(-16 50 50)"><path d="M3 50a47 11 0 0 1 94 0" fill="none" stroke="#9fd8c2" stroke-opacity=".6" stroke-width="7"/><circle cx="50" cy="50" r="27" fill="#4cae8b"/><path d="M25 41q25 6 50 0v6q-25 6-51 0zM24 58q26 6 52 0l-3 6q-23 5-46 0z" fill="#2a7a60"/><circle cx="50" cy="50" r="27" fill="url(#obs)"/><path d="M3 50a47 11 0 0 0 94 0" fill="none" stroke="#d9fff0" stroke-width="7"/><path d="M3 50a47 11 0 0 0 94 0" fill="none" stroke="#3c8f74" stroke-width="1.500"/></g>'];
// 밤 쪽을 이쪽으로 돌린 지구: 오른쪽 가장자리의 얇은 대기와, 대륙을 따라 모인 도시 불빛
const OB_EARTH=()=>'<defs><radialGradient id="obe" cx=".2" cy=".2" r=".95"><stop stop-color="#27477a"/><stop offset=".55" stop-color="#0c1730"/><stop offset="1" stop-color="#060a18"/></radialGradient><linearGradient id="oba" x1=".2" x2="1" y2=".25"><stop offset=".35" stop-color="#7cc4ef" stop-opacity="0"/><stop offset="1" stop-color="#a9ddf7"/></linearGradient></defs><circle cx="240" cy="240" r="236" fill="url(#obe)"/><path d="M322 62Q396 96 378 152T424 232Q462 252 446 300 414 262 386 282T348 232Q300 212 328 162T298 92ZM336 332Q394 322 404 372T346 438Q308 400 336 332Z" fill="#16264a"/>'+
  [[350,104],[372,190],[404,246],[352,214],[424,282],[368,352],[352,404]].map(([x,y],k)=>Array.from({length:13},(_,i)=>{const a=scatter(k*31+i)*6.28,d=30*scatter(k*17+i+90)**1.6;return `<circle cx="${(x+d*Math.cos(a)).toFixed(1)}" cy="${(y+d*Math.sin(a)*.8).toFixed(1)}" r="${(.9+1.5*scatter(k+i*7)).toFixed(1)}" fill="#ffd9a0" opacity="${(.45+.5*scatter(k*5+i)).toFixed(2)}"/>`;}).join('')).join('')+'<circle cx="240" cy="240" r="237" fill="none" stroke="url(#oba)" stroke-width="3.5"/><circle cx="240" cy="240" r="242" fill="none" stroke="url(#oba)" stroke-width="9" opacity=".22"/>';
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.ob-line','밝은 칸이 많을수록 <mark>성공하기 쉬운</mark> 항로입니다'],
    ['.ob-pay','성공하면 <mark>보상</mark>을 받습니다. <mark>연료비</mark>는 실패해도 냅니다'],
    ['.ob-route','성공 확률 × 보상 − 연료비가 <mark>가장 큰 항로</mark>를 누르세요. 누르면 바로 발사됩니다'],
  ],
  mat:'screen',
  prop:()=>art(300,180,`<path d="M20 176Q130 20 236 66" fill="none" stroke="#8fe0ff" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round"/><svg x="170" y="0" width="130" height="130" viewBox="0 0 100 100">${OB_PLANET[2]}</svg><svg x="6" y="106" width="60" height="60" viewBox="0 0 100 100">${OB_PLANET[1]}</svg><svg x="88" y="40" width="64" height="36" viewBox="0 0 90 50"><g transform="rotate(-32 45 25)">${OB_ROCKET}</g></svg>`),
  view(){
    return playfield('ob',{ask:'기대 순이익이 <mark>가장 큰 항로</mark>를 눌러 발사하세요',tip:'기대 순이익 = 성공 확률 × 보상 − 연료비. 실패해도 연료비는 냅니다',go:`<div class="worth"><span>지금까지 수익</span><b id="ob-net">${obSign(net)}</b></div>`},
      `${art(480,480,OB_EARTH(),'ob-earth')}
      ${options.map(([a,b,reward,cost],i)=>`<button class="ob-route" data-route="${i}" style="--k:${i}" aria-label="항로 ${'ABC'[i]}, 성공 확률 ${b}분의 ${a}, 보상 ${reward}, 연료비 ${cost}">
        <span class="ob-line"><span class="ob-top"><strong>${'ABC'[i]}</strong><span class="ob-word">성공 확률</span><span class="ob-frac ob-word"><i>${a}</i><i>${b}</i></span><span class="ob-plan">${a}/${b} × ${reward} − ${cost} = ${String(fmt(expected(options[i]))).replace('-','−')}</span></span>
        <span class="ob-track">${Array.from({length:b},(_,k)=>`<i class="${k<a?'is-on':''}"></i>`).join('')}</span></span>
        ${art(100,100,OB_PLANET[i],'ob-planet')}<span class="ob-pay">보상 <b>${reward}</b><br>연료비 <b>${cost}</b></span></button>`).join('')}`);
  },
  play(i,success,gain,done){
    const route=stage.querySelector(`[data-route="${i}"]`), track=route.querySelector('.ob-line'), [a,b]=options[i];
    route.classList.add('is-mine');
    track.insertAdjacentHTML('beforeend',art(90,50,OB_ROCKET,'ob-rocket'));
    const rocket=track.lastElementChild, wide=track.offsetWidth, far=success?wide:wide*(a+.5)/b;
    tell('항로 '+'ABC'[i]+'로 비행 중');
    sound((noise,tone)=>{noise(0,1.7,'lowpass',180,900,.5);tone(.1,1.5,'sawtooth',50,190,.05);
      if(success)chime(tone,1.75);else{noise(1.6,.7,'lowpass',1600,90,.6);tone(1.6,.6,'sine',160,40,.5);}});
    if(!calm)rocket.animate([{transform:'translateX(0)'},{transform:`translateX(${far-rocket.getBoundingClientRect().width*(success?.2:.8)}px)`}],{duration:1600,easing:'cubic-bezier(.5,0,.6,1)',fill:'forwards'});
    after(1650,()=>{if(!success){rocket.style.opacity=.35;}tell((success?'탐사에 성공해 ':'탐사에 실패해 ')+obSign(gain)+'. 실제 결과는 운입니다. 여러 번 쏜다면 어느 항로가 나을까요?');});
    after(2500,done);
  },
  // 항로마다 기대 순이익을 계산해 보여 줍니다
  reveal(i,success,gain,best){
    stage.querySelector('.ob').classList.add('is-solved');
    stage.querySelectorAll('[data-route]').forEach((b,k)=>b.classList.toggle('is-best',Math.abs(expected(options[k])-best)<1e-9));
    stage.querySelector('.ask').textContent='불이 켜진 줄이 기대 순이익이 가장 큰 항로입니다';
    $('ob-net').textContent=obSign(net);
  },
};
