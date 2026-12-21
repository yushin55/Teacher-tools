// 로그인 없이 쓰기 위해 브라우저(localStorage)에 보관하는 값들.
// 브라우저 기록을 지우면 사라지므로, 화면에서도 그 점을 안내합니다.

const KEYS = {
  mine: 'ssammade:mine', // 내가 올린 자료 { [id]: { token, title, savedAt } }
  author: 'ssammade:author', // 마지막으로 쓴 작성자 이름
  admin: 'ssammade:admin', // 운영자 키 (sessionStorage: 탭을 닫으면 지워짐)
};

function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

// ---- 내가 올린 자료 (수정 키) ----
export function getMine() {
  return readJson(KEYS.mine, {});
}

export function getToken(toolId) {
  return getMine()[toolId]?.token;
}

export function saveMine(toolId, token, title) {
  const mine = getMine();
  mine[toolId] = { token: token ?? mine[toolId]?.token, title, savedAt: new Date().toISOString() };
  localStorage.setItem(KEYS.mine, JSON.stringify(mine));
}

export function removeMine(toolId) {
  const mine = getMine();
  delete mine[toolId];
  localStorage.setItem(KEYS.mine, JSON.stringify(mine));
}

// ---- 작성자 이름 ----
export const getAuthorName = () => localStorage.getItem(KEYS.author) || '';
export const setAuthorName = (name) => localStorage.setItem(KEYS.author, name);

// ---- 운영자 키 ----
export const getAdminKey = () => sessionStorage.getItem(KEYS.admin) || '';
export const setAdminKey = (key) =>
  key ? sessionStorage.setItem(KEYS.admin, key) : sessionStorage.removeItem(KEYS.admin);
