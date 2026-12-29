// 기계 면접관: 빈 의자 하나와 차가운 카메라 눈이 마주 보는 유리 면접실.
css(`
:root{--bg:#06090a;--light:#24464a;--key:#8fd6d2;--go:#8fd6d2;--go-ink:#06201f;--pick:#8fd6d2;--pick-ink:#06201f;--paper:#dde2e3;--paper-ink:#182022;--paper-sub:#4d5b5f;--stamp:#1f6a70}

`);
const SET={
  mat:'steel',
  back:()=>`<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" style="bottom:0;height:100%"><path d="M0 0H1600V1000H0Z" fill="#0b1213"/><g stroke="#1e2f31" stroke-width="6" fill="#0f1a1c"><path d="M0 170h400v560H0zM400 170h400v560H400zM800 170h400v560H800zM1200 170h400v560h-400z"/></g><path d="M0 730H1600V1000H0Z" fill="#141d1f"/><g transform="translate(800 330)"><path d="M-90-70H90V70H-90Z" fill="#1b2a2d"/><circle r="46" fill="#070b0c"/><circle r="24" fill="#a5281e"/><circle r="9" fill="#ff8d7a"/></g><g fill="#26383b"><path d="M740 660h120v120H740zM726 780h148v20H726zM742 800h14v120h-14zM844 800h14v120h-14z"/></g></svg>`,
  prop:()=>art(280,190,'<path d="M50 24h180v112H50z" fill="#22363a"/><path d="M60 34h160v92H60z" fill="#0b1213"/><circle cx="140" cy="80" r="36" fill="#1c2c2f"/><circle cx="140" cy="80" r="22" fill="#a5281e"/><circle cx="140" cy="80" r="9" fill="#ff9a86"/><path d="M126 136h28v26h-28zM92 162h96v12H92z" fill="#3a5257"/>'),
};
