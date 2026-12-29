// 끝말잇기 특급: 어두운 승강장 벽에 불이 켜진 지하철 노선도입니다. 역(동그라미)에는 두 낱말이 함께 쓰는 글자가, 역과 역 사이에는 낱말이 놓입니다. 선의 색은 그 낱말을 이은 모둠입니다.
css(`
:root{--bg:#07090d;--light:#1d2938;--lx:40%;--ly:18%;--key:#ffd23f;--field:#0b0f15;--go:#ffd23f;--go-ink:#1b1400;--pick:#ffd23f;--pick-ink:#1b1400}
/* 막차가 끊긴 승강장. 어두운 타일 벽에 노선도의 불빛만 켜져 있습니다 */
.ch::before{content:"";position:absolute;inset:-60vh -50vw;z-index:-2;background:linear-gradient(#0000 0 58%,#0008),url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='48' fill='none' stroke='%23000' stroke-opacity='.55' stroke-width='2'%3E%3Cpath d='M0 1h96M0 25h96M24 1v24M72 1v24M0 25v24M48 25v24M96 25v24'/%3E%3Cpath stroke='%23fff' stroke-opacity='.045' d='M0 3h96M0 27h96'/%3E%3C/svg%3E")}
.train{display:flex;padding-left:calc(var(--u)*3.4)}
.car{position:relative;flex:0 0 calc(var(--u)*24);min-width:0;padding:0 0 0 calc(var(--u)*5.2);text-align:left}
.car::before{content:"";position:absolute;left:0;right:0;top:calc(var(--u)*7);height:calc(var(--u)*1.5);background:linear-gradient(#ffffff73,#fff0 45%),var(--c)}
.car:first-child::before{left:-60vw}.car:last-child::after{content:attr(data-end);position:absolute;right:0;top:calc(var(--u)*7.75);width:calc(var(--u)*1.2);height:calc(var(--u)*4);background:var(--c);transform:translateY(-50%);font-size:0}
.ch-word{display:block;overflow:hidden;height:calc(var(--u)*6.4);font:800 calc(var(--u)*min(4.4,27/var(--len)))/calc(var(--u)*7.4) var(--sign);white-space:nowrap}
.car small{display:block;margin-top:calc(var(--u)*3.4);font-size:calc(var(--u)*1.9);color:var(--sub);white-space:nowrap}
.ch-dot{position:absolute;left:0;top:calc(var(--u)*7.75);z-index:2;display:grid;place-items:center;width:calc(var(--u)*6.4);height:calc(var(--u)*6.4);border:calc(var(--u)*.7) solid #10151c;border-radius:50%;color:#10151c;background:#fff;font:800 calc(var(--u)*3.6)/1 var(--sign);padding-top:.12em;transform:translate(-50%,-50%)}
.ch-line{position:absolute;left:0;right:0;top:calc(var(--u)*-.6)}
.ch-line .car.is-new::before{animation:ch-grow .5s ease-out}@keyframes ch-grow{from{right:100%}}
.ch-turn{position:absolute;left:0;right:0;top:calc(var(--u)*15.8);height:calc(var(--u)*13)}
.ch-turn::before{content:"";position:absolute;left:-60vw;width:calc(60vw + var(--u)*9);top:calc(var(--u)*5.6);height:calc(var(--u)*1.8);background:linear-gradient(#ffffff73,#fff0 45%),var(--c)}
.ch-big{position:absolute;left:calc(var(--u)*3);top:0;display:grid;place-items:center;width:calc(var(--u)*13);height:calc(var(--u)*13);border:calc(var(--u)*1.3) solid var(--c);border-radius:50%;color:#10151c;background:#fff;box-shadow:0 calc(var(--u)*.6) calc(var(--u)*1.6) #000a;font:800 calc(var(--u)*8.6)/1 var(--sign);padding-top:.1em}
#form{position:absolute;left:calc(var(--u)*17.6);right:calc(var(--u)*20);top:calc(var(--u)*.6)}
#word{width:100%;height:calc(var(--u)*8.6);padding:.12em .2em 0;border:0;border-bottom:calc(var(--u)*.7) solid var(--c);border-radius:0;outline:0;background:#0006;color:#fff;caret-color:var(--c);font:800 calc(var(--u)*6.4)/1 var(--sign)}#word::placeholder{color:#ffffff4d}
.ch-tools{position:absolute;left:calc(var(--u)*17.6);top:calc(var(--u)*10.6);display:flex;gap:12px;font-size:calc(var(--u)*1.7)}.ch-tools button{border-width:0 0 1px;padding:0 .1em;min-height:44px;background:none}
.clock{position:absolute;right:0;top:0;padding-top:.06em;font:800 calc(var(--u)*11)/1 var(--sign);font-variant-numeric:tabular-nums;color:var(--key)}.clock.urgent{color:var(--no)}.clock-name{position:absolute;right:0;top:calc(var(--u)*10.6);font-size:calc(var(--u)*1.8);color:var(--sub)}
.ch-key{position:absolute;left:0;right:0;top:calc(var(--u)*31.6);display:flex;gap:calc(var(--u)*3)}
.ch-team{display:flex;align-items:center;gap:calc(var(--u)*.9);font-size:calc(var(--u)*2);color:var(--sub)}.ch-team::before{content:"";width:calc(var(--u)*3.4);height:calc(var(--u)*1.1);background:var(--c)}.ch-team b{color:var(--ink);font-size:1.15em}
.ch-team.is-now{color:var(--ink);font-weight:800}.ch-team.is-now::before{height:calc(var(--u)*2.2)}
.tip.is-alert{color:var(--no);font-weight:700}
.ch-set{position:absolute;left:0;right:0;top:calc(var(--u)*var(--y))}.ch-set strong{display:block;margin-bottom:calc(var(--u)*.8);font:700 calc(var(--u)*2.1)/1.4 var(--myung)}.ch-set div{display:flex}.ch-set button:not(.active){background:#0b0f15}.ch-set button{min-width:calc(var(--u)*11);min-height:calc(var(--u)*5.2);margin-right:-1px;font-size:calc(var(--u)*2.2);font-weight:700}
.train.is-all{flex-wrap:wrap;max-height:34vh;overflow:auto;padding:10px 0 0 24px;--u:9px}.train.is-all .car{flex:0 0 190px}.train.is-all .car::after{display:none}.train.is-all .car:first-child::before{left:0}
@media(max-width:700px){.ch-line .car:nth-last-child(n+4){display:none}.ch-word{font-size:min(23px,calc(108px/var(--len)*1.6))}.car small{font-size:15px}#stage .play .ch-turn{height:158px}#stage .play .ch-turn::before{display:none}.ch-big{left:0;width:64px;height:64px;font-size:36px;border-width:7px}#form{left:76px;right:74px}#word{height:58px;font-size:32px;border-bottom-width:5px}.ch-tools{left:0;top:84px;font-size:16px;flex-wrap:wrap}.clock{font-size:46px}.clock-name{display:none}#stage .play .ch-key{display:flex;flex-wrap:wrap;gap:6px 16px}.ch-team{font-size:16px}.ch-team::before{width:22px;height:8px}.ch-set strong{font-size:18px}.ch-set div{flex-wrap:wrap;gap:8px 0}.ch-set button{min-width:88px;min-height:50px;font-size:17px}}
`);
const CH_LINE=['#3f83ff','#1fb866','#ff7d1f','#22b8e6','#b374e6','#d39a4e'], CH_START='#7d8891';
const chColor=name=>{const n=parseInt(name);return n?CH_LINE[n-1]:name?CH_LINE[0]:CH_START;};
const chDot=letter=>`<b class="ch-dot">${letter}</b>`;
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.ch-line','낱말의 <mark>마지막 글자</mark>가 다음 낱말의 첫 글자가 됩니다'],
    ['.ch-set','<mark>모둠 수</mark>와 한 차례의 <mark>시간</mark>을 정하고 시작하세요. 긴 낱말일수록 점수가 높습니다'],
  ],
  mat:'screen',
  prop:()=>art(280,120,'<g stroke-width="14" fill="none"><path d="M-40 60H78" stroke="#3f83ff"/><path d="M78 60H190" stroke="#1fb866"/><path d="M190 60H320" stroke="#ff7d1f"/></g><g stroke="#fff" stroke-opacity=".45" stroke-width="2"><path d="M-40 55H320"/></g>'+[[20,'e'],[106,'g'],[190,'n'],[264,'e']].map(([x,l])=>`<circle cx="${x}" cy="60" r="26" fill="#fff" stroke="#10151c" stroke-width="6"/><text x="${x}" y="71" text-anchor="middle" style="font:800 32px var(--sign)" fill="#10151c">${l}</text>`).join('')),
  car({word,name},i){ return `<div class="car" style="--len:${word.length};--c:${chColor(name)}">${chDot(word[0])}<span class="ch-word">${word}</span><small>${basic.get(word)||''}</small></div>`; },
  office(){
    const choice=(name,list,value,unit,y)=>`<div class="ch-set" style="--y:${y}"><strong>${name==='teams'?'몇 모둠이 하나요?':'한 차례에 몇 초를 줄까요?'}</strong><div>${list.map(n=>`<button data-${name}="${n}" class="${n===value?'active':''}" aria-pressed="${n===value}">${name==='teams'&&n===1?'다 함께':n+unit}</button>`).join('')}</div></div>`;
    return playfield('ch',{ask:'앞 낱말의 마지막 글자로 시작하는 낱말을 이으세요',tip:'한 글자에 1점, 한 번에 최대 10점. 이미 나온 낱말은 쓸 수 없습니다',go:goButton('시작하기','go')},
      `<div class="ch-line train">${[['apple',''],['egg','1모둠'],['green','2모둠'],['nose','3모둠']].map(([word,name],i)=>this.car({word,name},i)).join('')}</div>${choice('teams',[1,2,3,4,5,6],teams,'모둠',15.4)}${choice('seconds',[15,20,30,60],seconds,'초',26)}`);
  },
  view(){
    const L=letter(), who=teamName(turn%teams);
    return playfield('ch',{ask:`${who} 차례, <mark>‘${L}’</mark>로 시작하는 영어 낱말`,tip:message?escapeText(message):hint?'힌트 <b>'+hint.mask+'</b> '+escapeText(hint.meaning):'긴 낱말일수록 점수가 높습니다. 사전에 있는 낱말만 이어집니다',go:'<button class="primary" type="submit" form="form">잇기</button>'},
      `<div class="ch-line train" id="train">${links.slice(-4).map(this.car).join('')}</div>
      <div class="ch-turn" style="--c:${CH_LINE[turn%teams]}"><div class="ch-big" aria-hidden="true">${L}</div><form id="form"><input id="word" maxlength="20" autocomplete="off" autocapitalize="none" spellcheck="false" lang="en" aria-label="영어 낱말" placeholder="${L}…"></form>
      <div class="ch-tools">${asked?`<button id="accept">‘${asked}’ 선생님이 인정</button>`:''}<button id="hint" ${hint?'disabled':''}>힌트 보기 (점수 절반)</button><button id="pass">통과</button></div><span class="clock" id="clock"></span><span class="clock-name" aria-hidden="true">초 남음</span></div>
      ${teams>1?`<div class="ch-key">${totals.map((sum,n)=>`<div class="ch-team ${n===turn%teams?'is-now':''}" style="--c:${CH_LINE[n]}">${teamName(n)}<b>${sum}점</b></div>`).join('')}</div>`:''}`);
  },
  tick(){
    const clock=$('clock');
    clock.textContent=left;clock.setAttribute('aria-label','남은 시간 '+left+'초');clock.classList.toggle('urgent',left<=5);
    $('tip').classList.toggle('is-alert',!!message);if(message)$('tip').setAttribute('role','alert');
  },
  // 방금 이은 낱말의 선이 역에서 뻗어 나옵니다
  hook(){
    $('train').lastElementChild.classList.add('is-new');
    sound((noise,tone)=>{noise(0,.08,'lowpass',1400,400,.4);[[.1,.22],[.36,.5]].forEach(([d,len])=>{tone(d,len,'triangle',740,740,.1);tone(d,len,'triangle',932,932,.08);});});
  },
};
