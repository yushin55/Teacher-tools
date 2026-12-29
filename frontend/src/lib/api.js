import { ASSESSMENTS } from '../constants/assessments';
import cards from '../constants/gameCards.json';
import { getIdToken } from '../hooks/useAuth';
import { getAdminKey, getBoardKey } from './storage';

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

// login: 로그인했으면 계정도 함께 보냅니다. 읽을 때는 확인에 실패해도 공개 자료를 볼 수 있게 그냥 보냅니다.
async function loginHeader(method) {
  try {
    const token = await getIdToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch (err) {
    if (method === 'GET') return {};
    throw new Error('로그인을 확인하지 못했습니다. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.', { cause: err });
  }
}

export async function request(path, { method = 'GET', body, headers = {}, login = false } = {}) {
  if (login) headers = { ...headers, ...(await loginHeader(method)) };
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

// 게시판은 글·댓글·수락을 브라우저 키 하나(또는 계정)로 확인합니다.
// 비공개 글은 비밀번호를 X-Board-Password 로 함께 보냅니다. 한글도 되도록 encodeURIComponent 로 감쌉니다.
const board = (path, { password, ...options } = {}) => {
  const headers = authHeaders({ token: getBoardKey(), adminKey: getAdminKey() });
  if (password) headers['X-Board-Password'] = encodeURIComponent(password);
  return request(`/api/board${path}`, { ...options, headers, login: true });
};

// 기본 게임의 평가요소는 화면 쪽에만 있고, 한 줄 소개·인원·시간은 서버가 주지 않아도(예전 버전, 예전 DB) 항상 보이게 채웁니다.
const withCard = (tool) => ({
  ...tool,
  ...(tool.players ? null : cards[tool.id]),
  assessment: tool.assessment ?? ASSESSMENTS[tool.id] ?? null,
});

export const api = {
  // 수업 도구
  getTools: () => request('/api/tools').then((tools) => tools.map(withCard)),
  getHelpers: () => request('/api/tools?is_helper=true&sort=latest'),
  getTool: (toolId, auth) => request(`/api/tools/${id(toolId)}`, { headers: authHeaders(auth), login: true }).then(withCard),
  getToolWorksheet: (toolId, auth) => request(`/api/tools/${id(toolId)}/worksheet`, { headers: authHeaders(auth), login: true }),
  getToolHtml: (toolId, auth) => request(`/api/tools/${id(toolId)}/html`, { headers: authHeaders(auth), login: true }),
  countUse: (toolId) => request(`/api/tools/${id(toolId)}/use`, { method: 'POST' }).then(withCard),
  countView: (toolId) => request(`/api/tools/${id(toolId)}/view`, { method: 'POST' }),
  countSave: (toolId) => request(`/api/tools/${id(toolId)}/save`, { method: 'POST' }),
  countUnsave: (toolId) => request(`/api/tools/${id(toolId)}/save`, { method: 'DELETE' }),

  // 자료 올리기 (로그인하지 않아도 되고, 수정 키나 올린 계정으로 고침)
  checkTool: (body) => request('/api/tools/check', { method: 'POST', body }),
  createTool: (body) => request('/api/tools', { method: 'POST', body, login: true }),
  updateTool: (toolId, body, token) =>
    request(`/api/tools/${id(toolId)}`, { method: 'PUT', body, headers: authHeaders({ token }), login: true }),
  deleteTool: (toolId, token) =>
    request(`/api/tools/${id(toolId)}`, { method: 'DELETE', headers: authHeaders({ token }), login: true }),
  setPrivate: (toolId, isPrivate, token) =>
    request(`/api/tools/${id(toolId)}/visibility`, {
      method: 'PATCH', body: { private: isPrivate }, headers: authHeaders({ token }), login: true,
    }).then(withCard),

  // AI 교육 글 (강의 영상 · 교육 자료)
  getPosts: () => request('/api/posts'),
  getPost: (postId, auth) => request(`/api/posts/${id(postId)}`, { headers: authHeaders(auth), login: true }),
  createPost: (body) => request('/api/posts', { method: 'POST', body, login: true }),
  updatePost: (postId, body, token) =>
    request(`/api/posts/${id(postId)}`, { method: 'PUT', body, headers: authHeaders({ token }), login: true }),
  deletePost: (postId, token) =>
    request(`/api/posts/${id(postId)}`, { method: 'DELETE', headers: authHeaders({ token }), login: true }),
  setPostPrivate: (postId, isPrivate, token) =>
    request(`/api/posts/${id(postId)}/visibility`, {
      method: 'PATCH', body: { private: isPrivate }, headers: authHeaders({ token }), login: true,
    }),
  getMyPosts: () => request('/api/users/me/posts', { login: true }),

  // 게시판
  getBoard: () => board(''),
  getBoardPost: (postId, password) => board(`/${id(postId)}`, { password }),
  createBoardPost: (body) => board('', { method: 'POST', body }),
  updateBoardPost: (postId, body) => board(`/${id(postId)}`, { method: 'PUT', body }),
  deleteBoardPost: (postId) => board(`/${id(postId)}`, { method: 'DELETE' }),
  countBoardView: (postId) => request(`/api/board/${id(postId)}/view`, { method: 'POST' }),
  addBoardComment: (postId, body, password) => board(`/${id(postId)}/comments`, { method: 'POST', body, password }),
  deleteBoardComment: (postId, commentId, password) => board(`/${id(postId)}/comments/${id(commentId)}`, { method: 'DELETE', password }),
  takeBoardPost: (postId, writer) => board(`/${id(postId)}/take`, { method: 'POST', body: writer }),
  untakeBoardPost: (postId) => board(`/${id(postId)}/take`, { method: 'DELETE' }),

  // 올린 사람 프로필
  getProfile: (userId) =>
    request(`/api/users/${id(userId)}`, { login: true }).then((p) => ({ ...p, tools: p.tools.map(withCard) })),
  getMyTools: () => request('/api/users/me/tools', { login: true }).then((tools) => tools.map(withCard)),

  // 학생 평가: 게임 기록으로 상·중·하 추천 (이름은 보내지 않음)
  aiReady: () => request('/api/health').then((h) => Boolean(h.vertex)),
  adviseLevels: (body) => request('/api/ai/assess', { method: 'POST', body }).then((r) => r.records),

  // 링크 미리보기 (대표 이미지·제목·설명)
  linkPreview: (url) => request(`/api/link-preview?url=${encodeURIComponent(url)}`),

  // 기타
  getFaqs: () => request('/api/faqs'),
  joinBeta: (body) => request('/api/beta', { method: 'POST', body }),
  sendInquiry: (body) => request('/api/inquiries', { method: 'POST', body }),

  // 운영자 (kind: 게임·자료는 tools, AI 교육 글은 posts)
  adminList: (status, adminKey, kind = 'tools') =>
    request(`/api/admin/${kind}?status=${status}`, { headers: authHeaders({ adminKey }) }),
  adminContacts: (adminKey) => request('/api/admin/contacts', { headers: authHeaders({ adminKey }) }),
  adminPublish: (toolId, adminKey, kind = 'tools') =>
    request(`/api/admin/${kind}/${id(toolId)}/publish`, { method: 'POST', headers: authHeaders({ adminKey }) }),
  adminReject: (toolId, adminKey, kind = 'tools') =>
    request(`/api/admin/${kind}/${id(toolId)}/reject`, { method: 'POST', headers: authHeaders({ adminKey }) }),
  adminDelete: (toolId, adminKey, kind = 'tools') =>
    request(`/api/admin/${kind}/${id(toolId)}`, { method: 'DELETE', headers: authHeaders({ adminKey }) }),
};
