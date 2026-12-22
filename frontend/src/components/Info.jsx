import { useState } from 'react';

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
          <h2>자주 묻는 질문</h2>
        </div>
      </div>
      <div className="info">
        <div className="info__col info__col--wide">
          {faqError && <p className="note faq__error">질문 목록을 불러오지 못했습니다.</p>}
          {faqs.map((faq) => (
            <FaqItem key={faq.id} faq={faq} />
          ))}
        </div>
      </div>
    </section>
  );
}
