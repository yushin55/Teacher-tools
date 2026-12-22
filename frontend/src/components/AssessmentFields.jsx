import '../styles/assess.css';

export const EMPTY_CRITERION = { name: '', high: '', mid: '', low: '' };
export const EMPTY_ASSESSMENT = { performance: false, record: false, method: '', criteria: [EMPTY_CRITERION] };

export function assessmentPayload({ performance, record, method, criteria }) {
  return performance || record ? { performance, record, method, criteria } : { performance, record, method: '', criteria: [] };
}

// 자료 올리기의 '평가요소' 입력. O 를 고르면 평가 방법과 기준을 적습니다.
export default function AssessmentFields({ value, onChange }) {
  const set = (patch) => onChange({ ...value, ...patch });
  const setCriterion = (i, patch) => set({ criteria: value.criteria.map((c, k) => (k === i ? { ...c, ...patch } : c)) });
  const on = value.performance || value.record;
  return (
    <>
      <small className="field__hint">수행평가나 생활기록부에 쓸 수 있는 자료라면 O를 고르세요. 표지에 O, X로 표시됩니다.</small>
      <div className="assess-choices">
        {[['performance', '수행평가'], ['record', '생활기록부']].map(([key, label]) => (
          <div className="field" key={key}>
            <span className="field__label">{label}</span>
            <div className="seg" role="radiogroup" aria-label={label}>
              {[[true, 'O'], [false, 'X']].map(([v, text]) => (
                <button key={text} type="button" role="radio" aria-checked={value[key] === v} onClick={() => set({ [key]: v })}>{text}</button>
              ))}
            </div>
          </div>
        ))}
      </div>
      {on && <>
        <label className="field">
          <span className="field__label">어떻게 평가하나요? <small>{value.method.length}/300</small></span>
          <textarea required minLength={5} maxLength={300} rows={3} value={value.method} onChange={(e) => set({ method: e.target.value })}
            placeholder="예: 라운드마다 고른 까닭을 활동지에 쓰게 하고, 끝난 뒤 풀이를 말하게 해 확인합니다." />
        </label>
        {value.criteria.map((c, i) => (
          <fieldset className="criterion" key={i}>
            <legend>평가 요소 {i + 1}</legend>
            <label className="field">요소 이름
              <input required maxLength={30} placeholder="예: 분수의 크기 비교" value={c.name} onChange={(e) => setCriterion(i, { name: e.target.value })} />
            </label>
            {[['high', '상', '예: 두 분수의 크기를 그림과 식으로 비교하고 까닭을 설명함.'], ['mid', '중', '예: 두 분수의 크기를 바르게 비교함.'],
              ['low', '하', '예: 그림을 보며 두 분수의 크기를 비교함.']].map(([key, label, hint]) => (
              <label className="field" key={key}>
                <span className="field__label">{label} 수준의 모습 {key !== 'high' && <small>선택</small>}</span>
                <input required={key === 'high'} minLength={key === 'high' ? 5 : undefined} maxLength={150} placeholder={hint}
                  value={c[key]} onChange={(e) => setCriterion(i, { [key]: e.target.value })} />
              </label>
            ))}
            {value.criteria.length > 1 && (
              <button type="button" className="link-btn" onClick={() => set({ criteria: value.criteria.filter((_, k) => k !== i) })}>이 요소 빼기</button>
            )}
          </fieldset>
        ))}
        {value.criteria.length < 5 && (
          <button type="button" className="btn btn--line btn--sm" onClick={() => set({ criteria: [...value.criteria, EMPTY_CRITERION] })}>＋ 평가 요소 추가</button>
        )}
      </>}
    </>
  );
}
