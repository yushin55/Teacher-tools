import { ALL, SORTS } from '../constants/filters';

// 검색·필터·정렬 (백엔드 app/services/tool_filter.py 와 같은 규칙)
export function filterTools(tools, { level, subject, query, sort }) {
  const keyword = query.trim().toLowerCase();
  const field = (SORTS.find((s) => s.key === sort) ?? SORTS[0]).field;

  return tools
    .filter((t) => level === ALL || t.level === level)
    .filter((t) => subject === ALL || t.subject === subject)
    .filter(
      (t) =>
        !keyword ||
        [t.title, t.desc, t.subject, t.level, t.prompt].join(' ').toLowerCase().includes(keyword),
    )
    .sort((a, b) => (a[field] < b[field] ? 1 : a[field] > b[field] ? -1 : 0));
}

// 1234 → "1,234", 12345 → "1.2만"
export function formatCount(n) {
  if (n >= 10000) return `${(n / 10000).toFixed(1).replace(/\.0$/, '')}만`;
  return n.toLocaleString('ko-KR');
}
