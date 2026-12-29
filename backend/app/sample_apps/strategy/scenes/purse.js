// 세 개의 봉투: 장학 위원회가 모인 오래된 회의실. 초록 갓등 아래 세 개의 봉투가 놓여 있습니다.
css(`
:root{--bg:#080705;--light:#4b3a1c;--key:#e8c07d;--go:#2f6a4c;--go-ink:#fff;--pick:#e8c07d;--pick-ink:#231604;--paper:#ead8bb;--paper-ink:#2f2013;--paper-sub:#6a5034;--stamp:#7d3a16}

`);
const SET={
  mat:'paper',
  back:()=>`<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" style="bottom:0;height:100%"><path d="M0 0H1600V1000H0Z" fill="#18120b"/><g fill="none" stroke="#33261700"/><g fill="#241a10" stroke="#3a2a18" stroke-width="5">${[60,370,680,990,1300].map(x=>`<path d="M${x} 180h240v470h-240z"/>`).join('')}</g><path d="M0 700H1600V1000H0Z" fill="#3b2412"/><path d="M560 720h480l120 280H440z" fill="#1f4a36"/><path d="M690 300h220l50 70H640z" fill="#2f7a55"/><path d="M640 370h320l170 380H470z" fill="#ffe3a0" opacity=".08"/></svg>`,
  prop:()=>art(280,190,'<g transform="rotate(-9 80 110)"><path d="M16 66h118v82H16z" fill="#d9bd8f"/><path d="M16 66l59 44 59-44" fill="none" stroke="#8a6334" stroke-width="4"/></g><g transform="rotate(8 200 110)"><path d="M146 66h118v82H146z" fill="#d2b382"/><path d="M146 66l59 44 59-44" fill="none" stroke="#8a6334" stroke-width="4"/></g><path d="M78 84h124v88H78z" fill="#efdcb8"/><path d="M78 84l62 48 62-48" fill="none" stroke="#8a6334" stroke-width="4"/><circle cx="140" cy="134" r="15" fill="#9c2b1c"/>'),
};
