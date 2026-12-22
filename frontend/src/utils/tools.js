import { ALL, SORTS } from '../constants/filters';

export const toolLevels = tool => tool.levels?.length ? tool.levels : [tool.level];
export const toolSubjects = tool => tool.subjects?.length ? tool.subjects : [tool.subject];

function matchesCategory(filter, values) {
  const selected = Array.isArray(filter) ? filter : filter === ALL || !filter ? [] : [filter];
  return !selected.length || selected.some(value => values.includes(value));
}

// 검색·필터·정렬 (백엔드 app/services/tool_filter.py 와 같은 규칙)
export function filterTools(tools, { level, subject, query, sort, format }) {
  const keyword = query.trim().toLowerCase();
  const field = (SORTS.find((s) => s.key === sort) ?? SORTS[0]).field;

  return tools
    .filter((t) => matchesCategory(level, toolLevels(t)))
    .filter((t) => matchesCategory(subject, toolSubjects(t)))
    .filter((t) => {
      if (format === 'strategy') return t.id.startsWith('studio-');
      if (format === 'html') return t.hasHtml;
      if (format === 'url') return isLinkTool(t);
      return true;
    })
    .filter(
      (t) =>
        !keyword ||
        [t.title, t.desc, ...toolSubjects(t), ...toolLevels(t), t.author, t.badge, t.unit, t.objective,
          ...Object.values(t.standard || {})].join(' ').toLowerCase().includes(keyword),
    )
    .sort((a, b) => (a[field] < b[field] ? 1 : a[field] > b[field] ? -1 : 0));
}

// 표지에 쓰는 한 줄 소개. 따로 없으면 설명의 첫 문장
export const toolSummary = (tool) =>
  tool.summary || (tool.desc || '').split(/(?<=[.!?])\s/)[tool.id?.startsWith('studio-') ? 1 : 0];

export function playersText({ players }) {
  if (!players) return '인원 정보 없음';
  return players.min === players.max ? `${players.min}명` : `${players.min}~${players.max}명`;
}

// 1234 → "1,234", 12345 → "1.2만"
export function formatCount(n) {
  if (n >= 10000) return `${(n / 10000).toFixed(1).replace(/\.0$/, '')}만`;
  return n.toLocaleString('ko-KR');
}

// "https://www.example.com/path" → "example.com"
export function linkHost(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

// 링크로 등록한 자료인지 (HTML 로 올린 자료는 사이트 안에서 바로 실행)
export const isLinkTool = (tool) => Boolean(tool.url) && !tool.hasHtml;
