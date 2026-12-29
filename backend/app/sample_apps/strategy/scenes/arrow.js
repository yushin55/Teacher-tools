// 마지막 화살: 관중석의 불이 꺼지고 사대에만 조명이 켜진 양궁장. 멀리 과녁 세 개가 서 있습니다.
css(`
:root{--bg:#07080d;--light:#33405e;--key:#f3c74f;--go:#c0342b;--go-ink:#fff;--pick:#f3c74f;--pick-ink:#201703;--paper:#f5f1e6;--paper-ink:#1d2330;--paper-sub:#5a6070;--stamp:#b3261e}

`);
const SET={
  mat:'paper',
  back:()=>`<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" style="bottom:0;height:100%"><path d="M0 0H1600V1000H0Z" fill="#0a0d16"/><g fill="#151b2b">${Array.from({length:4},(_,r)=>`<path d="M0 ${250+r*46}H1600V${276+r*46}H0Z"/>`).join('')}</g><path d="M0 640H1600V1000H0Z" fill="#11231a"/><path d="M560 640 200 1000M760 640 640 1000M1040 640 1400 1000M840 640 960 1000" stroke="#5f7a68" stroke-width="3"/>${[330,800,1270].map(x=>`<g transform="translate(${x} 575)"><path d="M-30 100 0 0 30 100" stroke="#54412a" stroke-width="8" fill="none"/><circle r="52" fill="#d9d9d4"/><circle r="42" fill="#22262d"/><circle r="32" fill="#2f6fae"/><circle r="21" fill="#b53a30"/><circle r="10" fill="#e2b73f"/></g>`).join('')}</svg>`,
  prop:()=>art(280,190,'<circle cx="130" cy="95" r="86" fill="#e9e7df"/><circle cx="130" cy="95" r="70" fill="#23272e"/><circle cx="130" cy="95" r="53" fill="#2f72b3"/><circle cx="130" cy="95" r="36" fill="#bd3b30"/><circle cx="130" cy="95" r="18" fill="#ecc245"/><path d="M136 90 262 26" stroke="#d8c39a" stroke-width="6"/><path d="M240 24l28-10-4 28-18 2z" fill="#d9433a"/>'),
};
