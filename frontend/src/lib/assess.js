// 평가표: 학생별 수준(상·중·하)과 관찰 메모를 모아 채점 결과와 생활기록부 초안을 만듭니다.
// 학생 이름이 들어 있으므로 서버로 보내지 않고 이 브라우저(localStorage)에만 둡니다.
const KEY = 'ssammade:assess';

export const LEVEL_KEYS = [['high', '상'], ['mid', '중'], ['low', '하']];
export const RECORD_LIMIT = 1500; // 과목별 세부능력 및 특기사항 500자 = 1,500바이트

export function readSheets() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? [];
  } catch {
    return [];
  }
}

export function saveSheet(sheet) {
  localStorage.setItem(KEY, JSON.stringify([sheet, ...readSheets().filter((s) => s.id !== sheet.id)]));
}

export function removeSheet(id) {
  localStorage.setItem(KEY, JSON.stringify(readSheets().filter((s) => s.id !== id)));
}

export const newRow = (name, result = '') => ({ id: crypto.randomUUID(), name, result, levels: {}, memo: '' });

export function newSheet(toolId, { id = crypto.randomUUID(), label = '', mode = '', results = [] } = {}) {
  return {
    id,
    toolId,
    label: label || `${new Date().toLocaleDateString('ko-KR')} 평가`,
    mode,
    results, // 대전 결과 [{ name, points, rounds }]
    // 개인전은 참가자가 곧 학생이고, 모둠전은 모둠 이름이라 학생을 따로 적습니다.
    rows: mode === 'solo' ? results.map((r) => newRow(r.name, r.name)) : [],
    points: { high: 5, mid: 4, low: 3 },
  };
}

// 실시간 대전의 최종 결과로 평가표를 만듭니다. 같은 결과로 다시 누르면 만들어 둔 표를 엽니다.
export function sheetFromMatch(toolId, code, state) {
  const results = state.players.map((p) => ({ name: p.name, points: p.points, rounds: p.history ?? null }));
  const id = [code, ...results.map((r) => `${r.name}:${r.points}`)].join('|');
  if (!readSheets().some((s) => s.id === id)) saveSheet(newSheet(toolId, { id, mode: state.mode, results }));
  return id;
}

// 평가할 때 참고할 게임 기록 한 줄
export function evidenceOf(sheet, row) {
  const result = sheet.results.find((r) => r.name === row.result);
  if (!result) return '';
  const total = `${sheet.mode === 'team' ? `${result.name} ` : ''}총 ${result.points}점`;
  if (!result.rounds) return total;
  const done = result.rounds.filter(Boolean).length;
  return `${total} · 참여 ${done}/${result.rounds.length}회 · ${result.rounds
    .map((r) => (r ? `${r.choice}(${r.gain > 0 ? '+' : ''}${r.gain})` : '미제출')).join(', ')}`;
}

const sentence = (text) => {
  const s = text.trim();
  return !s || /[.!?]$/.test(s) ? s : `${s}.`;
};

// 생활기록부 초안. 교사가 직접 관찰한 내용이 있어야 하므로 관찰 메모가 없으면 만들지 않습니다.
export function draftOf(assessment, title, row) {
  const lines = assessment.criteria.map((c) => c[row.levels[c.name]] || '').filter(Boolean).map(sentence);
  if (!assessment.record || !row.memo.trim() || !lines.length) return '';
  return `${assessment.activity || `‘${title}’ 활동`}에서 ${lines[0]} ${[sentence(row.memo), ...lines.slice(1)].join(' ')}`;
}

export const byteLength = (text) => new TextEncoder().encode(text).length;

export function scoreOf(assessment, sheet, row) {
  const chosen = assessment.criteria.map((c) => row.levels[c.name]).filter(Boolean);
  return chosen.length === assessment.criteria.length ? chosen.reduce((sum, k) => sum + Number(sheet.points[k] || 0), 0) : null;
}

export function csvOf(assessment, title, sheet) {
  const label = Object.fromEntries(LEVEL_KEYS);
  // 엑셀이 수식으로 읽지 않도록 = + - @ 로 시작하는 값 앞에 작은따옴표를 둡니다.
  const cell = (v) => `"${String(v ?? '').replace(/^[=+\-@\t]/, "'$&").replace(/"/g, '""')}"`;
  const head = ['학생', ...assessment.criteria.map((c) => c.name), ...(assessment.performance ? ['합계'] : []),
    '관찰 메모', '게임 기록', ...(assessment.record ? ['생활기록부 초안'] : [])];
  const rows = sheet.rows.map((row) => [row.name, ...assessment.criteria.map((c) => label[row.levels[c.name]] ?? ''),
    ...(assessment.performance ? [scoreOf(assessment, sheet, row) ?? ''] : []),
    row.memo, evidenceOf(sheet, row), ...(assessment.record ? [draftOf(assessment, title, row)] : [])]);
  return '\ufeff' + [head, ...rows].map((r) => r.map(cell).join(',')).join('\r\n');
}
