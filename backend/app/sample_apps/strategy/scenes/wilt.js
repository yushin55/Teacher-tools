// 시드는 온실: 유리 지붕 아래 화분이 늘어선 저녁의 온실. 측정지가 집게에 물려 있습니다.
css(`
:root{--bg:#060a07;--light:#28452c;--key:#b9dc8a;--go:#b9dc8a;--go-ink:#12210d;--pick:#b9dc8a;--pick-ink:#12210d;--paper:#e6eddb;--paper-ink:#1c2a1c;--paper-sub:#4e6350;--stamp:#2f6b34}
button.iq-card::before{content:"";position:absolute;left:50%;top:calc(var(--u)*-.55);width:calc(var(--u)*5);height:calc(var(--u)*1);margin-left:calc(var(--u)*-2.5);background:linear-gradient(#c9d0c4,#6d776b)}
`);
const SET={
  mat:'paper',
  back:()=>`<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" style="bottom:0;height:100%"><path d="M0 0H1600V1000H0Z" fill="#0c1710"/><g stroke="#22392a" stroke-width="9" fill="none"><path d="M-40 420 800 150 1640 420M160 356V900M480 253V900M800 150V900M1120 253V900M1440 356V900"/></g><g fill="#16301c">${Array.from({length:16},(_,i)=>`<path transform="translate(${i*106-10} ${868+scatter(i)*18}) scale(${.8+scatter(i+9)*.5})" d="M40 60C10 40-6 10 4-26 24-18 36 0 40 22 42-10 56-34 82-44 84-8 70 34 44 60Z"/>`).join('')}</g><path d="M0 912H1600V1000H0Z" fill="#0a100b"/></svg>`,
  prop:()=>art(280,190,'<path d="M30 150V74L140 22l110 52v76z" fill="#1d3a26"/><g stroke="#8fb79a" stroke-width="4" fill="none"><path d="M30 150V74L140 22l110 52v76zM85 48v102M140 22v128M195 48v102M30 92h220"/></g><path d="M112 172l6-34h44l6 34z" fill="#a5582f"/><path d="M140 140c-6-24-30-26-40-14 12 12 26 16 40 14zM140 138c4-30 26-38 44-28-8 18-24 28-44 28z" fill="#a9b45a"/>'),
};
