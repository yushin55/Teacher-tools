// 암호실의 원판: 지하 통신실의 철제 책상. 위쪽 수신지에 암호문이 찍혀 있고, 놋쇠 원판의 안쪽 고리를 돌려 바깥 암호 글자와 안쪽 원래 글자를 맞춥니다. 원판마다 색이 다르고, 글자 아래의 색이 어느 원판을 쓰는지 알려 줍니다.
css(`
:root{--bg:#050706;--light:#3b4430;--lx:44%;--ly:44%;--key:#e2c67c;--strip:#0e120f;--go:#e2c67c;--go-ink:#191405;--pick:#e2c67c;--pick-ink:#191405}
.ci-desk{position:absolute;left:-50vw;right:-50vw;top:-60vh;bottom:-40vh;z-index:-3;background:radial-gradient(ellipse 46vw 40vh at 44% 56%,#e8dc9a36,#0000),linear-gradient(#0c100d,#2a3328 40%,#1d251d)}
/* 수신지 */
.ci-tape{position:absolute;left:calc(var(--u)*-1);right:calc(var(--u)*-1);top:calc(var(--u)*-.9);height:calc(var(--u)*9.4);padding:0 calc(var(--u)*1.4);display:flex;align-items:center;justify-content:center;color:#1c1a12;background:radial-gradient(circle,#0b0e0b 40%,#0000 44%) 0 calc(var(--u)*.2)/calc(var(--u)*1.8) calc(var(--u)*1.1) repeat-x,radial-gradient(circle,#0b0e0b 40%,#0000 44%) 0 calc(100% - var(--u)*.2)/calc(var(--u)*1.8) calc(var(--u)*1.1) repeat-x,linear-gradient(#f4eccf,#dccfa4);box-shadow:0 calc(var(--u)*.6) calc(var(--u)*1.4) #000b}
.ci-tape span{display:grid;justify-items:center;width:calc(var(--u)*var(--cw));font:700 calc(var(--u)*2.7)/1.15 var(--mono,ui-monospace,Consolas,monospace)}.ci-tape span.is-gap{width:calc(var(--u)*var(--cw)*.62)}
.ci-tape i{width:86%;height:calc(var(--u)*.55);background:var(--c)}.ci-tape small{height:1.300em;font:700 calc(var(--u)*2.1)/1.300 var(--mono,ui-monospace,Consolas,monospace);color:#a3281a}
.ci-tape span.is-out{color:#0c4b2c}.ci-tape span.is-bad{color:#a3281a}
/* 놋쇠 원판 */
.ci-disks{position:absolute;left:0;top:calc(var(--u)*9.8);bottom:calc(var(--u)*-1);width:calc(var(--u)*77);display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);justify-items:center}.ci-disks.is-1{width:calc(var(--u)*46)}.ci-disks.is-2{width:calc(var(--u)*66)}
.ci-disk{display:grid;grid-template-rows:calc(var(--u)*22.2) calc(var(--u)*4.6);gap:calc(var(--u)*.8);width:calc(var(--u)*24.6)}.ci-disk>svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 calc(var(--u)*.6) calc(var(--u)*.9) #000b)}.ci-wheel text{font:800 6.400px var(--mono,ui-monospace,Consolas,monospace);text-anchor:middle;dominant-baseline:central}
.ci-ring{transition:transform .22s cubic-bezier(.3,.1,.3,1.3);transform-origin:50px 50px}
.ci-turn{display:grid;grid-template-columns:repeat(2,calc(var(--u)*4.4)) minmax(0,1fr) repeat(2,calc(var(--u)*4.4));gap:calc(var(--u)*.5)}.ci-turn button{min-height:0;padding:0;border:0;font:800 calc(var(--u)*2)/1 var(--sign);color:#efe9d2;background:linear-gradient(#55604f,#363f33);box-shadow:inset 0 1px #ffffff33,0 calc(var(--u)*.28) 0 #090c09}.ci-turn button:hover:not(:disabled){background:linear-gradient(#66725f,#414b3d)}.ci-turn button:active:not(:disabled){transform:translateY(calc(var(--u)*.22));box-shadow:inset 0 1px #ffffff33}
.ci-turn output{display:grid;place-items:center;font:800 calc(var(--u)*2.2)/1 var(--sign);font-variant-numeric:tabular-nums;color:#fff;background:#0c0f0c;box-shadow:inset 0 calc(var(--u)*-.35) var(--c);white-space:nowrap}
/* 오른쪽 메모 */
.ci-memo{position:absolute;right:0;top:calc(var(--u)*11);bottom:calc(var(--u)*.4);width:calc(var(--u)*21);display:grid;align-content:center;gap:calc(var(--u)*1);padding:calc(var(--u)*1.4) calc(var(--u)*1.7);color:#201a0e;background:linear-gradient(172deg,#f6eccb,#ddcb98);box-shadow:0 calc(var(--u)*.6) calc(var(--u)*1.3) #000b;rotate:.5deg}.is-1~.ci-memo{width:calc(var(--u)*50)}.is-2~.ci-memo{width:calc(var(--u)*31)}
.ci-memo h3{font-size:calc(var(--u)*1.75);font-weight:800;color:#8a2a18;line-height:1.3}.ci-memo p{font-size:calc(var(--u)*1.900);font-weight:700;line-height:1.45;word-break:keep-all}.ci-memo .ci-know{font:700 calc(var(--u)*2.8)/1.2 var(--mono,ui-monospace,Consolas,monospace);color:#201a0e;letter-spacing:.04em}
.ci-bars{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:calc(var(--u)*.7);align-items:end;height:calc(var(--u)*14)}.ci-bars b{display:grid;align-content:end;justify-items:center;height:100%;font:800 calc(var(--u)*2.2)/1.2 var(--mono,ui-monospace,Consolas,monospace)}.ci-bars b::before{content:attr(data-n);font:700 calc(var(--u)*1.7)/1.3 var(--sans);color:#6a5528}.ci-bars i{width:100%;height:calc(var(--h)*var(--u));background:repeating-linear-gradient(#5d5a45 0 calc(var(--u)*.9),#77735a calc(var(--u)*.9) calc(var(--u)*1.05))}
@media(max-width:700px){#stage .play.ci{display:flex;flex-direction:column}#stage .play .ci-desk{display:none}#stage .play .ci-tape{order:-2}#stage .play .ci-tape{flex-wrap:wrap;gap:6px 0;padding:18px 10px;justify-content:start}.ci-tape span{width:9.090%;font-size:22px}.ci-tape span.is-gap{width:5%}.ci-tape i{height:5px}.ci-tape small{font-size:17px}#stage .play .ci-disks{grid-auto-flow:row;gap:18px}.ci-disk{width:100%;max-width:330px;grid-template-rows:auto 52px;gap:10px}.ci-turn{grid-template-columns:52px 52px 1fr 52px 52px;gap:6px}.ci-turn button{font-size:18px}.ci-turn output{font-size:19px;box-shadow:inset 0 -5px var(--c)}#stage .play .ci-memo{rotate:none;padding:14px 16px;gap:8px;order:-1}.ci-memo h3{font-size:17px}.ci-memo p{font-size:17px}.ci-memo .ci-know{font-size:24px}.ci-bars{height:150px;gap:6px}.ci-bars b{font-size:19px}.ci-bars b::before{font-size:16px}.ci-bars i{height:calc(var(--h)*9px)}}
`);
const CI_INK=['#c0452c','#2f6fa6','#3f8a55'], CI_BRASS=['#d9b25c','#c9b184','#b7a05a'];
// 원판 한 장. 바깥 고리는 암호 글자, 안쪽 고리는 원래 글자입니다. 안쪽을 k칸 돌리면 바깥 글자와 k칸 앞의 글자가 마주 봅니다
const ciLetters=(r,fill)=>[...AZ].map((ch,i)=>`<text transform="rotate(${(i*360/26).toFixed(3)} 50 50) translate(50 ${50-r})" fill="${fill}">${ch}</text>`).join('');
const ciTicks=(a,b)=>Array.from({length:26},(_,i)=>{const g=(i+.5)*Math.PI/13;return `M${(50+a*Math.sin(g)).toFixed(2)} ${(50-a*Math.cos(g)).toFixed(2)}L${(50+b*Math.sin(g)).toFixed(2)} ${(50-b*Math.cos(g)).toFixed(2)}`;}).join('');
const ciDisk=i=>`<g class="ci-wheel"><circle cx="50" cy="50" r="49.500" fill="#2a2412"/><circle cx="50" cy="50" r="48.300" fill="${CI_BRASS[i]}"/><circle cx="50" cy="50" r="48.300" fill="none" stroke="#fff1c4" stroke-opacity=".6" stroke-width=".6"/><path d="${ciTicks(37.500,48.300)}" stroke="#4a3a12" stroke-width=".35"/>${ciLetters(43,'#201804')}
  <g class="ci-ring" id="ci-r${i}"><circle cx="50" cy="50" r="37.500" fill="#1a1d18"/><circle cx="50" cy="50" r="37" fill="#262b24"/><path d="${ciTicks(27.500,37)}" stroke="#0a0c09" stroke-width=".4"/>${ciLetters(32.300,'#f3ecd2')}<circle cx="50" cy="50" r="27" fill="${CI_BRASS[i]}"/><circle cx="50" cy="50" r="27" fill="none" stroke="#4a3a12" stroke-width=".6"/><path d="M50 26.500v9" stroke="${CI_INK[i]}" stroke-width="1.600"/><circle cx="50" cy="29" r="1.500" fill="${CI_INK[i]}"/></g>
  <circle cx="50" cy="50" r="17" fill="${CI_INK[i]}"/><circle cx="50" cy="50" r="17" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width=".6"/><text x="50" y="50.500" style="font-size:15px;font-family:var(--sign)" fill="#fff">${i+1}</text></g>`;
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.ci-tape','가로챈 <mark>암호문</mark>입니다. 아는 낱말이 있으면 붉은 글씨로 아래에 적혀 있습니다'],
    ['.ci-disk','바깥은 <mark>암호 글자</mark>, 안쪽은 <mark>원래 글자</mark>입니다. 두 글자가 마주 보게 안쪽 고리를 돌리세요'],
    ['.ci-memo','이 전문의 <mark>실마리</mark>입니다. 원판이 여러 장이면 글자 밑줄과 색이 같은 원판을 씁니다'],
  ],
  mat:'steel',
  prop:()=>art(280,190,'<rect width="280" height="190" fill="#2a3328"/><path d="M0 14h280v34H0z" fill="#ece1b8"/><text x="140" y="39" text-anchor="middle" font-size="23" font-weight="800" letter-spacing="9" fill="#1c1a12">KHOOR</text><g transform="translate(76 54) scale(1.280)">'+ciDisk(0).replace(' id="ci-r0"','')+'</g>'),
  view(){
    const n=wire.keys.length, use=wheelOf(secret,n), known=wire.clue==='freq'?'':knownWord(wire), at=wire.clue==='last'?secret.length-known.length:0, top=count(secret).slice(0,7);
    const cells=[...secret].length-use.filter(x=>x<0).length*.38;
    return playfield('ci',{ask:n>1?`원판 ${n}장을 돌려 <mark>암호문</mark>을 푸세요`:'원판을 돌려 <mark>암호문</mark>을 푸세요',go:goButton('해독하기','commit','원판을 돌려 주세요'),
      tip:wire.clue==='freq'?'아는 낱말이 없습니다. 어떤 글자가 가장 많이 나왔는지 세어 보세요':n>1?'글자마다 원판을 번갈아 씁니다. 글자 아래의 색과 같은 원판을 보세요':'붉은 글자가 원래 글자입니다. 바로 위 암호 글자와 마주 보게 하면 나머지도 풀립니다'},
      `<div class="ci-desk" aria-hidden="true"></div>
      <div class="ci-tape" id="ci-tape" lang="en" style="--cw:${Math.min(3.300,96/cells).toFixed(3)}">${[...secret].map((ch,i)=>ch===' '?'<span class="is-gap"></span>':`<span style="--c:${CI_INK[use[i]]}"><b>${ch}</b><i></i><small>${known&&i>=at&&i<at+known.length?known[i-at]:''}</small></span>`).join('')}</div>
      <div class="ci-disks is-${n}">${wire.keys.map((_,i)=>`<div class="ci-disk" style="--c:${CI_INK[i]}"><svg viewBox="0 0 100 100" id="ci-w${i}" role="img" aria-label="${i+1}번 원판">${ciDisk(i)}</svg><div class="ci-turn"><button data-roll="${i*4}" aria-label="${i+1}번 원판 5칸 뒤로">−5</button><button data-roll="${i*4+1}" aria-label="${i+1}번 원판 1칸 뒤로">−1</button><output id="ci-k${i}"></output><button data-roll="${i*4+2}" aria-label="${i+1}번 원판 1칸 앞으로">+1</button><button data-roll="${i*4+3}" aria-label="${i+1}번 원판 5칸 앞으로">+5</button></div></div>`).join('')}</div>
      <div class="ci-memo">${wire.clue==='freq'?`<h3>실마리 · 영어 글에는 E가 가장 많이 나온다</h3><div class="ci-bars" role="img" aria-label="${top.map(([c,k])=>c+' '+k+'번').join(', ')}">${top.map(([c,k])=>`<b data-n="${k}번"><i style="--h:${(k*8.500/top[0][1]).toFixed(2)}"></i>${c}</b>`).join('')}</div><p>암호문에 많이 나온 글자 차례입니다</p>`:`<h3>실마리</h3><p>${wire.clue==='last'?'이 부대는 전문을 늘 이 말로 끝낸다':'이 전문은 늘 이 말로 시작한다'}</p><p class="ci-know" lang="en">${known}</p>${n>1?`<p>글자를 ${wire.keys.map((_,i)=>i+1).join(', ')}번 원판으로 번갈아 바꾸었다</p>`:'<p>바깥 암호 글자를 읽고, 마주 보는 안쪽 글자로 바꾼다</p>'}`}</div>`);
  },
  sync(click){
    keys.forEach((k,i)=>{ // 25에서 0으로 넘어갈 때 거꾸로 한 바퀴 돌지 않게, 가까운 쪽으로 돌립니다
      const ring=$('ci-r'+i), now=Number(ring.dataset.at||0), next=now+((k-now)%26+39)%26-13; ring.dataset.at=next; ring.style.transform='rotate('+(next*360/26)+'deg)'; $('ci-k'+i).textContent=k+'칸';
    });
    bind('roll',id=>rotate(id>>2,[-5,-1,1,5][id&3]));
    $('commit').disabled=!moved; on('commit',decipher);
    if(click!==undefined)sound((noise,tone)=>{noise(0,.025,'highpass',3600,2600,.3);tone(.004,.04,'square',1500,900,.05);noise(.05,.03,'lowpass',1200,500,.35);});
  },
  // 정한 열쇠로 한 글자씩 풀어 찍습니다
  play(ok,text,done){
    const cells=[...$('ci-tape').children], step=52; tell('정한 칸수로 전문을 풀어 찍습니다');
    sound((noise,tone)=>{cells.forEach((_,i)=>secret[i]!==' '&&(noise(.3+i*step/1000,.022,'highpass',2600,1700,.22),tone(.3+i*step/1000,.02,'square',900,600,.03)));const end=.5+cells.length*step/1000;ok?chime(tone,end):buzz(tone,end);});
    cells.forEach((c,i)=>secret[i]!==' '&&after(300+i*step,()=>{c.querySelector('b').textContent=text[i];c.classList.add(ok?'is-out':'is-bad');}));
    after(450+cells.length*step,()=>tell(ok?'읽을 수 있는 글이 나왔습니다':'아직 뜻이 통하지 않습니다'));
    after(1300+cells.length*step,done);
  },
  retry(){ [...$('ci-tape').children].forEach((c,i)=>{if(secret[i]===' ')return;c.querySelector('b').textContent=secret[i];c.classList.remove('is-bad','is-out');}); stage.querySelectorAll('button').forEach(b=>b.disabled=false); this.sync(); tell('암호 글자 하나와 원래 글자 하나를 마주 보게 놓고, 다른 글자도 맞는지 보세요'); },
};
