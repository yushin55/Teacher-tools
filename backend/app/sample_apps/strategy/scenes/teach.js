// 분류기를 가르쳐라: 화면이 분류 결과로 갈립니다. 왼쪽 빛나는 분류대 두 칸의 너비가 곧 분류한 개수이고, 오른쪽 조종반에서 명령문을 고칩니다. 잘못 들어간 자료에는 가위표가 쳐집니다.
css(`
:root{--bg:#05080e;--light:#24406b;--lx:30%;--ly:20%;--key:#5fe0c0;--field:#0a1120;--go:#ffd23f;--go-ink:#1d1600;--pick:#ffd23f;--pick-ink:#1d1600;--strip:#0a1120}
/* 밤의 연구실. 아래에서 빛이 올라오는 분류대 두 칸과, 명령을 고치는 조종반입니다 */
.tc-bins{position:absolute;left:calc((100vw - var(--u)*100)/-2);top:calc(var(--u)*-.4);bottom:calc(var(--u)*.6);width:calc((100vw - var(--u)*100)/2 + var(--u)*63);z-index:-1;display:grid;color:#17222e;transition:grid-template-columns .5s}
.tc-bin{min-width:0;padding:calc(var(--u)*1) calc(var(--u)*1) 0;background:linear-gradient(165deg,#e6eee9,#c3d4cb 60%,#a4bab0);box-shadow:inset 0 0 0 calc(var(--u)*.35) #0a1120,inset 0 calc(var(--u)*1.2) calc(var(--u)*1.2) calc(var(--u)*-.2) #0004}.tc-bin.is-one{padding-left:calc((100vw - var(--u)*100)/2);background:linear-gradient(165deg,#f5e8c8,#e5cd95 60%,#cdaf72)}
.tc-bin>b{display:flex;align-items:baseline;justify-content:space-between;font:700 calc(var(--u)*2.2)/1.2 var(--myung)}.tc-bin>b span{font:800 calc(var(--u)*3.8)/1 var(--sign);padding-top:.1em}
.tc-list{display:grid;grid-template-columns:repeat(var(--c),minmax(0,1fr));gap:calc(var(--u)*.6) calc(var(--u)*.8);margin-top:calc(var(--u)*.5)}
.tc-item{position:relative;margin:0;text-align:center;font-size:calc(var(--u)*1.6);line-height:1.2}.tc-item svg{width:100%;height:calc(var(--u)*6.4);filter:drop-shadow(0 calc(var(--u)*.3) calc(var(--u)*.3) #0005)}.is-tight .tc-item svg{height:calc(var(--u)*4.5)}
.tc-item figcaption{font-weight:700}.tc-item small{display:block;font-weight:500;font-size:calc(var(--u)*1.45)}
.tc-item.is-wrong::after{content:"";position:absolute;left:50%;top:0;width:calc(var(--u)*7);height:calc(var(--u)*6);margin-left:calc(var(--u)*-3.5);background:linear-gradient(to top right,transparent 46%,#c41e14 46% 54%,transparent 54%),linear-gradient(to bottom right,transparent 46%,#c41e14 46% 54%,transparent 54%)}
.tc-item.is-wrong figcaption{color:#9c120b}
.tc-text .tc-item{padding:calc(var(--u)*.5) calc(var(--u)*.8);text-align:left;background:#fffdf6;box-shadow:0 calc(var(--u)*.2) calc(var(--u)*.6) #0004}.tc-text .tc-item q{quotes:none;display:block;font-size:calc(var(--u)*1.55);font-weight:600;line-height:1.3}.tc-text .tc-item.is-wrong{outline:calc(var(--u)*.45) solid #c41e14}.tc-text .tc-item.is-wrong::after{display:none}
.tc-side{position:absolute;left:calc(var(--u)*63);right:calc((100vw - var(--u)*100)/-2);top:-60vh;bottom:-60vh;z-index:-1;background:linear-gradient(90deg,#101b33,#080d1a);border-left:1px solid #3c528a}
.tc-card{position:absolute;left:calc(var(--u)*66);right:0;top:calc(var(--u)*-3.6);height:calc(var(--u)*40.4);display:flex;flex-direction:column;color:#fff}
.tc-order{flex:0 0 calc(var(--u)*11.4);font:700 calc(var(--u)*2.1)/1.45 var(--myung)}.tc-order b{color:var(--pick)}.tc-order em{font-style:normal;color:#ff9c8f;text-decoration:underline wavy 2px}
.tc-rows{flex:1;display:grid;grid-auto-rows:1fr;border-top:1px solid #5a6da3}
.tc-cell{display:grid;grid-template-columns:minmax(0,1fr) calc(var(--u)*17.4);align-items:center;border-bottom:1px solid #2e3f6b;font-size:calc(var(--u)*1.65);line-height:1.2}.tc-cell.is-logic{grid-template-columns:minmax(0,1fr) calc(var(--u)*20)}
.tc-cell div{display:grid;grid-template-columns:1fr 1fr;padding:calc(var(--u)*.2);background:#04070f;box-shadow:inset 0 0 0 1px #2e3f6b}.tc-cell button{min-height:0;height:calc(var(--u)*2.7);padding:0 .3em;border:0;background:none;font-size:calc(var(--u)*1.6);font-weight:600;color:#b3bfe2}.tc-cell button:hover:not(:disabled){background:#22335f}.tc-cell button.active,.tc-cell button.active:hover:not(:disabled){color:var(--pick-ink);background:var(--pick);font-weight:800}.tc-cell button:disabled:not(.active){color:#67759f}
.dock{grid-template-columns:calc(var(--u)*60) minmax(0,1fr);gap:calc(var(--u)*6)}.dock-go{gap:calc(var(--u)*1)}.dock-go button{flex:1;min-width:0;min-height:calc(var(--foot)*.66);padding:0 .4em;font-size:calc(var(--u)*1.7);font-weight:700;line-height:1.2;border-color:#8fa3dd}.dock-go button.primary{font-size:calc(var(--u)*1.7)}.dock-go button:disabled{color:#7685b3;border-color:#3a4c7d}.dock-go button:not(.primary):hover:not(:disabled){background:#22335f}
@media(min-width:701px){#turn{margin-left:auto}body:has(.play) header{padding-right:calc(100vw - (100vw - var(--u)*100)/2 - var(--u)*61)!important}}
@media(max-width:700px){.dock{grid-template-columns:1fr;gap:8px}.dock-go button,.dock-go button.primary{font-size:16px;min-height:52px}#stage .play .tc-side{display:none}#stage .play .tc-bins{margin:0 -14px;width:auto;grid-template-columns:1fr!important}.tc-bin,.tc-bin.is-one{padding:12px 14px}.tc-list{grid-template-columns:repeat(4,minmax(0,1fr))}.tc-text .tc-list{grid-template-columns:1fr}.tc-bin>b{font-size:18px}.tc-bin>b span{font-size:26px}.tc-item,.tc-item small,.tc-text .tc-item q{font-size:15px}.tc-item svg,.is-tight .tc-item svg{height:48px}.tc-item.is-wrong::after{width:56px;height:48px;margin-left:-28px}#stage .play .tc-card{padding:14px;margin:0 -14px;width:auto;background:#101b33}.tc-order{flex:none;font-size:18px;margin-bottom:10px}.tc-cell,.tc-cell.is-logic{grid-template-columns:1fr 176px;min-height:52px;font-size:16px}.tc-cell button{height:44px;font-size:15px}}
`);
// ---- 자료 그림: 색종이를 오려 붙인 것처럼 면으로만 (100×70) ----
const tcFish=(c,dark,more='',eye='#fff')=>`<path d="M30 35 6 14Q13 35 6 56Z" fill="${dark}"/><path d="M44 17Q56 4 70 15ZM46 53Q56 65 66 54Z" fill="${dark}"/><path d="M24 35Q46 6 76 16 92 22 94 35 92 48 76 54 46 64 24 35Z" fill="${c}"/>${more}<circle cx="78" cy="29" r="5.500" fill="${eye}"/><circle cx="79" cy="29" r="2.600" fill="#17222e"/>`;
const tcEel=(c,dark,eye='#fff')=>`<path d="M8 52Q20 20 38 36T66 40 90 24" fill="none" stroke="${dark}" stroke-width="20" stroke-linecap="round"/><path d="M8 52Q20 20 38 36T66 40 90 24" fill="none" stroke="${c}" stroke-width="13" stroke-linecap="round"/><circle cx="89" cy="22" r="4" fill="${eye}"/><circle cx="90" cy="22" r="1.900" fill="#17222e"/>`;
const tcBag=(c,dark)=>`<path d="M30 6Q26 22 40 24H60Q74 22 70 6L64 6Q64 17 56 17H44Q36 17 36 6Z" fill="${dark}"/><path d="M26 22H74L82 62Q50 72 18 62Z" fill="${c}"/><path d="M38 30 34 60M58 28 64 62" stroke="${dark}" stroke-width="3"/>`;
const tcBottle=(c,cap,label='',soft=1)=>`<path d="M43 2H57V10H43Z" fill="${cap}"/><path d="M44 12H56V19Q68 24 68 34V62Q68 68 62 68H38Q32 68 32 62V34Q32 24 44 19Z" fill="${c}"/>${soft?'<path d="M32 44H68M32 57H68" stroke="#17222e" stroke-opacity=".25" stroke-width="3"/>':'<path d="M39 32V60" stroke="#fff" stroke-opacity=".7" stroke-width="4"/>'}${label}`;
const tcLabel=(c,t,y=34)=>`<path d="M32 ${y}H68V${y+19}H32Z" fill="${c}"/><text x="50" y="${y+14}" text-anchor="middle" style="font:800 12px var(--sans)" fill="#fff">${t}</text>`;
const tcCan=(c,label='')=>`<path d="M34 10H66V62H34Z" fill="${c}"/><ellipse cx="50" cy="62" rx="16" ry="4" fill="${c}"/><ellipse cx="50" cy="10" rx="16" ry="4.500" fill="#e9edf0" stroke="#8a969f" stroke-width="2"/><path d="M40 14V60" stroke="#fff" stroke-opacity=".6" stroke-width="4"/>${label}`;
const tcKey='<path d="M46 14V4M38 4H54" stroke="#5b6670" stroke-width="5" fill="none"/>';
const TC_ART={
  fishO:tcFish('#ee7a22','#c25a0e'),fishK:tcFish('#2b2f36','#14161a'),fishB:tcFish('#2f79c8','#1d5595'),fishR:tcFish('#d13a2c','#9e2318'),fishS:tcFish('#dfe6ea','#a4b1ba'),
  fishY:tcFish('#f3cf3a','#c79d12','<path d="M44 14 40 52M57 12V57M69 14 71 55" stroke="#2b2f36" stroke-width="5"/>'),
  toyfish:tcFish('#e85fa0','#b23b77','<path d="M40 27H66V43H40Z" fill="#fff"/><text x="53" y="39.500" text-anchor="middle" style="font:800 12px var(--sans)" fill="#17222e">TOY</text>'),
  windfish:tcFish('#55b56c','#2f8245','<path d="M52 14V56" stroke="#2f8245" stroke-width="2.500" stroke-dasharray="4 3"/>')+tcKey,
  lure:`<path d="M30 48q-2 14 8 12M58 50q-2 14 8 12" stroke="#5b6670" stroke-width="3" fill="none"/><path d="M4 34Q30 14 70 20 90 24 95 34 90 44 70 48 30 52 4 34Z" fill="#c9e04a"/><path d="M4 34 0 22V46Z" fill="#8aa31a"/><text x="48" y="39" text-anchor="middle" style="font:800 12px var(--sans)" fill="#17222e">LURE</text><circle cx="82" cy="31" r="4.500" fill="#fff"/><circle cx="83" cy="31" r="2.200" fill="#17222e"/>`,
  eelK:tcEel('#3b4048','#17191d'),eelG:tcEel('#6d8f4e','#47642d'),eelS:tcEel('#eef2f5','#9fadb7'),
  ray:'<path d="M50 60 60 70 94 66" stroke="#5a6f86" stroke-width="4" fill="none"/><path d="M50 6Q66 12 96 34 70 40 54 60H46Q30 40 4 34 34 12 50 6Z" fill="#7f97b0"/><circle cx="42" cy="20" r="4" fill="#fff"/><circle cx="58" cy="20" r="4" fill="#fff"/><circle cx="42" cy="20" r="2" fill="#17222e"/><circle cx="58" cy="20" r="2" fill="#17222e"/>',
  puffer:'<path d="M22 14 14 6M40 5 38 -2M62 5 66 -2M80 16 88 8M22 56 14 64M42 65 40 72M62 65 66 72" stroke="#a37a12" stroke-width="4"/><path d="M22 35 4 22V48Z" fill="#c79d12"/><circle cx="52" cy="35" r="31" fill="#ecc94b"/><path d="M26 48Q52 72 78 48 66 66 52 66T26 48Z" fill="#fff"/><path d="M46 38 34 32V46Z" fill="#c79d12"/><circle cx="66" cy="28" r="6" fill="#fff"/><circle cx="67" cy="28" r="3" fill="#17222e"/>',
  bagK:tcBag('#33383f','#17191d'),bagW:tcBag('#ffffff','#b9c3ca'),bagC:tcBag('#e4f4fb','#8fbdd2').replace('fill="#e4f4fb"','fill="#e4f4fb" fill-opacity=".65" stroke="#8fbdd2" stroke-width="2"'),
  snack:'<path d="M24 6H76V64H24Z" fill="#d8412f"/><path d="M24 6l4 5 5-5 5 5 5-5 5 5 5-5 5 5 5-5 5 5 5-5 4 5M24 64l4-5 5 5 5-5 5 5 5-5 5 5 5-5 5 5 5-5 5 5 4-5" stroke="#fff" stroke-width="2" fill="none"/><g transform="translate(30 32) scale(.4)">'+tcFish('#f3cf3a','#c79d12')+'</g><text x="50" y="27" text-anchor="middle" style="font:800 13px var(--sans)" fill="#fff">과자</text>',
  tire:'<circle cx="50" cy="35" r="32" fill="#2b2f36"/><circle cx="50" cy="35" r="15" fill="#aab4bb"/><circle cx="50" cy="35" r="25" fill="none" stroke="#59616b" stroke-width="3" stroke-dasharray="6 4"/>',
  bottle:tcBottle('#cfe9f6','#2f79c8',tcLabel('#2f79c8','샘물')),bottleC:tcBottle('#d9eff8','#ffffff'),bottleG:tcBottle('#4aa35f','#2c6f3d'),bottleB:tcBottle('#9a6233','#5f3a1a'),
  glassC:tcBottle('#e6f3f2','#8a969f','',0),glassG:tcBottle('#2c7a4b','#17462a','',0),glassB:tcBottle('#6f4120','#3f230e','',0),
  jar:'<path d="M30 6H70V17H30Z" fill="#c8321f"/><path d="M28 19H72V60Q72 68 64 68H36Q28 68 28 60Z" fill="#e6f3f2"/><path d="M31 36H69V60Q69 65 64 65H36Q31 65 31 60Z" fill="#8c1f3a"/><path d="M37 24V58" stroke="#fff" stroke-width="4"/>',
  yogurt:`<path d="M30 14H70L65 64H35Z" fill="#fff"/><path d="M26 8H74V15H26Z" fill="#f3a5bd"/><path d="M31.500 28H68.500L67 46H33Z" fill="#d13a6a"/><text x="50" y="41.500" text-anchor="middle" style="font:800 11px var(--sans)" fill="#fff">요구르트</text>`,
  shampoo:'<path d="M46 12H54V4H70V9H54" fill="none" stroke="#2f5f8f" stroke-width="5"/><path d="M42 12H58V20H42Z" fill="#2f5f8f"/><path d="M30 20H70V68H30Z" fill="#7db7e0"/><path d="M30 34H70V54H30Z" fill="#fff"/><text x="50" y="48.500" text-anchor="middle" style="font:800 12px var(--sans)" fill="#2f5f8f">샴푸</text>',
  can:tcCan('#c8321f',tcLabel('#8c140f','콜라',26)),canS:tcCan('#b4bec6'),canG:tcCan('#3f9a5b'),
  tin:'<path d="M22 20H78V58H22Z" fill="#aeb8c0"/><path d="M22 30H78M22 39H78M22 48H78" stroke="#83909a" stroke-width="2.500"/><ellipse cx="50" cy="58" rx="28" ry="6" fill="#aeb8c0"/><ellipse cx="50" cy="20" rx="28" ry="7" fill="#dfe5e9" stroke="#83909a" stroke-width="2"/>',
  cupC:'<path d="M30 14H70L63 66H37Z" fill="#e4f4fb" stroke="#8fbdd2" stroke-width="2.500"/><path d="M26 8H74V15H26Z" fill="#c3e2ef"/><path d="M58 8 66 -4" stroke="#d13a2c" stroke-width="4"/>',
  glassCup:'<path d="M30 8H70L65 64H35Z" fill="#edf7f7" stroke="#7fa9ad" stroke-width="3"/><path d="M33 34H67L65 61H35Z" fill="#9fd0e4"/><path d="M39 14 41 58" stroke="#fff" stroke-width="4"/>',
  straw:'<path d="M18 62 60 20 82 12" fill="none" stroke="#fff" stroke-width="9"/><path d="M18 62 60 20 82 12" fill="none" stroke="#d13a2c" stroke-width="9" stroke-dasharray="7 7"/>',
  rope:'<path d="M6 46Q24 10 40 34T72 38 94 18" fill="none" stroke="#7d5524" stroke-width="12"/><path d="M6 46Q24 10 40 34T72 38 94 18" fill="none" stroke="#d9ad66" stroke-width="8" stroke-dasharray="7 3"/>',
  brush:'<path d="M8 44 70 26 72 34 10 52Z" fill="#2f79c8"/><path d="M68 26 92 19 94 27 71 34Z" fill="#2f79c8"/><path d="M70 25 66 12 88 5 92 19Z" fill="#fff" stroke="#b9c3ca" stroke-width="2"/>',
  boot:'<path d="M34 4H62V40L88 48Q92 62 84 62H34Z" fill="#33383f"/><path d="M32 60H88V67H32Z" fill="#17191d"/><path d="M34 12H62" stroke="#59616b" stroke-width="4"/><path d="M48 14V44" stroke="#59616b" stroke-width="2.500" stroke-dasharray="4 3"/>',
  glove:'<path d="M34 68V44L22 30Q20 22 28 24L36 32V10Q40 3 44 10V28 6Q48 -1 52 6V28 9Q57 3 60 10V30 16Q66 11 68 18V46L64 68Z" fill="#ef7fa5"/><path d="M34 60H65" stroke="#c44d78" stroke-width="4"/>',
  doll:'<circle cx="34" cy="12" r="8" fill="#a56c34"/><circle cx="66" cy="12" r="8" fill="#a56c34"/><circle cx="50" cy="22" r="19" fill="#c98a4c"/><ellipse cx="50" cy="54" rx="20" ry="16" fill="#c98a4c"/><ellipse cx="50" cy="28" rx="8" ry="6" fill="#f0d5ae"/><circle cx="43" cy="19" r="2.600" fill="#17222e"/><circle cx="57" cy="19" r="2.600" fill="#17222e"/><path d="M50 42V68" stroke="#7a4a22" stroke-width="2.500" stroke-dasharray="4 3"/>',
  crab:'<path d="M20 44 6 52M24 52 12 62M80 44 94 52M76 52 88 62" stroke="#b03a1c" stroke-width="5"/><path d="M26 30Q14 26 12 12L20 18 26 8Q30 20 32 28ZM74 30Q86 26 88 12L80 18 74 8Q70 20 68 28Z" fill="#e2582f"/><ellipse cx="50" cy="42" rx="30" ry="19" fill="#e2582f"/><path d="M42 24V14M58 24V14" stroke="#b03a1c" stroke-width="4"/><circle cx="42" cy="13" r="5" fill="#fff"/><circle cx="58" cy="13" r="5" fill="#fff"/><circle cx="42" cy="13" r="2.500" fill="#17222e"/><circle cx="58" cy="13" r="2.500" fill="#17222e"/>',
  jelly:'<path d="M32 36Q26 52 34 68M44 38Q50 52 42 68M56 38Q50 54 58 68M68 36Q74 52 66 68" fill="none" stroke="#b79be0" stroke-width="4"/><path d="M20 38Q20 4 50 4T80 38Q72 32 65 38 57 32 50 38 42 32 35 38 27 32 20 38Z" fill="#d8c6f2"/>',
  octo:'<path d="M34 40Q20 48 10 62M42 44Q36 58 28 68M50 46V70M58 44Q64 58 72 68M66 40Q80 48 90 62" fill="none" stroke="#a8325c" stroke-width="8" stroke-linecap="round"/><ellipse cx="50" cy="26" rx="22" ry="24" fill="#cf4a78"/><circle cx="42" cy="30" r="5" fill="#fff"/><circle cx="58" cy="30" r="5" fill="#fff"/><circle cx="42" cy="30" r="2.500" fill="#17222e"/><circle cx="58" cy="30" r="2.500" fill="#17222e"/>',
  shard:'<path d="M20 60 34 14 52 30 48 62ZM56 22 84 34 72 60 58 48Z" fill="#dff1f2" stroke="#7fa9ad" stroke-width="3"/>',
  star:'<path d="M50 2 60 25 86 26 66 42 74 67 50 52 26 67 34 42 14 26 40 25Z" fill="#ee7a22" stroke="#ee7a22" stroke-width="6" stroke-linejoin="round"/><path d="M50 14V36M72 30 52 37M64 56 51 38M36 56 49 38M28 30 48 37" stroke="#fbd0a8" stroke-width="3.500" stroke-dasharray="1 6" stroke-linecap="round"/>',
  turtle:'<path d="M28 46Q12 52 10 64 26 64 38 54ZM66 50Q74 66 88 66 86 54 76 44Z" fill="#5f9a56"/><circle cx="84" cy="28" r="10" fill="#5f9a56"/><ellipse cx="48" cy="34" rx="32" ry="22" fill="#3b6b3a"/><path d="M48 14 60 26 56 44H40L36 26ZM18 32H36M60 26 78 28M40 44 32 54M56 44 64 53" stroke="#8fc07f" stroke-width="3" fill="none"/><circle cx="87" cy="25" r="2.400" fill="#17222e"/>',
  boat:'<path d="M12 42H90L78 62H24Z" fill="#c8321f"/><path d="M34 24H64V42H34Z" fill="#fff"/><path d="M42 8H52V24H42Z" fill="#2f79c8"/><path d="M40 29H46V36H40ZM52 29H58V36H52Z" fill="#7db7e0"/><circle cx="30" cy="51" r="2" fill="#fff"/><circle cx="72" cy="51" r="2" fill="#fff"/>',
  net:'<path d="M10 12Q50 30 90 12L78 62Q50 72 22 62Z" fill="none" stroke="#2c7a4b" stroke-width="4"/><path d="M24 17 34 66M40 21 45 68M60 21 55 68M76 17 66 66M13 26Q50 42 87 26M17 41Q50 56 83 41M20 54Q50 66 80 54" stroke="#2c7a4b" stroke-width="2.500" fill="none"/>',
};
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.tc-order','로봇의 AI는 <mark>이 명령</mark>대로만 나눕니다'],
    ['#tc-bins','명령이 허술해서 <mark>✕ 표시</mark>처럼 잘못 나눈 것이 생겼습니다'],
    ['.tc-rows','조건을 눌러 <mark>명령을 더 정확하게</mark> 고치세요'],
    ['.dock-go','세 번까지 <mark>연습</mark>시키고, 처음 보는 자료로 <mark>시험</mark>을 봅니다. 맞힌 개수가 점수입니다'],
  ],
  mat:'screen',
  prop:()=>art(280,150,'<defs><radialGradient id="tca"><stop stop-color="#fff3d2"/><stop offset="1" stop-color="#e2933a"/></radialGradient><radialGradient id="tcb"><stop stop-color="#e9fff7"/><stop offset="1" stop-color="#5db3a0"/></radialGradient></defs><path d="M0 16H136V134H0Z" fill="url(#tca)"/><path d="M144 16H280V134H144Z" fill="url(#tcb)"/>'+[[18,38,'fishO'],[178,34,'bottle'],[76,74,'fishB'],[208,72,'boot']].map(([x,y,k])=>`<g transform="translate(${x} ${y}) scale(.6)">${TC_ART[k]}</g>`).join('')),
  view(t){
    const pair=k=>C[k][3]?['맞음','아님']:['있음','없음'], name=k=>C[k][0].replace('돈이나 비밀번호 요구','돈이나 비밀번호 요구').replace('금속처럼 반짝임','금속처럼 반짝');
    const cell=(label,buttons,extra='')=>`<div class="tc-cell${extra}" role="group" aria-label="${label}"><span>${label}</span><div>${buttons}</div></div>`;
    return playfield('tc'+(t.text?' tc-text':''),{ask:t.goal,go:'<button id="teach"></button>'+goButton('새 자료로 시험','exam')},
      `<div class="tc-bins" id="tc-bins" aria-live="polite"></div><div class="tc-side" aria-hidden="true"></div>
      <div class="tc-card"><div class="tc-order" id="order"></div><div class="tc-rows">${t.conds.map(k=>cell(name(k),[1,0].map((v,i)=>`<button data-cond="${k}" data-value="${v}">${pair(k)[i]}</button>`).join(''))).join('')}
        ${cell('조건이 여럿이면','<button data-join="0">모두 맞음</button><button data-join="1">하나라도</button>',' is-logic')}${cell('붙일 이름표',[1,0].map(v=>`<button data-to="${v}">${t.names[1-v]}</button>`).join(''),' is-logic')}</div></div>`);
  },
  // 칸의 너비는 담긴 자료의 수를 따라 늘고 줄어, 자료가 한쪽으로 쏠린 것이 한눈에 보입니다
  bins(t,items){
    const all=t.text?4:6, least=t.text?1:2, one=items.filter(it=>sorts(it,shown)), two=items.filter(it=>!sorts(it,shown)), c=Math.min(all-least,Math.max(least,Math.round(all*one.length/items.length)));
    const bin=(list,cols,first)=>`<div class="tc-bin${first?' is-one':''}"><b>${t.names[first?0:1]} <span>${list.length}</span></b><div class="tc-list${Math.ceil(list.length/cols)>3?' is-tight':''}" style="--c:${cols}">${list.map(it=>{
      const wrong=!!it[3]!==first, tags=it[2]?it[2].split(' ').filter(k=>t.conds.includes(k)).map(k=>C[k][4]).join(', '):'';
      return `<figure class="tc-item${wrong?' is-wrong':''}"${wrong?` aria-label="${it[0]}, 잘못 분류됨"`:''}>${t.text?`<small>${it[0]}</small><q>${it[1]}</q>`:art(100,70,TC_ART[it[1]]||'')+`<figcaption>${it[0]}<small>${tags||'특징 없음'}</small></figcaption>`}</figure>`;}).join('')}</div></div>`;
    const box=$('tc-bins'); box.style.gridTemplateColumns=`calc((100vw - var(--u)*100)/2 + var(--u)*${(63*c/all).toFixed(2)}) minmax(0,1fr)`; box.innerHTML=bin(one,c,true)+bin(two,all-c,false);
  },
  sync(kind){
    const t=TASKS[index], items=tested?t.test:t.train, right=items.length-wrongs(items,shown).length, keys=Object.keys(picks), full=right===items.length;
    if(kind!=='card'){
      this.bins(t,items); if(tested)stage.querySelector('.ask').textContent='처음 보는 자료 '+items.length+'개로 시험합니다';
      tell('<b>'+items.length+'개 가운데 '+right+'개 맞음.</b> '+speech(items,shown));
      sound((noise,tone)=>{items.forEach((_,i)=>{noise(i*.05,.05,'bandpass',900+i*60,600,.16);});const at=items.length*.05+.1;full?chime(tone,at):tone(at,.22,'triangle',300,210,.2);});
    } else sound((noise,tone)=>tone(0,.08,'triangle',440,560,.16));
    $('order').innerHTML=sentence(command());
    stage.querySelectorAll('[data-cond]').forEach(b=>{const k=b.dataset.cond,on=picks[k]===Number(b.dataset.value);b.classList.toggle('active',on);b.setAttribute('aria-pressed',on);b.disabled=tested||picks[k]===undefined&&keys.length>=3;b.onclick=()=>setCond(k,Number(b.dataset.value));});
    stage.querySelectorAll('[data-join]').forEach(b=>{const on=any===!!Number(b.dataset.join);b.classList.toggle('active',on);b.setAttribute('aria-pressed',on);b.disabled=tested;});
    stage.querySelectorAll('[data-to]').forEach(b=>{const on=to===Number(b.dataset.to);b.classList.toggle('active',on);b.setAttribute('aria-pressed',on);b.disabled=tested;});
    bind('join',i=>{any=!!i;this.sync('card');}); bind('to',v=>{to=v;this.sync('card');});
    $('teach').innerHTML='연습시키기<br>'+tries+'번 남음'; $('teach').disabled=tested||!tries||!keys.length; $('exam').disabled=tested||!keys.length;
    on('teach',practice); on('exam',exam);
  },
};
