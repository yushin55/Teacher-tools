import Marquee from '../components/Marquee';
import Words from './Words';

// 첫 화면: 한 문장 + 흘러가는 게임 표지. 들어가는 길은 상단바(Header.jsx)에 있습니다
export default function Opening({ tools }) {
  return (
    <section id="top" className="lp-open">
      <div className="lp-open__copy">
        <Words as="h1" className="lp-open__title" lines={['선생님이 만든 게임,', '모든 교실에서']} show />
        <p className="lp-open__lead">
          진도에 맞는 교실 게임을 찾아 바로 시작하고,
          <br />
          직접 만든 게임은 다른 선생님과 나누세요.
        </p>
      </div>
      <div className="lp-open__strip"><Marquee tools={tools} /></div>
    </section>
  );
}
