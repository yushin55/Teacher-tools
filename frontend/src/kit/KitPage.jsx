import { useState } from 'react';
import { Link } from 'react-router-dom';
import Face from './Face';
import Roster from './Roster';
import { useClass } from './store';
import { TOOLS } from './tools';
import '../styles/gameShelf.css';
import './kit.css';

// 수업 도구 (/kit). 자리 바꾸기, 학급 선거처럼 수업 준비 없이 바로 쓰는 도구 모음
export default function KitPage() {
  const { all, students, out, byName, isSample } = useClass();
  const [roster, setRoster] = useState(false);
  return (
    <div className="kit">
      <div className="container">
        <div className="kit__head">
          <h1>수업 도구</h1>
          <p>큰 화면에 띄우고 바로 쓰세요. 우리 반은 한 번만 정하면 됩니다.</p>
        </div>
        <section className="kit-class" aria-label="우리 반">
          <div>
            <h2>{isSample ? '우리 반은 몇 명인가요?' : `우리 반 ${students.length}명`}</h2>
            <p>{isSample ? '인원수만 정해도 되고, 이름을 넣어도 됩니다.' : all.length > students.length ? `오늘 ${all.length - students.length}명이 빠졌습니다.` : byName ? '오늘은 모두 함께합니다.' : '번호로 쓰고 있습니다. 이름도 넣을 수 있어요.'}</p>
          </div>
          <div className="kit-class__line" aria-hidden="true">{all.slice(0, 30).map((s) => <Face key={s.id} id={s.id} mood={out.includes(s.id) ? 'sleep' : 'smile'} className={out.includes(s.id) ? 'is-out' : ''} />)}</div>
          <button type="button" className="btn btn--dark" aria-haspopup="dialog" onClick={() => setRoster(true)}>{isSample ? '우리 반 정하기' : '인원·결석 고치기'}</button>
        </section>
        <div className="kit-grid">
          {TOOLS.map((t) => (
            <Link key={t.id} to={`/kit/${t.id}`} className="kit-card show-cover">
              <span className="game-art">
                <img className="game-art__scene" src={`/covers/kit/${t.id}.webp`} alt="" width="1280" height="800" loading="lazy" decoding="async" />
                <span className="show-strip">{t.title}<small>{t.summary}</small></span>
              </span>
            </Link>
          ))}
        </div>
      </div>
      {roster && <Roster onClose={() => setRoster(false)} />}
    </div>
  );
}
