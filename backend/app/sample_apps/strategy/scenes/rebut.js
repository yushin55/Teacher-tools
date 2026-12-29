// 닫히지 않은 토론: 객석의 불이 꺼진 강당. 마주 놓인 두 연단에만 조명이 내려옵니다.
css(`
:root{--bg:#0a0607;--light:#4e2028;--key:#f0b9a0;--go:#8e2433;--go-ink:#fff;--pick:#f0b9a0;--pick-ink:#2a0d0c;--paper:#f2e7d8;--paper-ink:#2a1a16;--paper-sub:#6d5148;--stamp:#8e2433}
button.iq-card{border-left:calc(var(--u)*.7) solid var(--stamp)}
`);
const SET={
  mat:'paper',
  back:()=>`<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" style="bottom:0;height:100%"><path d="M0 0H1600V1000H0Z" fill="#150a0c"/><g fill="#2c1015">${Array.from({length:20},(_,i)=>`<path d="M${i*82} 0h44v760h-44z"/>`).join('')}</g><path d="M250 0H390L560 800H60ZM1210 0h140l190 800h-500z" fill="#ffdcc0" opacity=".08"/><path d="M0 760H1600V1000H0Z" fill="#2b1712"/><g fill="#4d2b1c"><path d="M210 640h220l-24 250H234zM1170 640h220l-24 250h-172z"/></g><g fill="#653a25"><path d="M194 620h252v26H194zM1154 620h252v26h-252z"/></g></svg>`,
  prop:()=>art(280,190,'<path d="M20 80h100l-12 100H32zM160 80h100l-12 100h-76z" fill="#6b3d26"/><path d="M12 68h116v14H12zM152 68h116v14H152z" fill="#8f5535"/><g stroke="#c9c2b8" stroke-width="4" fill="none"><path d="M70 68c0-20 10-24 22-30M210 68c0-20-10-24-22-30"/></g><circle cx="96" cy="35" r="8" fill="#e7dfd2"/><circle cx="184" cy="35" r="8" fill="#e7dfd2"/><path d="M52 108h36v26H52zM192 108h36v26h-36z" fill="#f2e7d8"/>'),
};
