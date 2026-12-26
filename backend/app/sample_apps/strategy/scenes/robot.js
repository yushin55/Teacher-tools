// 새벽 배달 로봇: 해 뜨기 전 동네 지도. 칸을 이어 길을 정하면 로봇이 그 길을 직접 달립니다.
css(`
.rb{grid-template-columns:1fr calc(var(--u)*28.5);gap:calc(var(--u)*2);align-items:stretch}
.rb-map{position:relative;isolation:isolate;display:grid;grid-template-columns:repeat(var(--cols),1fr);border-radius:16px;overflow:hidden;box-shadow:0 0 0 calc(var(--u)*.6) #23305c,0 0 0 calc(var(--u)*.6 + 2px) #7fa9e8}
.rb-cell{position:relative;height:calc(var(--u)*13.4);width:100%;overflow:hidden}
.scene .rb-cell>svg{position:absolute;inset:0;width:100%;height:100%;overflow:hidden}
button.rb-cell,button.rb-cell:hover:not(:disabled),button.rb-cell.active,button.rb-cell:disabled{border:0;border-radius:0;padding:0;min-height:0;box-shadow:none;transform:none;opacity:1;background:#3f6b5c;color:#fff}
.rb-time{position:absolute;z-index:3;left:50%;top:50%;translate:-50% -50%;display:grid;place-items:center;min-width:calc(var(--u)*6.6);padding:.16em .55em;border-radius:99px;font:900 max(17px,calc(var(--u)*2.5))/1.25 Pretendard,system-ui,sans-serif;color:#e8f1ff;background:#16204aee;box-shadow:0 0 0 2px #6f8fd0;transition:.2s}
.rb-time small{font-size:.5em;line-height:1.2;color:#b9cdf5}
.rb-cell:not(:disabled) .rb-time{color:#1b1408;background:#ffe9a8;box-shadow:0 0 0 3px #ffb03c;animation:rb-can 1s ease-in-out infinite alternate}@keyframes rb-can{to{transform:scale(1.07)}}
.rb-cell:not(:disabled) .rb-time small{color:#7a5310}
.rb-cell:not(:disabled):hover .rb-time{transform:scale(1.14)}
.rb-cell.active .rb-time{color:#06281f!important;background:#8dffd8!important;box-shadow:0 0 0 3px #16b98d;animation:none!important}.rb-cell.active .rb-time small{color:#0c6b52}
.rb-step{position:absolute;z-index:3;left:calc(50% - var(--u)*4.6);top:calc(50% - var(--u)*3.4);display:none;box-shadow:0 0 0 2px #06281f;font-style:normal;width:1.7em;line-height:1.7em;border-radius:50%;text-align:center;font-weight:900;font-size:max(16px,calc(var(--u)*1.65));color:#06281f;background:#8dffd8}
.rb-cell.active .rb-step{display:block}
.rb-name{position:absolute;z-index:3;left:50%;bottom:.3em;translate:-50% 0;padding:.08em .8em;border-radius:99px;white-space:nowrap;font-weight:900;font-size:max(16px,calc(var(--u)*1.65));color:#1b1408;background:#ffd02e}
.rb-cell.is-goal{box-shadow:inset 0 0 0 4px #ffd02e!important}
.rb-road{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}
.rb-road path{fill:none;stroke-linecap:round;stroke-linejoin:round}
.rb-bot{position:absolute;z-index:4;left:var(--x);top:var(--y);width:calc(var(--u)*7);translate:-50% -62%;pointer-events:none;transition:left .3s linear,top .3s linear;filter:none}
.rb-map.is-driving .rb-bot{animation:rb-bump .15s linear infinite alternate}@keyframes rb-bump{to{transform:translateY(-3px)}}
.rb-map.is-driving .rb-time,.rb-map.is-over .rb-time{opacity:.72}
.rb-side{display:grid;align-content:start;gap:calc(var(--u)*1.2);padding:calc(var(--u)*1.4);border-radius:16px;background:#121a40;box-shadow:inset 0 0 0 2px #3b4f8f}
.rb-side p{color:#e4ecff;font-size:max(16px,calc(var(--u)*1.65))}
.rb-clock{display:grid;justify-items:center;padding:calc(var(--u)*.9);border-radius:14px;background:#0a1030;box-shadow:inset 0 0 0 3px #3b4f8f;color:#9fb8ee;font-weight:800}
.rb-clock b{font:900 max(38px,calc(var(--u)*6.4))/1.05 Pretendard,system-ui,sans-serif;color:#8dffd8;font-variant-numeric:tabular-nums}
.rb-clock b small{font-size:.45em;color:inherit}
.rb-best{display:none;color:#ffd02e;font-weight:900}.rb-side.is-over .rb-best{display:block}
.rb-side .primary{width:100%}
.rb-heart{position:absolute;z-index:5;left:var(--x);top:var(--y);font-size:calc(var(--u)*3);translate:-50% -50%;animation:rb-heart 1.3s var(--late) ease-out backwards;opacity:0;pointer-events:none}
@keyframes rb-heart{0%{opacity:0;transform:translateY(0) scale(.4)}20%{opacity:1}100%{opacity:0;transform:translate(var(--dx),calc(var(--u)*-9)) scale(1.2)}}
.rb-dawn{opacity:0;transition:opacity 1.6s}.is-morning .rb-dawn{opacity:1}.rb-sun{transform:translateY(150px);transition:transform 1.8s cubic-bezier(.2,.8,.3,1)}.is-morning .rb-sun{transform:none}
@media(max-width:700px){.rb{grid-template-columns:1fr}.rb-cell{height:84px}.rb-bot{width:44px}.rb-time{min-width:0;padding:.1em .45em;white-space:nowrap;font-size:15px}}
`);
backdrop(art(1600,900,`
<defs>
  <linearGradient id="rbNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f1740"/><stop offset="0.3" stop-color="#0f1740"/><stop offset="0.3" stop-color="#3a3f86"/><stop offset="0.8" stop-color="#3a3f86"/><stop offset="0.8" stop-color="#8a5f93"/><stop offset="1" stop-color="#8a5f93"/></linearGradient>
  <linearGradient id="rbDay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b6fc4"/><stop offset="0.25" stop-color="#4b6fc4"/><stop offset="0.25" stop-color="#e89a8a"/><stop offset="0.75" stop-color="#e89a8a"/><stop offset="0.75" stop-color="#ffd98f"/><stop offset="1" stop-color="#ffd98f"/></linearGradient>
  <radialGradient id="rbSun"><stop stop-color="#ffe08a"/><stop offset="0.28" stop-color="#ffe08a"/><stop offset="0.28" stop-color="#ffe08a" stop-opacity=".2"/><stop offset=".52" stop-color="#ffe08a" stop-opacity=".2"/><stop offset=".52" stop-color="#ffe08a" stop-opacity="0"/></radialGradient>
</defs>
<rect width="1600" height="900" fill="url(#rbNight)"/>${Array.from({length:60},(_,i)=>`<circle cx="${(scatter(i)*1600).toFixed(0)}" cy="${(scatter(i+70)*430).toFixed(0)}" r="${(.8+scatter(i+140)*1.7).toFixed(1)}" fill="#fff" opacity="${(.3+scatter(i+9)*.6).toFixed(2)}"/>`).join('')}
<rect class="rb-dawn" width="1600" height="900" fill="url(#rbDay)"/><circle class="rb-sun" cx="1430" cy="560" r="250" fill="url(#rbSun)"/>
${[[0,'#2c3468',.0],[1,'#1c2350',.5]].map(([k,c,s])=>`<g fill="${c}">${Array.from({length:14},(_,i)=>{const w=88+scatter(i+k*40)*56,h=150+scatter(i+k*40+7)*200-k*50,x=i*122-20+s*60;return `<path d="M${x} 900V${860-h}${i%3?`h${w}`:`l${w/2} -46 ${w/2} 46`}V900Z"/>${Array.from({length:6},(_,j)=>scatter(i*7+j+k*90)>.5?`<rect x="${(x+14+(j%3)*(w-34)/2).toFixed(0)}" y="${(880-h+Math.floor(j/3)*46).toFixed(0)}" width="13" height="17" fill="#ffd98a" opacity="${(.4+scatter(i+j*3)*.5).toFixed(2)}"/>`:'').join('')}`;}).join('')}</g>`).join('')}
<path d="M0 812H1600V900H0Z" fill="#10163a"/><path d="M0 856H1600" stroke="#ffe08a" stroke-width="5" stroke-dasharray="44 34" opacity=".5"/>`));

const RB_ROOF=['#e0705a','#e6a24c','#5f9fd8','#8d7bd0','#4fae8c'];
// 사거리 한 칸: 네 귀퉁이의 집은 칸 번호에 따라 정해집니다
const rbHouse=(x,y,n)=>{const c=RB_ROOF[Math.floor(scatter(n)*5)];return scatter(n+50)>.32?`<g transform="translate(${x} ${y})"><rect x="-21" y="-10" width="42" height="27" fill="#f3e4cc"/><path d="M-27-8 0-28 27-8Z" fill="${c}"/><rect x="-14" y="-3" width="11" height="11" fill="${scatter(n+9)>.4?'#ffe08a':'#5b6aa0'}"/><rect x="5" y="0" width="10" height="17" fill="#7a5236"/></g>`:`<g transform="translate(${x} ${y})"><rect x="-3" y="2" width="6" height="14" fill="#7a5236"/><circle cy="-6" r="15" fill="#3f9a6c"/><circle cx="-5" cy="-11" r="6" fill="#6cc48f"/></g>`;};
const rbTile=(i,road=true)=>art(180,144,`<rect width="180" height="144" fill="#4d7d6a"/>${road?'<path d="M0 72H180M90 0V144" stroke="#2c3350" stroke-width="42"/><path d="M0 72H66M114 72H180M90 0V48M90 96V144" stroke="#e8ecff" stroke-opacity=".5" stroke-width="3" stroke-dasharray="9 8"/>':''}${[[33,30],[147,30],[33,128],[147,128]].map(([x,y],k)=>rbHouse(x,y,i*4+k+3)).join('')}`).replace('<svg','<svg preserveAspectRatio="xMidYMid slice"');
const RB_WORK=art(180,144,`<rect width="180" height="144" fill="#6b5a44"/><path d="M0 36 36 0M0 90 90 0M0 144 144 0M36 144 180 0M90 144 180 54M144 144 180 108" stroke="#58492f" stroke-width="10"/><path d="M52 96 58 60M128 96 122 60" stroke="#8b8f9c" stroke-width="7"/><rect x="34" y="50" width="112" height="28" rx="4" fill="#fff" stroke="#2a2016" stroke-width="3"/><path d="M40 78 56 50H74L58 78ZM76 78 92 50H110L94 78ZM112 78 128 50H146L130 78Z" fill="#e8502f"/>${[24,156].map(x=>`<path d="M${x-14} 118 ${x} 82 ${x+14} 118Z" fill="#ff8a2c"/><path d="M${x-9} 106H${x+9}" stroke="#fff" stroke-width="5"/>`).join('')}<circle cx="46" cy="42" r="7" fill="#ffd45e" class="rb-blink"/><circle cx="134" cy="42" r="7" fill="#ffd45e" class="rb-blink"/>`).replace('<svg','<svg preserveAspectRatio="xMidYMid slice"');
css(`.rb-blink{animation:rb-blink 1s steps(2) infinite}@keyframes rb-blink{50%{opacity:.15}}`);
const RB_GOAL=`<svg viewBox="0 0 180 144" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="180" height="144" fill="#4d7d6a"/><path d="M0 72H90V144" stroke="#2c3350" stroke-width="42" fill="none"/><path d="M34 74V30L90 2 146 30V74Z" fill="#fff1dc"/><path d="M22 36 90-4 158 36 150 46 90 12 30 46Z" fill="#e0503a"/><rect class="rb-lamp" x="50" y="38" width="22" height="20" fill="#ffe08a"/><rect class="rb-lamp" x="108" y="38" width="22" height="20" fill="#ffe08a"/><path d="M150 44V10M150 10 174 18 150 26Z" stroke="#7a5236" stroke-width="4" fill="#ffd45e"/></svg>`;
const RB_BOT=art(100,110,`<ellipse cx="50" cy="104" rx="34" ry="5" fill="#000" opacity=".4"/><rect x="26" y="4" width="26" height="20" rx="3" fill="#d79a58" stroke="#6b4522" stroke-width="2.500"/><path d="M39 4V24" stroke="#f3e4cc" stroke-width="5"/><rect x="50" y="9" width="24" height="16" rx="3" fill="#5f9fd8" stroke="#27497a" stroke-width="2.500"/><path d="M62 9V25M50 17H74" stroke="#ffe08a" stroke-width="4"/>
  <rect x="20" y="25" width="60" height="36" rx="11" fill="#f5f8ff" stroke="#27345f" stroke-width="3"/><rect x="27" y="31" width="46" height="24" rx="8" fill="#14204a"/><path d="M37 45q4-6 8 0M55 45q4-6 8 0" stroke="#7dffe0" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="16" y="63" width="68" height="30" rx="8" fill="#e8f0ff" stroke="#27345f" stroke-width="3"/><rect x="31" y="70" width="38" height="14" rx="4" fill="#ff9a4c"/><path d="M38 77H62" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="30" cy="96" r="9" fill="#1b2038"/><circle cx="70" cy="96" r="9" fill="#1b2038"/><circle cx="30" cy="96" r="3.500" fill="#9fb8ee"/><circle cx="70" cy="96" r="3.500" fill="#9fb8ee"/>`);
const rbAt=i=>[(i%r.cols+.5)/r.cols*100,(Math.floor(i/r.cols)+.5)/(r.options.length/r.cols)*100];
const rbLine=(path,color,width,dash='')=>`<path vector-effect="non-scaling-stroke" d="M${[r.start,...path].map(i=>rbAt(i).map(v=>v.toFixed(2)).join(' ')).join('L')}" stroke="${color}" stroke-width="${width}"${dash&&` stroke-dasharray="${dash}"`}/>`;
const scene={
  view(){
    document.body.classList.remove('is-morning');
    const [x,y]=rbAt(r.start);
    return world('rb',`<div class="rb-map" role="group" aria-label="동네 지도" style="--cols:${r.cols}">${r.options.map((v,i)=>{
      if(i===r.start)return `<button class="rb-cell" disabled aria-label="출발">${rbTile(i)}<span class="rb-name">출발</span></button>`;
      if(v===null)return `<button class="rb-cell" disabled aria-label="공사 중">${RB_WORK}<span class="rb-name" style="color:#fff;background:#b3401f">공사 중</span></button>`;
      const goal=i===r.goal;
      return `<button class="rb-cell${goal?' is-goal':''}" data-pick="${i}">${goal?RB_GOAL:rbTile(i)}<span class="rb-time"${goal?' style="top:44%"':''}>${v}분</span><i class="rb-step"></i>${goal?'<span class="rb-name">도착</span>':''}</button>`;}).join('')}
      <svg class="rb-road" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg><div class="rb-bot" style="--x:${x}%;--y:${y}%">${RB_BOT}</div></div>
      <div class="rb-side"><h2>가장 빠른 길을 이으세요</h2><p>출발에서 도착까지 이어진 칸을 차례로 누릅니다. 최대 7칸, 지나온 칸을 다시 누르면 그 칸부터 지워집니다.</p>
      <div class="rb-clock">지금까지<b><span id="rb-sum">0</span><small>분</small></b><span class="rb-best"></span></div><button class="primary" id="commit">배달 출발</button></div>`);
  },
  sync(last){
    const at=picks.length?picks[picks.length-1]:r.start;
    stage.querySelectorAll('[data-pick]').forEach(b=>{
      const i=Number(b.dataset.pick), step=picks.indexOf(i)+1;
      b.disabled=!(step||(at!==r.goal&&picks.length<7&&near(at,i)));
      b.querySelector('.rb-step').textContent=step||'';
      b.setAttribute('aria-label',(i===r.goal?'도착, ':'')+r.options[i]+'분'+(step?', '+step+'번째':''));
    });
    stage.querySelector('.rb-road').innerHTML=picks.length?rbLine(picks,'#06281f',15)+rbLine(picks,'#5cf0c0',8):'';
    $('rb-sum').textContent=minutes(picks);
    if(last!==undefined)sound((noise,tone)=>tone(0,.12,'sine',has(last)?420+picks.length*70:300,has(last)?480+picks.length*70:220,.16));
  },
  play(gain,done){
    const map=stage.querySelector('.rb-map'), bot=stage.querySelector('.rb-bot'), step=330, end=picks.length*step+250;
    map.classList.add('is-driving');
    sound((noise,tone)=>{noise(0,end/1000,'lowpass',260,380,.22);picks.forEach((_,k)=>tone((k+1)*step/1000,.07,'square',760+k*60,760+k*60,.05));gain>=10?chime(tone,end/1000+.1):tone(end/1000+.1,.45,'sine',523,494,.16);});
    picks.forEach((i,k)=>after(200+k*step,()=>{const [x,y]=rbAt(i);bot.style.setProperty('--x',x+'%');bot.style.setProperty('--y',y+'%');}));
    after(end+120,()=>{
      map.classList.remove('is-driving');map.classList.add('is-over');
      document.body.classList.add('is-morning');
      const [x,y]=rbAt(r.goal), best=minutes(r.answer);
      if(gain>=10)map.insertAdjacentHTML('beforeend',['💚','⭐','💛'].map((h,k)=>`<span class="rb-heart" aria-hidden="true" style="--x:${x}%;--y:${y}%;--dx:calc(var(--u)*${(k-1)*4});--late:${k*.16}s">${h}</span>`).join(''));
      else stage.querySelector('.rb-road').insertAdjacentHTML('beforeend',rbLine(r.answer,'#3a2a05',9)+rbLine(r.answer,'#ffd45e',5,'12 9'));
      stage.querySelector('.rb-side').classList.add('is-over');
      stage.querySelector('.rb-best').textContent=gain>=10?'가장 빠른 길입니다!':'노란 길은 '+best+'분';
    });
    after(end+1150,done);
  },
};
