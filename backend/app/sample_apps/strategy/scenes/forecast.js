// 빗나간 예측: 개표 방송이 끝난 새벽의 통계실. 꺼져 가는 화면 벽과 모눈종이가 남아 있습니다.
css(`
:root{--bg:#07080f;--light:#2f3666;--key:#a9b8ff;--go:#a9b8ff;--go-ink:#0d1233;--pick:#a9b8ff;--pick-ink:#0d1233;--paper:linear-gradient(#364a9c14 1px,#0000 1px) 0 0/calc(var(--u)*1.2) calc(var(--u)*1.2),linear-gradient(90deg,#364a9c14 1px,#0000 1px) 0 0/calc(var(--u)*1.2) calc(var(--u)*1.2),#e8ebf3;--paper-ink:#1a2036;--paper-sub:#525b7a;--stamp:#364a9c}

`);
const SET={
  mat:'steel',
  back:()=>`<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" style="bottom:0;height:100%"><path d="M0 0H1600V1000H0Z" fill="#0b0d18"/>${Array.from({length:12},(_,i)=>`<g transform="translate(${30+(i%6)*260} ${190+Math.floor(i/6)*230})"><path d="M0 0h240v205H0z" fill="#141a30"/><g fill="#2e3c74">${Array.from({length:6},(_,k)=>{const h=30+scatter(i*7+k)*120;return `<path d="M${22+k*34} ${185-h}h20v${h}h-20z"/>`}).join('')}</g></g>`).join('')}<path d="M0 730H1600V1000H0Z" fill="#121524"/></svg>`,
  prop:()=>art(280,190,'<path d="M22 24h236v146H22z" fill="#e8ebf3"/><g stroke="#364a9c" stroke-opacity=".25"><path d="M22 48h236M22 72h236M22 96h236M22 120h236M22 144h236M56 24v146M90 24v146M124 24v146M158 24v146M192 24v146M226 24v146"/></g><path d="M32 152c50 0 60-104 108-104s58 104 108 104z" fill="#a9b8ff"/><path d="M96 152V96M184 152V96" stroke="#364a9c" stroke-width="4" stroke-dasharray="8 6"/><path d="M160 34v122" stroke="#c0392b" stroke-width="5"/>'),
};
