import { useState } from 'react';

// 공지사항은 아직 예시 문구입니다. 백엔드에 notices 컬렉션이 생기면 API 로 바꿉니다.
const NOTICES = [
  '1차 베타 참여 선생님 모집 안내',
  '공개 전 점검 기준 초안',
  '리믹스와 원작자 표기 규칙',
  '처음 올리는 선생님을 위한 안내',
];

function FaqItem({ faq }) {
  const [open, setOpen] = useState(false);
  const answerId = `faq-a-${faq.id}`;
  return (
    <div className="faq">
      <button
        type="button"
        className="faq__q"
        aria-expanded={open}
        aria-controls={answerId}
        onClick={() => setOpen((v) => !v)}
      >
        <span>{faq.q}</span>
        <span className="faq__sign" aria-hidden="true">
          {open ? '−' : '+'}
        </span>
      </button>
      {open && (
        <p id={answerId} className="faq__a">
          {faq.a}
        </p>
      )}
    </div>
  );
}

export default function Info({ faqs, faqError }) {
  return (
    <section id="info" className="section container">
      <div className="section__head">
        <div>
          <span className="eyebrow">INFORMATION</span>
          <h2>공지사항과 자주 묻는 질문</h2>
        </div>
      </div>
      <div className="info">
        <div className="info__col">
          <div className="info__head">
            <strong>공지사항</strong>
            <span className="note">예시 게시물</span>
          </div>
          <ul className="notice">
            {NOTICES.map((title) => (
              <li key={title}>
                <span>{title}</span>
                <span className="muted">[게시일]</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="info__col info__col--wide">
          <div className="info__head">
            <strong>자주 묻는 질문</strong>
          </div>
          {faqError && <p className="note faq__error">질문 목록을 불러오지 못했습니다.</p>}
          {faqs.map((faq) => (
            <FaqItem key={faq.id} faq={faq} />
          ))}
        </div>
      </div>
    </section>
  );
}
