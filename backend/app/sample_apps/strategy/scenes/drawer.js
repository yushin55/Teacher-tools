// 표본실의 비밀 서랍: 밤의 박물관. 열린 서랍 속 표본과 밖에 놓인 표본을 견주어 같은 기준의 동물을 넣습니다.
css(`
.dr{gap:calc(var(--u)*1.1)}
.dr-top{display:grid;grid-template-columns:62fr 36fr;gap:calc(var(--u)*2)}
.dr h2{color:#ffe9bd}
.dr-cabinet{display:grid;grid-template-columns:1fr 1fr;gap:calc(var(--u)*1.4)}
/* 서랍 안: 벨벳을 깐 열린 서랍. 서랍 밖: 탁자 위 받침 */
.dr-box{position:relative;padding:calc(var(--u)*1.1) calc(var(--u)*1.2) calc(var(--u)*3.6);border-radius:10px 10px 6px 6px;background:linear-gradient(#5a1f2c,#3c131d);box-shadow:inset 0 0 0 calc(var(--u)*.5) #6d4223,inset 0 0 40px #000b,0 1em 2em #000a}
.dr-box::after{content:'';position:absolute;left:calc(var(--u)*-.7);right:calc(var(--u)*-.7);bottom:0;height:calc(var(--u)*3);border-radius:4px 4px 8px 8px;background:linear-gradient(#a9713d,#7a4a23 55%,#54300f);box-shadow:0 .5em 1em #000a,inset 0 2px 0 #ffffff40}
.dr-plate{position:absolute;left:50%;bottom:calc(var(--u)*.45);translate:-50% 0;z-index:1;padding:.12em 1.3em;border-radius:5px;color:#3a2208;font-weight:900;font-size:max(13px,calc(var(--u)*1.5));background:linear-gradient(#ffe9ad,#d19c40);box-shadow:0 2px 4px #0008}
.dr-box.is-out{background:linear-gradient(#2f4a52,#1d3138);box-shadow:inset 0 0 0 calc(var(--u)*.5) #45606a,inset 0 0 40px #000b,0 1em 2em #000a}
.dr-box.is-out::after{background:linear-gradient(#6d8791,#48606a 55%,#2f434b)}
.dr-box.is-out .dr-plate{color:#fff;background:linear-gradient(#c9503f,#93291d)}
.dr-row{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:calc(var(--u)*.8)}
.dr-card{position:relative;display:grid;justify-items:center;align-content:center;gap:.15em;width:100%;padding:.35em .3em .4em;border-radius:6px;color:#33230f;background:linear-gradient(#fdf4dc,#ecd9ae);box-shadow:0 .25em .6em #0008;font-weight:900;font-size:max(14px,calc(var(--u)*1.75));line-height:1.2;text-align:center}
.dr-card::before{content:'';position:absolute;left:50%;top:-.28em;width:.6em;height:.6em;margin-left:-.3em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffb1a0,#c22a1e);box-shadow:0 2px 3px #0007}
.dr-card svg{width:100%;max-width:calc(var(--u)*9);height:calc(var(--u)*7.6)}
.dr-card.is-text{min-height:calc(var(--u)*10.4);font-size:max(16px,calc(var(--u)*2))}
/* 기준 이름표 */
.dr-rules{display:grid;align-content:start;gap:calc(var(--u)*.7)}
.dr-rules strong{color:#ffd98a;font-size:max(14px,calc(var(--u)*1.7))}
.dr-rules ul{display:grid;grid-template-columns:1fr 1fr;gap:calc(var(--u)*.7);margin:0;padding:0;list-style:none}
.dr-rules li{display:grid;place-items:center;text-align:center;min-height:calc(var(--u)*4.5);padding:.25em .6em;border-radius:6px;color:#3a2208;font-weight:900;font-size:max(14px,calc(var(--u)*1.65));line-height:1.25;background:linear-gradient(#ffe9ad,#cf9a3f);box-shadow:inset 0 0 0 2px #8a5a17,0 .25em .5em #0008;transition:.5s}
.dr.is-open .dr-rules li{opacity:.6}
.dr.is-open .dr-rules li.is-key{opacity:1;transform:scale(1.06);box-shadow:inset 0 0 0 2px #fff6d8,0 0 30px #ffe08a}
/* 고를 표본 */
.dr-shelf{display:grid;grid-template-columns:repeat(6,1fr) calc(var(--u)*13);gap:calc(var(--u)*1);align-items:end;padding:calc(var(--u)*1.3) calc(var(--u)*1.2) calc(var(--u)*1.5);border-radius:12px;background:linear-gradient(#0000 78%,#8a5a2e 78% 82%,#5a3718 82%),#1a1210aa;box-shadow:inset 0 0 0 2px #e6b85c44}
button.dr-pick{border:0;min-height:calc(var(--u)*15.5);padding:calc(var(--u)*.9) .3em calc(var(--u)*.6);transition:translate .15s,transform .15s,background .15s,box-shadow .2s}
button.dr-pick svg{max-width:calc(var(--u)*12);height:calc(var(--u)*10)}
button.dr-pick::before{display:none}
button.dr-pick:hover:not(:disabled){border:0;transform:translateY(calc(var(--u)*-.6)) rotate(-1deg);box-shadow:0 .8em 1.4em #000a,0 0 0 3px #ffe08a}
button.dr-pick:active:not(:disabled){box-shadow:0 .2em .5em #0008}
button.dr-pick.active:hover:not(:disabled){transform:none}
button.dr-pick.active{background:linear-gradient(#fff8e2,#f7dc98);translate:0 calc(var(--u)*-1.3);box-shadow:0 0 0 4px #f2b84b,0 1.2em 1.8em #000a,0 0 30px #f2b84b77}
button.dr-pick.active::after{content:'넣기';position:absolute;right:-.4em;top:-.6em;padding:.05em .7em;border-radius:99px;color:#fff;background:#c22a1e;font-size:.85em}
button.dr-pick:disabled{opacity:.42}button.dr-pick.active:disabled,button.dr-pick.is-right:disabled{opacity:1}
button.dr-pick.is-back{animation:dr-back .35s}@keyframes dr-back{from{opacity:0;transform:scale(.8)}}
button.dr-pick.is-right:disabled{background:linear-gradient(#f0ffe9,#bfeaa4);box-shadow:0 0 0 4px #49b05a,0 .6em 1.2em #0009}
button.dr-pick.is-right::after{content:'○';position:absolute;right:-.3em;top:-.55em;width:1.5em;line-height:1.5em;padding:0;border-radius:50%;color:#fff;background:#2f9e4c;font-size:1em}
button.dr-pick.is-wrong:disabled{background:linear-gradient(#ffeae4,#f2bcae);box-shadow:0 0 0 4px #c9503f,0 .6em 1.2em #0009}button.dr-pick.is-wrong::after{content:'×';position:absolute;right:-.3em;top:-.55em;width:1.5em;line-height:1.5em;padding:0;border-radius:50%;color:#fff;background:#c9503f;font-size:1em}
.dr-go{display:grid;justify-items:center;gap:.35em;align-self:center;color:#ffe9bd;font-weight:900;font-size:max(14px,calc(var(--u)*1.65))}
.dr-go svg{width:calc(var(--u)*11);filter:drop-shadow(0 .35em .5em #000a);transition:transform .2s}
.dr-go:disabled{opacity:.45}.dr-go:hover:not(:disabled) svg{transform:translateY(4px)}
.dr-go:not(:disabled) svg{animation:dr-ready 1s ease-in-out infinite alternate}@keyframes dr-ready{to{filter:drop-shadow(0 0 16px #ffe08a)}}
.dr-box.is-in{transition:transform .5s cubic-bezier(.5,0,.3,1),box-shadow .5s}
.dr.is-open .dr-box.is-in{box-shadow:inset 0 0 0 calc(var(--u)*.5) #b9853f,inset 0 0 50px #ffd98a55,0 0 50px #ffd98a66}
.dr.is-shut .dr-box.is-in{animation:dr-shut .5s}@keyframes dr-shut{40%{transform:translateY(calc(var(--u)*-1.2)) scale(.97)}70%{transform:translateY(calc(var(--u)*.3))}}
@media(max-width:700px){.dr-top{grid-template-columns:1fr}.dr-shelf{grid-template-columns:repeat(3,1fr);background:#1a1210aa}.dr-go{grid-column:1/-1}.dr-go svg{width:110px}.dr-card svg,button.dr-pick svg{max-width:84px;height:58px}}
@media(max-width:480px){.dr-cabinet{grid-template-columns:1fr}}
`);
backdrop(art(1600,900,`
<defs>
  <linearGradient id="drWall" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#1c1512"/><stop offset="1" stop-color="#33231a"/></linearGradient>
  <linearGradient id="drWood" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#7a4d29"/><stop offset="1" stop-color="#4d2d14"/></linearGradient>
  <radialGradient id="drLamp"><stop stop-color="#ffd98a" stop-opacity=".5"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
  <linearGradient id="drMoon" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#9fc4ff" stop-opacity=".32"/><stop offset="1" stop-color="#9fc4ff" stop-opacity="0"/></linearGradient>
</defs>
<rect width="1600" height="900" fill="url(#drWall)"/>
${Array.from({length:7},(_,row)=>Array.from({length:12},(_,c)=>`<g transform="translate(${10+c*133} ${20+row*104})"><rect width="125" height="96" rx="4" fill="url(#drWood)" opacity="${(.5+scatter(row*12+c)*.35).toFixed(2)}"/><rect x="9" y="9" width="107" height="78" rx="3" fill="none" stroke="#24140a" stroke-width="3"/><rect x="40" y="24" width="45" height="18" fill="#e9d6a8" opacity=".5"/><path d="M48 62a14 9 0 0 0 29 0" fill="none" stroke="#d9a950" stroke-width="5" opacity=".75"/></g>`).join('')).join('')}
<rect width="1600" height="900" fill="#0d0908" opacity=".52"/>
<path d="M-60 0 260 0 760 900H120Z" fill="url(#drMoon)"/><circle cx="1500" cy="210" r="260" fill="url(#drLamp)" class="dr-lamp"/><circle cx="100" cy="600" r="240" fill="url(#drLamp)" class="dr-lamp"/>
<g transform="translate(1500 210)"><path d="M0-210V-52" stroke="#3a2a14" stroke-width="5"/><path d="M-26-52H26L34 30H-34Z" fill="#ffe9ad" stroke="#5a3a12" stroke-width="6"/><path d="M-34-52H34L22-72H-22ZM-40 30H40V42H-40Z" fill="#5a3a12"/><path d="M0 12q-15-18 0-42q15 24 0 42" fill="#ff9c3c"/></g>
<path d="M0 790H1600V900H0Z" fill="#170f0a"/><path d="M0 790H1600" stroke="#6d4524" stroke-width="5"/>`));
css(`.dr-lamp{animation:dr-lamp 2.2s ease-in-out infinite alternate}@keyframes dr-lamp{from{opacity:.75}}`);

// ---- 동물 표본. 다리·날개·더듬이 수를 실제와 같게 그립니다 (가로 100, 세로 80, 가운데가 원점) ----
const DR_INK='stroke="#33230f" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';
const drEye=(x,y,s=3)=>`<circle cx="${x}" cy="${y}" r="${s}" fill="#1c130a"/><circle cx="${x-s*.3}" cy="${y-s*.35}" r="${s*.35}" fill="#fff"/>`;
// 네발짐승: 다리 넷이 모두 보이게 섭니다
const drBeast=(c,dark,head,tail,extra='')=>`${tail}<g fill="${dark}" ${DR_INK}><rect x="-20" y="8" width="8" height="25" rx="3"/><rect x="14" y="8" width="8" height="25" rx="3"/></g><g fill="${c}" ${DR_INK}><rect x="-31" y="8" width="9" height="27" rx="3"/><rect x="4" y="8" width="9" height="27" rx="3"/><rect x="-34" y="-10" width="58" height="26" rx="12"/></g>${extra}${head}`;
// 새: 날개를 펼치고 두 다리로 섭니다
const drBird=(c,wing,belly,beak,extra='',s=1)=>`<g transform="scale(${s})"><path d="M-6 22V33M-12 35-6 32 0 35M6 22V33M0 35 6 32 12 35" fill="none" stroke="#b9782c" stroke-width="3" stroke-linecap="round"/><path d="M-16 6-46 16-42 4-24-6Z" fill="${wing}" ${DR_INK}/><path d="M-22 4Q-22-14 0-16T26 0Q24 26 2 26T-22 4Z" fill="${c}" ${DR_INK}/><path d="M4 26Q26 22 25 2Q14 6 8 26Z" fill="${belly}"/><circle cx="22" cy="-14" r="13" fill="${c}" ${DR_INK}/>${beak}${drEye(25,-16)}<path d="M-10-4Q-18-34-40-34Q-34-22-36-16Q-28-16-26-8Q-20-10-16-2Z" fill="${wing}" ${DR_INK}/><path d="M8-6Q-4-34-22-38Q-16-24-18-18Q-10-20-8-10Q-2-14 0-4Z" fill="${wing}" ${DR_INK}/>${extra}</g>`;
const drLegs=(xs,y,len,color='#33230f')=>xs.map(([x,d])=>`<path d="M${x} ${y}q${d*.7} ${-len*.25} ${d} ${len}M${x} ${-y}q${d*.7} ${len*.25} ${d} ${-len}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round"/>`).join('');
const DR_WATER='<path d="M-46-30q6-4 12 0t12 0M24 32q6-4 12 0t12 0" fill="none" stroke="#6fb4d0" stroke-width="2.6" stroke-linecap="round"/>';
const DR_ART={
  '개':drBeast('#c98a4c','#a56c34',`<rect x="12" y="-32" width="28" height="26" rx="9" fill="#c98a4c" ${DR_INK}/><path d="M14-30Q6-24 9-10Q16-10 18-22Z" fill="#7a4a22" ${DR_INK}/><rect x="28" y="-18" width="18" height="12" rx="5" fill="#f3dcb8" ${DR_INK}/><circle cx="43" cy="-16" r="3.500" fill="#1c130a"/>${drEye(29,-22)}`,`<path d="M-32-4Q-46-10-42-24" fill="none" stroke="#c98a4c" stroke-width="7" stroke-linecap="round"/>`),
  '고양이':drBeast('#f0a24a','#cf7f2c',`<path d="M12-26 14-40 24-32H31L41-40 43-24Q44-8 28-8T12-26Z" fill="#f0a24a" ${DR_INK}/><path d="M26-19h4l-2 3Z" fill="#c2475a"/><path d="M22-14 10-16M22-12 11-9M34-14 46-16M34-12 45-9" stroke="#33230f" stroke-width="1.4"/>${drEye(22,-23)}${drEye(35,-23)}`,`<path d="M-32-2Q-50-6-44-34" fill="none" stroke="#f0a24a" stroke-width="7" stroke-linecap="round"/>`,`<path d="M-20-10v9M-10-10v11M0-10v9" stroke="#c06f1f" stroke-width="4" stroke-linecap="round"/>`),
  '소':drBeast('#f7f1e6','#d9cdb8',`<path d="M16-28Q10-38 16-42M38-28Q46-38 40-42" fill="none" stroke="#d9b26a" stroke-width="5" stroke-linecap="round"/><rect x="13" y="-31" width="29" height="24" rx="8" fill="#f7f1e6" ${DR_INK}/><rect x="16" y="-15" width="28" height="13" rx="6" fill="#f0b3a4" ${DR_INK}/><circle cx="24" cy="-9" r="1.800" fill="#7a3a2e"/><circle cx="36" cy="-9" r="1.800" fill="#7a3a2e"/>${drEye(21,-22)}${drEye(35,-22)}`,`<path d="M-33-6Q-46 0-42 16" fill="none" stroke="#33230f" stroke-width="3"/><circle cx="-42" cy="18" r="4" fill="#33230f"/>`,`<path d="M-26-9q12-3 12 8t-14 6ZM-4 14q0-14 14-10v11Z" fill="#33230f"/>`),
  '토끼':drBeast('#f4efe6','#d8cfc0',`<path d="M18-26Q10-48 18-48T25-28ZM30-27Q30-50 37-48T36-25Z" fill="#f4efe6" ${DR_INK}/><path d="M19-30Q15-43 18-44M33-30Q33-44 36-44" stroke="#f0a7ae" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="13" y="-29" width="28" height="23" rx="10" fill="#f4efe6" ${DR_INK}/><path d="M33-16h4l-2 3Z" fill="#c2475a"/>${drEye(26,-19)}`,`<circle cx="-36" cy="0" r="7" fill="#fff" ${DR_INK}/>`),
  '다람쥐':drBeast('#b5713a','#8a5225',`<path d="M16-28 18-38 26-30ZM32-30 38-38 39-26Z" fill="#b5713a" ${DR_INK}/><rect x="14" y="-30" width="28" height="23" rx="10" fill="#b5713a" ${DR_INK}/><path d="M30-14q10-4 12 3-6 5-12 3Z" fill="#f8e6c8"/>${drEye(31,-20)}<circle cx="42" cy="-16" r="2.500" fill="#1c130a"/>`,`<path d="M-30 8Q-50 10-48-14T-26-34Q-38-16-26-4Z" fill="#c98a4c" ${DR_INK}/>`,`<path d="M-24-4H14M-22 2H12" stroke="#33230f" stroke-width="2.600" stroke-linecap="round"/><path d="M-23-1H13" stroke="#f8e6c8" stroke-width="2.600"/>`),
  '까치':drBird('#23283a','#2f3f78','#f6f3ec','<path d="M33-17 46-13 33-9Z" fill="#33363f" stroke="#33230f" stroke-width="2"/>','<path d="M-20 10-48 28-40 12Z" fill="#23283a" stroke="#33230f" stroke-width="2"/>'),
  '독수리':drBird('#7a4a24','#5a3315','#8f5c30','<path d="M32-20Q46-20 43-6Q38-10 32-9Z" fill="#f2b32e" stroke="#33230f" stroke-width="2"/><path d="M12-26Q22-32 32-24L31-14Q22-6 11-10Z" fill="#fbf6ea"/>'),
  '비둘기':drBird('#aab4c4','#7d8a9e','#d9dfe8','<path d="M34-15 43-12 34-9Z" fill="#d98a5c" stroke="#33230f" stroke-width="2"/><path d="M12-6q10 6 20 1" stroke="#5fae8a" stroke-width="5" fill="none"/>'),
  '참새':drBird('#b98552','#7a4e28','#f3e6cf','<path d="M34-16 42-12 34-9Z" fill="#4d4236" stroke="#33230f" stroke-width="2"/><path d="M10-19Q20-32 34-20Q22-20 10-14Z" fill="#7a4022"/><circle cx="19" cy="-9" r="3" fill="#33230f"/>','',.92),
  '고등어':DR_WATER+`<path d="M-26 0-46-15-40 0-46 15Z" fill="#3f6f9c" ${DR_INK}/><path d="M-32 0Q-6-22 44 0Q-6 22-32 0Z" fill="#dbe8ee" ${DR_INK}/><path d="M-32 0Q-6-22 44 0Q10-3-32 0Z" fill="#3a7ab0"/><path d="M-16-8l4 6 4-8 4 7 4-9 4 8 4-8 4 7" fill="none" stroke="#1f3d5e" stroke-width="2.400"/><path d="M-4-13 6-22 12-12ZM0 12 8 19 12 10Z" fill="#3f6f9c" ${DR_INK}/>${drEye(33,-2)}<path d="M26-7q-4 7 0 14" fill="none" stroke="#33230f" stroke-width="2"/>`,
  '붕어':DR_WATER+`<path d="M-24 2-46-14-42 2-46 18Z" fill="#c9912f" ${DR_INK}/><path d="M-30 2Q-10-28 20-20T44 4Q26 26 2 24T-30 2Z" fill="#e8b44a" ${DR_INK}/><path d="M-10-14Q8-34 26-18Z" fill="#c9912f" ${DR_INK}/><path d="M-8 22 0 32 8 23Z" fill="#c9912f" ${DR_INK}/><g fill="none" stroke="#b07a1e" stroke-width="2"><path d="M-14 0q6 6 0 12M-2-6q6 6 0 12M-2 8q6 6 0 12M10-12q6 6 0 12M10 2q6 6 0 12"/></g>${drEye(33,-3)}<path d="M26-12q-5 12 0 24" fill="none" stroke="#33230f" stroke-width="2"/>`,
  '상어':DR_WATER+`<path d="M-26 0-46-24-40 0-46 12Z" fill="#7c8fa3" ${DR_INK}/><path d="M-34 2Q-4-22 46 2Q-2 20-34 2Z" fill="#8fa2b5" ${DR_INK}/><path d="M-22 5Q8 20 44 4Q10 10-22 5Z" fill="#f1f5f8"/><path d="M-6-13 6-36 14-13Z" fill="#7c8fa3" ${DR_INK}/><path d="M4 8-6 26 18 9Z" fill="#7c8fa3" ${DR_INK}/><path d="M24 8l4-4 4 4 4-4 4 3" fill="#fff" stroke="#33230f" stroke-width="1.800"/>${drEye(33,-4)}<path d="M18-7v9M22-7v9" stroke="#33230f" stroke-width="2"/>`,
  '돌고래':DR_WATER+`<path d="M-30 8-48 2-38 16-42 30-26 16Z" fill="#5b8fc4" ${DR_INK}/><path d="M-32 12Q-20-22 16-18Q34-16 36-6L48-2Q46 4 34 4Q10 8-8 22-24 24-32 12Z" fill="#6ba3d8" ${DR_INK}/><path d="M-10 18Q10 6 34 3Q16-2-2 4T-22 18Z" fill="#eef6fb"/><path d="M-6-14-6-34 12-18Z" fill="#5b8fc4" ${DR_INK}/><path d="M6 8 2 26 18 6Z" fill="#5b8fc4" ${DR_INK}/>${drEye(29,-7)}`,
  '뱀':`<path d="M-42 26Q-20 34-20 16T0 8 18 20 34 8 22-10 26-22" fill="none" stroke="#33230f" stroke-width="16" stroke-linecap="round"/><path d="M-42 26Q-20 34-20 16T0 8 18 20 34 8 22-10 26-22" fill="none" stroke="#6fae4a" stroke-width="11.500" stroke-linecap="round"/><path d="M-42 26Q-20 34-20 16T0 8 18 20 34 8 22-10 26-22" fill="none" stroke="#d8c04a" stroke-width="4" stroke-dasharray="5 7"/><ellipse cx="29" cy="-26" rx="14" ry="10" fill="#6fae4a" ${DR_INK}/>${drEye(33,-29)}<path d="M43-24h6l4-3M49-24l4 3" stroke="#d5301f" stroke-width="2" fill="none"/>`,
  '지렁이':`<path d="M-42 14Q-28-14-10 6T20 8 40-12" fill="none" stroke="#33230f" stroke-width="16" stroke-linecap="round"/><path d="M-42 14Q-28-14-10 6T20 8 40-12" fill="none" stroke="#e08a86" stroke-width="11.500" stroke-linecap="round"/><path d="M-42 14Q-28-14-10 6T20 8 40-12" fill="none" stroke="#b95a58" stroke-width="11.500" stroke-dasharray="1.800 6"/><path d="M12 8Q22 10 28 2" fill="none" stroke="#f4b9b2" stroke-width="11"/>`,
  '달팽이':`<path d="M-40 28Q-44 18-30 18H22Q26 0 32-6T46 6Q46 28 30 28Z" fill="#e2c08a" ${DR_INK}/><path d="M32-6 28-26M42-4 46-24" stroke="#c49a5c" stroke-width="4" stroke-linecap="round"/><circle cx="28" cy="-28" r="4" fill="#1c130a"/><circle cx="46" cy="-26" r="4" fill="#1c130a"/><circle cx="-6" cy="-2" r="24" fill="#a8653a" ${DR_INK}/><path d="M-6-2a5 5 0 0 1 9 3 11 11 0 0 1-20 1 16 16 0 0 1 28-14 20 20 0 0 1 4 22" fill="none" stroke="#f0cd9a" stroke-width="4" stroke-linecap="round"/>`,
  '거미':`<g fill="none" stroke="#33230f" stroke-width="3.200" stroke-linecap="round"><path d="M-6-8-26-24-40-12M-8-3-32-8-46 8M-8 3-30 8-42 26M-5 8-20 22-24 36M6-8 26-24 40-12M8-3 32-8 46 8M8 3 30 8 42 26M5 8 20 22 24 36"/></g><ellipse cx="0" cy="12" rx="16" ry="18" fill="#5a4a6e" ${DR_INK}/><path d="M-7 8 0 16 7 8M-7 17 0 25 7 17" stroke="#e0b34a" stroke-width="3" fill="none"/><circle cx="0" cy="-12" r="11" fill="#6f5c86" ${DR_INK}/>${drEye(-4,-15,2.600)}${drEye(4,-15,2.600)}`,
  '꿀벌':`<ellipse cx="-19" cy="-9" rx="19" ry="10" transform="rotate(24 -19 -9)" fill="#dff2ff" fill-opacity=".9" ${DR_INK}/><ellipse cx="19" cy="-9" rx="19" ry="10" transform="rotate(-24 19 -9)" fill="#dff2ff" fill-opacity=".9" ${DR_INK}/><g fill="none" stroke="#33230f" stroke-width="3" stroke-linecap="round"><path d="M-7-12-19-20-23-30M-8-7-24-3-30 5M-6-2-18 12-20 24M7-12 19-20 23-30M8-7 24-3 30 5M6-2 18 12 20 24"/></g><ellipse cx="0" cy="13" rx="12" ry="20" fill="#f7c53a" ${DR_INK}/><path d="M-12 6H12M-13 15H13M-9 24H9" stroke="#33230f" stroke-width="5"/><circle cx="0" cy="-8" r="10" fill="#e0a72c" ${DR_INK}/><circle cx="0" cy="-21" r="9" fill="#33230f"/><path d="M-4-28Q-8-38-14-37M4-28Q8-38 14-37" fill="none" stroke="#33230f" stroke-width="2.600" stroke-linecap="round"/><circle cx="-4" cy="-22" r="2.500" fill="#fff"/><circle cx="4" cy="-22" r="2.500" fill="#fff"/>`,
  '나비':`<path d="M-4-4Q-14-40-42-32T-26 0Q-44 6-34 26T-4 8ZM4-4Q14-40 42-32T26 0Q44 6 34 26T4 8Z" fill="#f08a4a" ${DR_INK}/><g fill="#ffe08a"><circle cx="-29" cy="-20" r="6"/><circle cx="29" cy="-20" r="6"/><circle cx="-23" cy="15" r="5"/><circle cx="23" cy="15" r="5"/></g><g fill="none" stroke="#33230f" stroke-width="2.200" stroke-linecap="round"><path d="M-3-4-10-1-12 5M-3 1-10 5-11 12M-3 6-9 12-8 19M3-4 10-1 12 5M3 1 10 5 11 12M3 6 9 12 8 19"/></g><ellipse cx="0" cy="5" rx="4.500" ry="20" fill="#5a3a22" ${DR_INK}/><circle cx="0" cy="-17" r="6" fill="#5a3a22" ${DR_INK}/><path d="M-2-22Q-6-34-14-36M2-22Q6-34 14-36" fill="none" stroke="#33230f" stroke-width="2.400" stroke-linecap="round"/><circle cx="-14" cy="-36" r="2.400" fill="#33230f"/><circle cx="14" cy="-36" r="2.400" fill="#33230f"/>`,
  '사슴벌레':`<g transform="rotate(-90)">${drLegs([[-16,-10],[-4,0],[8,9]],13,16)}</g><path d="M-12 4Q-34 8-36 28Q-20 30-10 18ZM12 4Q34 8 36 28Q20 30 10 18Z" fill="#dfe6c8" fill-opacity=".9" ${DR_INK}/><path d="M0-4Q-17-4-17 12T0 36Q17 28 17 12T0-4Z" fill="#6d3b1e" ${DR_INK}/><path d="M0-3V35" stroke="#33230f" stroke-width="2.400"/><path d="M-10 4Q-12 14-8 24" stroke="#fff" stroke-opacity=".4" stroke-width="3" fill="none"/><rect x="-14" y="-14" width="28" height="11" rx="5" fill="#54290f" ${DR_INK}/><rect x="-11" y="-23" width="22" height="10" rx="4" fill="#6d3b1e" ${DR_INK}/><path d="M-7-23Q-20-30-9-40L-7-35Q-11-31-4-24ZM7-23Q20-30 9-40L7-35Q11-31 4-24Z" fill="#54290f" ${DR_INK}/><path d="M-11-19Q-22-20-26-27M11-19Q22-20 26-27" fill="none" stroke="#33230f" stroke-width="2.400" stroke-linecap="round"/>`,
  '일개미':`<g transform="rotate(-90)">${drLegs([[-4,-12],[1,0],[6,12]],5,21)}</g><ellipse cx="0" cy="22" rx="12" ry="15" fill="#4a2a1c" ${DR_INK}/><path d="M-8 18H8M-8 26H8" stroke="#8a5a3c" stroke-width="2"/><ellipse cx="0" cy="0" rx="7" ry="9" fill="#5e3826" ${DR_INK}/><circle cx="0" cy="-17" r="10" fill="#4a2a1c" ${DR_INK}/><path d="M-5-25-12-32-20-30M5-25 12-32 20-30" fill="none" stroke="#33230f" stroke-width="2.600" stroke-linecap="round"/><circle cx="-4" cy="-18" r="2.500" fill="#fff"/><circle cx="4" cy="-18" r="2.500" fill="#fff"/>`,
  '잠자리':`<g fill="#dff2ff" fill-opacity=".92" ${DR_INK}><ellipse cx="-24" cy="-14" rx="23" ry="7" transform="rotate(8 -24 -14)"/><ellipse cx="24" cy="-14" rx="23" ry="7" transform="rotate(-8 24 -14)"/><ellipse cx="-22" cy="1" rx="21" ry="7" transform="rotate(-12 -22 1)"/><ellipse cx="22" cy="1" rx="21" ry="7" transform="rotate(12 22 1)"/></g><g fill="none" stroke="#33230f" stroke-width="2.200" stroke-linecap="round"><path d="M-4-16-11-22-10-29M-4-11-12-7-15-1M-4-6-9 4-7 11M4-16 11-22 10-29M4-11 12-7 15-1M4-6 9 4 7 11"/></g><rect x="-3.500" y="-6" width="7" height="42" rx="3.500" fill="#d5432e" ${DR_INK}/><path d="M-3 6H3M-3 14H3M-3 22H3M-3 29H3" stroke="#33230f" stroke-width="1.800"/><ellipse cx="0" cy="-11" rx="7" ry="9" fill="#e05a3c" ${DR_INK}/><circle cx="-5" cy="-24" r="6" fill="#3f9e6c" ${DR_INK}/><circle cx="5" cy="-24" r="6" fill="#3f9e6c" ${DR_INK}/><path d="M-2-29-4-35M2-29 4-35" stroke="#33230f" stroke-width="2" stroke-linecap="round"/>`,
};
// 교과서에서 가져온 낱말처럼 그림이 없으면 이름만 크게 적습니다
const drCard=name=>DR_ART[name]?`<svg viewBox="-50 -42 100 80" aria-hidden="true">${DR_ART[name]}</svg><span>${name}</span>`:`<span>${escapeText(name)}</span>`;
const drText=name=>DR_ART[name]?'':' is-text';
const DR_HANDLE=art(120,62,`<rect x="4" y="4" width="112" height="54" rx="6" fill="url(#drWood)" stroke="#2a170a" stroke-width="3"/><rect x="12" y="11" width="96" height="40" rx="4" fill="none" stroke="#2a170a" stroke-width="2.500"/><circle cx="36" cy="24" r="6" fill="#e6b85c" stroke="#5a3a12" stroke-width="2"/><circle cx="84" cy="24" r="6" fill="#e6b85c" stroke="#5a3a12" stroke-width="2"/><path d="M36 26Q36 48 60 48T84 26" fill="none" stroke="#5a3a12" stroke-width="10" stroke-linecap="round"/><path d="M36 26Q36 48 60 48T84 26" fill="none" stroke="#ffd98a" stroke-width="6" stroke-linecap="round"/>`);
const scene={
  view(){
    return world('dr',`<h2>같은 서랍에 들어갈 카드를 모두 고르세요</h2><div class="dr-top"><div class="dr-cabinet">
      ${[['is-in','서랍 안',r.inside],['is-out','서랍 밖',r.outside]].map(([c,name,list])=>`<div class="dr-box ${c}"><div class="dr-row" style="--n:${list.length}">${list.map(n=>`<div class="dr-card${drText(n)}">${drCard(n)}</div>`).join('')}</div><span class="dr-plate">${name}</span></div>`).join('')}</div>
      <div class="dr-rules"><strong>기준은 이 중 하나입니다</strong><ul>${r.rules.map(t=>`<li>${escapeText(t)}</li>`).join('')}</ul></div></div>
      <div class="dr-shelf">${r.options.map((n,i)=>`<button class="dr-card dr-pick${drText(n)}" data-pick="${i}">${drCard(n)}</button>`).join('')}<button class="bare dr-go" id="commit">${DR_HANDLE}<span id="dr-count">서랍 닫기</span></button></div>`);
  },
  sync(last){
    if(last!==undefined)sound((noise,tone)=>{noise(0,.1,'highpass',1600,3000,.12);tone(.02,.08,'sine',has(last)?420:300,has(last)?300:200,.16);});
    $('dr-count').textContent=picks.length?picks.length+'장 넣고 서랍 닫기':'서랍 닫기';
  },
  play(gain,done){
    const box=stage.querySelector('.dr-box.is-in'), dr=stage.querySelector('.dr');
    picks.forEach((i,k)=>flyTo(stage.querySelector(`[data-pick="${i}"]`),box,{ms:620,delay:k*110,scale:.5,lift:50,fade:true}));
    const shut=650+picks.length*110;
    sound((noise,tone)=>{picks.forEach((_,k)=>noise(k*.11,.3,'bandpass',500,1600,.16));noise(shut/1000,.35,'lowpass',500,160,.6);tone(shut/1000+.28,.2,'sine',120,45,.7);gain>=10?chime(tone,shut/1000+.8):gain>0?tone(shut/1000+.8,.4,'sine',660,660,.14):buzz(tone,shut/1000+.8);});
    after(shut,()=>dr.classList.add('is-shut'));
    after(shut+650,()=>{
      // 서랍에 들어간 카드를 되돌리고, 기준과 답을 밝힙니다
      stage.querySelectorAll('.dr-pick.active').forEach(b=>{b.getAnimations&&b.getAnimations().forEach(a=>a.cancel());b.classList.add('is-back');});
      dr.classList.add('is-open');
      stage.querySelectorAll('.dr-rules li').forEach(li=>li.classList.toggle('is-key',r.note.includes('‘'+li.textContent+'’')));
      stage.querySelectorAll('[data-pick]').forEach((b,i)=>{b.classList.toggle('is-right',r.answer.includes(i));b.classList.toggle('is-wrong',has(i)&&!r.answer.includes(i));});
    });
    after(shut+1250,done);
  },
};
