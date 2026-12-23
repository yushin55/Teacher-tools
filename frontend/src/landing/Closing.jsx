import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightIcon } from '../components/Icons';
import { api } from '../lib/api';
import { useScene } from './useScene';
import { useReveal } from '../hooks/useReveal';
import Words from './Words';

const STEPS = [
  ['올리기', 'HTML 파일이나 공개 링크를 첨부하고 학교급과 교과를 고릅니다.'],
  ['점검', '개인정보 입력, 외부 전송, 출처 표기를 자동으로 확인합니다.'],
  ['나누기', '자료실에 공개되고, 링크로 다른 선생님에게 전할 수 있습니다.'],
];

export function Share() {
  const ref = useRef(null);
  useScene(ref, undefined, 'view');
  return (
    <section id="process" ref={ref} className="lp-share">
      <div className="lp-wrap">
        <div className="lp-share__head">
          <Words lines={['내 교실에서 통한 수업을', '다음 교실로']} />
          <Link to="/upload" className="lp-btn">게임 올리기 <ArrowRightIcon size={18} /></Link>
        </div>
        <ol className="lp-share__steps">
          {STEPS.map(([title, desc], i) => (
            <li key={title}><b>{i + 1}</b><h3>{title}</h3><p>{desc}</p></li>
          ))}
        </ol>
      </div>
    </section>
  );
}

// 화면에 들어오면 질문이 위에서부터 차례로 흐린 글씨 → 진한 글씨로, 살짝 아래에서 올라오며 나타납니다.
export function Questions({ faqs, error }) {
  const [ref, shown] = useReveal({ threshold: 0.25 });
  return (
    <section id="info" ref={ref} className={'lp-wrap lp-faq' + (shown ? ' is-in' : '')}>
      <h2><small className="lp-faq__eyebrow">FAQ</small>자주 묻는 질문</h2>
      <div>
        {error && <p className="lp-faq__error">질문 목록을 불러오지 못했습니다. 잠시 뒤 새로고침해 주세요.</p>}
        {faqs.map((faq, i) => (
          <details key={faq.id} style={{ '--i': i }}>
            <summary>{faq.q}</summary>
            <p>{faq.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

// 베타 신청 (백엔드 POST /api/beta)
export function Beta() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState({ sending: false, done: false, error: '' });

  const submit = async (e) => {
    e.preventDefault();
    setState({ sending: true, done: false, error: '' });
    try {
      await api.joinBeta(email);
      setState({ sending: false, done: true, error: '' });
    } catch (err) {
      const error = err.status === 422 ? '이메일 주소를 다시 확인해 주세요.' : err.message;
      setState({ sending: false, done: false, error });
    }
  };

  return (
    <section id="join" className="lp-beta lp-dark-zone">
      <div className="lp-beta__panel">
        <Words lines={['다음 수업을', '함께 만들 선생님을', '찾습니다']} />
        <div className="lp-beta__form">
          <p>1차 베타에 참여한 선생님들의 의견으로 기능을 정합니다. 베타 기간에는 모든 기능이 무료입니다.</p>
          {state.done ? (
            <p className="lp-beta__done" role="status">신청을 받았습니다. 베타가 열리면 이메일로 알려 드리겠습니다.</p>
          ) : (
            <>
              <form onSubmit={submit}>
                <input type="email" aria-label="학교 이메일" placeholder="학교 이메일 주소" autoComplete="email" required
                  value={email} onChange={(e) => setEmail(e.target.value)} />
                <button type="submit" disabled={state.sending}>{state.sending ? '보내는 중…' : '베타 신청'}</button>
              </form>
              <small role={state.error ? 'alert' : undefined}>{state.error || '입력한 이메일은 베타 안내에만 사용합니다.'}</small>
            </>
          )}
        </div>
        <span className="lp-beta__mark" aria-hidden="true">쌤메이드</span>
      </div>
    </section>
  );
}
