export const quizInfo = {
  title: '교과서 확인 문제 만들기',
  result: '본편 뒤에 교과서 확인 문제 풀기',
  help: '문제마다 PDF 쪽, 문제, 정답, 오답을 적습니다. 빈칸은 □로 표시하고 오답 세 개는 /로 나눕니다. 문제 사이는 빈 줄로 구분합니다.',
  example: 'PDF 쪽: 1\n문제: 물이 수증기로 변하는 현상을 □라고 한다.\n정답: 기화\n오답: 응고 / 액화 / 융해',
};

const terms = (text) => [...text.matchAll(/(?<![\p{L}\p{N}])(?:[가-힣]{2,12}|[A-Za-z]{3,20}|\d{1,6}(?:\.\d{1,4})?)(?![\p{L}\p{N}])/gu)];
const normalize = (text) => text.toLowerCase();
const kind = (text) => /[가-힣]/u.test(text) ? 'korean' : /[A-Za-z]/u.test(text) ? 'english' : 'number';
const stopWords = new Set(['그리고', '그러나', '따라서', '이러한', '다음과', '대하여', 'according', 'because', 'that', 'this', 'with', 'from', 'the', 'and', 'are']);

function useful(word) {
  return !stopWords.has(normalize(word)) && !/^(있|없|하|되)(다|는|습니다|었다)$/u.test(word);
}

// 각 문제는 한 PDF 쪽의 구절에서 정답 하나를 가린다. 보기도 선택한 쪽에서 고른다.
export function quizFromPages(sheets) {
  const pages = sheets.map(({ page, text }) => ({ page, text: text.replace(/\s+/gu, ' ').trim() }));
  const passages = pages.map(({ page, text }) => ({
    page,
    cursor: 0,
    lines: text.split(/(?<=[.!?。！？])\s+/u).flatMap((line) =>
      line.match(/\S.{15,199}(?=\s|$)|\S.{15,199}/gu) || []).filter((line) => terms(line).length >= 3),
  }));
  const vocabulary = new Map();
  for (const { text } of pages) {
    for (const [word] of terms(text)) {
      if (useful(word)) vocabulary.set(normalize(word), word);
    }
  }
  function makeQuestion(line, page, used) {
    const candidates = terms(line).filter(([word]) => useful(word));
    candidates.sort((a, b) => Math.abs(a.index - line.length / 2) - Math.abs(b.index - line.length / 2));
    for (const match of candidates) {
      const answer = match[0], key = normalize(answer);
      const prompt = line.slice(0, match.index) + '□' + line.slice(match.index + answer.length);
      if (used.has(key) || normalize(prompt).includes(key)) continue;
      const distractors = [...vocabulary].filter(([other, word]) =>
        other !== key && kind(word) === kind(answer) && !normalize(line).includes(other));
      distractors.sort((a, b) => Math.abs(a[1].length - answer.length) - Math.abs(b[1].length - answer.length));
      if (distractors.length < 3) continue;
      used.add(key);
      return `PDF 쪽: ${page}\n문제: ${prompt}\n정답: ${answer}\n오답: ${distractors.slice(0, 3).map(([, word]) => word).join(' / ')}`;
    }
    return '';
  }

  const used = new Set(), rows = [];
  for (let pass = 0; pass < 3 && rows.length < 10; pass++) {
    for (const sheet of passages) {
      if (rows.length === 10) break;
      while (sheet.cursor < sheet.lines.length) {
        const row = makeQuestion(sheet.lines[sheet.cursor++], sheet.page, used);
        if (row) {
          rows.push(row);
          break;
        }
      }
    }
  }
  return rows.join('\n\n');
}
