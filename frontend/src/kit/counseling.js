export const TOPICS = ['학교 적응', '학습', '친구 관계', '진로', '생활 습관', '기타'];
export const CHANNELS = ['개별 면담', '교실 관찰', '온라인 면담', '기타'];
export const JOURNAL_KEY = 'ssammade:kit:counseling-v1';
export const MAX_ENTRIES = 300;
export const FOLLOW_UP_ORDER = ['overdue', 'due', 'upcoming', 'none', 'done'];

export function localDate(now = new Date()) {
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
}

export function newEntry(previous) {
  return {
    student: previous?.student ?? '', date: localDate(), topic: previous?.topic ?? TOPICS[0],
    channel: CHANNELS[0], observation: '', perspective: '', plan: '', studentAction: '',
    followUp: '', done: false, outcome: '', reviewedOn: '',
  };
}

export function entryStatus(entry, today = localDate()) {
  if (!entry.followUp) return 'none';
  if (entry.done) return 'done';
  if (entry.followUp < today) return 'overdue';
  return entry.followUp === today ? 'due' : 'upcoming';
}

function isDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
}

export function cleanEntry(entry) {
  if (!entry || typeof entry.student !== 'string' || !/^[A-Za-z0-9_-]{1,24}$/.test(entry.student) ||
      !isDate(entry.date) || !TOPICS.includes(entry.topic) ||
      (entry.followUp !== '' && (!isDate(entry.followUp) || entry.followUp < entry.date))) {
    throw new Error('학생 코드, 상담일, 주제와 후속 날짜를 확인해 주세요.');
  }
  const { student, date, topic, observation, perspective, plan, followUp, done, channel, studentAction = '', outcome = '', reviewedOn = '' } = entry;
  if (typeof done !== 'boolean' || [observation, perspective, plan].some((text) => typeof text !== 'string' || text.length > 2000) || !observation.trim()) {
    throw new Error('상담 장면을 적고 각 기록을 2,000자 이내로 작성해 주세요.');
  }
  if ((channel && !CHANNELS.includes(channel)) || [studentAction, outcome].some((text) => typeof text !== 'string' || text.length > 2000) ||
      (reviewedOn && (!isDate(reviewedOn) || reviewedOn < date))) {
    throw new Error('상담 방식, 실천 약속과 확인 기록을 확인해 주세요.');
  }
  return {
    student: student.toUpperCase(), date, topic, observation: observation.trim(), perspective: perspective.trim(), plan: plan.trim(), followUp, done: Boolean(followUp && done),
    ...(channel ? { channel } : {}), ...(studentAction.trim() ? { studentAction: studentAction.trim() } : {}),
    ...(followUp && done && outcome.trim() ? { outcome: outcome.trim() } : {}), ...(followUp && done && reviewedOn ? { reviewedOn } : {}),
  };
}

export function journalText(entries) {
  return JSON.stringify({ version: 1, entries }, null, 2);
}

export function readJournal(text) {
  const data = JSON.parse(text);
  if (data?.version !== 1 || !Array.isArray(data.entries) || data.entries.length > MAX_ENTRIES) {
    throw new Error('이 도우미에서 받은 상담일지 백업 파일을 선택해 주세요.');
  }
  const ids = new Set();
  return data.entries.map((entry) => {
    const id = entry?.id;
    if (typeof id !== 'string' || !/^[A-Za-z0-9-]{1,64}$/.test(id) || ids.has(id) ||
        typeof entry.updated !== 'number' || !Number.isFinite(entry.updated)) {
      throw new Error('백업에 올바르지 않거나 중복된 기록이 있습니다.');
    }
    ids.add(id);
    return { ...cleanEntry(entry), id, updated: entry.updated };
  });
}

export function mergeJournal(current, imported) {
  const ids = new Set(current.map(({ id }) => id));
  return [...current, ...imported.filter(({ id }) => !ids.has(id))];
}

export function journalView(entries, today, filter, query, topic = '') {
  const counts = { overdue: 0, due: 0, upcoming: 0, none: 0, done: 0 };
  const keyword = query.trim().toLowerCase();
  const matches = [];
  for (const entry of entries) {
    const status = entryStatus(entry, today);
    counts[status] += 1;
    const fits = filter === 'all' || status === filter || (filter === 'attention' && (status === 'overdue' || status === 'due'));
    if (fits && (!topic || entry.topic === topic) && [entry.student, entry.topic, entry.observation, entry.perspective, entry.plan, entry.studentAction ?? '', entry.outcome ?? '']
      .some((value) => value.toLowerCase().includes(keyword))) matches.push({ entry, status });
  }
  matches.sort((a, b) => FOLLOW_UP_ORDER.indexOf(a.status) - FOLLOW_UP_ORDER.indexOf(b.status) ||
    (['due', 'upcoming', 'overdue'].includes(a.status) ? a.entry.followUp.localeCompare(b.entry.followUp) : b.entry.date.localeCompare(a.entry.date)) ||
    b.entry.updated - a.entry.updated);
  return { counts, matches };
}

export function studentHistory(entries, student) {
  return entries.filter((entry) => entry.student.toUpperCase() === student.toUpperCase())
    .sort((a, b) => b.date.localeCompare(a.date) || b.updated - a.updated);
}

export function dateOffset(date, days) {
  const next = new Date(`${date}T00:00:00`);
  if (!Number.isFinite(next.getTime())) return '';
  next.setDate(next.getDate() + days);
  return localDate(next);
}
