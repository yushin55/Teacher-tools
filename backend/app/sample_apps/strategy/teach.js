// 분류기를 가르쳐라: AI 에게 내릴 분류 명령을 고쳐 가며 정확한 기준을 찾는다.
//   라운드마다 허술한 명령이 먼저 들어 있다. 연습 자료로 어디서 틀리는지 보고 고친 뒤, 처음 보는 자료 10개로 시험한다.
const style=document.createElement('style');
style.textContent=`
.tc-wrap{container-type:inline-size}
.tc{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(500px,1fr);gap:20px;align-items:start}
.tc-bins{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.tc-bin{padding:12px;border-radius:14px;background:#0b3350;min-height:170px}
.tc-bin>b{display:block;margin-bottom:10px;text-align:center;font-size:20px;font-weight:900}
.tc-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:10px}
.tc-text .tc-list{grid-template-columns:1fr}
.tc-item{position:relative;display:flex;flex-direction:column;margin:0;border-radius:8px;overflow:hidden;background:#cfe9f2;color:var(--ink);text-align:center}
.is-fresh .tc-item{animation:rise .3s calc(var(--i)*60ms) both}
.tc-item svg{display:block;width:100%;height:auto}
.tc-item figcaption{flex:1;padding:5px 5px 7px;background:#fff;font-size:17px;font-weight:800;line-height:1.25;word-break:keep-all}
.tc-item small{display:block;font-size:14px;font-weight:600;line-height:1.3;color:#596174}
.tc-text .tc-item{background:#fff;text-align:left}.tc-text figcaption{padding:8px 44px 8px 12px}.tc-text q{display:block;quotes:none;font-weight:700;font-size:17px}
.tc-item.is-wrong{overflow:visible;box-shadow:0 0 0 5px #ff5b4d}
.tc-item.is-wrong::after{content:'✕';position:absolute;right:-6px;top:-6px;width:34px;height:34px;border-radius:50%;background:var(--no);color:#fff;font:900 20px/34px sans-serif;text-align:center}
.tc-panel{display:grid;gap:14px;padding:18px;border-radius:14px;background:#0b3350}
.tc-bot{display:grid;grid-template-columns:72px 1fr;gap:16px;align-items:center}
.tc-bot svg{width:72px}
.tc-bot p{position:relative;padding:12px 16px;border-radius:12px;background:#fff;color:var(--ink);font-size:18px;font-weight:700;line-height:1.4}
.tc-bot p::before{content:'';position:absolute;left:-10px;top:50%;margin-top:-9px;border:9px solid;border-color:#0000 #fff #0000 #0000;border-left:0}
.tc-order{padding:14px 18px;border-radius:12px;background:#061f33;font-size:22px;font-weight:800;line-height:1.45}
.tc-order b{color:var(--gold)}.tc-order em{font-style:normal;color:#ff9a8c}
.tc-rows{display:grid;grid-template-columns:1fr 1fr;gap:10px 22px}
.tc-row{display:grid;grid-template-columns:1fr auto auto;gap:6px;align-items:center;font-size:18px;font-weight:700;line-height:1.2;word-break:keep-all}
.tc-panel button{min-height:44px;padding:4px 13px;font-size:17px;border-radius:9px;box-shadow:none;color:#fff;background:#2a5878}
.tc-panel button:hover:not(:disabled){background:#38709a}
.tc-panel button.active{color:var(--ink);background:var(--gold)}
.tc-join{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;font-size:18px;font-weight:700}
.tc-join div{display:flex;gap:8px}
.tc-panel .tc-go{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.tc-panel .tc-go button{min-height:60px;font-size:20px;color:var(--ink);background:#fff;box-shadow:0 4px 0 #0006}
.tc-panel .tc-go .primary{background:var(--gold);box-shadow:0 4px 0 #a67c00}
.tc-panel .tc-go button:disabled{opacity:1;color:#a9bccb;background:#24465e;box-shadow:none}
@container(max-width:1080px){.tc{grid-template-columns:minmax(0,1fr)}}
@container(max-width:560px){.tc-rows,.tc-bins{grid-template-columns:1fr}.tc-bin{min-height:0}.tc-join{justify-content:flex-start}.tc-panel{padding:14px}}
`;
document.head.append(style);
backdrop(art(1600,900,'<rect width="1600" height="900" fill="#1d6c96"/><path d="M0 330Q200 280 400 330T800 330 1200 330 1600 330V900H0Z" fill="#185d83"/><path d="M0 590Q200 540 400 590T800 590 1200 590 1600 590V900H0Z" fill="#134e70"/><path d="M0 810Q260 760 560 800T1100 800 1600 790V900H0Z" fill="#c9a872"/><g fill="#2f7f6a"><path d="M70 812q-34-60 0-120t0-120q44 60 14 120t10 120zM1520 802q-34-60 0-120t0-120q44 60 14 120t10 120z"/></g>'));


// ---- 그림 ----
const svg=body=>'<svg viewBox="0 0 120 76" aria-hidden="true">'+body+'</svg>';
const eye=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(r||5)+'" fill="#fff" stroke="#1f2622"/><circle cx="'+(x+1)+'" cy="'+y+'" r="'+(r||5)*.5+'" fill="#111"/>';
const fishArt=(c,more)=>svg('<path d="M84 38 108 20V56Z" fill="'+c+'"/><path d="M46 20Q60 4 74 22Z" fill="'+c+'"/><ellipse cx="54" cy="38" rx="36" ry="20" fill="'+c+'"/><path d="M54 38q12 2 14 13-13 1-14-13z" fill="#0003"/>'+eye(32,33)+(more||''));
const eelArt=(c,more)=>svg('<path d="M12 44Q34 18 56 40T108 34" fill="none" stroke="'+c+'" stroke-width="15" stroke-linecap="round"/><path d="M44 24Q56 12 70 36Z" fill="'+c+'"/>'+eye(17,38,4)+(more||''));
const bagArt=(c,more)=>svg('<path d="M36 24Q28 48 30 66 60 74 90 66 92 48 84 24L74 28V8Q68 4 66 8V26H54V8Q52 4 46 8V28Z" fill="'+c+'" stroke="#0004" stroke-width="1.5"/><path d="M44 36q4 12 0 26M74 36q-4 12 0 24" stroke="#0003" fill="none" stroke-width="2"/>'+(more||''));
const bottleArt=(c,cap,more)=>svg('<path d="M14 26h50q10 0 16 6l10 2v10l-10 2q-6 6-16 6H14q-5 0-5-6V32q0-6 5-6z" fill="'+c+'" stroke="#0005" stroke-width="1.5"/><rect x="90" y="32" width="12" height="14" rx="2" fill="'+cap+'"/>'+(more||''));
const canArt=(c,more)=>svg('<rect x="38" y="12" width="44" height="54" rx="7" fill="'+c+'"/><rect x="38" y="12" width="44" height="7" rx="3.5" fill="#dfe5e8"/><rect x="38" y="60" width="44" height="6" rx="3" fill="#aab3b8"/><path d="M46 22v34" stroke="#fff8" stroke-width="5"/>'+(more||''));
const cupArt=(c,more)=>svg('<path d="M38 12H82L76 66H44Z" fill="'+c+'" stroke="#0005" stroke-width="2"/><path d="M47 20l3 38" stroke="#fffa" stroke-width="4"/>'+(more||''));
const stickArt=(c,more)=>svg('<path d="M14 58 104 20" stroke="'+c+'" stroke-width="10" stroke-linecap="round"/>'+(more||''));
const labelArt=(x,y,w,t)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="14" fill="#fff"/><text x="'+(x+w/2)+'" y="'+(y+11)+'" text-anchor="middle" font-size="10" font-weight="900" fill="#c4473a">'+t+'</text>';
const waves='<path d="M96 60q5-5 10 0t10 0M4 14q5-5 10 0t10 0" stroke="#3f8fa8" stroke-width="2.5" fill="none"/>';
const ART={
  fishO:fishArt('#f08a3c'),fishK:fishArt('#23272b'),fishB:fishArt('#3f7fd0'),fishY:fishArt('#e8c23c','<path d="M44 20v36M62 20v36" stroke="#1f2622" stroke-width="6"/>'),fishR:fishArt('#d8504a'),fishS:fishArt('#a9b9c4'),
  puffer:svg('<path d="M88 38 108 26V50Z" fill="#c9a24a"/><circle cx="56" cy="38" r="30" fill="#e3c26a"/><path d="M52 8 56 0 60 8M80 18 88 12 86 22M30 14 24 8 26 20M56 68 58 76 62 68" fill="#c9a24a"/><path d="M58 40q14 2 14 14-14 0-14-14z" fill="#0003"/>'+eye(38,32,6)),
  ray:svg('<path d="M8 40Q40 4 60 14 80 4 112 40 80 48 60 66 40 48 8 40Z" fill="#6f7f8c"/><path d="M60 62V76" stroke="#6f7f8c" stroke-width="4"/>'+eye(50,28,4)+eye(70,28,4)),
  eelK:eelArt('#2a2d31'),eelG:eelArt('#7a8a4a'),eelS:eelArt('#b9c6cf'),
  bagK:bagArt('#25282c'),bagW:bagArt('#f4f6f7'),bagC:bagArt('#ffffff88'),
  bottle:bottleArt('#bfe3ea','#2f6fae',labelArt(26,32,28,'물')),bottleC:bottleArt('#d9f0f4aa','#e8803f'),bottleG:bottleArt('#4f9a5f','#f0f0f0'),bottleB:bottleArt('#8a5a34','#e8c23c'),
  glassC:bottleArt('#e4f6f6cc','#8d8379','<path d="M18 31h36" stroke="#fff" stroke-width="4"/>'),glassG:bottleArt('#2f7a4a','#8d8379','<path d="M18 31h36" stroke="#fff9" stroke-width="4"/>'),glassB:bottleArt('#6a3f20','#b9892a','<path d="M18 31h36" stroke="#fff9" stroke-width="4"/>'),
  tire:svg('<circle cx="60" cy="38" r="33" fill="#24272a"/><circle cx="60" cy="38" r="17" fill="#d5ebef"/><circle cx="60" cy="38" r="25" fill="none" stroke="#4a5054" stroke-width="3" stroke-dasharray="7 5"/>'),
  boot:svg('<path d="M42 6H68V44Q96 46 98 60V68H42Z" fill="#2b2e31"/><path d="M42 62H98V70H42Z" fill="#565d61"/>'),
  can:canArt('#d8504a',labelArt(42,32,36,'COLA')),canS:canArt('#c3ccd1'),canG:canArt('#4f9a5f'),tin:canArt('#9aa5ab','<path d="M38 30h44M38 40h44M38 50h44" stroke="#6b757a" stroke-width="2"/>'),
  straw:stickArt('#f4f6f7','<path d="M22 54 32 50M44 45 54 41M66 36 76 32" stroke="#e2483a" stroke-width="10"/>'),
  rope:svg('<path d="M10 50Q36 14 58 42T110 30" fill="none" stroke="#c9a46a" stroke-width="9"/><path d="M10 50Q36 14 58 42T110 30" fill="none" stroke="#8a6a3a" stroke-width="9" stroke-dasharray="3 8"/>'),
  brush:stickArt('#3f9a8a','<path d="M76 20 100 10" stroke="#fff" stroke-width="12"/>'),
  doll:svg('<circle cx="42" cy="16" r="9" fill="#b98a55"/><circle cx="78" cy="16" r="9" fill="#b98a55"/><circle cx="60" cy="28" r="22" fill="#c99a6b"/><rect x="40" y="46" width="40" height="28" rx="13" fill="#c99a6b"/>'+eye(52,26,4)+eye(68,26,4)+'<ellipse cx="60" cy="37" rx="5" ry="3.5" fill="#3a2418"/>'),
  toyfish:fishArt('#ff7ab0',labelArt(44,34,34,'KC')),snack:svg('<path d="M30 8H90L86 38 90 68H30L34 38Z" fill="#e8b83c"/><path d="M30 8H90M30 68H90" stroke="#c4473a" stroke-width="6" stroke-dasharray="4 3"/><g transform="translate(34 30) scale(.42)"><path d="M84 38 108 20V56Z" fill="#fff"/><path d="M46 20Q60 4 74 22Z" fill="#fff"/><ellipse cx="54" cy="38" rx="36" ry="20" fill="#fff"/>'+eye(32,33,6)+'</g>'+labelArt(42,14,36,'과자')),
  lure:eelArt('#ff8a3c',labelArt(50,34,32,'KC')),glove:svg('<path d="M40 70V40L30 26Q28 18 36 20L46 32V12Q50 6 54 12V30 8Q58 2 62 8V30 10Q66 4 70 10V32 18Q74 12 78 18V48L74 70Z" fill="#e8803f"/>'),
  yogurt:cupArt('#f4f1ea',labelArt(46,32,28,'딸기')),cupC:cupArt('#d9f0f4aa'),glassCup:cupArt('#e4f6f6cc','<path d="M42 60H78" stroke="#8fb9c0" stroke-width="6"/>'),shampoo:svg('<rect x="42" y="24" width="38" height="46" rx="8" fill="#8f6fc0"/><path d="M61 24V12H42" stroke="#5a3f8a" stroke-width="6" fill="none"/>'+labelArt(46,42,30,'샴푸')),jar:svg('<rect x="38" y="20" width="44" height="50" rx="9" fill="#e4f6f6cc" stroke="#0005" stroke-width="2"/><rect x="36" y="8" width="48" height="13" rx="3" fill="#d8504a"/><path d="M46 28v32" stroke="#fff" stroke-width="5"/>'),
  jelly:svg('<path d="M28 38Q30 6 60 6T92 38Q76 32 60 38 44 32 28 38Z" fill="#e7b7dcb0" stroke="#b678a8"/><path d="M40 38q-5 14 2 32M54 38q5 14-2 34M68 38q-5 14 3 34M80 38q5 12-2 30" stroke="#b678a8" stroke-width="3" fill="none"/>'+waves),
  crab:svg('<ellipse cx="60" cy="44" rx="28" ry="18" fill="#e0603c"/><path d="M34 38 16 24M86 38 104 24M36 54 20 66M84 54 100 66M44 60 36 72M76 60 84 72" stroke="#e0603c" stroke-width="6" stroke-linecap="round"/><circle cx="14" cy="20" r="9" fill="#e0603c"/><circle cx="106" cy="20" r="9" fill="#e0603c"/>'+eye(50,28)+eye(70,28)),
  octo:svg('<path d="M36 44Q32 6 60 6T84 44Q100 60 104 72M40 40Q24 56 14 70M48 46Q44 62 34 74M60 48V74M72 46Q76 62 88 74" fill="none" stroke="#a8567a" stroke-width="8" stroke-linecap="round"/><ellipse cx="60" cy="28" rx="25" ry="22" fill="#a8567a"/>'+eye(51,30)+eye(69,30)),
  star:svg('<path d="M60 4 70 28 98 30 76 47 84 72 60 58 36 72 44 47 22 30 50 28Z" fill="#e8a03c"/>'),turtle:svg('<ellipse cx="58" cy="40" rx="32" ry="22" fill="#5d8a4f"/><circle cx="98" cy="34" r="11" fill="#8ab36a"/><path d="M36 56 24 70M80 58 90 70M34 24 22 14" stroke="#8ab36a" stroke-width="9" stroke-linecap="round"/><path d="M44 28 58 40 74 28M58 40V58" stroke="#3f6438" stroke-width="3" fill="none"/>'+eye(101,31,3.5)),
  windfish:fishArt('#e8c23c','<path d="M74 22v32M44 20v36" stroke="#8a6a1c" stroke-width="2"/><circle cx="59" cy="12" r="7" fill="none" stroke="#6b757a" stroke-width="4"/>'),boat:svg('<path d="M14 42H104L92 66H28Z" fill="#d8504a"/><rect x="42" y="22" width="34" height="20" fill="#f4f1ea"/><path d="M100 50l14-8v18z" fill="#6b757a"/><path d="M20 50H98" stroke="#fff8" stroke-width="3"/>'),shard:svg('<path d="M40 60 34 26 58 10 84 34 74 62Z" fill="#cfeef5aa" stroke="#7fb0b8" stroke-width="2"/><path d="M46 30 60 20" stroke="#fff" stroke-width="4"/>'),net:svg('<path d="M20 14Q60 30 100 12L92 66Q60 56 28 68Z" fill="none" stroke="#3f9a6a" stroke-width="3"/><path d="M36 18V64M52 22V60M68 22V60M84 18V62M22 30Q60 42 98 28M26 48Q60 56 94 46" stroke="#3f9a6a" stroke-width="2" fill="none"/>'),
};

// ---- 라운드 ----
// 조건: [표시, 그렇다, 아니다, 있음·맞음 버튼, 카드에 적는 말]. 뒤에 고·거나·(으)면이 붙는다. 여섯째 칸이 있으면 AI 가 알아듣지 못하는 말
const C={
  black:['검은색','검은색이','검은색이 아니',1,'검은색'],long:['모양이 길쭉함','길쭉하','길쭉하지 않',1,'길쭉함'],
  eye:['눈','눈이 있','눈이 없',0,'눈'],fin:['지느러미','지느러미가 있','지느러미가 없',0,'지느러미'],text:['글자나 상표','글자가 있','글자가 없',0,'글자'],
  clear:['투명함','투명하','투명하지 않',1,'투명'],soft:['누르면 찌그러짐','누르면 찌그러지','눌러도 찌그러지지 않',1,'찌그러짐'],metal:['금속처럼 반짝임','금속처럼 반짝이','금속처럼 반짝이지 않',1,'금속 광택'],
  free:['‘무료’라는 말','‘무료’라는 말이 있','‘무료’라는 말이 없',0,'무료'],link:['링크','링크가 있','링크가 없',0,'링크'],stranger:['모르는 번호','모르는 번호이','모르는 번호가 아니',1,'모르는 번호'],
  ask:['돈이나 비밀번호 요구','돈이나 비밀번호를 달라고 하','돈이나 비밀번호를 달라고 하지 않',1,'돈·비밀번호 요구'],bang:['느낌표가 여러 개','느낌표가 여러 개이','느낌표가 여러 개가 아니',1,'느낌표 여러 개'],
  move:['스스로 움직임','스스로 움직이','스스로 움직이지 않',1,'움직임'],seam:['이음매나 나사','이음매가 있','이음매가 없',0,'이음매'],
  dirty:['지저분해 보임','지저분해 보이','지저분해 보이지 않',1,'','지저분하다'],odd:['이상하게 생김','이상하게 생겼','이상하게 생기지 않았',1,'','이상하다'],risky:['수상한 느낌','수상한 느낌이','수상한 느낌이 아니',1,'','수상하다'],
};
// 자료: [이름, 그림(문자는 내용), 특징, 1이면 첫째 이름표]
const TASKS=[
  {goal:'바다 청소 로봇이 쓰레기만 건지게 하세요',names:['쓰레기','물고기'],conds:['black','eye','fin','text','long','dirty'],first:{black:1},best:{fin:0},
    why:'색은 쓰레기와 물고기를 가르는 기준이 아닙니다. 물고기라면 모두 갖고 있는 특징으로 말해야 합니다.',
    train:[['주황 물고기','fishO','eye fin',0],['검은 물고기','fishK','black eye fin',0],['파란 물고기','fishB','eye fin',0],['줄무늬 물고기','fishY','eye fin',0],['검은 봉지','bagK','black',1],['흰 봉지','bagW','',1],['폐타이어','tire','black',1],['물병','bottle','long text',1]],
    test:[['검은 장어','eelK','black long eye fin',0],['가오리','ray','eye fin',0],['복어','puffer','eye fin',0],['검은 물고기','fishK','black eye fin',0],['빨간 물고기','fishR','eye fin',0],['곰 인형','doll','eye',1],['음료 캔','can','text',1],['빨대','straw','long',1],['장화','boot','black',1],['투명 봉지','bagC','',1]]},
  {goal:'긴 물고기와 장난감도 헷갈리지 않게 가르치세요',names:['쓰레기','물고기'],conds:['long','eye','fin','text','black','odd'],first:{long:1},best:{fin:0,text:1},any:true,
    why:'지느러미가 없는 쓰레기도 있고, 물고기 모양을 한 쓰레기도 있습니다. 두 경우를 ‘하나라도 맞으면’으로 묶어야 모두 걸러집니다.',
    train:[['장어','eelG','long eye fin',0],['갈치','eelS','long eye fin',0],['복어','puffer','eye fin',0],['은빛 물고기','fishS','eye fin',0],['빨대','straw','long',1],['밧줄','rope','long',1],['물병','bottle','long text',1],['장난감 물고기','toyfish','eye fin text',1]],
    test:[['곰치','eelK','black long eye fin',0],['가오리','ray','eye fin',0],['주황 물고기','fishO','eye fin',0],['갈치','eelS','long eye fin',0],['과자 봉지','snack','eye fin text',1],['가짜 미끼','lure','long eye fin text',1],['칫솔','brush','long',1],['고무장갑','glove','',1],['곰 인형','doll','eye',1],['음료 캔','can','text',1]]},
  {goal:'분리수거 로봇에게 플라스틱을 가르치세요',names:['플라스틱','그 밖'],conds:['clear','soft','metal','text','black','odd'],first:{clear:1},best:{soft:1,metal:0},
    why:'투명한 유리도 있고 색이 있는 플라스틱도 있습니다. 재질이 드러나는 특징 두 가지를 함께 말해야 합니다.',
    train:[['투명 페트병','bottleC','clear soft',1],['초록 페트병','bottleG','soft',1],['요구르트 컵','yogurt','soft text',1],['샴푸 통','shampoo','soft text',1],['투명 유리병','glassC','clear',0],['초록 유리병','glassG','',0],['알루미늄 캔','canS','soft metal',0],['통조림 캔','tin','metal',0]],
    test:[['갈색 페트병','bottleB','soft',1],['투명 컵','cupC','clear soft',1],['물병','bottle','clear soft text',1],['투명 봉지','bagC','clear soft',1],['검은 봉지','bagK','black soft',1],['유리컵','glassCup','clear',0],['잼 병','jar','clear',0],['갈색 유리병','glassB','',0],['음료 캔','can','soft metal text',0],['초록 캔','canG','soft metal',0]]},
  {goal:'스팸 문자만 골라내게 가르치세요',names:['스팸','보통 문자'],text:true,conds:['free','link','stranger','ask','bang','risky'],first:{free:1},best:{stranger:1,ask:1},
    why:'‘무료’는 급식 이야기에도 나옵니다. 낱말 하나가 아니라 누가 무엇을 요구하는지를 함께 보아야 합니다.',
    train:[['친구','오늘 급식 아이스크림 무료래!!!','free bang',0],['엄마','학원 준비물 값 보내 줄게. 얼마니?','',0],['친구','어제 떡볶이값 3천 원 보내 줘','ask',0],['모르는 번호','택배를 문 앞에 두었습니다.','stranger',0],['모르는 번호','무료 쿠폰 당첨!!! 비밀번호를 넣으세요 [링크]','free link stranger ask bang',1],['모르는 번호','계정이 잠겼습니다. 비밀번호 확인 [링크]','link stranger ask',1],['모르는 번호','나 지금 급해. 돈 좀 보내 줘','stranger ask',1],['담임 선생님','현장 체험 안내문입니다 [링크]','link',0]],
    test:[['도서관','무료 강연에 초대합니다 [링크]','free link stranger',0],['동생','형!!! 내 게임기 어디 있어!!!','bang',0],['친구','단체 티셔츠값 만 원 보내 줘','ask',0],['모르는 번호','주문한 책이 도착했습니다 [링크]','link stranger',0],['모르는 번호','옆 반 민준이야. 숙제가 뭐야?','stranger',0],['모르는 번호','벌금이 있습니다. 오늘까지 보내세요','stranger ask',1],['모르는 번호','무료 게임 머니! 비밀번호만 알려 줘','free stranger ask',1],['모르는 번호','통장 비밀번호를 확인해 주세요 [링크]','link stranger ask',1],['모르는 번호','선물 도착!!! 배송비를 먼저 보내세요','stranger ask bang',1],['모르는 번호','휴대폰이 고장 났어. 돈부터 보내 줘','stranger ask',1]]},
  {goal:'물고기가 아닌 바다 생물도 지키게 가르치세요',names:['쓰레기','바다 생물'],conds:['fin','eye','move','seam','clear','dirty'],first:{fin:0},best:{move:0,seam:1},any:true,
    why:'첫 라운드에서 통하던 ‘지느러미’ 명령이 해파리와 게에게는 통하지 않습니다. 가르는 대상이 달라지면 기준도 다시 세워야 합니다.',
    train:[['해파리','jelly','clear move',0],['꽃게','crab','eye move',0],['문어','octo','eye move',0],['주황 물고기','fishO','eye fin move',0],['투명 봉지','bagC','clear',1],['유리 조각','shard','clear',1],['곰 인형','doll','eye seam',1],['태엽 물고기','windfish','eye fin move seam',1]],
    test:[['불가사리','star','move',0],['바다거북','turtle','eye move',0],['해파리','jelly','clear move',0],['가오리','ray','eye fin move',0],['장어','eelG','eye fin move',0],['장난감 배','boat','move seam',1],['그물','net','',1],['장난감 물고기','toyfish','eye fin seam',1],['물병','bottleC','clear seam',1],['장화','boot','seam',1]]},
];

const robot=mood=>'<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M40 16V6" stroke="#9aa5ab" stroke-width="4"/><circle cx="40" cy="6" r="5" fill="#e6b85c"/><rect x="10" y="16" width="60" height="46" rx="14" fill="#8fc0d0"/><rect x="18" y="25" width="44" height="28" rx="9" fill="#13202a"/><circle cx="31" cy="37" r="5" fill="#7df0ff"/><circle cx="49" cy="37" r="5" fill="#7df0ff"/><path d="'+(mood?'M32 46q8 6 16 0':'M33 48h14')+'" stroke="#7df0ff" stroke-width="3" fill="none"/><rect x="24" y="64" width="32" height="12" rx="6" fill="#6f9fb0"/></svg>';
let index,points,tries,picks,any,to,shown,tested,fresh; // shown: 지금 화면의 분류 결과를 만든 명령
const has=(item,k)=>item[2].split(' ').includes(k);
// 뜻이 모호한 말은 AI 가 자료마다 제멋대로 받아들인다 (같은 자료에는 늘 같게)
const guess=(item,k)=>[...item[0]+item[1]+k].reduce((s,c)=>(s*31+c.charCodeAt(0))%997,7)%2===0;
function sorts(item,cmd){
  const list=Object.entries(cmd.picks).map(([k,v])=>(C[k][5]?guess(item,k):has(item,k))===!!v);
  const met=list.length>0&&(cmd.any?list.some(Boolean):list.every(Boolean));
  return (met?cmd.to:1-cmd.to)===1; // true: 첫째 이름표로 분류
}
const wrongs=(items,cmd)=>items.filter(it=>sorts(it,cmd)!==!!it[3]);
const command=()=>({picks:{...picks},any,to});
const ending=(stem,join)=>{
  const batchim=(stem.charCodeAt(stem.length-1)-0xac00)%28>0;
  return stem+(join==='if'?(batchim?'으면':'면'):join);
};
function sentence(cmd){
  const t=TASKS[index],keys=Object.keys(cmd.picks);
  if(!keys.length)return '조건을 골라 명령을 만드세요.';
  const words=keys.map((k,i)=>{const w=ending(C[k][cmd.picks[k]?1:2],i===keys.length-1?'if':cmd.any?'거나':'고');return C[k][5]?'<em>'+w+'</em>':'<b>'+w+'</b>';});
  return words.join(' ')+' '+roTo(t.names[1-cmd.to])+' 분류해. 나머지는 '+t.names[cmd.to]+'.';
}
const eunNeun=name=>name+((name.charCodeAt(name.length-1)-0xac00)%28>0?'은':'는');
const roTo=name=>{const r=(name.charCodeAt(name.length-1)-0xac00)%28;return name+(r===0||r===8?'로':'으로');};

function start(){index=points=0;begin();}
function begin(){
  const t=TASKS[index];
  tries=3;picks={...t.first};any=false;to=1;tested=false;
  t.train=shuffle(t.train);t.test=shuffle(t.test);
  shown=command();fresh=true;draw();
}
// AI 가 왜 틀렸는지 스스로 말한다
function speech(items,cmd){
  const t=TASKS[index],bad=wrongs(items,cmd),vague=Object.keys(cmd.picks).find(k=>C[k][5]);
  if(vague)return '‘'+C[vague][5]+'’가 정확히 무슨 뜻인지 몰라서 제 마음대로 골랐어요.';
  if(!bad.length)return items===t.test?'처음 보는 자료도 모두 맞혔어요!':'연습 자료를 모두 맞혔어요. 처음 보는 자료도 맞힐 수 있을까요?';
  const it=bad.find(x=>(sorts(x,cmd)?1:0)===cmd.to)||bad[0],name=t.text?'‘'+it[1].slice(0,14)+(it[1].length>14?'…':'')+'’ 문자':it[0];
  const met=(sorts(it,cmd)?1:0)===cmd.to,k=Object.keys(cmd.picks).find(x=>has(it,x)===!!cmd.picks[x]);
  const put=roTo(t.names[sorts(it,cmd)?0:1]);
  const label=t.names[1-cmd.to],rago=(label.charCodeAt(label.length-1)-0xac00)%28>0?'이라고':'라고';
  return met?'‘'+ending(C[k][cmd.picks[k]?1:2],'if').replace(/[‘’]/g,'')+' '+label+'’'+rago+' 배워서 '+name+'도 '+put+' 보냈어요.':eunNeun(name)+' 배운 조건에 안 맞아서 '+put+' 보냈어요.';
}
function bins(items,cmd){
  const t=TASKS[index];let n=0;
  return '<div class="tc-bins'+(t.text?' tc-text':'')+'">'+[true,false].map(first=>{
    const list=items.filter(it=>sorts(it,cmd)===first);
    return '<div class="tc-bin"><b>AI가 고른 '+t.names[first?0:1]+' · '+list.length+'</b><div class="tc-list">'+list.map(it=>{
      const wrong=!!it[3]!==first,tags=it[2]?it[2].split(' ').filter(k=>t.conds.includes(k)).map(k=>C[k][4]).join(' · '):'';
      return '<figure class="tc-item'+(wrong?' is-wrong':'')+'" style="--i:'+(n++)+'"'+(wrong?' aria-label="'+it[0]+', 잘못 분류됨"':'')+'>'+(t.text?'':ART[it[1]])+'<figcaption>'+(t.text?'<small>'+it[0]+'</small><q>'+it[1]+'</q>':it[0]+'<small>'+(tags||'특징 없음')+'</small>')+'</figcaption></figure>';
    }).join('')+'</div></div>';
  }).join('')+'</div>';
}
function draw(){
  const t=TASKS[index],items=tested?t.test:t.train,right=items.length-wrongs(items,shown).length,keys=Object.keys(picks);
  const pair=k=>C[k][3]?['맞음','아님']:['있음','없음'];
  board('<h2>'+t.goal+'</h2><div class="tc-wrap"><div class="tc"><div class="'+(fresh?'is-fresh':'')+'">'+bins(items,shown)+'</div><div class="tc-panel">'+
    '<div class="tc-bot">'+robot(right===items.length)+'<p role="status"><b>'+(tested?'시험':'연습')+' '+right+' / '+items.length+'</b> · '+speech(items,shown)+'</p></div>'+
    '<div class="tc-order" id="order">“'+sentence(command())+'”</div>'+
    '<div class="tc-rows">'+t.conds.map(k=>'<div class="tc-row"><span>'+C[k][0]+'</span>'+[1,0].map((v,i)=>'<button data-cond="'+k+'" data-value="'+v+'" aria-pressed="'+(picks[k]===v)+'" aria-label="'+C[k][0]+' '+pair(k)[i]+'" class="'+(picks[k]===v?'active':'')+'" '+(tested||picks[k]===undefined&&keys.length>=3?'disabled':'')+'>'+pair(k)[i]+'</button>').join('')+'</div>').join('')+'</div>'+
    '<div class="tc-join"><span>조건이 여러 개면</span><div>'+['모두 맞을 때','하나라도 맞을 때'].map((w,i)=>'<button data-join="'+i+'" aria-pressed="'+(any===!!i)+'" class="'+(any===!!i?'active':'')+'" '+(tested?'disabled':'')+'>'+w+'</button>').join('')+'</div></div>'+
    '<div class="tc-join"><span>그 자료의 이름표는</span><div>'+[1,0].map(v=>'<button data-to="'+v+'" aria-pressed="'+(to===v)+'" class="'+(to===v?'active':'')+'" '+(tested?'disabled':'')+'>'+t.names[1-v]+'</button>').join('')+'</div></div>'+
    '<div class="tc-go"><button id="teach" '+(tested||!tries||!keys.length?'disabled':'')+'>연습시키기 · '+tries+'번 남음</button><button id="exam" class="primary" '+(tested||!keys.length?'disabled':'')+'>새 자료로 시험</button></div>'+
    '</div></div></div>',progress(index,TASKS.length,points));
  fresh=false;
  stage.querySelectorAll('[data-cond]').forEach(b=>b.onclick=()=>{
    const k=b.dataset.cond,v=Number(b.dataset.value);
    if(picks[k]===v)delete picks[k];else picks[k]=v;
    draw();[...stage.querySelectorAll('[data-cond]')].find(x=>x.dataset.cond===k&&x.dataset.value===String(v))?.focus({preventScroll:true});
  });
  bind('join',i=>{any=!!i;draw();});
  bind('to',v=>{to=v;draw();});
  on('teach',()=>{tries--;shown=command();fresh=true;draw();});
  on('exam',exam);
}
function exam(){
  const t=TASKS[index];
  shown=command();tested=fresh=true;
  const bad=wrongs(t.test,shown),gain=t.test.length-bad.length;
  points+=gain;draw();
  verdict=gain>=9?'right':gain>=7?'partial':'wrong';
  solution={answer:sentence({picks:t.best,any:!!t.any,to:1}).replace(/<[^>]+>/g,''),steps:t.why+(bad.length?'<br>이번 명령이 틀린 자료: '+bad.map(it=>t.text?'‘'+it[1]+'’':it[0]).join(', '):'')};
  const label='시험 '+t.test.length+'개 중 '+gain+'개 정답 · +'+gain+'점<br>'+t.why;
  setTimeout(()=>outcome(label,index===TASKS.length-1,()=>{
    if(++index===TASKS.length)finish('AI 학습 완료 · '+points+' / '+TASKS.length*10+'점',meta.guide);
    else begin();
  }),2200); // 새 자료를 어떻게 나눴는지 잠깐 보고 나서 결과로
}
