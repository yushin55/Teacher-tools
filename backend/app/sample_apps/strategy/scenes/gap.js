// 서로 다른 시간표: 화면이 A팀의 파란 조명과 B팀의 주황 조명으로 갈립니다. 누르는 동안만 자기 팀 시간표가 전광판처럼 크게 펼쳐집니다.
css(`
:root{--bg:#050609;--light:#1a1d26;--lx:50%;--ly:30%;--key:#ffd23f;--field:#0d1017;--go:#ffd23f;--go-ink:#1b1400;--pick:#ffd23f;--pick-ink:#1b1400;--a:#5ea2ff;--b:#ff9147}
/* 마주 앉은 두 팀. 왼쪽은 파란 조명, 오른쪽은 주황 조명입니다 */
.gp::before{content:"";position:absolute;inset:-60vh -50vw;z-index:-2;background:radial-gradient(ellipse 46vw 70vh at 2% 34%,#1f5fd899,#0000),radial-gradient(ellipse 46vw 70vh at 98% 34%,#d8561299,#0000)}
.gp-team{position:absolute;top:calc(var(--u)*.4);height:calc(var(--u)*15.6);color:#fff;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:calc(var(--u)*2)}
.gp-team.is-a{left:calc((100vw - var(--u)*100)/-2);width:50vw;padding:0 calc(var(--u)*2.4) 0 calc((100vw - var(--u)*100)/2);background:linear-gradient(90deg,#143c86,#0c2049);box-shadow:inset 0 calc(var(--u)*.3) 0 var(--a),inset 0 -1px 0 #5ea2ff66}
.gp-team.is-b{left:calc(var(--u)*50);width:50vw;padding:0 calc((100vw - var(--u)*100)/2) 0 calc(var(--u)*2.4);background:linear-gradient(270deg,#8a3606,#451a05);box-shadow:inset 0 calc(var(--u)*.3) 0 var(--b),inset 0 -1px 0 #ff914766}
.gp-team p{font-size:calc(var(--u)*1.75)}.gp-team strong{display:block;margin-top:.2em;font-size:calc(var(--u)*2.6);line-height:1.3}
.gp-team button{border-color:#ffffffa6;background:#0004;height:calc(var(--u)*8.6);width:calc(var(--u)*11.6);padding:0 .4em;font-size:calc(var(--u)*1.8);font-weight:700;line-height:1.3;touch-action:none;user-select:none}.gp-team button:hover:not(:disabled){background:#ffffff2b}
.gp-form{position:absolute;left:0;right:0;top:calc(var(--u)*18);height:calc(var(--u)*18.6);display:grid;grid-template-columns:repeat(3,1fr);gap:calc(var(--u)*2.4)}
.gp-q{display:grid;grid-template-rows:calc(var(--u)*5.6) 1fr;border-top:calc(var(--u)*.4) solid var(--c)}
.gp-q h3{align-self:center;font-size:calc(var(--u)*2);line-height:1.25;font-weight:700}
.gp-opts{display:grid;grid-auto-rows:1fr;border:1px solid var(--line);background:#0008}.gp-opts button{min-height:0;padding:0 calc(var(--u)*1.1);border:0;border-top:1px solid var(--line);font-size:calc(var(--u)*2.1);font-weight:600;line-height:1.2;text-align:left}.gp-opts button:first-child{border-top:0}
.gp-opts .is-good,.gp-opts .is-good.active{color:#fff;background:#1c7a4a}.gp-opts .is-bad,.gp-opts .is-bad.active{color:#fff;background:#a32c1c}
/* 펼친 시간표는 역의 전광판처럼 */
.gp-card{position:fixed;inset:0;z-index:40;display:none;align-content:center;gap:calc(var(--u)*2);padding:4vh 6vw;color:#fff;background:radial-gradient(ellipse at 50% 0,#1f5fd8,#0a1a3c 70%)}.gp-card.is-B{background:radial-gradient(ellipse at 50% 0,#c04c0c,#331204 70%)}.gp-card.is-on{display:grid}
.gp-card>div{display:flex;justify-content:space-between;align-items:baseline;font-size:calc(var(--u)*2.2)}.gp-card>div b{font:700 calc(var(--u)*4.4)/1.3 var(--myung)}
.gp-card table{width:100%;border-collapse:collapse;background:#05060a;font-size:calc(var(--u)*2.8);font-weight:700}.gp-card :is(th,td){padding:.55em .7em;border-bottom:1px solid #ffffff40;text-align:left}.gp-card thead th{font-size:.75em;font-weight:500;color:var(--sub)}.gp-card td{color:#ffd98a}.gp-card .is-blank{color:#1b1400;background:#ffd23f;text-align:center}
.gp-card p{font-size:calc(var(--u)*2.2)}
@media(max-width:700px){.gp::before{display:none}#stage .play .gp-team{padding:14px;margin:0 -14px;width:auto}.gp-team p{font-size:16px}.gp-team strong{font-size:19px}.gp-team button{width:108px;height:74px;font-size:15px}#stage .play .gp-form{grid-template-columns:1fr;gap:18px;margin-top:16px}.gp-q{grid-template-rows:auto 1fr}.gp-q h3{padding:8px 0;font-size:18px}.gp-opts button{min-height:50px;font-size:17px;padding:0 12px}.gp-card table{font-size:16px}.gp-card>div,.gp-card p{font-size:16px}.gp-card>div b{font-size:26px}}
`);
function gpCard(r,who){ // 한 팀이 보는 카드. 빈칸은 상대에게 물어볼 것
  const cell=c=>{const v=cellOf(c,who);return v===null?'<td class="is-blank">?</td>':'<td>'+v+'</td>';};
  return `<div class="gp-card is-${who}" id="gp-card${who}"><div><b>${who}팀 시간표</b><span>${who==='A'?'B':'A'}팀은 눈을 감아 주세요</span></div>
    <table><thead><tr>${r.columns.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${r.rows.map(row=>`<tr><th>${row[0]}</th>${row.slice(1).map(cell).join('')}</tr>`).join('')}${r.facts.map(([k,v])=>`<tr><th colspan="${r.columns.length-1}">${k}</th>${cell(v)}</tr>`).join('')}</tbody></table><p>${r.notes[who]}</p></div>`;
}
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.gp-team.is-a','A팀은 이 단추를 <mark>누르고 있는 동안</mark> A 시간표를 봅니다. 그동안 B팀은 눈을 감습니다'],
    ['.gp-team.is-b','B팀도 <mark>자기 시간표</mark>를 봅니다. 두 시간표는 비어 있는 칸이 서로 다릅니다'],
    ['.gp-form','모르는 칸을 상대 팀에게 <mark>영어로 물어</mark> 알아낸 뒤, 여기에서 답을 고르세요'],
  ],
  mat:'screen',
  prop:()=>art(280,150,[[6,'#1f5fd8','#5ea2ff','A',[1,1,0,1]],[146,'#c04c0c','#ff9147','B',[1,0,1,1]]].map(([x,c,l,t,on])=>`<g transform="translate(${x} 6)"><path d="M0 0H128V138H0Z" fill="#05060a" stroke="${l}" stroke-width="3"/><path d="M0 0H128V34H0Z" fill="${c}"/><text x="14" y="26" style="font:800 24px var(--sign)" fill="#fff">${t}</text>${on.map((v,i)=>v?`<path d="M14 ${52+i*22}H52M66 ${52+i*22}H112" stroke="#ffd98a" stroke-width="7"/>`:`<path d="M10 ${43+i*22}H118V${61+i*22}H10Z" fill="#ffd23f"/><text x="64" y="${59+i*22}" text-anchor="middle" style="font:800 18px var(--sign)" fill="#1b1400">?</text>`).join('')}</g>`).join('')),
  view(r){
    const team=(who,q)=>`<div class="gp-team is-${who.toLowerCase()}"><p>${who}팀은 이렇게 물어보세요<strong>${q.help}</strong></p><button data-peek="${who==='A'?0:1}">누르는 동안 ${who} 시간표</button></div>`;
    return playfield('gp',{ask:`${r.mission}<small>${r.ko}</small>`,go:goButton('이대로 약속하기','commit','세 칸을 모두 골라 주세요')},
      `${team('A',r.ask[0])}${team('B',r.ask[1])}
      <div class="gp-form">${questions(r).map((q,i)=>`<div class="gp-q" style="--c:${q.who==='A'?'var(--a)':q.who==='B'?'var(--b)':'#fff'}"><h3>${q.ko||q.q}</h3><div class="gp-opts">${q.options.map((o,k)=>`<button data-opt="${i*3+k}">${o}</button>`).join('')}</div></div>`).join('')}</div>${gpCard(r,'A')}${gpCard(r,'B')}`);
  },
  sync(click){
    const list=questions(ROUNDS[round]), left=choice.filter(c=>c===null).length;
    stage.querySelectorAll('[data-opt]').forEach((b,n)=>{const on=choice[Math.floor(n/3)]===list[Math.floor(n/3)].options[n%3];b.classList.toggle('active',on);b.setAttribute('aria-pressed',on);});
    bind('opt',n=>{const i=Math.floor(n/3);choice[i]=list[i].options[n%3];this.sync(true);});
    $('commit').disabled=left>0; on('commit',decide);
    tell(left===3?'시간표의 노란 물음표 칸은 상대 팀에게 영어로 물어보세요. 시간표는 활동지로 인쇄할 수도 있습니다':left?left+'칸이 남았습니다':'둘 다 지킬 수 있는 약속인지 한 번 더 확인하세요');
    stage.querySelectorAll('[data-peek]').forEach((b,i)=>{ // 손을 떼면 바로 닫힙니다
      const show=yes=>{$('gp-card'+'AB'[i]).classList.toggle('is-on',yes);if(yes)sound((noise)=>noise(0,.14,'bandpass',1400,2600,.2));};
      b.onpointerdown=e=>{b.setPointerCapture?.(e.pointerId);show(true);}; b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>show(false);
      b.onkeydown=e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();show(true);}}; b.onkeyup=b.onblur=()=>show(false); b.oncontextmenu=e=>e.preventDefault();
    });
    if(click)sound((noise,tone)=>{noise(0,.03,'highpass',2600,1900,.14);tone(0,.06,'triangle',620,520,.14);});
  },
  play(marks,done){
    const list=questions(ROUNDS[round]);
    sound((noise,tone)=>{marks.forEach((ok,i)=>ok?tone(.2+i*.4,.35,'sine',[784,988,1319][i],[784,988,1319][i],.18):tone(.2+i*.4,.25,'square',150,110,.08));});
    marks.forEach((ok,i)=>after(200+i*400,()=>stage.querySelectorAll('.gp-q')[i].querySelectorAll('button').forEach((b,k)=>{const text=list[i].options[k];if(text===list[i].answer)b.classList.add('is-good');else if(choice[i]===text)b.classList.add('is-bad');})));
    after(1700,done);
  },
};
