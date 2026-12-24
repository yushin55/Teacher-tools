// 교실 화면(시작 준비를 거쳐 연 게임)에서만 게임판에 덧붙이는 배치.
// 게임명은 왼쪽 위에 작게, 지금 문제는 가운데 위에 크게. 오른쪽 위(타이머)와 아래(달리기 순위)는 비워 둡니다.
const CSS = `<style id="ssam-classroom">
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
/* 낮고 넓은 화면(노트북): 라운드 표시를 제목과 같은 줄로 올려, 아래 달리기 트랙에 버튼이 가리지 않게 합니다.
   폭이 좁으면 장면 오른쪽 위가 타이머에 닿으므로 그대로 둡니다.
   낮은 화면에서는 게임판 아래의 안내 한 줄이 트랙에 묻히므로, 나올 때만 라운드 표시 자리에 띄웁니다 */
@media(max-height:820px){.has-scene #status{position:absolute;z-index:6;top:60px;left:50%;translate:-50% 0;margin:0;width:max-content;max-width:100%;background:#04080a;box-shadow:0 0 0 2px #e6b85c,0 8px 24px #000c}}
@media(max-height:760px) and (min-width:1240px) and (min-aspect-ratio:9/4){.has-scene #stage:not(.is-end)>.rounds{margin-top:-44px}.has-scene #status{top:22px}}
</style>`;

// podium: 모둠 점수를 기록하는 수업. 마지막 화면에 순위 단상(ScreenScore)이 뜨므로 게임판 자체의 결과는 감춥니다.
export function classroomFrame(html, podium = false) {
  const page = podium ? html.replace(/<body>/i, '<body class="has-podium">') : html;
  return /<\/head>/i.test(page) ? page.replace(/<\/head>/i, () => CSS + '</head>') : CSS + page;
}
