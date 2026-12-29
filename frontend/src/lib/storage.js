// 로그인 없이 쓰기 위해 브라우저(localStorage)에 보관하는 값들.
// 브라우저 기록을 지우면 사라지므로, 화면에서도 그 점을 안내합니다.

const KEYS = {
  mine: 'ssammade:mine', // 내가 올린 자료 { [id]: { token, title, savedAt } }
  posts: 'ssammade:my-posts', // AI 교육에 내가 올린 글 (모양은 mine 과 같음)
  boardKey: 'ssammade:board-key', // 게시판에서 내가 쓴 글을 알아보는 키
  writer: 'ssammade:board-writer', // 게시판에 마지막으로 쓴 { school, subject }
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

// ---- 내가 올린 것 (수정 키) ----
function tokenBox(key) {
  const all = () => readJson(key, {});
  return {
    all,
    token: (id) => all()[id]?.token,
    save(id, token, title) {
      const mine = all();
      mine[id] = { token: token ?? mine[id]?.token, title, savedAt: new Date().toISOString() };
      localStorage.setItem(key, JSON.stringify(mine));
    },
    remove(id) {
      const mine = all();
      delete mine[id];
      localStorage.setItem(key, JSON.stringify(mine));
    },
  };
}

export const { all: getMine, token: getToken, save: saveMine, remove: removeMine } = tokenBox(KEYS.mine);
export const myPosts = tokenBox(KEYS.posts);

// ---- 작성자 이름 ----
export const getAuthorName = () => localStorage.getItem(KEYS.author) || '';
export const setAuthorName = (name) => localStorage.setItem(KEYS.author, name);

// ---- 게시판 ----
// 글, 댓글, 수락을 모두 이 키 하나로 확인합니다. 서버는 해시만 저장합니다.
export function getBoardKey() {
  let key = localStorage.getItem(KEYS.boardKey);
  if (!key) {
    key = Array.from(crypto.getRandomValues(new Uint8Array(24)), (n) => n.toString(16).padStart(2, '0')).join('');
    localStorage.setItem(KEYS.boardKey, key);
  }
  return key;
}
export const getWriter = () => ({ school: '', subject: '', ...readJson(KEYS.writer, {}) });
export const setWriter = ({ school, subject }) => localStorage.setItem(KEYS.writer, JSON.stringify({ school, subject: subject.trim() }));

// ---- 운영자 키 ----
export const getAdminKey = () => sessionStorage.getItem(KEYS.admin) || '';
export const setAdminKey = (key) =>
  key ? sessionStorage.setItem(KEYS.admin, key) : sessionStorage.removeItem(KEYS.admin);
