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
