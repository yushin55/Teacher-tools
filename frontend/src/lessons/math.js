export const games = [
  {
    id: 'fraction-pizza', name: '분수 피자 나누기',
    hint: '1/4과 3/8, 4분의 1처럼 분모가 2~12인 분수를 찾습니다.',
    example: '4분의 1과 3/8을 비교하세요. 2/3과 4/6의 크기는 같을까요?',
  },
  {
    id: 'dice-probability', name: '확률 주사위 실험',
    hint: '숫자가 없으면 주사위 1개, 100회로 시작합니다. 두 개일 때는 눈의 합을 비교합니다.',
    example: '주사위 두 개를 60번 던져 보세요. 600번 던지면 결과는 어떻게 달라질까요?',
  },
];

export function fractions(text) {
  const values = [];
  for (const m of text.matchAll(/(?<![\d./])([0-9]{1,2})\s*(\/|분\s*의)\s*([0-9]{1,2})(?![\d/])/g)) {
    const [n, d] = m[2] === '/' ? [+m[1], +m[3]] : [+m[3], +m[1]];
    if (d >= 2 && d <= 12 && n > 0 && n <= d) values.push([n, d]);
  }
  return values;
}

function diceSettings(text) {
  if (!/주\s*사\s*위/.test(text)) return [];
  const compact = text.replace(/\s/g, '');
  const count = /(?:두|2)개(?:의)?주사위|두주사위|주사위(?:를|가)?(?:두|2)개/.test(compact) ? 2 : 1;
  const trials = [...text.matchAll(/(?<![\d,])([\d,]+)\s*(?:번|회)/g)]
    .map((m) => Number(m[1].replaceAll(',', '')))
    .filter((n) => n >= 1 && n <= 10000);
  return [...new Set(trials.length ? trials : [100])].map((n) => [count, n]);
}

// One round never mixes values from different pages.
export function extractRounds(id, pages) {
  const rounds = [];
  for (const { page, text } of pages) {
    const normalized = text.normalize('NFKC').replace(/[⁄∕]/g, '/');
    if (id === 'fraction-pizza') {
      const pairs = fractions(normalized);
      for (let i = 0; i < pairs.length; i += 2) {
        const [n, d] = pairs[i];
        const other = pairs[i + 1];
        // A single textbook fraction becomes a same-denominator comparison.
        rounds.push({ page, values: [n, d, ...(other || [n === d ? n - 1 : n + 1, d])], generated: !other });
      }
    } else if (id === 'dice-probability') {
      for (const values of diceSettings(normalized)) rounds.push({ page, values });
    }
  }
  return rounds.slice(0, 12);
}

export function validRound(id, { values, page }) {
  if (!Number.isInteger(page) || page < 0 || !Array.isArray(values) || !values.every(Number.isInteger)) return false;
  const [a, b, c, d] = values;
  if (id === 'dice-probability') return values.length === 2 && [1, 2].includes(a) && b >= 1 && b <= 10000;
  return id === 'fraction-pizza' && values.length === 4 &&
    a > 0 && a <= b && b >= 2 && b <= 12 && c > 0 && c <= d && d >= 2 && d <= 12;
}
