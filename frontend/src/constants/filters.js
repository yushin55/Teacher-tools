// 화면에 쓰는 고정 목록. 문구나 순서를 바꾸려면 여기만 고치면 됩니다.

export const ALL = '전체';

export const LEVELS = [ALL, '초등', '중학교', '고등학교'];

export const SUBJECTS = [ALL, '국어', '수학', '사회', '과학', '영어', '예술·체육', '창체'];

// key 는 백엔드 /api/tools?sort= 값과 같습니다.
export const SORTS = [
  { key: 'popular', label: '인기순', field: 'uses' },
  { key: 'latest', label: '최신순', field: 'createdAt' },
  { key: 'remix', label: '리믹스순', field: 'remixes' },
];

export const HOT_WORDS = ['받아쓰기', '타이머', '분수', '플래시카드', '시뮬레이션'];

// 스포트라이트에 보여 줄 개수 (인기순 상위)
export const SPOTLIGHT_COUNT = 8;

// ---- 자료 올리기 ----
export const AI_TOOLS = ['Claude', 'ChatGPT', 'Gemini', 'Cursor', 'Copilot'];

// 썸네일 모양 (Thumb.jsx 의 bodies, 백엔드 ThumbKind 와 같은 값)
export const THUMB_KINDS = [
  { key: 'quiz', label: '퀴즈' },
  { key: 'bars', label: '그래프' },
  { key: 'timer', label: '타이머' },
  { key: 'cards', label: '카드' },
  { key: 'map', label: '지도' },
  { key: 'pie', label: '분수·원' },
  { key: 'notes', label: '보드' },
  { key: 'wave', label: '시뮬레이션' },
];

export const THUMB_COLORS = ['#3B6EF5', '#2E9E6B', '#F28C28', '#E0475B', '#7B5CE6', '#F2B705', '#B5651D'];

// HTML 파일 최대 크기 (백엔드 MAX_HTML_LENGTH 와 맞춤)
export const MAX_HTML_LENGTH = 500_000;

export const STATUS_LABEL = {
  published: '공개됨',
  pending: '운영자 확인 대기',
  rejected: '반려됨',
};
