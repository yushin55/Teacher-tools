// 화면에 쓰는 고정 목록. 문구나 순서를 바꾸려면 여기만 고치면 됩니다.

export const ALL = '전체';

export const LEVELS = [ALL, '초등', '중학교', '고등학교'];

export const SUBJECTS = [ALL, '국어', '수학', '사회', '과학', '영어', '예술·체육', '창체'];

// 게임 카드의 학교급·과목 태그 색. 학교급은 색을 채운 태그, 과목은 옅은 바탕 태그로 씁니다.
export const LEVEL_COLORS = { 초등: '#C2410C', 중학교: '#0369A1', 고등학교: '#4338CA' };
export const SUBJECT_COLORS = {
  국어: '#BE123C', 수학: '#1D4ED8', 사회: '#B45309', 과학: '#047857',
  영어: '#6D28D9', '예술·체육': '#BE185D', 창체: '#7C5A2E',
  정보: '#0E7490', 음악: '#A21CAF', 역사: '#9A3412', 한문: '#9F1239',
};

// key 는 백엔드 /api/tools?sort= 값과 같습니다.
export const SORTS = [
  { key: 'popular', label: '인기순', field: 'uses' },
  { key: 'latest', label: '최신순', field: 'createdAt' },
];

export const HOT_WORDS = ['토론', '추리', '수학', '국어', '사회'];

// 스포트라이트에 보여 줄 개수 (인기순 상위)
export const SPOTLIGHT_COUNT = 8;

// 표지 그림 종류 (Poster.jsx 의 MOTIFS, 백엔드 ThumbKind 와 같은 값)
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
