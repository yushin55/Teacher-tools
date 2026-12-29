import { fractions } from './math.js';
import gameCards from '../constants/gameCards.json' with { type: 'json' };

// 교과서 내용으로 문제를 바꿀 수 있는 게임.
//   형식 검사와 출제는 서버(textbook.py)가 하고, 여기서는 안내 문구와
//   AI 없이 PDF 본문에서 바로 뽑을 수 있는 내용만 다룹니다.
export const books = {
  press: {
    title: '교과서 글의 순서 맞추기', result: '교과서 문장을 원래 순서로 복원하는 활동',
    help: '한 줄에 한 문장, 한 글에 3~5문장씩 적습니다. 글은 4개까지 넣을 수 있고, 글 사이는 빈 줄로 나눕니다.',
    example: '씨앗을 촉촉한 흙에 심었다.\n그래서 며칠 뒤 뿌리가 나왔다.\n그 뒤 떡잎이 땅 위로 올라왔다.',
  },
  words: {
    title: '교과서 낱말로 카드 만들기', result: '교과서 낱말의 자리를 기억하고 같은 갈래끼리 찾는 활동',
    help: '한 줄에 한 갈래씩, 3~8갈래를 적습니다. 갈래마다 낱말이 3개 이상 필요합니다.',
    example: '화성암: 화강암, 현무암, 안산암\n퇴적암: 사암, 이암, 역암\n변성암: 편마암, 대리암, 규암',
  },
  drawer: {
    title: '교과서의 분류 기준으로 바꾸기', result: '교과서에 나온 분류 기준을 추리하는 활동',
    help: '한 줄에 기준 하나씩, 3~8개를 적습니다. 기준마다 4개 이상 필요하고, 두 기준에 함께 맞는 것은 빼 주세요.',
    example: '포유류: 개, 고래, 박쥐, 소\n조류: 참새, 까치, 오리, 닭\n어류: 붕어, 상어, 고등어, 연어',
  },
  forge: {
    title: '교과서의 계산식으로 바꾸기', result: '교과서에 나온 혼합 계산식을 다시 만드는 활동',
    help: '한 줄에 식 하나씩, 8개까지 적습니다. 두 자리 이하의 수 세 개와 서로 다른 기호 두 개를 씁니다.',
    example: '6 + 3 × 7\n12 ÷ 4 + 8',
  },
  orbit: {
    title: '교과서 분수로 항로 만들기', result: '교과서의 분수를 성공 확률로 쓰는 탐사',
    help: '한 줄에 진분수 하나씩, 4개까지 적습니다. 분모는 12 이하입니다. 각 분수와 그 여사건의 확률로 항로를 만듭니다.',
    example: '2/3\n3/4',
  },
  choice: {
    title: '교과서 속 역사 장면으로 역할극 만들기', result: '역사 속 인물의 처지에서 행동과 근거를 고르는 역할극',
    help: '장면마다 시대·인물·상황(2~5줄)·선택(3~4줄)·실제·핵심어를 한 줄씩 적습니다. 상황에는 그 사람이 그때 알 수 있었던 사실만, 실제에는 교과서에 기록된 전개를 적습니다. 장면은 5개까지 빈 줄로 나눕니다.',
    example: '시대: 1862년 · 조선 후기\n인물: 경상도 진주의 소작 농민\n상황: 죽은 아버지 몫의 군포까지 내라는 독촉을 받았다.\n상황: 봄에 빌린 환곡의 이자가 몇 배로 불었다.\n선택: 마을 사람들과 소장을 써서 관아에 호소한다\n선택: 농민들과 함께 봉기해 관아로 몰려간다\n선택: 고향을 떠나 떠돌아다닌다\n실제: 1862년 진주 농민 봉기가 일어나 삼남 지방으로 번졌다.\n핵심어: 삼정의 문란, 세도 정치, 탐관오리의 수탈',
  },
  riddle: {
    title: '교과서 속 현상·물질로 추리 문제 만들기', result: '교과서의 현상이나 물질을 질문으로 좁혀 맞히는 추리',
    help: '문제마다 주제·후보·정답·질문·해설을 한 줄씩 적습니다. 질문 끝에는 ‘예’라고 답할 후보를 쉼표로 적고(없으면 ‘없음’), 질문 기회는 ‘질문 수: 3’처럼 1~5로 바꿀 수 있습니다. 문제는 5개까지 빈 줄로 나눕니다.',
    example: '주제: 물질의 상태 변화\n후보: 융해, 응고, 기화, 액화, 승화(고체→기체), 승화(기체→고체)\n정답: 액화\n질문: 처음 상태가 고체인가요? / 융해, 승화(고체→기체)\n질문: 처음 상태가 기체인가요? / 액화, 승화(기체→고체)\n질문: 나중 상태가 액체인가요? / 융해, 액화\n질문: 주변의 열을 흡수하나요? / 융해, 기화, 승화(고체→기체)\n질문: 액체를 거치지 않고 바로 변하나요? / 승화(고체→기체), 승화(기체→고체)\n해설: 처음이 기체이고 나중이 액체인 변화는 액화뿐입니다.\n질문 수: 3',
  },
  case: {
    title: '교과서 개념으로 사건 만들기', result: '교과서 개념으로 원인을 추리하는 사건',
    help: '사건마다 아래 열 줄을 채웁니다. 질문은 다섯 개이고, 사건은 4개까지 빈 줄로 나눠 넣을 수 있습니다.',
    example: '제목: 젖은 창문\n상황: 추운 아침, 교실 창문 안쪽에 물방울이 맺혔다.\n정답: 공기 중 수증기가 물로 변했다\n오답: 비가 새어 들어왔다 / 누가 물을 뿌렸다 / 유리가 녹았다\n질문: 창문 안쪽만 젖었나요? / 예\n질문: 비가 왔나요? / 아니요\n질문: 교실 안이 바깥보다 따뜻했나요? / 예\n질문: 사람이 물을 썼나요? / 아니요\n질문: 창문이 차가웠나요? / 예\n해설: 따뜻한 공기 속 수증기가 차가운 유리에 닿아 물로 변했습니다.',
  },
};
const key = (id) => id.replace(/^studio-/, '');
export const supportsBook = (id) => id.startsWith('studio-') && Object.hasOwn(gameCards, id);

function sentences(text) {
  const lines = text.replace(/\s+/g, ' ').split(/(?<=[.!?。！？])\s+/u)
    .map((line) => line.trim()).filter((line) => line.length >= 4 && line.length <= 160);
  const stories = [];
  // 이어지는 네 문장씩 한 글로 묶고, 세 문장이 안 되는 나머지는 버립니다.
  for (const line of new Set(lines)) {
    if (!stories.length || stories.at(-1).length === 4) stories.push([]);
    stories.at(-1).push(line);
  }
  return stories.filter((story) => story.length >= 3).slice(0, 4).map((story) => story.join('\n')).join('\n\n');
}

function formulas(text) {
  const found = text.replace(/[-–]/g, '−').replace(/[*xX]/g, '×')
    .matchAll(/(?<![\d.]|[+−×÷] *)(\d{1,2}) *([+−×÷]) *(\d{1,2}) *([+−×÷]) *(\d{1,2})(?!\d| *[+−×÷]|\.\d)/g);
  const lines = [...found].filter(([, , p, , q]) => p !== q).map(([, a, p, b, q, c]) => `${a} ${p} ${b} ${q} ${c}`);
  return [...new Set(lines)].slice(0, 8).join('\n');
}

// ‘포유류: 개, 고래, 소’ 또는 ‘포유류에는 개, 고래, 소가 있다’처럼 갈래와 예가 함께 적힌 부분을 찾습니다.
function groups(text) {
  const word = '[가-힣A-Za-z]{1,14}';
  const found = text.matchAll(new RegExp(`(${word}?)(에는|으로는|로는|\\s*[:：])\\s*((?:${word}\\s*[,、·]\\s*){2,}${word})(\\s*있)?`, 'g'));
  const seen = new Set(), names = new Set(), lines = [];
  for (const [, name, , list, exists] of found) {
    const items = (exists ? list.replace(/[이가]$/, '') : list).split(/[,、·]/)
      .map((item) => item.trim()).filter((item) => item && !seen.has(item));
    if (names.has(name) || new Set(items).size < 3) continue;
    names.add(name);
    items.forEach((item) => seen.add(item));
    lines.push(name + ': ' + [...new Set(items)].slice(0, 12).join(', '));
  }
  return lines.slice(0, 8).join('\n');
}

// PDF 본문에서 규칙으로 찾을 수 있는 내용. 없으면 빈 글을 돌려줍니다.
export function fromPage(id, text) {
  // ①, ② 같은 문제 번호가 숫자로 바뀌어 식에 섞이지 않게 먼저 지웁니다.
  const plain = text.replace(/[①-⑳]/g, ' ').normalize('NFKC').replace(/[⁄∕]/g, '/');
  switch (key(id)) {
    case 'press': return sentences(text);
    case 'words': case 'drawer': return groups(plain);
    case 'forge': return formulas(plain);
    case 'orbit': return [...new Set(fractions(plain).filter(([a, b]) => a < b && b <= 12).map(([a, b]) => a + '/' + b))].slice(0, 4).join('\n');
    default: return '';
  }
}

// 교실 화면 HTML 의 기본 문제를 교과서 문제로 바꿉니다.
export function adaptStrategy(html, id, book) {
  if (!supportsBook(id) || !book?.rounds?.length) return html;
  const json = JSON.stringify(book.rounds).replaceAll('<', '\\u003c');
  if (book.quiz) return html.replace(/\nenter\(\);\s*<\/script>/, () =>
    '\nbookReview = ' + json + ';\nenter();\n</script>');
  if (!Object.hasOwn(books, key(id))) return html;
  const list = { press: 'stories', orbit: 'missions', case: 'rounds', riddle: 'rounds', choice: 'rounds' }[key(id)] || 'pools';
  return html.replace(/\nenter\(\);\s*<\/script>/, () =>
    '\nfromBook = true;\n' + list + '.splice(0,' + list + '.length,...' + json + ');\nenter();\n</script>');
}
