// 안개섬 연구소: 불 꺼진 연구소에서 화면 폭을 다 채운 수조만 빛납니다. 위쪽의 시료를 넣으면 뜨거나 가라앉고, 오른쪽 유리 눈금판에서 액체의 밀도를 짚습니다.
css(`
:root{--bg:#03090c;--light:#17434d;--lx:44%;--ly:12%;--key:#5fe3d6;--light-ok:#1f6a58}
/* 불 꺼진 연구소. 화면 폭을 다 채운 수조만 안에서 빛납니다 */
.lb-water{position:absolute;left:-50vw;right:-50vw;top:calc(var(--u)*15);bottom:-70vh;z-index:-1;overflow:hidden;background:radial-gradient(ellipse 62vw calc(var(--u)*20) at 42% 0,#5ff0e2a6,#0000 100%),linear-gradient(#13a3ab,#0a5f78 calc(var(--u)*13),#032b3d calc(var(--u)*27));border-top:calc(var(--u)*.4) solid #b8fff5}
.lb-water::before{content:"";position:absolute;inset:0 0 -400px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='520' height='400' fill='none' stroke='%23fff'%3E%3Ccircle cx='60' cy='70' r='5' opacity='.3'/%3E%3Ccircle cx='190' cy='210' r='3' opacity='.35'/%3E%3Ccircle cx='330' cy='120' r='7' opacity='.2'/%3E%3Ccircle cx='452' cy='300' r='4' opacity='.3'/%3E%3Ccircle cx='120' cy='340' r='6' opacity='.18'/%3E%3Ccircle cx='388' cy='30' r='3' opacity='.35'/%3E%3C/svg%3E");animation:lb-rise 16s linear infinite}@keyframes lb-rise{to{transform:translateY(-400px)}}
.lb-shelf{position:absolute;left:0;top:calc(var(--u)*-.4);width:calc(var(--u)*79);height:calc(var(--u)*13.4);display:grid;grid-template-columns:repeat(7,1fr);align-items:end}
.lb-cube{display:grid;justify-items:center;align-content:end;gap:calc(var(--u)*.5);height:100%;padding:0;border:0;font-weight:700;line-height:1.2}
.lb-cube i,.lb-block{color:#0c1d22;background:linear-gradient(145deg,#f3fbfd,#a9c0c7 45%,#6f8790);box-shadow:inset calc(var(--u)*-.35) calc(var(--u)*-.35) 0 #3f565e,inset calc(var(--u)*.25) calc(var(--u)*.25) 0 #ffffffb3}
.lb-cube i{display:grid;place-items:center;width:calc(var(--u)*var(--s));height:calc(var(--u)*var(--s));font:800 calc(var(--u)*2.6)/1 var(--sign);transition:transform .15s}
.lb-cube:hover:not(:disabled){background:none}.lb-cube:hover:not(:disabled) i{transform:translateY(calc(var(--u)*-.6))}.lb-cube:disabled{opacity:.4}.lb-cube.is-in{opacity:1}.lb-cube.is-in i{visibility:hidden}
.lb-cube b{font-size:calc(var(--u)*2.2)}.lb-cube small{font-size:calc(var(--u)*1.7);font-weight:500;color:var(--sub)}
.lb-block{position:absolute;left:calc(var(--u)*var(--x));top:calc(var(--u)*15);display:grid;place-items:center;width:calc(var(--u)*var(--s)*1.35);height:calc(var(--u)*var(--s)*1.35);margin-left:calc(var(--u)*var(--s)*-.675);font:800 calc(var(--u)*3)/1 var(--sign);animation:lb-sink 1.3s cubic-bezier(.3,.6,.4,1) both}
.lb-block.is-up{--end:calc(var(--u)*var(--s)*-.2);--deep:calc(var(--u)*7)}.lb-block.is-down{--end:calc(var(--u)*(21.6 - var(--s)*1.35));--deep:var(--end)}
@keyframes lb-sink{0%{transform:translateY(calc(var(--u)*-16))}30%{transform:translateY(0)}65%{transform:translateY(var(--deep))}100%{transform:translateY(var(--end))}}
.lb-note{position:absolute;left:calc(100% + var(--u)*.9);top:50%;transform:translateY(-50%);color:#fff;font:700 calc(var(--u)*2)/1.25 var(--sans);white-space:nowrap;text-shadow:0 0 calc(var(--u)*.6) #02222e}.lb-block.is-up .lb-note{transform:translateY(calc(var(--u)*1.4))}
/* 뒤에서 불이 들어오는 유리 눈금판 */
.lb-rule{position:absolute;right:0;top:calc(var(--u)*-1.4);width:calc(var(--u)*17);height:calc(var(--u)*38);display:grid;grid-template-rows:auto repeat(8,1fr);color:#06252d;background:linear-gradient(90deg,#c5f3ec,#f4fffd 30%,#bfe9e6);box-shadow:0 calc(var(--u)*.6) calc(var(--u)*1.8) #0008;border:calc(var(--u)*.3) solid #0a2229}
.lb-rule strong{padding:calc(var(--u)*.7) calc(var(--u)*1.2);font-size:calc(var(--u)*1.7);line-height:1.3}
.lb-mark{min-height:0;padding:calc(var(--u)*.3) 0 0 calc(var(--u)*6);border:0;border-radius:0;font:800 calc(var(--u)*3.1)/1 var(--sign);font-variant-numeric:tabular-nums;text-align:left;background:linear-gradient(#06252d,#06252d) 0 50%/calc(var(--u)*4) calc(var(--u)*.35) no-repeat,linear-gradient(#06252d,#06252d) 0 0/calc(var(--u)*2) calc(var(--u)*.2) no-repeat}
.lb-mark:hover:not(:disabled){background-color:#06252d24}.lb-mark:disabled{color:#3c5b61}
.lb-mark.is-true{color:#fff;background-color:#17653b}.lb-mark.is-mine:not(.is-true){color:#fff;background-color:#b5241a}
@media(max-width:700px){#stage .play .lb-water{display:none}#stage .play .lb-shelf{grid-template-columns:repeat(4,1fr);gap:14px 0}.lb-cube{height:112px}.lb-cube b{font-size:18px}.lb-cube small{font-size:15px}#stage .play .lb-tank{height:180px;margin:0 -14px 14px;width:auto;background:linear-gradient(#0000 30%,#b8fff5 30% 31%,#13a3ab 31%,#063f55);overflow:hidden}.lb-block{top:54px}.lb-block.is-down{--end:calc(120px - var(--u)*var(--s)*1.35)}.lb-block.is-up{--deep:60px}.lb-note{font-size:15px}#stage .play .lb-rule{grid-template:auto/repeat(4,1fr)}.lb-rule strong{grid-column:1/-1;font-size:17px;padding:8px}.lb-mark{height:54px;padding:4px 0 0 30px;font-size:21px;background-size:20px 3px,10px 2px}}
`);
const lbSize=v=>({10:3.6,20:4.6,30:5.3})[v]||4.6; // 부피가 클수록 크게
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.lb-shelf','시료를 눌러 <mark>액체에 넣어</mark> 보세요. 세 번까지 할 수 있습니다'],
    ['.lb-water','<mark>가라앉으면</mark> 액체의 밀도가 시료보다 작고, <mark>뜨면</mark> 더 큽니다'],
    ['.lb-rule','알아낸 <mark>액체의 밀도</mark>를 이 눈금에서 누르세요. 적게 넣어 보고 맞힐수록 점수가 높습니다'],
  ],
  mat:'screen',
  prop:()=>art(240,190,'<defs><linearGradient id="lbp" y2="1" x2="0"><stop stop-color="#7ff5e8"/><stop offset=".3" stop-color="#13a3ab"/><stop offset="1" stop-color="#043347"/></linearGradient><linearGradient id="lbc" x2="1" y2="1"><stop stop-color="#f3fbfd"/><stop offset="1" stop-color="#6f8790"/></linearGradient></defs><path d="M42 66h156v112H42z" fill="url(#lbp)"/><path d="M42 66h156" stroke="#d8fffa" stroke-width="4"/><path d="M36 12v170h168V12" fill="none" stroke="#cfeef0" stroke-opacity=".7" stroke-width="6"/><path d="M66 48h42v42H66z" fill="url(#lbc)" stroke="#3f565e" stroke-width="3"/><path d="M132 126h52v52h-52z" fill="url(#lbc)" stroke="#3f565e" stroke-width="3"/><g fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2"><circle cx="146" cy="104" r="5"/><circle cx="168" cy="90" r="3.500"/><circle cx="92" cy="138" r="4"/></g>'),
  view(){
    return playfield('lb',{ask:'시료를 넣어 보고 <mark>액체의 밀도</mark>를 맞히세요',go:'<div class="worth"><span>지금 맞히면</span><b id="lb-worth"></b></div>'},
      `<div class="lb-water" aria-hidden="true"></div><div class="lb-shelf" role="group" aria-label="시료">${samples.map((s,i)=>`<button class="lb-cube" data-test="${i}" style="--s:${lbSize(s.volume)}" aria-label="시료 ${'ABCDEFG'[i]}, ${s.mass} g, ${s.volume} mL"><i>${'ABCDEFG'[i]}</i><span><b>${s.mass} g</b><br><small>${s.volume} mL</small></span></button>`).join('')}</div>
      <div class="lb-tank"></div>
      <div class="lb-rule"><strong>액체의 밀도<br>(g/mL)</strong>${liquids.map((n,i)=>`<button class="lb-mark" data-answer="${i}">${n.toFixed(1)}</button>`).join('')}</div>`);
  },
  sync(){
    stage.querySelectorAll('[data-test]').forEach((b,i)=>{b.disabled=tests.includes(i)||tests.length===3;b.classList.toggle('is-in',tests.includes(i));});
    stage.querySelectorAll('[data-answer]').forEach(b=>b.disabled=!tests.length);
    $('lb-worth').textContent=Math.min(3,4-tests.length)+'점';
    tell(!tests.length?'밀도 = 질량 ÷ 부피. 시료를 하나 골라 액체에 넣으세요. 세 번까지 넣을 수 있습니다':tests.length<3?'시료를 더 넣거나, 오른쪽 눈금에서 밀도를 고르세요':'실험이 끝났습니다. 오른쪽 눈금에서 밀도를 고르세요');
  },
  test(i){
    const s=samples[i], up=s.density<secret;
    stage.querySelector('.lb-tank').insertAdjacentHTML('beforeend',`<div class="lb-block ${up?'is-up':'is-down'}" style="--s:${lbSize(s.volume)};--x:${[9,36,62][tests.length-1]}">${'ABCDEFG'[i]}<span class="lb-note" hidden>${s.density}<br>${up?'뜸':'가라앉음'}</span></div>`);
    const note=stage.querySelector('.lb-tank').lastElementChild.firstElementChild;
    sound((noise,tone)=>{noise(.32,.5,'lowpass',2400,300,.5);[.5,.62,.76,.9].forEach((d,k)=>tone(d,.09,'sine',300+k*90,620+k*90,.07));if(up)tone(1.15,.18,'sine',420,620,.12);else tone(1.15,.16,'sine',130,60,.5);});
    after(1350,()=>{note.hidden=false;tell('밀도 '+s.density+'인 시료가 '+(up?'떴습니다. 액체의 밀도는 이보다 큽니다':'가라앉았습니다. 액체의 밀도는 이보다 작습니다'));});
  },
  play(i,gain,done){
    stage.querySelector(`[data-answer="${i}"]`).classList.add('is-mine');
    tell('비중계로 재는 중');
    sound((noise,tone)=>{noise(0,.7,'bandpass',400,1400,.12);gain>0?chime(tone,.8):buzz(tone,.8);});
    after(800,()=>{stage.querySelector(`[data-answer="${liquids.indexOf(secret)}"]`).classList.add('is-true');tell('실제 밀도는 '+secret.toFixed(1)+' g/mL입니다');});
    after(1500,done);
  },
};
