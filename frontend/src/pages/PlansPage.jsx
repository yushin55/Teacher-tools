import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import '../styles/plan.css';

const WAYS = [
  ['필요한 기기', '선생님 컴퓨터 한 대와 교실 TV', '선생님 컴퓨터와 학생 기기(모둠당 또는 1인당 1대)'],
  ['학생이 하는 일', '모둠끼리 상의해 답을 말하거나 앞에 나와 누릅니다', '화면의 QR이나 참가 코드로 들어와 각자 답을 냅니다'],
  ['함께하는 인원', '제한 없음', '모둠전 12모둠, 개인전 40명까지'],
  ['미리 준비할 것', '없음', '학생 기기로 접속되는지 한 번 확인'],
];

const DATA = [
  ['학생 별명과 답', '게임이 열려 있는 동안 서버 메모리에만', '마지막 조작 뒤 2시간이 지나면 방이 닫힙니다'],
  ['학생 평가표', '선생님이 쓰는 브라우저에만', '선생님이 지울 때까지. AI 추천을 쓰면 이름 대신 번호와 게임 기록만 보냅니다'],
  ['교과서 PDF', '선생님 브라우저에서 읽고 파일은 올리지 않음', 'AI 초안을 누르면 고른 쪽의 글만 보내고 저장하지 않습니다'],
  ['역사 역할극의 근거 글', 'AI 판정에 보내고 저장하지 않음', '이름을 적지 않도록 안내해 주세요'],
];

const EMPTY = { name: '', school: '', email: '', size: '', message: '' };

function InquiryForm() {
  const [form, setForm] = useState(EMPTY);
  const [state, setState] = useState({ sending: false, done: false, error: '' });
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setState({ sending: true, done: false, error: '' });
    try {
      await api.sendInquiry(form);
      setState({ sending: false, done: true, error: '' });
    } catch (err) {
      setState({ sending: false, done: false, error: err.status === 422 ? '이메일 주소와 필수 항목을 다시 확인해 주세요.' : err.message });
    }
  };

  if (state.done) {
    return (
      <div className="ask__done" role="status">
        <strong>문의를 받았습니다</strong>
        <p>{form.email}로 답장을 드리겠습니다. 기다리는 동안 게임을 먼저 열어 보세요.</p>
        <Link to="/main" className="btn btn--dark">게임 골라 보기</Link>
      </div>
    );
  }
  return (
    <form className="ask" onSubmit={submit}>
      <label className="field"><span className="field__label">이름</span>
        <input required maxLength={40} autoComplete="name" value={form.name} onChange={set('name')} /></label>
      <label className="field"><span className="field__label">학교 또는 기관</span>
        <input required maxLength={80} autoComplete="organization" value={form.school} onChange={set('school')} /></label>
      <label className="field"><span className="field__label">답장 받을 이메일</span>
        <input type="email" required autoComplete="email" value={form.email} onChange={set('email')} /></label>
      <label className="field"><span className="field__label">함께 쓸 학급 수 (선택)</span>
        <input maxLength={60} value={form.size} onChange={set('size')} /></label>
      <label className="field ask__wide"><span className="field__label">궁금한 점 (선택)</span>
        <textarea rows={5} maxLength={1000} value={form.message} onChange={set('message')} /></label>
      <div className="ask__wide ask__send">
        <button type="submit" className="btn btn--dark" disabled={state.sending}>{state.sending ? '보내는 중' : '문의 보내기'}</button>
        <span className="note">적어 주신 내용은 답장하는 데만 씁니다. 학생 정보는 적지 말아 주세요.</span>
      </div>
      {state.error && <p className="ask__wide status status--error" role="alert">{state.error}</p>}
    </form>
  );
}

// 도입 안내 (/plans): 개인 선생님과 학교가 쓰기 시작하기 전에 확인하는 것들
export default function PlansPage() {
  return (
    <div className="plans">
      <header className="plans__hero">
        <div className="container">
          <h1>우리 학교에서 쓰기 전에{' '}<br />확인할 것들</h1>
          <p>프로그램을 설치하거나 학생 계정을 만들 필요가 없습니다. 교실 TV와 선생님 컴퓨터 한 대로 오늘 수업부터 쓸 수 있습니다.</p>
        </div>
      </header>

      <section className="container plans__offer" aria-label="쓰는 방법과 비용">
        <div className="plans__now">
          <h2>선생님 혼자 먼저 써 보기</h2>
          <p className="plans__price">베타 기간 무료</p>
          <ul>
            <li>모든 게임과 수업 도구</li>
            <li>게임마다 도입 질문, 정리 문제, 인쇄용 활동지</li>
            <li>교과서 PDF로 문제 바꾸기와 학생 평가표</li>
          </ul>
          <Link to="/main" className="btn btn--dark">게임 골라 바로 시작</Link>
        </div>
        <div className="plans__school">
          <h2>학년이나 학교에서 함께 쓰기</h2>
          <p>정식 요금은 아직 정하지 않았습니다. 베타 기간에는 결제를 요구하지 않습니다. 여러 학급이 함께 쓰려는 학교는 문의를 남겨 주세요.</p>
          <p>학교 망에서 학생 기기로 접속되는지, 이번 학기 단원에 맞는 게임이 있는지부터 함께 확인하겠습니다.</p>
          <a href="#ask" className="btn btn--line">도입 문의 남기기</a>
        </div>
      </section>

      <section className="container plans__part">
        <h2>교실 환경에 맞춰 두 가지로 진행합니다</h2>
        <div className="plans__scroll">
          <table>
            <thead><tr><td /><th scope="col">교실 화면으로 함께</th><th scope="col">학생 기기로 참가</th></tr></thead>
            <tbody>{WAYS.map(([name, a, b]) => <tr key={name}><th scope="row">{name}</th><td data-label="교실 화면으로">{a}</td><td data-label="학생 기기로">{b}</td></tr>)}</tbody>
          </table>
        </div>
        <p className="note">일부 게임은 교실 화면으로만 진행합니다. 게임 소개에서 확인할 수 있습니다.</p>
      </section>

      <section className="container plans__part">
        <h2>학생 정보는 이렇게 다룹니다</h2>
        <p>학생은 회원가입 없이 별명으로 들어옵니다. 이름, 연락처, 학번을 묻지 않습니다.</p>
        <div className="plans__scroll">
          <table>
            <thead><tr><th scope="col">다루는 정보</th><th scope="col">두는 곳</th><th scope="col">남는 기간과 쓰임</th></tr></thead>
            <tbody>{DATA.map(([name, a, b]) => <tr key={name}><th scope="row">{name}</th><td data-label="두는 곳">{a}</td><td data-label="기간과 쓰임">{b}</td></tr>)}</tbody>
          </table>
        </div>
        <button type="button" className="link-btn plans__print" onClick={() => window.print()}>검토용으로 이 페이지 인쇄하기</button>
      </section>

      <section id="ask" className="plans__ask">
        <div className="container">
          <h2>도입 문의</h2>
          <InquiryForm />
        </div>
      </section>
    </div>
  );
}
