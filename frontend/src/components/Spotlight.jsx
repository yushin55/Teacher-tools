import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { formatCount } from '../utils/tools';
import { ChevronLeftIcon, ChevronRightIcon } from './Icons';
import RemixPanel from './RemixPanel';
import Thumb from './Thumb';

const pad = (n) => String(n).padStart(2, '0');

// 결과물과 프롬프트를 한 화면에서. items 중 index 번째를 보여 줍니다.
export default function Spotlight({ items, index, onChangeIndex, onToolUpdate }) {
  const [status, setStatus] = useState('');
  const [showRemix, setShowRemix] = useState(false);
  const tool = items[index];

  // 다른 도구로 넘어가면 상태 문구와 AI 패널을 닫습니다.
  useEffect(() => {
    setStatus('');
    setShowRemix(false);
  }, [tool?.id]);

  if (!tool) return null;

  const move = (step) => onChangeIndex((index + step + items.length) % items.length);

  const run = () => {
    if (!tool.url) {
      setStatus('실행 링크가 아직 등록되지 않은 예시 자료입니다.');
      return;
    }
    window.open(tool.url, '_blank', 'noopener');
    api.countUse(tool.id).then(onToolUpdate).catch(() => {});
  };

  const takePrompt = async () => {
    try {
      await navigator.clipboard.writeText(tool.prompt);
      setStatus('프롬프트를 복사했습니다.');
      api.countRemix(tool.id).then(onToolUpdate).catch(() => {});
    } catch {
      setStatus('복사하지 못했습니다. 직접 선택해 복사해 주세요.');
    }
  };

  return (
    <section id="spotlight" className="section container">
      <div className="section__head">
        <div>
          <span className="eyebrow">SPOTLIGHT</span>
          <h2>
            결과물과 프롬프트를
            <br />
            한 화면에서
          </h2>
        </div>
        <div className="spot-nav">
          <span className="spot-nav__count">
            {pad(index + 1)} / {pad(items.length)}
          </span>
          <button type="button" className="square-btn" aria-label="이전 수업 도구" onClick={() => move(-1)}>
            <ChevronLeftIcon />
          </button>
          <button type="button" className="square-btn" aria-label="다음 수업 도구" onClick={() => move(1)}>
            <ChevronRightIcon />
          </button>
        </div>
      </div>

      <div className="spot">
        <div className="spot__stage">
          <div className="spot__screen">
            <Thumb thumb={tool.thumb} />
          </div>
        </div>
        <div className="spot__info">
          <div className="spot__title">
            <span className="muted">
              {tool.level} · {tool.subject}
            </span>
            <h3>{tool.title}</h3>
            <p>{tool.desc}</p>
          </div>
          <dl className="spot__stats">
            <div>
              <dt>제작 도구</dt>
              <dd>{tool.tool}</dd>
            </div>
            <div>
              <dt>사용</dt>
              <dd>{formatCount(tool.uses)}회</dd>
            </div>
            <div>
              <dt>리믹스</dt>
              <dd>{formatCount(tool.remixes)}회</dd>
            </div>
          </dl>
          <div className="spot__prompt">
            <strong>만들 때 쓴 프롬프트</strong>
            <div className="prompt-box">{tool.prompt}</div>
          </div>
          {tool.memo && (
            <p className="spot__memo">
              <strong>제작자 메모</strong> <span>{tool.memo}</span>
            </p>
          )}
          <div className="spot__actions">
            <button type="button" className="btn btn--dark" onClick={run}>
              실행하기
            </button>
            <button type="button" className="btn btn--line" onClick={takePrompt}>
              프롬프트 가져가기
            </button>
            <button
              type="button"
              className="link-btn"
              aria-expanded={showRemix}
              onClick={() => setShowRemix((v) => !v)}
            >
              AI로 우리 반에 맞게 고치기
            </button>
            <span role="status" className="status">
              {status}
            </span>
          </div>
          {showRemix && <RemixPanel key={tool.id} tool={tool} />}
        </div>
      </div>
    </section>
  );
}
