// 물에 잠기는 골목: 장대비가 내리는 밤, 가로등 하나가 켜진 낮은 골목. 물이 문턱까지 차 있습니다.
css(`
:root{--bg:#05080c;--light:#24435a;--key:#ffd27a;--go:#ffd27a;--go-ink:#1f1503;--pick:#ffd27a;--pick-ink:#1f1503;--paper:#dfe6ea;--paper-ink:#16242e;--paper-sub:#4a5e6b;--stamp:#1f5d86}

`);
const SET={
  mat:'paper',
  back:()=>`<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" style="bottom:0;height:100%"><path d="M0 0H1600V1000H0Z" fill="#0a131b"/><g fill="#101d28"><path d="M0 330 170 260 340 330V1000H0ZM340 390 500 330 660 390V1000H340ZM960 370 1130 300 1300 370V1000H960ZM1300 300 1460 240 1600 300V1000H1300Z"/></g><g fill="#e5b660" opacity=".65"><path d="M90 420h56v62H90zM1040 460h50v56h-50zM1400 400h60v64h-60zM450 470h44v52h-44z"/></g><path d="M800 330V860" stroke="#2b3d4a" stroke-width="12"/><path d="M740 330h120l-20-34h-80z" fill="#ffd98c"/><path d="M0 800H1600V1000H0Z" fill="#16374b"/><g stroke="#4f86a3" stroke-width="4" opacity=".7">${Array.from({length:18},(_,i)=>`<path d="M${scatter(i)*1500} ${816+scatter(i+30)*150}h${40+scatter(i+60)*90}"/>`).join('')}</g><g stroke="#9fc4d8" stroke-width="2" opacity=".28">${Array.from({length:90},(_,i)=>`<path d="M${scatter(i+100)*1640} ${scatter(i+200)*800}l-14 52"/>`).join('')}</g></svg>`,
  prop:()=>art(280,190,'<path d="M0 0h280v190H0z" fill="#0f2130"/><path d="M30 80 100 40l70 40v90H30z" fill="#2b4151"/><path d="M50 96h34v30H50zM118 96h34v30h-34z" fill="#f0c069"/><path d="M222 40v130" stroke="#65798a" stroke-width="7"/><path d="M200 42h44l-8-16h-28z" fill="#ffe09a"/><path d="M0 142q35-12 70 0t70 0 70 0 70 0v48H0z" fill="#2f7699"/><g stroke="#a9d0e2" stroke-width="3"><path d="M24 10l-8 28M80 6l-8 28M150 14l-8 28M194 60l-8 28M264 70l-8 28"/></g>'),
};
