// 새벽 배달 로봇: 해 뜨기 전 동네를 내려다본 관제 화면입니다. 네거리마다 지나는 데 걸리는 시간이 켜져 있고, 누른 순서대로 길 안내 선이 이어집니다. 배달을 마치면 해가 뜹니다.
css(`
:root{--bg:#060a15;--light:#1c2f5c;--lx:36%;--ly:50%;--key:#54e0b4;--go:#54e0b4;--go-ink:#04241a;--pick:#54e0b4;--pick-ink:#04241a;--strip:#0a1020}
body.is-morning{--light:#7d4a38}
/* 해 뜨기 전 동네를 내려다본 관제 화면 */
body:has(.play) header{right:auto;width:calc((100vw - var(--u)*100)/2 + var(--u)*74);background:#070c18}#turn{margin-left:auto}@media(min-width:701px){body:has(.play) header{padding-right:calc(var(--u)*2)!important}}
.ask{z-index:3;width:calc((100vw - var(--u)*100)/2 + var(--u)*74);max-width:none;justify-self:start;margin:0;padding:0 0 calc(var(--u)*.7) calc((100vw - var(--u)*100)/2);background:#070c18;border-bottom:calc(var(--u)*.16) solid #2f446f}
.tip{justify-self:start;max-width:calc(var(--u)*66);padding:.35em .8em;background:#070c18f2}#stage:not(:has(.outcome)) .dock{z-index:13}
.rb-city>svg{position:relative;z-index:-2;transition:filter 1.2s}.is-morning .rb-city>svg{filter:brightness(1.5) saturate(.9)}.rb-city{position:absolute;left:0;top:0;width:calc(var(--u)*70);height:calc(var(--u)*37)}
.rb-node{position:absolute;left:calc(var(--x)*var(--u));top:calc(var(--y)*var(--u));display:grid;place-items:center;width:calc(var(--u)*7.4);height:calc(var(--u)*7.4);transform:translate(-50%,-50%)}
button.rb-node{padding:.12em 0 0;border:calc(var(--u)*.24) solid #6278a6;border-radius:50%;color:#c3cfea;background:#121c36;font:800 calc(var(--u)*3.9)/1 var(--sign)}
button.rb-node:hover:not(:disabled){background:#24345c}
button.rb-node:not(:disabled){color:#fff;background:#1a2a4d;border-color:#ffd27a;}
button.rb-node.active,button.rb-node.active:hover:not(:disabled){color:#04241a;background:var(--key);border-color:#d8fff0;}
.rb-node small{display:none}
.rb-pin{position:absolute;bottom:calc(100% - var(--u)*.2);padding:.1em .5em;color:#241604;background:#ffd27a;font:700 calc(var(--u)*1.9)/1.4 var(--sans);white-space:nowrap}
.rb-start{width:calc(var(--u)*4);height:calc(var(--u)*4);border-radius:50%;background:#ffd27a}
.rb-work{width:calc(var(--u)*7.6);height:calc(var(--u)*5);background:repeating-linear-gradient(-45deg,#ffbf2e 0 calc(var(--u)*1),#14140f calc(var(--u)*1) calc(var(--u)*2));box-shadow:0 0 calc(var(--u)*2) #ff9a2b66}
.rb-work span{position:absolute;left:50%;top:100%;transform:translateX(-50%);padding:0 .4em;font:700 calc(var(--u)*1.7)/1.5 var(--sans);white-space:nowrap;background:#070c18}
.rb-bot{position:absolute;left:calc(var(--x)*var(--u));top:calc(var(--y)*var(--u));width:calc(var(--u)*5.4);transform:translate(-50%,-50%);pointer-events:none;z-index:4;filter:drop-shadow(0 0 6px #ff9a4a)}.is-driving .rb-bot{transition:left .33s linear,top .33s linear}
.rb-side{position:absolute;left:calc(var(--u)*74);right:calc((100vw - var(--u)*100)/-2);top:-60vh;bottom:-60vh;z-index:-1;background:linear-gradient(90deg,#0c1428,#070b17);border-left:calc(var(--u)*.16) solid #2f446f}
.rb-read{position:absolute;left:calc(var(--u)*78);right:0;top:calc(var(--u)*2);color:#fff}
.rb-read p{font-size:calc(var(--u)*2);color:var(--sub)}.rb-read p b{font-size:1.2em;color:#fff}
.rb-sum{padding-top:.08em;font:800 calc(var(--u)*14)/1 var(--sign);letter-spacing:-.04em;color:var(--key);}.rb-sum small{margin-left:.12em;font:700 .3em var(--sans);letter-spacing:0;color:#fff}
.rb-best{margin-top:calc(var(--u)*2);padding-top:calc(var(--u)*1.4);border-top:2px solid var(--key);color:var(--key);font-size:calc(var(--u)*2.4);font-weight:700}.rb-best:empty{display:none}
@media(max-width:700px){body:has(.play) header{width:auto;right:0}.ask{width:100%;padding:8px 14px}.tip{max-width:none;padding:0}#stage .play .rb-side{display:none}#stage .play{margin-top:14px}#stage .play .rb-city{position:relative;left:0;top:0;--u:calc((100vw - 28px)/70);margin-bottom:26px;overflow:clip;overflow-clip-margin:22px}button.rb-node{width:44px;height:44px;font-size:22px}.rb-pin,.rb-work span{font-size:14px}#stage .play .rb-read{display:flex;align-items:center;gap:16px;padding:8px 14px;background:#0c1428}.rb-sum{font-size:40px}.rb-read p{font-size:16px}.rb-best{margin:0;padding:0;border:0;font-size:16px}}
`);
const rbAt=i=>[8.7+17.53*(i%r.cols),6+12.4*Math.floor(i/r.cols)];
const rbLine=(path,color,width,dash='')=>`<path d="M${[r.start,...path].map(i=>rbAt(i).join(' ')).join('L')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${dash}"/>`;
// 길 사이의 동네: 건물, 공원, 냇물. 화면 밖까지 이어집니다
function rbTown(){
  const rows=Math.ceil(r.options.length/r.cols), X=k=>8.7+17.53*k, Y=k=>6+12.4*k, out=[];
  for(let a=-2;a<=r.cols;a++)for(let b=-3;b<=rows+1;b++){
    const x=X(a)+2.4,y=Y(b)+2.4,w=17.53-4.8,h=12.4-4.8,n=(a+3)*7+b*13+80,k=scatter(n);
    if(k<.2)out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#0e2a26"/>${[0,1,2,3,4].map(t=>`<circle cx="${x+1.6+scatter(n+t)*(w-3.2)}" cy="${y+1.4+scatter(n+t+40)*(h-2.8)}" r="1.1" fill="#1d5545"/>`).join('')}`);
    else{
      // 지붕 둘과, 아직 불이 켜진 창 몇 개
      const c=.34+scatter(n+5)*.3, tall=h*(.55+.45*scatter(n+6));
      out.push(`<rect x="${x}" y="${y}" width="${(w*c-.4).toFixed(1)}" height="${tall.toFixed(1)}" fill="#182544" stroke="#263762" stroke-width=".18"/><rect x="${(x+w*c+.4).toFixed(1)}" y="${(y+h*.4*scatter(n+7)).toFixed(1)}" width="${(w*(1-c)-.4).toFixed(1)}" height="${(h*.6).toFixed(1)}" fill="${k>.75?'#221f3d':'#131d38'}" stroke="#263762" stroke-width=".18"/>`);
      for(let t=0;t<4;t++)if(scatter(n+t+11)>.42)out.push(`<rect x="${(x+.7+(t%2)*(w*c+.5)+scatter(n+t+21)*2.4).toFixed(1)}" y="${(y+h*.18+1+Math.floor(t/2)*1.7).toFixed(1)}" width=".8" height=".8" fill="#ffd27a" opacity="${(.5+scatter(n+t+31)*.5).toFixed(2)}"/>`);
    }
  }
  const roads=[...Array.from({length:r.cols+4},(_,a)=>`M${X(a-2)} -60V100`),...Array.from({length:rows+5},(_,b)=>`M-60 ${Y(b-3)}H${74.4}`)].join('');
  return `<g>${out.join('')}</g><path d="M-60 ${Y(rows)-1}C0 ${Y(rows)-6} 30 ${Y(rows)+2} 90 ${Y(rows)-3}" stroke="#12467a" stroke-width="3.4" fill="none"/><path d="${roads}" stroke="#2c3a5f" stroke-width="3.4" fill="none"/><path d="${roads}" stroke="#ffd98a" stroke-opacity=".5" stroke-width=".34" stroke-dasharray=".01 2.6" stroke-linecap="round" fill="none"/>`;
}
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.rb-city','로봇이 <mark>출발</mark>에서 <mark>집</mark>까지 갑니다. 동그라미 속 수는 그곳을 지나는 데 걸리는 분입니다'],
    ['.rb-city','출발 옆 칸부터 <mark>차례로</mark> 눌러 길을 이으세요. 공사 중인 곳은 지날 수 없습니다'],
    ['.rb-read','더한 시간이 <mark>가장 짧은 길</mark>이면 10점입니다. 최대 일곱 칸까지 갈 수 있습니다'],
  ],
  mat:'screen',
  prop:()=>art(240,190,'<ellipse cx="120" cy="176" rx="86" ry="11" fill="#000" opacity=".5"/><g transform="translate(58 10)"><path d="M10 134h26v26H10zM88 134h26v26H88z" fill="#0a1426" stroke="#3a4f7d" stroke-width="3"/><rect y="34" width="124" height="106" rx="14" fill="#ff7a1a"/><path d="M0 100h124v26a14 14 0 0 1-14 14H14a14 14 0 0 1-14-14z" fill="#c2500a"/><rect x="16" y="50" width="92" height="34" rx="17" fill="#0a1426"/><circle cx="42" cy="67" r="8" fill="#54e0b4"/><circle cx="82" cy="67" r="8" fill="#54e0b4"/><path d="M22 0h80v34H22z" fill="#f4e4c1"/><path d="M62 0v34M22 17h80" stroke="#c79a52" stroke-width="5"/></g>'),
  view(){
    document.body.classList.remove('is-morning');
    const [x,y]=rbAt(r.start);
    return playfield('rb',{ask:'집까지 <mark>가장 빨리</mark> 가는 길을 이으세요',go:goButton('배달 출발','commit','집까지 길을 이어 주세요')},`<div class="rb-city keep" role="group" aria-label="동네 지도">
      ${art(70,37,rbTown()+'<g class="rb-road"></g>')}${r.options.map((v,i)=>{
      const [x,y]=rbAt(i), pos=`style="--x:${x};--y:${y}"`;
      if(i===r.start)return `<div class="rb-node" ${pos}><i class="rb-start"></i><span class="rb-pin">출발</span></div>`;
      if(v===null)return `<div class="rb-node" ${pos}><div class="rb-work"></div><div class="rb-work" style="height:0;background:none"><span>공사 중</span></div></div>`;
      return `<button class="rb-node" ${pos} data-pick="${i}">${v}${i===r.goal?'<span class="rb-pin">집</span>':''}</button>`;}).join('')}
      <div class="rb-bot" style="--x:${x};--y:${y}">${art(54,54,'<path d="M6 12h6v12H6zM42 12h6v12h-6zM6 31h6v12H6zM42 31h6v12h-6z" fill="#14213a"/><rect x="11" y="7" width="32" height="40" rx="6" fill="#ff7a1a"/><rect x="16" y="22" width="22" height="20" fill="#fff"/><path d="M27 22v20M16 32h22" stroke="#ff7a1a" stroke-width="2"/><rect x="16" y="11" width="22" height="6" rx="3" fill="#0a1426"/><circle cx="22" cy="14" r="1.800" fill="#54e0b4"/><circle cx="32" cy="14" r="1.800" fill="#54e0b4"/>')}</div></div>
      <div class="rb-side" aria-hidden="true"></div><div class="rb-read"><p>걸리는 시간</p><div class="rb-sum"><span id="rb-sum">0</span><small>분</small></div><p id="rb-steps"></p><div class="rb-best"></div></div>`);
  },
  sync(last){
    const at=picks.length?picks[picks.length-1]:r.start;
    stage.querySelectorAll('[data-pick]').forEach(b=>{
      const i=Number(b.dataset.pick), step=picks.indexOf(i)+1;
      b.disabled=!(step||(at!==r.goal&&picks.length<7&&near(at,i)));
      b.setAttribute('aria-label',(i===r.goal?'집, ':'')+r.options[i]+'분'+(step?', '+step+'번째':''));
    });
    stage.querySelector('.rb-road').innerHTML=picks.length?rbLine(picks,'#54e0b455',4.4)+rbLine(picks,'#54e0b4',1.7):'';
    $('rb-sum').textContent=minutes(picks);
    $('rb-steps').innerHTML='일곱 칸 가운데 <b>'+picks.length+'</b>칸 지남';
    tell(at===r.goal?'집까지 이었습니다. 더 빠른 길은 없을까요?':picks.length===7?'일곱 칸을 다 썼습니다. 지나온 칸을 누르면 거기부터 지워집니다':picks.length?'노란 테두리 칸을 이어 누르세요. 지나온 칸을 누르면 지워집니다':'동그라미 속 수는 그 네거리를 지나는 데 걸리는 분입니다. 출발 옆 칸부터 누르세요');
    if(last!==undefined)sound((noise,tone)=>tone(0,.12,'sine',has(last)?420+picks.length*70:300,has(last)?480+picks.length*70:220,.16));
  },
  play(gain,done){
    const rb=stage.querySelector('.rb'), bot=stage.querySelector('.rb-bot'), step=330, end=picks.length*step+250;
    rb.classList.add('is-driving');tell('배달 중');
    sound((noise,tone)=>{noise(0,end/1000,'lowpass',260,380,.22);picks.forEach((_,k)=>tone((k+1)*step/1000,.07,'square',760+k*60,760+k*60,.05));gain>=10?chime(tone,end/1000+.1):tone(end/1000+.1,.45,'sine',523,494,.16);});
    picks.forEach((i,k)=>after(200+k*step,()=>{const [x,y]=rbAt(i);bot.style.setProperty('--x',x);bot.style.setProperty('--y',y);}));
    after(end+120,()=>{
      rb.classList.remove('is-driving');document.body.classList.add('is-morning');
      const best=minutes(r.answer);
      if(gain<10)stage.querySelector('.rb-road').insertAdjacentHTML('beforeend',rbLine(r.answer,'#ffffff',1.5,'2.4 2'));
      stage.querySelector('.rb-best').textContent=gain>=10?'가장 빠른 길입니다':'흰 점선 길은 '+best+'분';
      tell(gain>=10?'해가 떴습니다. 배달을 마쳤습니다':'흰 점선이 가장 빠른 길입니다');
    });
    after(end+1000,done);
  },
};
