import { useState } from 'react';
import { api } from '../lib/api';

// 베타 신청 (백엔드 POST /api/beta → Firestore beta_signups)
export default function Join() {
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
    <section id="join" className="join">
      <div className="container join__inner">
        <div className="join__text">
          <h2>
            1차 베타에 함께할
            <br />
            선생님을 찾습니다
          </h2>
          <p>직접 만든 수업 도구가 있다면 먼저 올려 주세요. 초기에 참여한 선생님들의 의견으로 기능을 정합니다.</p>
        </div>
        <div className="join__form">
          {state.done ? (
            <div className="join__done" role="status">
              신청을 받았습니다. 베타가 열리면 이메일로 알려 드리겠습니다.
            </div>
          ) : (
            <>
              <form className="join__row" onSubmit={submit}>
                <label className="join__field">
                  <span className="sr-only">학교 이메일</span>
                  <input
                    type="email"
                    placeholder="학교 이메일 주소"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </label>
                <button type="submit" className="btn btn--ghost" disabled={state.sending}>
                  {state.sending ? '보내는 중…' : '베타 신청'}
                </button>
              </form>
              <span className="join__note" role={state.error ? 'alert' : undefined}>
                {state.error || '입력한 이메일은 베타 안내에만 사용합니다.'}
              </span>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
