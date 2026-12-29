// 게임판은 별도 출처의 iframe 이라 사이트의 글꼴 파일을 읽지 못합니다. 바깥 화면이 받아서 넘겨줍니다.
// 받는 쪽은 backend/app/sample_apps/strategy/board.html 의 message 처리입니다.
// 명조는 신문·옛 문서, Overpass 는 도로·역 표지의 숫자, STIX 는 교과서 수식에 씁니다
const FONTS = [['Pretendard', '/fonts/PretendardVariable.woff2', '100 900'], ['Noto Serif KR', '/fonts/NotoSerifKR.woff2', '700'],
  ['Overpass', '/fonts/Overpass.woff2', '800'], ['STIX Two Text', '/fonts/STIXTwoText.woff2', '600'], ['STIX Two Text', '/fonts/STIXTwoTextItalic.woff2', '600', 'italic']];

export function sendFonts(frame) {
  FONTS.forEach(async ([family, url, weight, style = 'normal']) => {
    try {
      const data = await (await fetch(url)).arrayBuffer();
      frame?.contentWindow?.postMessage({ ssam: 'font', family, weight, style, data }, '*');
    } catch { /* 글꼴을 못 받으면 게임판은 기기의 고딕으로 보입니다 */ }
  });
}
