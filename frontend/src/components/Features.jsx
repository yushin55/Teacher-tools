import { Link } from 'react-router-dom';
import { setParallax, useReveal, useScrollFrame } from '../hooks/useReveal';
import { linkHost } from '../utils/tools';
import AppShot from './AppShot';
import Cover from './Cover';
import { ArrowRightIcon } from './Icons';

// 핵심 기능 소개. 기능 하나에 한 화면씩, 큰 문장 + 움직이는 화면 그림을 좌우로 번갈아 놓습니다.
// 화면에 들어오면(.is-in) 글이 흐림이 걷히며 떠오르고 그림 속 요소가 순서대로 나타납니다.
// 스크롤하는 동안에는 그림 속 떠 있는 요소(칩·버튼)가 서로 다른 속도로 움직여 깊이감을 줍니다(--p).

// 링크 등록 예시 그림에 쓸 자료가 아직 없을 때
const FALLBACK_LINK = {
  url: 'https://yunan-henna.vercel.app/',
  image: '/covers/whose-side.png',
  title: 'whose side? 역할 추리형 토론 수업',
  thumb: { kind: 'cards', color: '#B5651D' },
};

function RunVisual() {
  return (
    <div className="fv fv-run">
      <div className="fv-browser">
        <div className="fv-browser__bar">
          <i />
          <i />
          <i />
          <span className="fv-browser__addr">ssammade · 모둠 발표 타이머</span>
        </div>
        <div className="fv-browser__body">
          <AppShot app="timer" />
        </div>
      </div>
      <span className="fv-chip fv-run__chip fv-step" style={{ '--d': 1 }}>
        설치 없이 바로 실행
      </span>
      <span className="fv-run__btn fv-step" style={{ '--d': 2 }}>
        전체 화면
      </span>
    </div>
  );
}

function LinkVisual({ sample }) {
  const host = linkHost(sample.url);
  return (
    <div className="fv fv-link">
      <div className="fv-input fv-step" style={{ '--d': 0 }}>
        <span className="fv-input__label">실행 링크</span>
        <span className="fv-input__value">
          <span className="fv-type" style={{ '--chars': host.length + 8 }}>
            https://{host}
          </span>
        </span>
      </div>
      <div className="fv-linkcard fv-step" style={{ '--d': 3 }}>
        <div className="fv-linkcard__media">
          <Cover tool={sample} />
        </div>
        <div className="fv-linkcard__body">
          <small>{host}</small>
          <strong>{sample.title}</strong>
        </div>
      </div>
      <span className="fv-chip fv-link__chip fv-step" style={{ '--d': 4 }}>
        대표 이미지 · 설명 자동으로
      </span>
    </div>
  );
}

function CheckVisual() {
  const rows = [
    ['개인정보', '학생 이름·연락처를 받지 않아요'],
    ['외부 전송', '입력한 내용을 밖으로 보내지 않아요'],
    ['출처 표기', '쓴 자료의 출처를 밝혔어요'],
  ];
  return (
    <div className="fv fv-check">
      <div className="fv-check__head">
        <strong>공개 전 점검</strong>
        <span className="fv-check__badge fv-step" style={{ '--d': 4 }}>
          바로 공개
        </span>
      </div>
      {rows.map(([title, sub], i) => (
        <div key={title} className="fv-check__row fv-step" style={{ '--d': i + 1 }}>
          <span className="fv-check__mark" aria-hidden="true">
            ✓
          </span>
          <span>
            <strong>{title}</strong>
            <small>{sub}</small>
          </span>
        </div>
      ))}
    </div>
  );
}

const FEATURES = [
  {
    key: 'run',
    label: '바로 실행',
    title: ['설치 없이,', '링크 하나로 교실 화면에'],
    desc: '올라온 수업 도구는 브라우저에서 바로 열립니다. 전자칠판에 띄우거나 링크를 학생 태블릿에 나눠 주세요.',
    cta: { label: '수업 도구 둘러보기', to: '/#archive' },
    Visual: RunVisual,
  },
  {
    key: 'link',
    label: '링크 등록',
    title: ['링크 정보를 불러오면', '표지와 설명이 따라옵니다'],
    desc: '이미 배포한 수업 사이트라면 링크로 올리세요. 사이트의 대표 이미지와 제목, 설명을 읽어 와 한 장의 카드로 보여 줍니다.',
    cta: { label: '링크로 등록하기', to: '/upload?mode=url' },
    Visual: LinkVisual,
  },
  {
    key: 'check',
    label: '공개 전 점검',
    title: ['학생 정보는', '공개 전에 먼저 확인합니다'],
    desc: '학생 개인정보를 받는지, 입력 내용을 밖으로 보내는지, 출처를 밝혔는지 자동으로 확인한 뒤 공개합니다.',
    cta: { label: '자주 묻는 질문', to: '/#info' },
    Visual: CheckVisual,
  },
];

function FeatureRow({ feature, index, sample }) {
  const [ref, shown] = useReveal();
  useScrollFrame(ref, setParallax);
  const { Visual } = feature;
  return (
    <article ref={ref} className={`feat${index % 2 ? ' feat--reverse' : ''}${shown ? ' is-in' : ''}`}>
      <div className="feat__text">
        <span className="feat__label reveal-line" style={{ '--i': 0 }}>
          <b>{String(index + 1).padStart(2, '0')}</b> {feature.label}
        </span>
        <h3 className="feat__title">
          {feature.title.map((line, i) => (
            <span key={line} className="reveal-line" style={{ '--i': i + 1 }}>
              {line}
            </span>
          ))}
        </h3>
        <p className="feat__desc reveal-line" style={{ '--i': 3 }}>
          {feature.desc}
        </p>
        <Link to={feature.cta.to} className="pill-btn reveal-line" style={{ '--i': 4 }}>
          {feature.cta.label}
          <span className="pill-btn__icon" aria-hidden="true">
            <ArrowRightIcon size={14} strokeWidth={2.4} />
          </span>
        </Link>
      </div>
      <div className="feat__visual" aria-hidden="true">
        <Visual sample={sample} />
      </div>
    </article>
  );
}

export default function Features({ linkSample }) {
  const sample = linkSample ?? FALLBACK_LINK;
  return (
    <section id="service" className="features" aria-labelledby="features-title">
      <div className="container">
        <div className="section__head section__head--center features__head">
          <span className="eyebrow">SERVICE</span>
          <h2 id="features-title">
            선생님의 수업 도구가
            <br />
            다른 교실로 이어지는 세 가지 방법
          </h2>
        </div>
        {FEATURES.map((feature, i) => (
          <FeatureRow key={feature.key} feature={feature} index={i} sample={sample} />
        ))}
      </div>
    </section>
  );
}
