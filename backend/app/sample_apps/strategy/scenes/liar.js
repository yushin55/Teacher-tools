// 거짓말쟁이의 방: 창문 없는 방의 긴 탁자. 동물 가면을 쓴 손님들이 등불 아래 앉아 한마디씩 했습니다. 참말이면 등불이 희게, 거짓말이면 붉게 켜지고, 마지막에 거짓말쟁이의 가면이 벗겨집니다.
css(`
:root{--bg:#050506;--light:#2b2a33;--lx:50%;--ly:40%;--key:#e8d9b0;--strip:#0e0e11;--go:#e8d9b0;--go-ink:#16130a;--pick:#e8d9b0;--pick-ink:#16130a}
/* 벽돌 벽과 짙은 초록 천을 씌운 탁자 */
.li-wall{position:absolute;left:-50vw;right:-50vw;top:-60vh;bottom:calc(var(--u)*11);z-index:-3;background:linear-gradient(#0a0a0a calc(60vh - var(--u)*2.4),#0a0a0a00 calc(60vh + var(--u)*16)),repeating-linear-gradient(#0000 0 calc(var(--u)*2.7),#0009 calc(var(--u)*2.7) calc(var(--u)*2.95)),repeating-linear-gradient(90deg,#0000 0 calc(var(--u)*6.8),#0007 calc(var(--u)*6.8) calc(var(--u)*7.05)),#26231f}
.li-table{position:absolute;left:-50vw;right:-50vw;bottom:-40vh;height:calc(40vh + var(--u)*12.4);z-index:-2;background:linear-gradient(#7d5426 0 calc(var(--u)*.9),#3d250d calc(var(--u)*.9) calc(var(--u)*1.3),#0000 calc(var(--u)*1.3)),radial-gradient(ellipse 60vw 24vh at 50% 6%,#2f5a41,#122318)}
.li-row{position:absolute;inset:calc(var(--u)*-2) 0 0;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:calc(var(--u)*2.2)}.li-row.is-3{inset-inline:calc(var(--u)*9)}.li-row.is-3 .li-say p{font-size:calc(var(--u)*2.35)}
/* 등을 매단 쇠 파이프 */
.li-row::before{content:"";position:absolute;left:-60vw;right:-60vw;top:calc(var(--u)*-.6);height:calc(var(--u)*.6);background:linear-gradient(#5b5f62,#1b1d1f)}
.li-who{position:relative;display:grid;grid-template-rows:calc(var(--u)*15.2) minmax(0,1fr) calc(var(--u)*5.2);gap:calc(var(--u)*1.1);--lampc:#5b564c;--beam:0}
.li-who.is-true{--lampc:#fff3d2;--beam:.5}.li-who.is-false{--lampc:#ff5a45;--beam:.42}
/* 천장에서 내려온 갓등과 빛줄기 */
.li-face{position:relative;display:grid;justify-items:center;align-items:end}.li-face::before{content:"";position:absolute;left:50%;bottom:calc(100% - var(--u)*1);width:calc(var(--u)*.24);height:calc(var(--u)*1.4);translate:-50% 0;background:#0a0a0a}
.li-lamp{position:absolute;left:50%;top:calc(var(--u)*.4);width:calc(var(--u)*7);height:calc(var(--u)*2.5);translate:-50% 0;background:linear-gradient(90deg,#1b2a22,#3f5a4a 40%,#16231c);clip-path:polygon(36% 0,64% 0,100% 100%,0 100%)}
.li-lamp+i{position:absolute;left:50%;top:calc(var(--u)*2.6);width:calc(var(--u)*3.4);height:calc(var(--u)*1.1);translate:-50% 0;border-radius:0 0 50% 50%;background:var(--lampc);transition:background .2s}
.li-face::after{content:"";position:absolute;inset:calc(var(--u)*3.2) 6% calc(var(--u)*-3);z-index:-1;background:linear-gradient(var(--lampc),#0000);clip-path:polygon(37% 0,63% 0,100% 100%,0 100%);opacity:var(--beam);transition:opacity .2s}
.li-mask{height:calc(var(--u)*11.2);transition:transform .7s cubic-bezier(.5,0,.8,.6),opacity .6s}.li-mask svg{height:100%;filter:drop-shadow(0 calc(var(--u)*.5) calc(var(--u)*.8) #000c)}
.li-who.is-fallen .li-mask{transform:translateY(calc(var(--u)*9)) rotate(-38deg);opacity:.0}.li-who.is-fallen .li-face::after{opacity:.5}
.li-who b.li-out{position:absolute;bottom:calc(var(--u)*3.4);font:700 calc(var(--u)*3)/1 var(--myung);color:#ff8272;opacity:0;transition:opacity .4s .3s}.li-who.is-fallen b.li-out{opacity:1}
/* 한 말을 적은 종이 */
.li-say{display:grid;align-content:center;gap:calc(var(--u)*.4);padding:calc(var(--u)*.6) calc(var(--u)*1.2);text-align:center;color:#1c150a;background:linear-gradient(176deg,#f4ecd6,#d9caa4);box-shadow:0 calc(var(--u)*.6) calc(var(--u)*1.4) #000b}.li-say small{font-size:calc(var(--u)*1.7);font-weight:800;color:#8a5a1e}.li-say p{font:700 calc(var(--u)*2)/1.42 var(--myung);letter-spacing:-.02em;text-wrap:balance}
.li-pick{display:grid;grid-template-columns:1fr 1fr;gap:calc(var(--u)*.7)}.li-pick button{min-height:0;padding:0;border:0;font-size:calc(var(--u)*2);font-weight:800;color:#ddd5c2;background:linear-gradient(#3a3a40,#232327);box-shadow:inset 0 1px #ffffff2b,0 calc(var(--u)*.3) calc(var(--u)*.6) #0009}.li-pick button:hover:not(:disabled){background:#4a4a52}
.li-pick button.active[data-true],.li-pick button.active[data-true]:hover:not(:disabled){color:#1c1608;background:linear-gradient(#fffaf0,#ecdcb0)}.li-pick button.active[data-false],.li-pick button.active[data-false]:hover:not(:disabled){color:#fff;background:linear-gradient(#d2412d,#8f1d10)}
@media(max-width:700px){#stage .play :is(.li-wall,.li-table){display:none}#stage .play .li-row{grid-auto-flow:row;gap:14px}.li-row::before{display:none}.li-row.is-3 .li-say p{font-size:18px}.li-who{grid-template-columns:92px minmax(0,1fr);grid-template-rows:auto auto;gap:8px 12px;padding:12px;background:#ffffff0d;border-left:5px solid var(--lampc)}.li-face{grid-row:1/3;align-items:center}.li-face::before,.li-face::after,.li-lamp,.li-lamp+i{display:none}.li-mask{height:92px}.li-who b.li-out{bottom:34px;font-size:20px}.li-say{padding:10px 12px;gap:2px;text-align:left}.li-say small{font-size:16px}.li-say p{font-size:18px}.li-pick{gap:8px}.li-pick button{min-height:50px;font-size:17px}.li-who.is-fallen .li-mask{transform:translateY(30px) rotate(-30deg)}}
`);
// 종이를 접어 만든 듯한 가면 넷
const LI_MASKS=[
  '<path d="M14 6l22 24L10 48zM86 6L64 30l26 18z" fill="#8f3f16"/><path d="M19 16l12 15-15 11zM81 16L69 31l15 11z" fill="#2a1208"/><path d="M36 30h28l26 18-18 32-22 26-22-26-18-32z" fill="#d2662a"/><path d="M50 30h14l26 18-18 32-22 26z" fill="#b5521d"/><path d="M10 48l24 6 16 52-22-26zM90 48l-24 6-16 52 22-26z" fill="#f3e4c8"/><path d="M42 94h16l-8 12z" fill="#17100c"/><path d="M27 52l16 7-14 4zM73 52l-16 7 14 4z" fill="#120b07"/>',
  '<path d="M18 2l18 28-24 22zM82 2L64 30l24 22z" fill="#46505c"/><path d="M22 16l9 16-13 12zM78 16l-9 16 13 12z" fill="#15181c"/><path d="M36 30l14-8 14 8 24 22-12 26-14 26H38L24 78 12 52z" fill="#7c8794"/><path d="M50 22l14 8 24 22-12 26-14 26H50z" fill="#66717e"/><path d="M12 52l22 8 6 44h-2L24 78zM88 52l-22 8-6 44h2l14-26z" fill="#c8d0d6"/><path d="M40 86h20l-6 14h-8z" fill="#14171a"/><path d="M26 54l17 9-16 2zM74 54l-17 9 16 2z" fill="#f0c04a"/><path d="M37 60l6 3-5 1zM63 60l-6 3 5 1z" fill="#14171a"/>',
  '<path d="M50 4l30 18 10 30-14 24-12 6H36l-12-6L10 52l10-30z" fill="#23262f"/><path d="M50 4l30 18 10 30-14 24-12 6H50z" fill="#171a21"/><path d="M50 4l-8 22 8 12 8-12z" fill="#3d4352"/><path d="M20 22l14 8-20 14zM80 22l-14 8 20 14z" fill="#343a48"/><circle cx="32" cy="50" r="9" fill="#e8dcc0"/><circle cx="68" cy="50" r="9" fill="#e8dcc0"/><circle cx="32" cy="50" r="4.500" fill="#0c0d10"/><circle cx="68" cy="50" r="4.500" fill="#0c0d10"/><path d="M36 60h28l-14 48z" fill="#c9953c"/><path d="M50 60h14l-14 48z" fill="#9a6c22"/>',
  '<path d="M34 34C20 30 12 20 14 2M24 26C14 26 6 22 2 12M66 34C80 30 88 20 86 2M76 26c10 0 18-4 22-14" fill="none" stroke="#b98d55" stroke-width="5" stroke-linecap="round"/><path d="M32 42L4 38l18 20zM68 42l28-4-18 20z" fill="#7a4a24"/><path d="M34 32h32l8 22-10 34-8 18H44l-8-18-10-34z" fill="#a8703c"/><path d="M50 32h16l8 22-10 34-8 18h-6z" fill="#8c5a2c"/><path d="M44 32h12l-4 40h-4z" fill="#e8d2ac"/><path d="M42 92h16l-4 14h-8z" fill="#1d120a"/><path d="M29 54l13 5-11 5zM71 54l-13 5 11 5z" fill="#140c06"/>'];
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.li-say','손님마다 <mark>한마디</mark>씩 했습니다. 참말만 하는 사람과 거짓말만 하는 사람이 섞여 있습니다'],
    ['.li-pick','누가 거짓말쟁이인지 정해 <mark>등불</mark>을 켭니다'],
    ['.li-who','한 사람의 말을 <mark>참이라고 가정</mark>하고, 앞뒤가 맞는지 끝까지 따라가 보세요'],
  ],
  mat:'steel',
  prop:()=>art(280,190,'<rect width="280" height="190" fill="#1a1816"/><path d="M112 0h56l70 170H42z" fill="#fff3d2" opacity=".2"/><path d="M122 0h36l22 24h-80z" fill="#3f5a4a"/><g transform="translate(62 52) scale(1.150)">'+LI_MASKS[0]+'</g><g transform="translate(150 50) scale(1.050)">'+LI_MASKS[2]+'</g><path d="M0 168h280v22H0z" fill="#234431"/><path d="M0 164h280v7H0z" fill="#7d5426"/>'),
  view(){
    const n=puzzle.says.length;
    return playfield('li',{ask:puzzle.count?'거짓말쟁이는 <mark>한 명</mark>입니다. 누구일까요?':'누가 <mark>거짓말쟁이</mark>일까요? 몇 명인지는 아무도 모릅니다',go:goButton('가면 벗기기','commit','모두 정해 주세요'),
      tip:['참말만 하는 사람의 말은 모두 참이고, 거짓말쟁이의 말은 모두 거짓입니다','‘모두 그렇다’가 거짓이면 ‘그렇지 않은 사람이 있다’가 참입니다','가정하는 말은 가정이 이루어졌는데 결과가 다를 때만 거짓입니다','‘p이면 q’와 ‘q가 아니면 p가 아니다’는 참과 거짓이 늘 같습니다','몇 명이 거짓말쟁이인지부터 따져 보세요'][round]},
      `<div class="li-wall" aria-hidden="true"></div><div class="li-table" aria-hidden="true"></div>
      <div class="li-row is-${n}">${puzzle.says.map(([t],i)=>`<div class="li-who" id="li-w${i}"><div class="li-face"><span class="li-lamp"></span><i></i><div class="li-mask">${art(100,110,LI_MASKS[i])}</div><b class="li-out">거짓말쟁이</b></div><div class="li-say"><small>${MASKS[i]}</small><p>“${t}”</p></div><div class="li-pick" role="group" aria-label="${MASKS[i]}"><button data-lamp="${i*2}" data-true aria-pressed="false">참말</button><button data-lamp="${i*2+1}" data-false aria-pressed="false">거짓말</button></div></div>`).join('')}</div>`);
  },
  sync(click){
    marks.forEach((m,i)=>{$('li-w'+i).classList.toggle('is-true',m===true);$('li-w'+i).classList.toggle('is-false',m===false);});
    stage.querySelectorAll('[data-lamp]').forEach(b=>{const id=Number(b.dataset.lamp),on=marks[id>>1]===!(id&1);b.classList.toggle('active',on);b.setAttribute('aria-pressed',on);});
    bind('lamp',id=>{const v=!(id&1);marks[id>>1]=marks[id>>1]===v?null:v;this.sync(true);});
    $('commit').disabled=marks.includes(null); on('commit',unmask);
    if(click)sound((noise,tone)=>{noise(0,.03,'highpass',3000,2200,.24);tone(.01,.07,'square',900,700,.05);tone(.04,.3,'sine',120,118,.06);});
  },
  // 불이 모두 꺼졌다가 한 사람씩 켜집니다. 거짓말쟁이의 가면은 탁자 아래로 떨어집니다
  play(ok,last,done){
    const n=marks.length, who=marks.map((_,i)=>$('li-w'+i));
    tell('등불이 모두 꺼졌습니다'); who.forEach(w=>w.classList.remove('is-true','is-false'));
    sound((noise,tone)=>{noise(0,.08,'lowpass',900,200,.5);tone(0,1.2,'sine',58,50,.3);});
    if(!last)return after(1300,()=>{sound((noise,tone)=>buzz(tone));done();});
    who.forEach((w,i)=>after(900+i*560,()=>{
      const lie=!answer[i]; w.classList.add(lie?'is-false':'is-true'); if(lie)w.classList.add('is-fallen');
      sound((noise,tone)=>lie?(noise(0,.05,'highpass',2600,1800,.3),tone(.05,.4,'sawtooth',150,60,.12),noise(.5,.12,'lowpass',700,160,.45)):(noise(0,.05,'highpass',2600,1800,.3),tone(.03,.6,'sine',660,660,.16)));
    }));
    after(1300+n*560,done);
  },
  retry(){ stage.querySelectorAll('button').forEach(b=>b.disabled=false); this.sync(); tell('앞뒤가 맞지 않는 사람부터 바꾸어 보세요'); },
};
