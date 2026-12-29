import { useState } from 'react';
import { Link } from 'react-router-dom';
import Cover from '../components/Cover';
import { BookmarkIcon } from '../components/Icons';
import { useApiData } from '../hooks/useApiData';
import { useSavedTools } from '../hooks/useSavedTools';
import { api } from '../lib/api';
import Face from './Face';
import Roster from './Roster';
import { useClass } from './store';
import { TOOLS } from './tools';
import '../styles/gameShelf.css';
import './kit.css';

const EXAMPLES = [
  { id: 'counseling', title: '학생 상담일지', summary: '상담 기록을 남기고 다음 상담 일정을 챙기기' },
  { id: 'record-review', title: '생활기록부 검토', summary: '점검할 표현을 찾아 원문과 수정안을 비교하기' },
];

function KitCard({ tool, shared = false, anchor, saved, onSave }) {
  return (
    <article className="kit-card" id={anchor}>
      <Link to={shared ? `/tools/${tool.id}` : `/kit/${tool.id}`} className="show-cover">
        <div className="game-art">
          {shared ? <Cover tool={{ ...tool, title: '' }} /> : (
            <img className="game-art__scene" src={`/covers/kit/${tool.id}.webp`} alt="" width="1280" height="800" loading="lazy" decoding="async" />
          )}
          <span className="show-strip">{tool.title}<small>{shared ? tool.desc : tool.summary}</small></span>
        </div>
      </Link>
      {shared && <button type="button" className="save-btn kit-card__save" aria-pressed={saved}
        aria-label={`${tool.title} ${saved ? '저장 취소' : '저장'}`} onClick={() => onSave(tool.id)}>
        <BookmarkIcon />
      </button>}
    </article>
  );
}

// 수업 도우미 (/kit). 자리 바꾸기, 학급 선거처럼 수업 준비 없이 바로 쓰는 도구 모음
export default function KitPage() {
  const { all, students, out, byName, isSample } = useClass();
  const [roster, setRoster] = useState(false);
  const { data: shared, loading, error, reload } = useApiData(api.getHelpers);
  const { saved, toggle } = useSavedTools();
  const [query, setQuery] = useState('');
  const keyword = query.trim().toLocaleLowerCase('ko');
  const shown = shared.filter((tool) => [tool.title, tool.desc, tool.author].join(' ').toLocaleLowerCase('ko').includes(keyword));

  return (
    <div className="kit">
      <div className="container">
        <div className="kit__head">
          <div><h1>수업 도우미</h1><p>큰 화면에 띄우고 바로 쓰세요. 우리 반은 한 번만 정하면 됩니다.</p></div>
          <div className="kit__actions">
            {shared.length > 0 && <label className="field">
              <span className="sr-only">공유 도우미 검색</span>
              <input type="search" value={query} placeholder="공유 도우미 검색" onChange={(event) => setQuery(event.target.value)} />
            </label>}
            <Link to="/upload?type=helper" className="btn btn--dark">도우미 올리기</Link>
          </div>
        </div>
        <section className="kit-class" aria-label="우리 반">
          <div>
            <h2>{isSample ? '우리 반은 몇 명인가요?' : `우리 반 ${students.length}명`}</h2>
            <p>{isSample ? '인원수만 정해도 되고, 이름을 넣어도 됩니다.' : all.length > students.length ? `오늘 ${all.length - students.length}명이 빠졌습니다.` : byName ? '오늘은 모두 함께합니다.' : '번호로 쓰고 있습니다. 이름도 넣을 수 있어요.'}</p>
          </div>
          <div className="kit-class__line" aria-hidden="true">{all.slice(0, 30).map((s) => <Face key={s.id} id={s.id} mood={out.includes(s.id) ? 'sleep' : 'smile'} className={out.includes(s.id) ? 'is-out' : ''} />)}</div>
          <button type="button" className="btn btn--dark" aria-haspopup="dialog" onClick={() => setRoster(true)}>{isSample ? '우리 반 정하기' : '인원·결석 고치기'}</button>
        </section>
        <section className="kit-grid" aria-label="수업 도우미 목록">
          {TOOLS.map((tool) => <KitCard key={tool.id} tool={tool} />)}
          {EXAMPLES.map((tool, index) => <KitCard key={tool.id} tool={tool} anchor={index === 0 ? 'shared-helpers' : undefined} />)}
          {shown.map((tool) => <KitCard key={`shared-${tool.id}`} tool={tool} shared saved={saved.has(tool.id)} onSave={toggle} />)}
        </section>
        {loading && <p className="sr-only" role="status">공유 도우미를 불러오는 중입니다.</p>}
        {error ? <p className="kit__notice">공유 도우미를 불러오지 못했습니다. <button type="button" className="link-btn" onClick={reload}>다시 시도</button></p>
          : !loading && keyword && !shown.length && <p className="kit__notice" role="status">검색에 맞는 공유 도우미가 없습니다.</p>}
      </div>
      {roster && <Roster onClose={() => setRoster(false)} />}
    </div>
  );
}
