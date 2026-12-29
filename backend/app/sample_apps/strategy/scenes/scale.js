// 양팔저울 탈출: 불 꺼진 실험실의 놋쇠 양팔저울. 화면을 가로지르는 대의 양쪽 접시에 상자와 추가 놓이고, 양쪽에서 똑같이 덜고 나누면 식도 한 줄씩 짧아집니다.
css(`
:root{--bg:#08060f;--light:#4a3a82;--lx:32%;--ly:46%;--key:#ffc65c;--field:#120d22;--strip:#120d22;--go:#ffc65c;--go-ink:#231300;--pick:#ffc65c}
/* 달빛이 드는 실험실의 놋쇠 양팔저울 */
.sc-eq{position:absolute;left:0;top:calc(var(--u)*-1.6);width:calc(var(--u)*62);display:grid;grid-template-columns:1fr calc(var(--u)*6) 1fr;align-items:baseline;text-align:center;font:600 calc(var(--u)*4.6)/1.3 var(--math)}.sc-eq em,.sc-log em{font-style:italic;color:var(--key)}.sc-eq i{font-style:normal}
.sc-rig{--brass:linear-gradient(#fff0bf,#dba64a 32%,#8a5a1c 72%,#4b2c08);position:absolute;left:0;top:calc(var(--u)*6);width:calc(var(--u)*62);height:calc(var(--u)*24)}
.sc-post{position:absolute;left:calc(var(--u)*31);top:calc(var(--u)*17.4);width:calc(var(--u)*1.8);height:calc(var(--u)*7);margin-left:calc(var(--u)*-.9);background:linear-gradient(90deg,#5b380d,#f3cf86 38%,#b57a2b 62%,#4b2c08)}.sc-post::after{content:"";position:absolute;left:50%;top:100%;width:calc(var(--u)*18);height:calc(var(--u)*1.3);transform:translateX(-50%);background:var(--brass);box-shadow:0 calc(var(--u)*.8) calc(var(--u)*1.4) #000}.sc-post::before{content:"";position:absolute;left:50%;top:calc(var(--u)*-1.3);width:calc(var(--u)*2.8);height:calc(var(--u)*2.8);transform:translateX(-50%);border-radius:50%;background:radial-gradient(circle at 36% 30%,#fff6d8,#dba64a 50%,#5b380d);z-index:1}
.sc-beam{position:absolute;left:calc(var(--u)*13);top:calc(var(--u)*17);width:calc(var(--u)*36);height:calc(var(--u)*1.2);background:var(--brass);transform:rotate(var(--tilt,0deg));transition:transform .6s cubic-bezier(.3,1.3,.5,1)}
.sc-side{position:absolute;top:0;width:calc(var(--u)*27);height:calc(var(--u)*17);transform:translateY(calc(var(--drop,0)*var(--u)));transition:transform .6s cubic-bezier(.3,1.3,.5,1)}.sc-side.is-l{left:0}.sc-side.is-r{right:0}
.sc-pan{position:absolute;left:0;right:0;bottom:calc(var(--u)*-.1);height:calc(var(--u)*2.4);background:linear-gradient(90deg,#0006,#0000 30% 70%,#0007),var(--brass);clip-path:polygon(0 0,100% 0,88% 100%,12% 100%)}
.sc-load{position:absolute;left:calc(var(--u)*.8);right:calc(var(--u)*.8);bottom:calc(var(--u)*2.3);display:flex;flex-wrap:wrap-reverse;justify-content:center;align-items:flex-start;gap:calc(var(--u)*.35)}
.sc-box{display:grid;place-items:center;width:calc(var(--u)*5.8);height:calc(var(--u)*5.8);color:#fff;background:linear-gradient(145deg,#d8622c,#a03d10 55%,#6e2506);box-shadow:inset 0 0 0 calc(var(--u)*.22) #f4a26a66,0 calc(var(--u)*.2) calc(var(--u)*.6) #0009;font:italic 600 calc(var(--u)*4.2)/1 var(--math)}.sc-box.is-open{padding-top:.1em;font:800 calc(var(--u)*3.2)/1 var(--sign);color:#231300;background:linear-gradient(145deg,#ffe29a,#f5b53a)}
.sc-w{display:grid;place-items:center;padding-top:.24em;color:#16181c;background:linear-gradient(100deg,#7c868f,#f2f5f7 34%,#aab3bb 58%,#565e66);font:800 calc(var(--u)*1.9)/1 var(--sign);clip-path:polygon(32% 0,68% 0,68% 14%,84% 14%,100% 100%,0 100%,16% 14%,32% 14%)}.sc-w.is-1{width:calc(var(--u)*2.9);height:calc(var(--u)*3.4)}.sc-w.is-5{width:calc(var(--u)*4);height:calc(var(--u)*4.7);font-size:calc(var(--u)*2.4)}.sc-w.is-10{width:calc(var(--u)*5);height:calc(var(--u)*6);font-size:calc(var(--u)*2.8)}
.sc-balloon{position:relative;display:grid;place-items:center;width:calc(var(--u)*3.6);height:calc(var(--u)*4.4);margin-bottom:calc(var(--u)*2.6);border-radius:50% 50% 48% 48%;color:#fff;background:radial-gradient(circle at 34% 26%,#ff9d8a,#d8301c 46%,#7c1206);font:800 calc(var(--u)*1.9)/1 var(--sign)}.sc-balloon::after{content:"";position:absolute;left:50%;top:100%;width:1px;height:calc(var(--u)*2.6);background:#ffffffa6}
.sc-empty{font-size:calc(var(--u)*1.8);color:var(--sub)}
.sc-ops{position:absolute;left:0;top:calc(var(--u)*31.8);width:calc(var(--u)*62);height:calc(var(--u)*5);display:flex;align-items:stretch}.sc-ops button{flex:1 1 auto;min-height:44px;margin-right:-1px;padding:0 .5em;font-size:calc(var(--u)*1.6);font-weight:700;background:#0d0919}.sc-ops button:hover:not(:disabled){background:#2b2150}
.sc-num{display:flex;align-items:center;flex:0 0 calc(var(--u)*13);margin-right:-1px;border:1px solid var(--line);background:#0d0919}.sc-num button{border:0;margin:0;flex:1;height:100%;font-size:calc(var(--u)*2.4)}.sc-num output{width:calc(var(--u)*4);padding-top:.1em;text-align:center;font:800 calc(var(--u)*2.7)/1 var(--sign);color:var(--key)}
.sc-paper{position:absolute;left:calc(var(--u)*66);right:calc((100vw - var(--u)*100)/-2);top:-60vh;bottom:-60vh;z-index:-1;background:linear-gradient(90deg,#171029,#0a0715);border-left:1px solid #ffffff29}
.sc-log{position:absolute;left:calc(var(--u)*69);right:0;top:calc(var(--u)*-2.4);height:calc(var(--u)*25);display:flex;flex-direction:column}.sc-log strong{font:700 calc(var(--u)*1.9)/1.4 var(--myung);color:var(--sub)}
.sc-log ol{flex:1;overflow:auto;margin:calc(var(--u)*.6) 0 0;padding:0;list-style:none}.sc-log li{padding:calc(var(--u)*.5) 0;border-bottom:1px solid #ffffff2e;font:600 calc(var(--u)*2.8)/1.25 var(--math)}.sc-log small{display:block;font:500 calc(var(--u)*1.6)/1.3 var(--sans);color:var(--sub)}
.sc-guess{position:absolute;left:calc(var(--u)*69);right:0;top:calc(var(--u)*25);height:calc(var(--u)*11.6);border-top:2px solid var(--key);padding-top:calc(var(--u)*.8)}.sc-guess strong{font-size:calc(var(--u)*1.9)}.sc-dial{display:grid;grid-template-columns:calc(var(--u)*7) 1fr calc(var(--u)*7);align-items:center;margin-top:calc(var(--u)*.6)}.sc-dial button{height:calc(var(--u)*6);padding:0;font-size:calc(var(--u)*3.4);line-height:1}.sc-dial output{padding-top:.12em;text-align:center;font:800 calc(var(--u)*6)/1 var(--sign);color:var(--key)}
.sc-guess.is-open output{color:var(--ok)}.sc-guess.is-stuck output{color:var(--no)}
@media(min-width:701px){body:has(.play) header{padding-right:calc(100vw - (100vw - var(--u)*100)/2 - var(--u)*63)!important}.dock .tip{max-width:calc(var(--u)*62)}#status{max-width:calc(var(--u)*62)}}
@media(max-width:700px){.sc-eq{font-size:30px;grid-template-columns:1fr 34px 1fr}#stage .play .sc-rig{position:relative;left:0;top:0;--u:calc((100vw - 28px)/62);margin-bottom:26px}#stage .play .sc-ops{display:flex;flex-wrap:wrap;gap:8px}.sc-ops button{font-size:16px;margin:0;min-height:50px}.sc-num{flex:1 1 100%;margin:0}.sc-num button{font-size:24px}.sc-num output{width:70px;font-size:24px}#stage .play .sc-paper{display:none}.sc-log strong,.sc-log small{font-size:16px}.sc-log li{font-size:22px}.sc-guess strong{font-size:18px}.sc-dial{grid-template-columns:64px 1fr 64px}.sc-dial button{height:56px;font-size:28px}.sc-dial output{font-size:40px}}
`);
const scEq=text=>text.replace(/x/g,'<em>x</em>');
// 접시 위 물건: 상자, 추(10·5·1), 음수이면 하나에 1씩 끌어 올리는 풍선
function scLoad(side,open){
  const items=Array.from({length:side.x},()=>`<span class="sc-box${open?' is-open':''}">${open||'x'}</span>`); let n=Math.abs(side.n);
  if(side.n<0) for(let i=0;i<n;i++) items.push('<span class="sc-balloon">−1</span>');
  else for(const w of [10,5,1]) for(;n>=w;n-=w) items.push(`<span class="sc-w is-${w}">${w}</span>`);
  return items.length?items.join(''):'<span class="sc-empty">빈 접시</span>';
}
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.sc-rig','저울이 <mark>평형</mark>입니다. x 상자 하나의 무게를 알아내면 문이 열립니다'],
    ['.sc-ops','<mark>양쪽에서 똑같이</mark> 덜거나 나누어, 한쪽에 x 상자 하나만 남기세요'],
    ['.sc-guess','알아낸 <mark>무게</mark>를 여기에 맞추고 확인하세요'],
  ],
  prop:()=>art(280,170,'<defs><linearGradient id="scb" x2="0" y2="1"><stop stop-color="#fff0bf"/><stop offset=".32" stop-color="#dba64a"/><stop offset="1" stop-color="#5b380d"/></linearGradient><linearGradient id="scx" x2="1" y2="1"><stop stop-color="#d8622c"/><stop offset="1" stop-color="#6e2506"/></linearGradient><linearGradient id="scw"><stop stop-color="#7c868f"/><stop offset=".4" stop-color="#f2f5f7"/><stop offset="1" stop-color="#565e66"/></linearGradient></defs><path d="M10 78H112L100 90H22ZM168 78H270L258 90H180Z" fill="url(#scb)"/><path d="M60 88H220V95H60Z" fill="url(#scb)"/><path d="M135 92H145V158H135ZM88 156H192V165H88Z" fill="url(#scb)"/><circle cx="140" cy="91" r="9" fill="url(#scb)"/><path d="M18 34H60V78H18ZM64 34H106V78H64Z" fill="url(#scx)"/><g style="font:italic 600 32px var(--math)" fill="#fff" text-anchor="middle"><text x="39" y="66">x</text><text x="85" y="66">x</text></g><path d="M208 22H230V30H238L250 78H188L200 30H208Z" fill="url(#scw)"/><text x="219" y="66" text-anchor="middle" style="font:800 27px var(--sign)" fill="#16181c">10</text>'),
  view(){
    return playfield('sc',{ask:'<em style="font:italic 600 1.15em var(--math)">x</em> 상자 하나의 무게를 알아내세요',tip:'추를 덜거나 상자를 빼도, 양쪽에 같은 일을 하면 저울은 기울지 않습니다',go:goButton('식에 넣어 확인하기')},
      `<div class="sc-eq" id="sc-eq" aria-live="polite"></div>
      <div class="sc-rig keep" id="sc-rig"><div class="sc-post"></div><div class="sc-beam"></div>${['l','r'].map(k=>`<div class="sc-side is-${k}" id="sc-${k}"><div class="sc-pan"></div><div class="sc-load"></div></div>`).join('')}</div>
      <div class="sc-ops" role="group" aria-label="양쪽에 똑같이 하기"><div class="sc-num"><button id="sc-less" aria-label="수 줄이기">−</button><output id="sc-n"></output><button id="sc-more" aria-label="수 늘리기">+</button></div>
        <button id="sc-take"></button><button id="sc-add"></button><button id="sc-x">양쪽에서 x 빼기</button>${[2,3,4].map(k=>`<button data-split="${k}" aria-label="양쪽을 ${k}${k===3?'으로':'로'} 나누기">÷ ${k}</button>`).join('')}</div>
      <div class="sc-paper" aria-hidden="true"></div><div class="sc-log"><strong>지금까지 한 일</strong><ol id="sc-log"></ol></div>
      <div class="sc-guess" id="sc-door"><strong>x 상자 하나의 무게는</strong><div class="sc-dial"><button id="sc-down" aria-label="무게 줄이기">−</button><output id="sc-guess"></output><button id="sc-up" aria-label="무게 늘리기">+</button></div></div>`);
  },
  tilt(k){ // k: -1 왼쪽이 무거움 · 0 평형 · 1 오른쪽이 무거움
    $('sc-rig').style.setProperty('--tilt',k*7+'deg'); $('sc-l').style.setProperty('--drop',-k*2.1); $('sc-r').style.setProperty('--drop',k*2.1);
  },
  numbers(){
    $('sc-n').textContent=amount; $('sc-take').textContent='양쪽에서 '+amount+' 덜기'; $('sc-add').textContent='양쪽에 '+amount+' 더하기';
    $('sc-guess').textContent=guess; $('sc-less').disabled=amount===1; $('sc-more').disabled=amount===20; $('sc-down').disabled=guess===1; $('sc-up').disabled=guess===20;
  },
  equal(a,sign,b){ $('sc-eq').innerHTML='<span>'+scEq(String(a))+'</span><i>'+sign+'</i><span>'+scEq(String(b))+'</span>'; },
  sync(kind){
    this.equal(sideText(L),'=',sideText(R));
    $('sc-l').querySelector('.sc-load').innerHTML=scLoad(L); $('sc-r').querySelector('.sc-load').innerHTML=scLoad(R);
    $('sc-log').innerHTML=log.map(l=>`<li>${scEq(l.text)}<small>${l.why}</small></li>`).join(''); const box=$('sc-log'); box.scrollTop=box.scrollHeight;
    tell(L.x+R.x===1?'한쪽에 x 상자가 하나만 남았습니다. 반대쪽 접시를 읽어 보세요':L.x&&R.x?'x 상자가 양쪽에 있습니다. 하나씩 빼면 한쪽으로 모을 수 있습니다':(L.x?L.n:R.n)?'x 상자 옆의 '+((L.x?L.n:R.n)<0?'풍선은 더해서':'추는 덜어서')+' 없앨 수 있습니다':'추가 사라졌습니다. 상자 수만큼 똑같이 나누면 하나의 무게가 나옵니다');
    this.numbers();
    if(!kind){
      on('sc-less',()=>{amount--;this.numbers();}); on('sc-more',()=>{amount++;this.numbers();}); on('sc-down',()=>{guess--;this.numbers();this.tick();}); on('sc-up',()=>{guess++;this.numbers();this.tick();});
      on('sc-take',()=>addBoth(-amount)); on('sc-add',()=>addBoth(amount)); on('sc-x',takeBox); bind('split',divide); on('commit',unlock);
      return;
    }
    sound((noise,tone)=>{noise(0,.07,'bandpass',2400,1400,.3);tone(.02,.14,'triangle',kind==='add'?300:520,kind==='add'?240:430,.22);if(kind==='split')tone(.14,.14,'triangle',640,560,.2);});
  },
  tick(){ sound((noise,tone)=>{noise(0,.03,'highpass',3000,2200,.18);tone(0,.04,'square',900,700,.05);}); },
  // 처음 식에 넣어 확인: 상자를 열어 값을 보여 주고 저울이 기우는지 봅니다
  play(x,ok,last,done){
    const r=rounds[round], a=weigh(r.L,x), b=weigh(r.R,x);
    this.equal(sideText(r.L),'=',sideText(r.R));
    $('sc-l').querySelector('.sc-load').innerHTML=scLoad(r.L); $('sc-r').querySelector('.sc-load').innerHTML=scLoad(r.R);
    tell('처음 저울로 돌아가 상자마다 '+josa(x,'을','를')+' 넣어 봅니다');
    after(600,()=>{$('sc-l').querySelector('.sc-load').innerHTML=scLoad(r.L,x); $('sc-r').querySelector('.sc-load').innerHTML=scLoad(r.R,x);});
    after(1200,()=>{this.equal(a,ok?'=':'≠',b);this.tilt(Math.sign(b-a));$('sc-door').classList.add(ok?'is-open':'is-stuck');tell(ok?'양쪽이 똑같습니다':'저울이 기울었습니다');});
    sound((noise,tone)=>{noise(.6,.12,'bandpass',900,1600,.25);ok?chime(tone,1.3):buzz(tone,1.25);});
    after(2300,done);
  },
  retry(){ $('sc-door').classList.remove('is-stuck'); this.tilt(0); stage.querySelectorAll('button').forEach(b=>b.disabled=false); this.sync(); },
};
