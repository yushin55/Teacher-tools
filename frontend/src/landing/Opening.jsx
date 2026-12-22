import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Marquee from '../components/Marquee';
import { ArrowRightIcon, SearchIcon } from '../components/Icons';
import Words from './Words';

// 첫 화면: 한 문장 + 검색 + 흘러가는 게임 표지
export default function Opening({ tools }) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const submit = (e) => {
    e.preventDefault();
    const word = query.trim();
    navigate(word ? `/main?query=${encodeURIComponent(word)}` : '/main');
  };

  return (
    <section id="top" className="lp-open">
      <div className="lp-open__copy">
        <Words as="h1" className="lp-open__title" lines={['선생님이 만든 게임,', '모든 교실에서']} show />
        <p className="lp-open__lead">
          진도에 맞는 교실 게임을 찾아 바로 시작하고,
          <br />
          직접 만든 게임은 다른 선생님과 나누세요.
        </p>
        <form className="lp-search" role="search" onSubmit={submit}>
          <SearchIcon />
          <input
            type="search"
            aria-label="교실 게임 검색"
            placeholder="단원, 게임 이름, 성취기준"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit">게임 찾기</button>
        </form>
        <Link to="/main" className="lp-btn lp-open__go">게임 둘러보기 <ArrowRightIcon size={18} /></Link>
        <Link to="/join" className="lp-open__join">참가 코드를 받은 학생이라면</Link>
      </div>
      <div className="lp-open__strip"><Marquee tools={tools} /></div>
    </section>
  );
}
