// 교실 화면(시작 준비를 거쳐 연 게임)에서만 게임판에 덧붙이는 배치. 오른쪽 위(타이머)와 아래(달리기 순위)는 비워 둡니다.
// 위 상태 줄이 있는 게임(skins/hud.css): 상태 줄 오른쪽은 타이머 자리로 남기고, 정답은 바깥 팝업이 알리므로 결과 줄은 게임판 아래에 둡니다.
const HUD = `<style id="ssam-classroom">
header{padding-right:310px}
main{padding-bottom:150px}
.scene{--u:min(1cqi,(100vh - 230px)/51)}
.outcome{position:static;margin-top:4px;border-radius:14px;animation:none}
#status{bottom:140px}
@media(max-width:900px){header{padding-right:clamp(14px,2.4vw,32px)}main{padding-top:150px}}
</style>`;
// 삼색 금고(skins/vault.css): 게임명은 왼쪽 위에 작게, 지금 문제는 가운데 위에 크게.
const VAULT = `<style id="ssam-classroom">
#unit,#desc,#sub{display:none}
main{max-width:1240px;padding:18px clamp(16px,3vw,40px) 150px}
header{justify-content:flex-start;gap:12px;min-height:40px;padding:0 230px 0 0;margin:0}
.plaque{padding:5px 22px 6px;box-shadow:inset 0 1px 0 #ffffff26,inset 0 0 0 1px #000,0 0 0 1px #7d5f2b,0 0 0 3px #120f09,0 0 0 4px #c79a45,0 10px 24px #000b}
.plaque::before{left:6px}.plaque::after{right:6px}
.plaque::before,.plaque::after{width:6px;height:6px;margin-top:-3px}
h1{font-size:18px;line-height:1.3;letter-spacing:-.01em}
#score{position:static;padding:4px 13px;font-size:13px}
section{border:0;background:transparent;box-shadow:none;padding:4px 0;animation:none}
section::before{display:none}
#stage>h2.vt-rule{font-size:clamp(22px,2.6vw,42px)}
#stage>h2:first-child{text-align:center;font-size:clamp(26px,3.2vw,54px);line-height:1.2;text-wrap:balance;letter-spacing:-.04em;margin:10px 0 14px;
  text-shadow:0 3px 0 #000,0 0 36px #e6b85c40}
.is-final #stage{min-height:70vh;align-content:center;gap:28px}
.has-podium.is-final #stage{visibility:hidden}
</style>`;

// podium: 모둠 점수를 기록하는 수업. 마지막 화면에 순위 단상(ScreenScore)이 뜨므로 게임판 자체의 결과는 감춥니다.
export function classroomFrame(html, podium = false) {
  const CSS = /"key": ?"vault"/.test(html) ? VAULT : HUD;
  const page = podium ? html.replace(/<body>/i, '<body class="has-podium">') : html;
  return /<\/head>/i.test(page) ? page.replace(/<\/head>/i, () => CSS + '</head>') : CSS + page;
}
