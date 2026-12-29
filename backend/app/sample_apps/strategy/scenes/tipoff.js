// 밤 11시의 제보: 마감 직전의 신문 편집실. 스탠드 아래 교정지가 테이프로 붙어 있고 창밖은 캄캄합니다.
css(`
:root{--bg:#0a0808;--light:#4a3a28;--key:#f1c27b;--go:#b8281c;--go-ink:#fff;--pick:#f1c27b;--pick-ink:#231505;--paper:#e9e6dd;--paper-ink:#191919;--paper-sub:#5b5954;--stamp:#c0271a}
button.iq-card:nth-child(odd){rotate:-.45deg}button.iq-card:nth-child(even){rotate:.4deg}button.iq-card::before{content:"";position:absolute;right:calc(var(--u)*2);top:calc(var(--u)*-.7);width:calc(var(--u)*6);height:calc(var(--u)*1.4);background:#d9cb9acc;rotate:3deg}
`);
const SET={
  mat:'paper',
  back:()=>`<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" style="bottom:0;height:100%"><path d="M0 0H1600V1000H0Z" fill="#17110d"/><g fill="#070a12" stroke="#2d241c" stroke-width="12">${[90,470,850,1230].map(x=>`<path d="M${x} 170h280v330h-280z"/>`).join('')}</g><g fill="#c9964c" opacity=".5">${Array.from({length:26},(_,i)=>`<path d="M${120+(i%4)*380+scatter(i)*210} ${330+scatter(i+50)*140}h9v12h-9z"/>`).join('')}</g><path d="M0 700H1600V1000H0Z" fill="#2a1c12"/><path d="M0 700H1600" stroke="#54381f" stroke-width="5"/></svg>`,
  prop:()=>art(280,190,'<path d="M34 26h178v146H34z" fill="#e9e6dd" transform="rotate(-3 120 100)"/><g transform="rotate(-3 120 100)" fill="#1c1c1c"><path d="M48 40h150v16H48z"/><path d="M48 68h66v48H48z" fill="#77736a"/><path d="M124 68h74v6h-74zM124 82h74v6h-74zM124 96h60v6h-60zM48 128h150v6H48zM48 142h120v6H48z"/></g><path d="M120 76c40-14 88-6 86 18s-58 28-92 16" stroke="#c8291c" stroke-width="6" fill="none"/><path d="M206 150 250 70l14 8-44 80-18 10z" fill="#c8291c"/>'),
};
