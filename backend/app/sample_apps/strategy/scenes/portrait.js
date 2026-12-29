// 초상화의 방: 오래된 저택의 벽. 남자는 네모 액자, 여자는 둥근 액자에 옆얼굴을 오려 붙인 초상화가 걸려 있고, 금빛 줄이 부부와 자녀를 잇습니다(가계도). 명패를 채우면 그림 위의 등이 켜지고, 틀린 그림은 기울어집니다.
css(`
:root{--bg:#090704;--light:#5b4a1e;--lx:30%;--ly:30%;--key:#e8c877;--strip:#151007;--go:#8f1f2b;--go-ink:#fff4dc;--pick:#e8c877;--pick-ink:#1b1405}
/* 무늬 벽지와 짙은 나무 벽널 */
.pt-wall{position:absolute;left:-50vw;right:-50vw;top:-60vh;bottom:calc(var(--u)*-1.6);z-index:-3;background:radial-gradient(ellipse 44vw 40vh at 34% 74%,#ffe2952e,#0000),url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='128'%3E%3Cg fill='none' stroke='%23c9a24b' stroke-opacity='.17' stroke-width='2.500'%3E%3Cpath d='M48 6c16 14 16 30 0 44-16-14-16-30 0-44zM48 20v24M48 50c-22-4-32 8-28 24 14 0 24-8 28-24zM48 50c22-4 32 8 28 24-14 0-24-8-28-24zM48 52v26M0 70c16 14 16 30 0 44M96 70c-16 14-16 30 0 44M0 114c22-4 32 8 28 24M96 114c-22-4-32 8-28 24M0 -14c14 0 24 8 28 24M96 -14c-14 0-24 8-28 24'/%3E%3C/g%3E%3C/svg%3E") 0 0/calc(var(--u)*7.2) calc(var(--u)*9.6),#2c2812}
.pt-hang{position:absolute;left:0;top:0;width:calc(var(--u)*62);height:100%}.pt-lines{position:absolute;left:0;top:0;width:calc(var(--u)*62);height:calc(var(--u)*37)}.pt-lines svg{width:100%;height:100%}.pt-lines path{fill:none;stroke:#d9b564;stroke-width:.32;stroke-linejoin:round}
/* 초상화 한 점: 등, 액자, 이름 */
.pt-who{position:absolute;width:calc(var(--u)*var(--w));margin-left:calc(var(--u)*var(--w)/-2);transform-origin:50% 0;transition:transform .5s cubic-bezier(.3,1.6,.5,1)}
.pt-pic{position:relative;height:calc(var(--u)*var(--h));border:calc(var(--u)*.75) solid;border-color:#f0d68c #a67c33 #7a5820 #cfa452;background:radial-gradient(ellipse 80% 70% at 50% 34%,#f6ecd2,#cdb98c);box-shadow:0 calc(var(--u)*.7) calc(var(--u)*1.4) #000c,inset 0 0 calc(var(--u)*.6) #0009;overflow:hidden}
.is-f .pt-pic{border-radius:50%}.pt-pic svg{width:100%;height:100%}.pt-who::before{content:"";position:absolute;left:50%;top:calc(var(--u)*-1);width:calc(var(--u)*4);height:calc(var(--u)*.7);translate:-50% 0;border-radius:calc(var(--u)*.35);background:linear-gradient(#8d6b2e,#4a3411)}
.pt-who.is-lit::before{background:linear-gradient(#ffe9b0,#d9a640)}.pt-who.is-lit .pt-pic{box-shadow:0 0 calc(var(--u)*3) #ffdf8f80,0 calc(var(--u)*.7) calc(var(--u)*1.4) #000c}
.pt-who.is-off{transform:rotate(8deg)}
.pt-tag{display:flex;align-items:center;justify-content:center;gap:.45em;width:max-content;margin-top:calc(var(--u)*.45);padding:0 .5em;height:calc(var(--u)*2.5);background:#120e05e6;font-size:calc(var(--u)*1.7);font-weight:700;white-space:nowrap;color:#f3e6c4}.pt-who{display:grid;grid-template-columns:100%;justify-items:center}.pt-pic{width:100%}
.pt-tag b{font:600 1.1em/1 var(--math);color:var(--key)}.pt-no{display:inline-grid;place-items:center;width:1.45em;height:1.45em;border-radius:50%;font:800 .88em/1 var(--sign);color:#fff4dc;background:#8f1f2b}
/* 오른쪽: 붉은 벨벳을 깐 명패 상자 */
.pt-box{position:absolute;left:calc(var(--u)*65);right:-50vw;top:calc(var(--u)*-2);bottom:calc(var(--u)*-1.6);z-index:-1;border-left:calc(var(--u)*.9) solid #4a2d12;background:linear-gradient(90deg,#0008,#0000 14%),linear-gradient(#5a1220,#320a12)}
.pt-asks{position:absolute;left:calc(var(--u)*68.4);right:0;top:0;bottom:0;display:grid;grid-auto-rows:minmax(0,1fr);gap:calc(var(--u)*.6)}
.pt-ask{display:grid;align-content:center;gap:calc(var(--u)*.8)}.pt-ask p{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:.5em;font-size:calc(var(--u)*1.8);line-height:1.3;font-weight:700;color:#ffeccb;text-wrap:balance}
.pt-ask div{display:flex;gap:calc(var(--u)*.6)}
.pt-ask button{flex:1;min-width:0;min-height:0;height:calc(var(--u)*4.8);padding:0 .1em;border:0;border-radius:calc(var(--u)*.3);font:600 calc(var(--u)*2.4)/1.1 var(--math);color:#241a0a;background:linear-gradient(#fffaf0,#e3d6b8);box-shadow:0 calc(var(--u)*.3) calc(var(--u)*.6) #0009,inset 0 0 0 calc(var(--u)*.14) #fff,inset 0 0 0 calc(var(--u)*.26) #6d5a35}.pt-ask button.is-ko{font:700 calc(var(--u)*1.7)/1.2 var(--sans);letter-spacing:-.03em}
.pt-ask button:hover:not(:disabled){background:#fffdf7}.pt-ask button.active,.pt-ask button.active:hover:not(:disabled){color:#1b1405;background:linear-gradient(#ffe7a3,#e5b84f);box-shadow:0 0 0 calc(var(--u)*.25) #ffe7a3,0 calc(var(--u)*.4) calc(var(--u)*1) #000}
.pt-ask button.is-true{outline:calc(var(--u)*.35) solid #5fdc9b}.pt-ask sup{font-size:.62em;line-height:0}
@media(max-width:700px){#stage .play :is(.pt-wall,.pt-box){display:none}#stage .play .pt-hang{height:calc(var(--u)*39);width:calc(var(--u)*62);margin:14px auto 16px;--u:calc((100vw - 28px)/62)}.pt-tag{font-size:14px;height:22px;gap:4px;padding:0 5px}.pt-no{font-size:13px}
.pt-ask{gap:8px;padding:8px 0;border-top:1px solid #ffffff2e}.pt-ask p{font-size:18px}.pt-ask div{gap:7px}.pt-ask button{height:54px;font-size:20px;border-radius:4px}.pt-ask button.is-ko{font-size:16px}}
`);
// 옆얼굴을 검은 종이로 오린 초상화(실루엣). 머리카락만 색이 다릅니다
const ptFace=(sex,silver)=>{
  const ink='#1a1410', hair=silver?'#c9ced4':'#1a1410', strand=silver?'#8b939c':'#5a4636', lace='#f6ecd2';
  return art(100,120,sex==='m'
    ?`<path d="M38 88L37 70C29 62 27 52 28 42 29 26 40 17 53 17 63 17 69 23 70 31 70.500 36 70 39 71 42L77.500 53C78.500 55 76 56 73.500 56L74 59.500C76 60.500 76 62 74 63 76 65 75 67.500 73 68 74 74 70 77 63 76 59 76 57.500 78 57.500 81L59 89C74 92 89 100 93 122H7C11 100 26 93 38 88Z" fill="${ink}"/><path d="M27 46C24 27 36 12 54 12 65 11 74 18 72 30 64 27 60 31 58 36 57 41 55 44 52 45 52 51 50 55 46 56 43 60 42 66 38 73 30 66 27 56 27 46Z" fill="${hair}"/><path d="M31 44C31 30 41 20 56 18M35 54C35 38 44 28 60 24M39 64C40 48 46 38 55 33" fill="none" stroke="${strand}" stroke-width="1.600" stroke-linecap="round"/><path d="M40 84L60 82 64 96 56 104 47 98Z" fill="${lace}"/><path d="M56 104L52 122M56 104L66 122" stroke="${lace}" stroke-width="1.800"/>`
    :`<path d="M41 90L40 70C32 62 30 52 31 42 32 26 42 18 54 18 63 18 69 24 69 32 69.500 37 69 40 70 43L75.500 53C76.500 55 74 56 72 56L72.500 59C74.500 60 74.500 62 72.500 63 74.500 64.500 73.500 67 71.500 67.500 72 73 68.500 76 62 75 58.500 75 57 77 56.500 80L57 91C70 94 84 102 88 122H14C17 102 30 95 41 90Z" fill="${ink}"/><path d="M29 44C26 26 38 11 55 12 66 12 73 20 70 32 63 28 57 32 55 40 53 50 47 58 40 64 36 67 32 65 30 61Z" fill="${hair}"/><ellipse cx="22" cy="50" rx="12.500" ry="14" fill="${hair}"/><path d="M33 46C33 32 42 21 58 18M34 56C38 42 46 32 62 25M14 46C18 40 26 40 31 46M13 54C18 49 26 49 31 55" fill="none" stroke="${strand}" stroke-width="1.600" stroke-linecap="round"/><path d="M36 92Q48 104 62 92Q60 106 48 107 37 106 36 92Z" fill="${lace}"/><circle cx="49" cy="111" r="2.600" fill="#c9a24b"/>`);
};
const ptSup=text=>text.replace(/ᴬ/g,'<sup>A</sup>').replace(/ᵃ/g,'<sup>a</sup>');
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.pt-who','<mark>네모</mark> 액자는 남자, <mark>둥근</mark> 액자는 여자입니다. 금빛 줄이 부부와 자녀를 잇습니다'],
    ['.pt-who.is-asked .pt-pic','머리색만 보고 <mark>유전자</mark>를 추리합니다. 번호가 붙은 그림의 명패가 비어 있습니다'],
    ['.pt-asks','알맞은 <mark>명패 세 개</mark>를 고르세요. 열성인 사람부터 정하면 쉽습니다'],
  ],
  mat:'paper',
  prop:()=>art(280,190,'<rect width="280" height="190" fill="#2c2812"/>'+[['m',0,18],['f',1,154]].map(([sex,silver,x])=>`<g transform="translate(${x} 18)"><rect width="108" height="130" rx="${sex==='f'?54:2}" fill="#cfa452"/><rect x="8" y="8" width="92" height="114" rx="${sex==='f'?46:0}" fill="#efe2c2"/><svg x="8" y="8" width="92" height="114" viewBox="0 0 100 120" preserveAspectRatio="xMidYMid slice" style="border-radius:${sex==='f'?'46px':0}">${ptFace(sex,silver)}</svg></g>`).join('')+'<path d="M126 83h28M140 83v96" stroke="#d9b564" stroke-width="5"/><rect x="112" y="150" width="56" height="28" rx="3" fill="#fffaf0" stroke="#6d5a35" stroke-width="3"/><text x="140" y="171" text-anchor="middle" font-size="20" font-weight="800" fill="#8f1f2b">?</text>'),
  view(){
    const gens=Math.max(...room.people.map(p=>p.gen))+1, h=gens>2?8:12.200, w=gens>2?6.900:10.400, row=gens>2?12.600:18.800, top=1.200, X=p=>1+p.x*60, mid=p=>top+p.gen*row+h/2;
    const pairs=[...new Set(room.people.filter(p=>p.dad>=0).map(p=>p.dad+','+p.mom))].map(k=>k.split(',').map(Number));
    const lines=pairs.map(([d,m])=>{const a=room.people[d],b=room.people[m],kids=room.people.filter(p=>p.dad===d&&p.mom===m),cx=(X(a)+X(b))/2,y=mid(a),bar=top+(a.gen+1)*row-(gens>2?1.300:2),xs=[cx,...kids.map(X)];
      return `M${X(a)} ${y}H${X(b)}M${cx} ${y}V${bar}M${Math.min(...xs)} ${bar}H${Math.max(...xs)}`+kids.map(k=>`M${X(k)} ${bar}V${mid(k)}`).join('');}).join('');
    const told=room.told, asked=i=>room.ask.findIndex(q=>q.of===i);
    return playfield('pt',{ask:told==='R'?'<mark>은발은 열성</mark>입니다. 빈 명패 세 개를 채우세요':told==='D'?'<mark>은발은 우성</mark>입니다. 빈 명패 세 개를 채우세요':told==='X'?'은발은 <mark>X 염색체</mark>에 있는 열성 형질입니다. 명패를 채우세요':'은발이 어떻게 유전되는지 밝히고 명패를 채우세요',go:goButton('명패 새기기','commit','명패 세 개를 골라 주세요'),
      tip:told==='X'?'A는 우성, a는 열성 유전자입니다. 남자는 X 염색체가 하나뿐입니다':round?'머리색은 한 쌍의 유전자로 정해진다고 약속합니다. A는 우성, a는 열성입니다':'A는 우성, a는 열성 유전자입니다. 유전자는 부모에게서 하나씩 받습니다'},
      `<div class="pt-wall" aria-hidden="true"></div><div class="pt-box" aria-hidden="true"></div>
      <div class="pt-hang"><div class="pt-lines" aria-hidden="true">${art(62,37,`<path d="${lines}" transform="translate(.15 .25)" style="stroke:#0009"/><path d="${lines}"/>`)}</div>
      ${room.people.map((p,i)=>`<div class="pt-who is-${p.sex}${asked(i)<0?'':' is-asked'}" id="pt-w${i}" style="--w:${w};--h:${h};left:calc(var(--u)*${X(p)});top:calc(var(--u)*${top+p.gen*row})" role="img" aria-label="${p.name}, ${p.sex==='m'?'남자':'여자'}, ${p.silver?'은발':'흑발'}"><div class="pt-pic">${ptFace(p.sex,p.silver)}</div><div class="pt-tag">${asked(i)<0?'':`<span class="pt-no">${asked(i)+1}</span>`}${p.name}${asked(i)<0?'':`<b id="pt-v${asked(i)}">?</b>`}</div></div>`).join('')}</div>
      <div class="pt-asks">${room.ask.map((q,k)=>`<div class="pt-ask" role="group" aria-label="${askText(room,q)}"><p><span class="pt-no">${k+1}</span>${askText(room,q)}</p><div>${optionsOf(room,q).map((v,n)=>{const t=showOption(room,q,v);return `<button data-plate="${k*10+n}" class="${/[가-힣]/.test(t)?'is-ko':''}" aria-pressed="false">${ptSup(t).replace('염색체 ','염색체<br>')}</button>`;}).join('')}</div></div>`).join('')}</div>`);
  },
  value:id=>{const k=Math.floor(id/10);return [k,optionsOf(room,room.ask[k])[id%10]];},
  sync(click){
    stage.querySelectorAll('[data-plate]').forEach(b=>{const [k,v]=this.value(Number(b.dataset.plate)),on=plates[k]===v;b.classList.toggle('active',on);b.setAttribute('aria-pressed',on);});
    room.ask.forEach((q,k)=>{if($('pt-v'+k))$('pt-v'+k).innerHTML=plates[k]?plates[k]===EITHER?'A?':ptSup(showOption(room,q,plates[k])):'?';});
    bind('plate',id=>{const [k,v]=this.value(id);plates[k]=plates[k]===v?'':v;this.sync(true);});
    $('commit').disabled=plates.some(v=>!v); on('commit',engrave);
    if(click)sound((noise,tone)=>{noise(0,.03,'highpass',3400,2600,.16);tone(0,.12,'sine',1320,1240,.1);});
  },
  // 등이 하나씩 켜집니다. 맞은 그림은 밝아지고, 틀린 그림은 못이 빠져 기울어집니다
  play(ok,last,done){
    const show=k=>last||ok.every(Boolean)?stage.querySelectorAll('.pt-ask')[k]:null;
    tell('초상화 위의 등이 하나씩 켜집니다');
    sound((noise,tone)=>{ok.forEach((yes,k)=>{const t=.45+k*.7;yes?tone(t,.5,'sine',880+k*110,880+k*110,.2):(noise(t,.18,'lowpass',800,140,.5),tone(t,.25,'sine',120,60,.4));});ok.every(Boolean)?chime(tone,2.5):buzz(tone,2.5);});
    // 어느 명패가 틀렸는지는 마지막에만 보여 줍니다. 기회가 남았으면 개수만 알려 줍니다
    if(!last&&!ok.every(Boolean))return after(1500,done);
    ok.forEach((yes,k)=>after(400+k*700,()=>{
      const q=room.ask[k]; if('of' in q)$('pt-w'+q.of).classList.add(yes?'is-lit':'is-off');
      if($('pt-v'+k))$('pt-v'+k).innerHTML=answers[k]===EITHER?'A?':ptSup(showOption(room,q,answers[k]));
      [...show(k).querySelectorAll('[data-plate]')].find(b=>this.value(Number(b.dataset.plate))[1]===answers[k]).classList.add('is-true');
    }));
    after(2700,done);
  },
  retry(){ stage.querySelectorAll('button').forEach(b=>b.disabled=false); this.sync(); tell('열성인 사람의 유전자형은 aa 하나뿐입니다. 그 사람의 부모와 자녀부터 살펴보세요'); },
};
