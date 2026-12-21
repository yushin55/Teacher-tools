// 백엔드(FastAPI) 호출 모음. 주소는 VITE_API_BASE_URL, 비어 있으면 같은 주소의 /api.
const BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    let message = '요청을 처리하지 못했습니다.';
    try {
      const body = await res.json();
      if (typeof body.detail === 'string') message = body.detail;
    } catch {
      /* 본문이 JSON 이 아니면 기본 문구 사용 */
    }
    const error = new Error(message);
    error.status = res.status;
    throw error;
  }
  return res.json();
}

const post = (path, body) => request(path, { method: 'POST', body: JSON.stringify(body ?? {}) });

export const api = {
  getTools: () => request('/api/tools'),
  getFaqs: () => request('/api/faqs'),
  countUse: (id) => post(`/api/tools/${encodeURIComponent(id)}/use`),
  countRemix: (id) => post(`/api/tools/${encodeURIComponent(id)}/remix`),
  joinBeta: (email) => post('/api/beta', { email }),
  remixPrompt: ({ toolId, level, subject, request: req }) =>
    post('/api/ai/remix', { tool_id: toolId, level, subject, request: req }),
};
