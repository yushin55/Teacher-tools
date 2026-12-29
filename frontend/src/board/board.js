// 게시판의 고정 문구와 목록. 카테고리를 늘리려면 여기와 백엔드 schemas.py 의 BoardPostInput 을 함께 고칩니다.

// 누구에게 쓰는 글인지 (큰 분류). 목록의 탭과 글쓰기의 첫 선택
export const GROUPS = {
  teachers: { label: '선생님들께', note: '게임 요청·제작 도움' },
  staff: { label: '운영진에게', note: '사이트·AI 교육 요청' },
  all: { label: '모두에게', note: '소통·홍보·수업 후기' },
};

// form: 글쓰기 본문에 미리 채우는 기본 틀 [항목, 괄호 안 도움말, 비워도 되는지]
const MEMO = ['추가 메모', '선택', true];
export const CATEGORIES = {
  game: {
    group: 'teachers', label: '게임 요청',
    hint: '있었으면 하는 게임을 적으면, 만들 수 있는 선생님이 수락해서 제작합니다.',
    title: '예: 관동별곡 여정을 따라가는 모둠 게임',
    form: [
      ['학년·과목·단원', '예: 초5 영어 3단원'],
      ['수업 내용', '예: 음식 이름과 주문하는 표현 익히기'],
      ['게임 종류나 설명', '예: 카드 짝 맞추기, 방탈출'],
      ['진행 방식', '예: 모둠 대항, 교실 화면 하나로 진행'],
      ['게임 시간', '예: 15분'],
      MEMO,
    ],
  },
  help: {
    group: 'teachers', label: '제작 도움',
    hint: '게임을 만들다 막힌 부분을 다른 선생님들께 물어보세요.',
    title: '예: 모둠 점수판이 새로고침하면 사라져요',
    form: [
      ['만들고 있는 게임', '예: 모둠 점수판이 있는 단어 퀴즈'],
      ['막힌 부분', '예: 새로고침하면 점수가 0으로 돌아가요'],
      ['해 본 방법', '선택', true],
      MEMO,
    ],
  },
  site: {
    group: 'staff', label: '사이트 요청',
    hint: '쌤메이드에 새로 필요한 기능이나 고칠 점을 알려 주세요.',
    title: '예: 게임 목록에서 학년으로도 거르고 싶어요',
    form: [
      ['요청 종류', '예: 기능 추가, 수정, 오류 신고'],
      ['해당 화면이나 메뉴', '예: 게임 수업 목록'],
      ['요청 내용', '지금 불편한 점과 바라는 모습'],
      MEMO,
    ],
  },
  ai: {
    group: 'staff', label: 'AI 교육 요청',
    hint: '배우고 싶은 바이브코딩 강의나 필요한 교육 자료를 알려 주세요.',
    title: '예: 게임에 점수판 넣는 방법을 배우고 싶어요',
    form: [
      ['배우고 싶은 내용', '예: 만든 게임에 점수판 넣기'],
      ['지금 해 본 정도', '예: 처음, 간단한 게임은 만들어 봄'],
      ['원하는 형태', '예: 짧은 영상, 따라 하는 글, 프롬프트 모음'],
      MEMO,
    ],
  },
  other: {
    group: 'staff', label: '기타 문의',
    hint: '그 밖에 운영진에게 묻거나 전하고 싶은 것을 적어 주세요. 누구나 볼 수 있는 글입니다.',
    title: '제목을 적어 주세요',
    form: [['문의 내용', '상황을 자세히 적어 주시면 답하기 좋습니다'], MEMO],
  },
  free: {
    group: 'all', label: '소통',
    hint: '수업 이야기, 고민, 질문 등 무엇이든 나눠 주세요. 제목은 쓴 그대로 올라갑니다.',
    title: '제목을 적어 주세요',
    form: [['나누고 싶은 이야기', '선택', true], ['다른 선생님께 묻고 싶은 점', '선택', true]],
  },
  promo: {
    group: 'all', label: '홍보', prefix: '[홍보글] ',
    hint: '직접 만든 게임이나 자료를 소개해 주세요. 제목 앞에 [홍보글]이 자동으로 붙어 눈에 띕니다. 원하지 않으면 지워도 됩니다.',
    title: '예: 중1 과학 상태 변화 방탈출 게임을 만들었어요',
    form: [
      ['게임 이름과 주소', '예: 쌤메이드에 올린 게임 링크'],
      ['어떤 게임인가요', '예: 대상 학년·과목, 진행 방식, 걸리는 시간'],
      ['수업에서 써 본 이야기', '선택', true],
    ],
  },
  review: {
    group: 'all', label: '수업 후기',
    hint: '쌤메이드 게임을 수업에서 써 본 이야기를 나눠 주세요.',
    title: '예: 정체를 밝혀라로 상태 변화 복습했어요',
    form: [
      ['쓴 게임', '예: 정체를 밝혀라'],
      ['학년·과목', '예: 중2 과학'],
      ['수업 후기', '좋았던 점과 아쉬운 점'],
      MEMO,
    ],
  },
};
// 비공개 글: 운영진에게 쓰는 글만 고를 수 있습니다. [값, 이름, 설명]
export const SECRETS = [
  ['', '공개', '누구나 제목과 내용을 볼 수 있습니다.'],
  ['body', '비공개 · 제목은 보이게', '목록에 제목은 보이고, 내용은 비밀번호를 아는 사람만 봅니다.'],
  ['all', '비공개 · 제목도 숨기기', "목록에 '비밀글입니다'로만 보이고, 비밀번호를 아는 사람만 제목과 내용을 봅니다."],
];
export const canBeSecret = (category) => CATEGORIES[category]?.group === 'staff';

export const categoriesOf = (group) => Object.keys(CATEGORIES).filter((key) => CATEGORIES[key].group === group);

// 제목 앞 표시(홍보글의 [홍보글]). 글쓰기에서 카테고리를 고르면 붙고, 다른 카테고리로 바꾸면 떨어집니다. 글쓴이가 지워도 됩니다.
export function retitle(title, from, to) {
  const old = CATEGORIES[from]?.prefix, next = CATEGORIES[to]?.prefix;
  let text = old && title.startsWith(old) ? title.slice(old.length) : title;
  if (next && !text.startsWith(next)) text = next + text;
  return text;
}

// ---- 기본 틀 ----
const MARK = '■ ';
const lineOf = ([name, help]) => `${MARK}${name} (${help})`;
export const templateOf = (category) => CATEGORIES[category].form.map((item) => `${lineOf(item)}\n\n`).join('\n');
export const splitHeadings = (text) => text.split(/^(■ .+)$/m); // [글, 항목, 글, 항목, …]

// 본문을 항목별로 읽습니다. 틀에 없는 글은 그대로 두고, 틀의 항목은 도움말을 떼고 빈 선택 항목은 뺍니다.
// missing: 틀에 남아 있는데 비어 있는 필수 항목. used: 틀의 항목이 하나라도 남아 있는지
export function readBody(category, body) {
  const missing = [];
  let used = false;
  const kept = body.split(/^(?=■ )/m).map((part) => {
    for (const item of CATEGORIES[category].form) {
      const start = [lineOf(item), MARK + item[0]].find((line) => part.startsWith(line));
      if (!start) continue;
      used = true;
      const text = part.slice(start.length).trim();
      if (!text && !item[2]) missing.push(item[0]);
      return text && `${MARK}${item[0]}\n${text}`;
    }
    return part.trim();
  });
  return { text: kept.filter(Boolean).join('\n\n'), missing, used };
}

// 과목 입력창의 추천 목록. 목록에 없는 과목도 직접 적을 수 있습니다.
export const SCHOOLS = {
  초등학교: ['담임', '국어', '수학', '사회', '과학', '영어', '도덕', '실과', '음악', '미술', '체육'],
  중학교: ['국어', '수학', '영어', '사회', '역사', '도덕', '과학', '기술·가정', '정보', '한문', '음악', '미술', '체육', '진로'],
  고등학교: ['국어', '수학', '영어', '한국사', '통합사회', '통합과학', '사회·문화', '생활과 윤리', '정치와 법', '경제', '지리', '세계사',
    '물리학', '화학', '생명과학', '지구과학', '정보', '기술·가정', '한문', '제2외국어', '음악', '미술', '체육', '진로'],
};

// 글 종류 이름. 공지는 운영진만 쓰므로 글쓰기 목록(CATEGORIES)에는 없습니다.
export const LABELS = { notice: '공지', ...Object.fromEntries(Object.entries(CATEGORIES).map(([key, c]) => [key, c.label])) };

export const writerOf = ({ school, subject, official, author }) => (official ? author || '운영진' : `${school} ${subject}`);
export const dateOf = (iso) => iso.slice(0, 10).replaceAll('-', '.');

export function filterBoard(posts, { group, category = '', query }) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return posts.filter((p) => {
    const text = [p.title, p.body, writerOf(p), LABELS[p.category] ?? '', GROUPS[CATEGORIES[p.category]?.group]?.label ?? ''].join(' ').toLowerCase();
    return (!group || CATEGORIES[p.category]?.group === group) && (!category || p.category === category) && words.every((w) => text.includes(w));
  });
}

// 목록 맨 위에 고정할 글. 공지는 어느 탭에서나, HOT 글(서버가 고른 최대 3개)은 고른 탭에 맞을 때만 보입니다.
export function arrangeBoard(posts, filter) {
  const notices = filterBoard(posts.filter((p) => p.pinned), { ...filter, group: '', category: '' });
  const hot = filterBoard(posts.filter((p) => p.hot && !p.pinned), filter);
  const rest = filterBoard(posts.filter((p) => !p.pinned && !p.hot), filter);
  return { notices, hot, rest };
}
