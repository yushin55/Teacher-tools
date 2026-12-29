// 교실 화면(시작 준비를 거쳐 연 게임)에서만 게임판에 덧붙이는 것. 겹쳐 그리는 쪽은 ScreenScore.jsx 입니다.
// 점수를 기록하면 맨 아래 62px 를 달리기 순위 자리로, 시간을 재면 상태 줄 오른쪽을 타이머 자리로 남깁니다.
// 모둠·학생 이름과 색(ssamClass)도 넘겨서, 게임판의 판정 팝업(board.html 의 outcome)에서 바로 정답자를 고르게 합니다.
export const RUNNER_COLORS = ['#e2705a', '#5fa8e6', '#6fbf8f', '#e6b85c', '#b49ae0', '#5fbfb2',
  '#f08ab0', '#d9a75a', '#8fd14f', '#7f8cff', '#ff9f43', '#c0c7cc'];

export function classroomFrame(html, { who, players = [], seconds = 0 } = {}) {
  const roster = { who, players: players.map((name, i) => ({ name, color: RUNNER_COLORS[i % RUNNER_COLORS.length] })) };
  const extra = `<style id="ssam-classroom">
${players.length ? ':root{--track:62px}' : ''}
${seconds ? 'header{padding-right:400px}@media(max-width:900px){header{padding-right:14px}}' : ''}
</style>${players.length ? `<script>window.ssamClass=${JSON.stringify(roster).replaceAll('<', '\\u003c')}</script>` : ''}`;
  return /<\/head>/i.test(html) ? html.replace(/<\/head>/i, () => extra + '</head>') : extra + html;
}
