import { Link } from 'react-router-dom';
import Marquee from '../components/Marquee';
import { ArrowRightIcon } from '../components/Icons';
import Words from './Words';

const DOORS = [
  ['/main', '게임 둘러보기', '교과와 학년으로 찾아 바로 시작'],
  ['/guide', '이용 방법', '처음 쓰는 선생님을 위한 설명서'],
];

// 첫 화면: 한 문장 + 들어가는 버튼 두 개 + 흘러가는 게임 표지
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
        <div className="lp-doors">
          {DOORS.map(([to, title, desc]) => (
            <Link key={to} to={to} className="lp-door">
              <strong>{title}</strong>
              <span>{desc}</span>
              <ArrowRightIcon size={22} />
            </Link>
          ))}
        </div>
        <Link to="/join" className="lp-open__join">참가 코드를 받은 학생이라면</Link>
      </div>
      <div className="lp-open__strip"><Marquee tools={tools} /></div>
    </section>
  );
}
