// 마지막 모기: 섬 주민 회의가 열리는 밤의 바닷가 회관. 창밖에는 등대 불빛이 바다를 훑습니다.
css(`
:root{--bg:#07090a;--light:#4a4a22;--key:#e6cf7a;--go:#e6cf7a;--go-ink:#201a04;--pick:#e6cf7a;--pick-ink:#201a04;--paper:#ece8d2;--paper-ink:#23261a;--paper-sub:#5f6147;--stamp:#7a4a12}

`);
const SET={
  mat:'paper',
  back:()=>`<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" style="bottom:0;height:100%"><path d="M0 0H1600V1000H0Z" fill="#0b1518"/><path d="M1210 380 0 210V470Z" fill="#f3dc8a" opacity=".09"/><path d="M1190 600 1200 380h40l10 220z" fill="#8d8a7c"/><path d="M1194 380h52v-34h-52z" fill="#ffe9a0"/><path d="M1040 640q180-80 420 0z" fill="#142319"/><path d="M0 620H1600V760H0Z" fill="#12333a"/><path d="M0 740H1600V1000H0Z" fill="#2a2010"/><g fill="#120d06"><path d="M0 150h34v600H0zM520 150h26v600h-26zM1054 150h26v600h-26zM1566 150h34v600h-34z"/></g></svg>`,
  prop:()=>art(280,190,'<rect x="96" y="30" width="94" height="140" rx="14" fill="#c9dcd8" opacity=".32"/><path d="M88 22h110v20H88z" fill="#8d6a34"/><path d="M96 150h94v20H96z" fill="#57743c"/><g stroke="#221c12" stroke-width="4" fill="none"><path d="M143 84v44M143 92l-28 22v24M143 92l28 22v24M143 104l-18 26M143 104l18 26M143 78l-10 34"/></g><ellipse cx="143" cy="108" rx="6" ry="20" fill="#4a3318"/><circle cx="143" cy="80" r="8" fill="#33230f"/><path d="M146 92c24-28 44-26 48-18-8 14-26 20-48 18zM140 92c-24-28-44-26-48-18 8 14 26 20 48 18z" fill="#eaf3ee" opacity=".75"/>'),
};
