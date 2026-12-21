// 백엔드(FastAPI) 호출 모음. 주소는 VITE_API_BASE_URL, 비어 있으면 같은 주소의 /api.
const BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

// FastAPI 오류 응답에서 사람이 읽을 문구를 꺼냅니다.
function errorMessage(body) {
  if (typeof body?.detail === 'string') return body.detail;
  if (Array.isArray(body?.detail) && body.detail[0]?.msg) {
    // pydantic 검증 오류: "Value error, 링크는 ..." → "링크는 ..."
    return body.detail[0].msg.replace(/^Value error,\s*/, '');
  }
  return '요청을 처리하지 못했습니다.';
}

async function request(path, { method = 'GET', body, headers = {} } = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) {
    let message = '요청을 처리하지 못했습니다.';
    try {
      message = errorMessage(await res.json());
    } catch {
      /* 본문이 JSON 이 아니면 기본 문구 사용 */
    }
    const error = new Error(message);
    error.status = res.status;
    throw error;
  }
  return res.status === 204 ? null : res.json();
}

// 수정 키(로그인 대신) / 운영자 키 헤더
function authHeaders({ token, adminKey } = {}) {
  const headers = {};
  if (token) headers['X-Edit-Token'] = token;
  if (adminKey) headers['X-Admin-Key'] = adminKey;
  return headers;
}

const id = (toolId) => encodeURIComponent(toolId);

export const api = {
  // 수업 도구
  getTools: () => request('/api/tools'),
  getTool: (toolId, auth) => request(`/api/tools/${id(toolId)}`, { headers: authHeaders(auth) }),
  getToolHtml: (toolId, auth) => request(`/api/tools/${id(toolId)}/html`, { headers: authHeaders(auth) }),
  getRemixes: (toolId) => request(`/api/tools/${id(toolId)}/remixes`),
  countUse: (toolId) => request(`/api/tools/${id(toolId)}/use`, { method: 'POST' }),

  // 자료 올리기 (로그인 없음, 수정 키 사용)
  checkTool: (body) => request('/api/tools/check', { method: 'POST', body }),
  createTool: (body) => request('/api/tools', { method: 'POST', body }),
  updateTool: (toolId, body, token) =>
    request(`/api/tools/${id(toolId)}`, { method: 'PUT', body, headers: authHeaders({ token }) }),
  deleteTool: (toolId, token) =>
    request(`/api/tools/${id(toolId)}`, { method: 'DELETE', headers: authHeaders({ token }) }),

  // 기타
  getFaqs: () => request('/api/faqs'),
  joinBeta: (email) => request('/api/beta', { method: 'POST', body: { email } }),
  remixPrompt: ({ toolId, level, subject, request: req }) =>
    request('/api/ai/remix', { method: 'POST', body: { tool_id: toolId, level, subject, request: req } }),

  // 운영자
  adminList: (status, adminKey) =>
    request(`/api/admin/tools?status=${status}`, { headers: authHeaders({ adminKey }) }),
  adminPublish: (toolId, adminKey) =>
    request(`/api/admin/tools/${id(toolId)}/publish`, { method: 'POST', headers: authHeaders({ adminKey }) }),
  adminReject: (toolId, adminKey) =>
    request(`/api/admin/tools/${id(toolId)}/reject`, { method: 'POST', headers: authHeaders({ adminKey }) }),
  adminDelete: (toolId, adminKey) =>
    request(`/api/admin/tools/${id(toolId)}`, { method: 'DELETE', headers: authHeaders({ adminKey }) }),
};
