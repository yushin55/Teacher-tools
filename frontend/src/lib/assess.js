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

export function newSheet(toolId, { id = crypto.randomUUID(), label = '', mode = '', results = [], log = [] } = {}) {
  return {
    id,
    toolId,
    label: label || `${new Date().toLocaleDateString('ko-KR')} 평가`,
    mode,
    results, // 대전 결과 [{ name, points, rounds }]
    log, // 라운드별 문제와 정답 [{ question, result }]. AI 추천에만 씁니다.
    // 개인전은 참가자가 곧 학생이고, 모둠전은 모둠 이름이라 학생을 따로 적습니다.
    rows: mode === 'solo' ? results.map((r) => newRow(r.name, r.name)) : [],
    points: { high: 5, mid: 4, low: 3 },
  };
}

// 실시간 대전의 최종 결과로 평가표를 만듭니다. 같은 결과로 다시 누르면 만들어 둔 표를 엽니다.
const resultsOf = (state) => state.players.map((p) => ({ name: p.name, points: p.points, rounds: p.history ?? null, ...(p.exit?.texts && { exit: p.exit }) }));
const matchId = (code, results) => [code, ...results.map((r) => `${r.name}:${r.points}`)].join('|');
export function sheetFromMatch(toolId, code, state) {
  const results = resultsOf(state), id = matchId(code, results);
  if (!readSheets().some((s) => s.id === id)) saveSheet(newSheet(toolId, { id, mode: state.mode, results, log: state.log ?? [] }));
  return id;
}

// 게임 뒤에 쓴 정리 글. 같은 방의 결과로 만든 표가 이미 있으면 글만 더하고, 적어 둔 수준과 메모는 그대로 둡니다.
export function keepExit(toolId, code, state) {
  const results = resultsOf(state), id = matchId(code, results), old = readSheets().find((s) => s.id === id);
  saveSheet(old ? { ...old, results } : newSheet(toolId, { id, mode: state.mode, results, log: state.log ?? [] }));
  return id;
}

// 글을 쓰는 탐구 게임은 단계가 끝날 때마다 저장합니다. 선생님이 이미 적은 수준과 메모는 그대로 둡니다.
export function keepInquiry(toolId, state) {
  const results = state.players.map((p) => ({ name: p.name, points: p.points, rounds: p.history ?? null }));
  const old = readSheets().find((s) => s.id === state.run);
  saveSheet(old ? { ...old, results, log: state.log ?? [] }
    : newSheet(toolId, { id: state.run, mode: state.mode, results, log: state.log ?? [] }));
  return state.run;
}

const STEPS = ['첫 판단', '새 자료를 본 뒤', '반론에 한 답', '마무리 글'];
// 학생이 쓴 글 [{ step, choice, cards, given, texts }]. 글이 없는 게임이면 빈 목록
export function writingOf(sheet, row) {
  const { rounds, exit } = sheet.results.find((r) => r.name === row.result) ?? {};
  const after = (exit?.texts ?? []).map((text, i) => ({ step: exit.titles[i], choice: '', cards: [], given: '', texts: [text] }));
  return (rounds ?? []).flatMap((r, i) => (r?.writing ? [{ step: STEPS[i] ?? `${i + 1}단계`, choice: r.choice, cards: r.cards ?? [], given: r.given ?? '', texts: r.writing }] : [])).concat(after);
}

// 판단이 어떻게 달라졌는지 기록에 있는 사실만 한 문장으로. 선생님이 관찰 메모에 옮겨 고쳐 씁니다
export function traceOf(sheet, row) {
  const [first, second] = ['첫 판단', '새 자료를 본 뒤'].map((step) => writingOf(sheet, row).find((w) => w.step === step));
  if (!first || !second) return '';
  const now = second.choice.replace(/ \((유지|바꿈)\)$/, '');
  const source = second.cards.length ? ` 근거로 고른 자료는 ‘${second.cards.join('’, ‘')}’임.` : '';
  return (first.choice === now ? `새 자료를 검토한 뒤에도 첫 의견 ‘${now}’을(를) 유지함.` : `새 자료를 검토한 뒤 의견을 ‘${first.choice}’에서 ‘${now}’ 쪽으로 고침.`) + source;
}

// 평가할 때 참고할 게임 기록 한 줄
export function evidenceOf(sheet, row) {
  const result = sheet.results.find((r) => r.name === row.result);
  if (!result) return '';
  const total = `${sheet.mode === 'team' ? `${result.name} ` : ''}총 ${result.points}점`;
  if (!result.rounds) return total;
  if (!result.rounds.length) return ''; // 정리 글만 받은 방
  const done = result.rounds.filter(Boolean).length;
  return `${total} · 참여 ${done}/${result.rounds.length}회 · ${result.rounds
    .map((r) => (r ? `${r.choice}(${r.gain > 0 ? '+' : ''}${r.gain})` : '미제출')).join(', ')}`;
}

// AI 추천에 보낼 묶음. 이름 대신 묶음 안의 번호만 넣고, 어느 번호가 누구인지는 names 로 화면에만 둡니다.
export const ADVICE_SIZE = 10;
export function adviceBatches(tool, sheet) {
  const used = new Set(sheet.rows.map((r) => r.result));
  const played = sheet.results.filter((r) => r.rounds?.length && used.has(r.name));
  const batches = [];
  for (let i = 0; i < played.length; i += ADVICE_SIZE) {
    const part = played.slice(i, i + ADVICE_SIZE);
    batches.push({
      names: part.map((r) => r.name),
      body: {
        toolId: tool.id,
        activity: tool.assessment.activity || '',
        team: sheet.mode === 'team',
        criteria: tool.assessment.criteria.map(({ name, high, mid, low }) => ({ name, high, mid, low })),
        log: sheet.log ?? [],
        records: part.map((r, n) => ({
          id: n + 1,
          rounds: r.rounds.map((x) => (x ? { choice: String(x.choice), gain: x.gain, clues: x.clues ?? null } : null)),
        })),
      },
    });
  }
  return batches;
}

// 추천은 row.ai 에 따로 둡니다. 선생님이 확정해야 row.levels 에 들어가고, 점수와 초안은 levels 만 봅니다.
export function withAdvice(rows, names, records) {
  const found = new Map(records.map((r) => [names[r.id - 1], r.items]));
  return rows.map((row) => (found.has(row.result)
    ? { ...row, ai: Object.fromEntries(found.get(row.result).map((i) => [i.name, { level: i.level, reason: i.reason }])) }
    : row));
}

// 아직 확정하지 않은 추천 { 평가 요소: 수준 }
export const openAdvice = (row) => Object.fromEntries(Object.entries(row.ai ?? {})
  .filter(([name, a]) => a.level !== 'unknown' && !row.levels[name]).map(([name, a]) => [name, a.level]));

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
    '관찰 메모', '게임 기록', '학생이 쓴 글', ...(assessment.record ? ['생활기록부 초안'] : [])];
  const rows = sheet.rows.map((row) => [row.name, ...assessment.criteria.map((c) => label[row.levels[c.name]] ?? ''),
    ...(assessment.performance ? [scoreOf(assessment, sheet, row) ?? ''] : []),
    row.memo, evidenceOf(sheet, row),
    writingOf(sheet, row).map((w) => `[${w.step}] ${w.texts.join(' / ')}`).join('\n'), ...(assessment.record ? [draftOf(assessment, title, row)] : [])]);
  return '\ufeff' + [head, ...rows].map((r) => r.map(cell).join(',')).join('\r\n');
}
