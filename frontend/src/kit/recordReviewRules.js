export const RECORD_SECTIONS = {
  subject: { title: '세부능력 및 특기사항', context: '예: 과학 실험에서 물의 온도 변화를 비교하는 과정에서', checklist: ['수업·과제 맥락을 알 수 있는가', '학생이 보인 구체적인 수행과 근거가 있는가', '역량이나 변화가 관찰과 이어지는가'] },
  activity: { title: '창의적 체험활동', context: '예: 학급 자치 회의에서 안건을 정리하는 역할을 맡아', checklist: ['어떤 활동에서 어떤 역할을 했는가', '학생이 실제로 행한 선택이나 기여가 드러나는가', '활동 결과나 다음 실천이 이어지는가'] },
  behavior: { title: '행동특성 및 종합의견', context: '예: 모둠에서 의견이 엇갈렸던 상황에서', checklist: ['일상에서 관찰한 구체적인 상황이 있는가', '성격을 단정하지 않고 행동으로 설명했는가', '시간에 따른 변화나 지속된 강점을 확인했는가'] },
};

export const REVIEW_RULES = {
  privacy: { label: '식별 정보', group: 'privacy', advice: '연락처나 개인을 드러내는 값인지 먼저 확인하세요. 지운 뒤 앞뒤 문장이 자연스러운지도 살펴보세요.' },
  judgment: { label: '단정 표현', group: 'evidence', advice: '성격이나 능력 대신 그 행동이 나타난 때와 실제로 관찰한 일을 적어 보세요.' },
  claim: { label: '관찰 근거', group: 'evidence', advice: '어떤 활동에서 무엇을 했는지, 어떤 산출물이나 변화로 확인했는지 적으면 평가의 근거가 드러납니다.' },
  repeat: { label: '반복 문장', group: 'readability', advice: '앞선 문장과 겹칩니다. 같은 관찰이라면 한 번만 남기고, 다른 활동이었다면 맥락을 구분해 적으세요.' },
  length: { label: '긴 문장', group: 'readability', advice: '한 문장에 여러 행동이나 평가가 섞였는지 확인하고, 행동과 결과를 문장으로 나눠 보세요.' },
  spacing: { label: '연속된 공백', group: 'readability', advice: '같은 줄의 연속 공백을 한 칸으로 정리할 수 있습니다.' },
};

export const REVIEW_GROUPS = { privacy: '식별 정보', evidence: '관찰 근거', readability: '문장 다듬기' };

const MATCHERS = {
  privacy: /(?<!\d)01[016789][ .-]?\d{3,4}[ .-]?\d{4}(?!\d)|(?<!\d)\d{6}[ -]?[1-4]\d{6}(?!\d)|[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:이름|성명|학번)\s*[:：]\s*[가-힣\d]{2,8}/gi,
  claim: /항상\s+모범적|모범적으로|적극적으로\s+참여|열심히\s+참여|매우\s+우수|탁월하|뛰어[난남]|성실하게\s+임|좋은\s+태도|리더십이\s+뛰어|꾸준히\s+노력하|협동심이\s+좋/gu,
  judgment: /문제아|게으르|산만하|의지가\s+부족|소극적인\s+성격|소심한\s+성격|의욕이\s+없|자신감이\s+부족/gu,
  spacing: /(?<=\S)[ \t]{2,}(?=\S)/g,
};

function sentencesOf(text) {
  return [...text.matchAll(/[^\n]+?(?:[.!?。！？]+(?=\s|$)|(?=\n|$))/g)].flatMap((match) => {
    const value = match[0].trim();
    return value ? [{ value, index: match.index + match[0].indexOf(value) }] : [];
  });
}

export function reviewText(text) {
  const flags = [];
  const bytes = new TextEncoder().encode(text).length;
  const add = (kind, excerpt, index) => flags.push({ kind, excerpt, start: index, end: index + excerpt.length, line: text.slice(0, index).split('\n').length });
  for (const [kind, matcher] of Object.entries(MATCHERS)) {
    for (const match of text.matchAll(matcher)) {
      add(kind, match[0], match.index);
    }
  }

  const seen = new Set();
  const sentences = sentencesOf(text);
  for (const { value, index } of sentences) {
    const normalized = value.replace(/[\s.!?。！？,]+/g, '');
    if (normalized.length >= 12 && seen.has(normalized)) add('repeat', value, index);
    seen.add(normalized);
    if (Array.from(value).length >= 90) add('length', value, index);
  }
  return { bytes, chars: Array.from(text).length, sentences: sentences.length, flags: flags.sort((a, b) => (a.kind === 'privacy' ? -1 : 0) - (b.kind === 'privacy' ? -1 : 0) || a.start - b.start) };
}

export function applyTextFix(text, flag) {
  if (text.slice(flag.start, flag.end) !== flag.excerpt) return text;
  if (flag.kind === 'spacing') return text.slice(0, flag.start) + ' ' + text.slice(flag.end);
  if (flag.kind !== 'repeat') return text;
  const before = text.slice(0, flag.start).replace(/[ \t]+$/, '');
  const after = text.slice(flag.end).replace(/^[ \t]+/, '');
  const separator = before && after && !/\s$/.test(before) && !/^\s/.test(after) ? ' ' : '';
  return before + separator + after;
}

export function compareSentences(before, after) {
  const mark = (current, other) => {
    const available = new Map();
    for (const { value } of other) available.set(value, (available.get(value) || 0) + 1);
    return current.map(({ value, index }) => {
      const count = available.get(value) || 0;
      if (count) available.set(value, count - 1);
      return { value, index, changed: count === 0 };
    });
  };
  const origin = sentencesOf(before), revised = sentencesOf(after);
  return { before: mark(origin, revised), after: mark(revised, origin) };
}

export function assembleEvidence({ context, action, result }) {
  const start = context.trim(), observed = action.trim(), outcome = result.trim();
  if (!observed) return '';
  const finish = (value) => /[.!?。！？]$/.test(value) ? value : `${value}.`;
  const observation = start ? `${start} ${observed}` : observed;
  return [finish(observation), outcome && finish(outcome)].filter(Boolean).join(' ');
}

export const RECORD_SAMPLE = {
  original: '과학 모둠 실험에 적극적으로 참여하고 매우 우수한 모습을 보임. 모둠 활동에 적극적으로 참여하고  매우 우수한 모습을 보임. 모둠 활동에 적극적으로 참여하고 매우 우수한 모습을 보임.',
  revised: '과학 모둠 실험에서 측정값을 표로 정리하고, 값이 크게 달라진 회차를 표시함. 모둠원과 실험 절차를 비교해 다른 조건을 찾고, 후속 실험에서 측정 시점을 같게 하자고 제안함.',
  evidence: { context: '과학 모둠 실험에서', action: '측정값을 표로 정리하고, 값이 크게 달라진 회차를 표시함', result: '후속 실험에서 측정 시점을 같게 하자고 제안함' },
};
