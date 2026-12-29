// 엇갈린 기록: 오래된 마을 기록관의 서가. 한지 문서가 끈에 묶여 나무 책상에 놓여 있습니다.
css(`
:root{--bg:#0a0604;--light:#5a3a18;--key:#e9b767;--go:#8b2c16;--go-ink:#ffeeda;--pick:#e9b767;--pick-ink:#241303;--paper:linear-gradient(172deg,#f0dfb8,#d8c08c);--paper-ink:#33220f;--paper-sub:#6a4d29;--stamp:#8b2c16}

`);
const SET={
  mat:'paper',
  back:()=>`<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" style="bottom:0;height:100%"><path d="M0 0H1600V1000H0Z" fill="#1a0f08"/><g fill="#2c1a0d">${[150,330,510].map(y=>`<path d="M0 ${y+130}H1600v18H0Z"/>`).join('')}</g>${Array.from({length:78},(_,i)=>{const r=i%3,h=70+scatter(i)*48,x=Math.floor(i/3)*62+scatter(i+90)*12;return `<path d="M${x} ${280+r*180-h}h${34+scatter(i+40)*20}v${h}h-${34+scatter(i+40)*20}z" fill="${['#4a2c16','#5c3a1c','#3b2313','#6a4826'][Math.floor(scatter(i+7)*4)]}"/>`}).join('')}<path d="M0 760H1600V1000H0Z" fill="#3a2211"/></svg>`,
  prop:()=>art(280,190,'<path d="M44 34 236 26l8 134-190 10z" fill="#d9c08c"/><path d="M52 42 228 34l7 118-176 9z" fill="#efdeb5"/><g stroke="#4a3115" stroke-width="5" stroke-linecap="round"><path d="M206 52v80M184 53v64M162 54v88M140 55v50M118 56v82"/></g><path d="M74 70a18 18 0 0 1 36 0c0 24 6 26 10 34H64c4-8 10-10 10-34zM88 106h10v8H88z" fill="#8b5a24"/><path d="M62 126h34v26H62z" fill="#a9321c"/>'),
};
