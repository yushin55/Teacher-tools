import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import '../styles/beta.css';

const SUBJECTS = [
  '초등 담임(전 과목)', '국어', '영어', '수학', '사회', '역사', '도덕·윤리', '과학', '정보', '기술·가정', '음악', '미술', '체육',
  '한문', '제2외국어', '특수', '진로·상담', '그 밖의 과목',
];

// 이용권 모양. 횟수는 backend/app/routers/beta.py 의 FREE_DOWNLOADS 와 같아야 합니다.
export function BetaPass() {
  return (
    <div className="pass">
      <p><small>사전신청 혜택</small>무료 다운로드 이용권</p>
      <strong>3회</strong>
    </div>
  );
}

// 사전신청 팝업 (백엔드 POST /api/beta). 적던 내용이 날아가지 않게 바깥을 눌러도 닫지 않습니다.
export default function BetaSignup({ onClose }) {
  const dialog = useRef(null);
  const [form, setForm] = useState({ email: '', school: '', subject: '' });
  const [state, setState] = useState({ sending: false, done: false, error: '' });
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const close = () => dialog.current.close();

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
    // 휴대폰에서는 자판이 이용권을 가리므로 마우스를 쓰는 화면에서만 바로 적게 합니다
    if (matchMedia('(pointer: fine)').matches) dialog.current.querySelector('input').focus();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setState({ sending: true, done: false, error: '' });
    try {
      await api.joinBeta(form);
      setState({ sending: false, done: true, error: '' });
    } catch (err) {
      setState({ sending: false, done: false, error: err.status === 422 ? '이메일 주소와 학교 이름을 다시 확인해 주세요.' : err.message });
    }
  };

  return createPortal(
    <dialog ref={dialog} className="beta" aria-labelledby="beta-title" onClose={onClose}>
      <div className="beta__head">
        <h2 id="beta-title">{state.done ? '사전신청을 받았습니다' : '베타 사전신청'}</h2>
        <button type="button" className="beta__close" aria-label="닫기" onClick={close}>✕</button>
      </div>
      <BetaPass />
      {state.done ? (
        <div className="beta__done">
          <p role="status">베타가 열리면 <b>{form.email}</b>로 일정과 이용권 쓰는 방법을 보내 드리겠습니다.</p>
          <div className="beta__actions">
            <Link to="/main" className="btn btn--line">게임 둘러보기</Link>
            <button type="button" className="btn btn--dark" autoFocus onClick={close}>확인</button>
          </div>
        </div>
      ) : (
        <form className="beta__form" onSubmit={submit}>
          <label className="field"><span className="field__label">이메일</span>
            <input type="email" required autoComplete="email" placeholder="이용권을 받을 주소" value={form.email} onChange={set('email')} /></label>
          <div className="beta__pair">
            <label className="field"><span className="field__label">학교</span>
              <input required maxLength={80} autoComplete="organization" placeholder="예: 새봄중학교" value={form.school} onChange={set('school')} /></label>
            <label className="field"><span className="field__label">과목</span>
              <select required value={form.subject} onChange={set('subject')}>
                <option value="" disabled>고르기</option>
                {SUBJECTS.map((subject) => <option key={subject}>{subject}</option>)}
              </select></label>
          </div>
          <label className="beta__agree">
            <input type="checkbox" required />
            <span>
              베타 안내와 이용권 지급에 이메일, 학교, 과목을 쓰는 데 동의합니다.
              <small>베타가 끝나고 이용권 지급을 마치면 지웁니다. 동의하지 않으면 신청할 수 없습니다.</small>
            </span>
          </label>
          {state.error && <p className="status status--error" role="alert">{state.error}</p>}
          <button type="submit" className="btn btn--dark beta__send" disabled={state.sending}>{state.sending ? '보내는 중' : '사전신청하기'}</button>
        </form>
      )}
    </dialog>,
    document.body,
  );
}
