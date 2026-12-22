import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HOT_WORDS } from '../constants/filters';
import { ArrowRightIcon, SearchIcon } from './Icons';
import Marquee from './Marquee';

const QUICK_LINKS = [
  { to: '/#archive', title: '수업 도구 둘러보기', sub: '학교급과 교과별로 찾기' },
  { to: '/upload', title: '내 자료 올리기', sub: '공개 링크나 HTML 파일로 공유하기' },
  { to: '/#info', title: '처음 오셨나요', sub: '자주 묻는 질문 보기' },
];

export default function Hero({ tools, query, onSearch }) {
  const [text, setText] = useState(query);

  // 목록 쪽에서 검색어가 바뀌면(초기화 등) 입력창도 맞춥니다.
  useEffect(() => setText(query), [query]);

  const submit = (e) => {
    e.preventDefault();
    onSearch(text);
  };

  return (
    <section id="top" className="hero">
      <div className="container hero__inner">
        <div className="hero__title">
          <span className="hero__eyebrow">교사가 만들고, 교사가 나누는 수업 도구</span>
          <h1>
            선생님이 만든
            <br />
            수업 도구, <em className="hero__accent">한곳에서</em>
            <br />
            찾고 나눕니다
          </h1>
        </div>
        <div className="hero__side">
          <p>
            학교급과 교과별로 수업 도구를 찾아 바로 실행하고, 직접 만든 자료도 다른 선생님과 나눠 보세요.
          </p>
          <form className="search" role="search" onSubmit={submit}>
            <label className="search__field">
              <SearchIcon />
              <span className="sr-only">수업 도구 검색</span>
              <input
                type="search"
                placeholder="단원, 활동, 키워드로 찾아보세요"
                autoComplete="off"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            </label>
            <button type="submit" className="search__btn">
              검색
            </button>
          </form>
          <div className="hot">
            <span className="hot__label">많이 찾는 단어</span>
            <div className="hot__list">
              {HOT_WORDS.map((word) => (
                <button key={word} type="button" onClick={() => onSearch(word)}>
                  {word}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Marquee tools={tools} />

      <div className="quick">
        <div className="container quick__grid">
          {QUICK_LINKS.map((link) => (
            <Link key={link.to} to={link.to} className="quick__item">
              <span>
                <strong>{link.title}</strong>
                <small>{link.sub}</small>
              </span>
              <ArrowRightIcon />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
