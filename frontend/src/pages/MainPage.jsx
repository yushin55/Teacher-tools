import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MarqueeGame, shelfIds } from '../components/GameArt';
import GameIntro from '../components/GameIntro';
import ShelfRow from '../components/ShelfRow';
import ToolCard from '../components/ToolCard';
import CategoryChoices from '../components/CategoryChoices';
import { SearchIcon } from '../components/Icons';
import { ALL, LEVELS, SUBJECTS } from '../constants/filters';
import { useApiData } from '../hooks/useApiData';
import { useSavedTools } from '../hooks/useSavedTools';
import { api } from '../lib/api';
import { filterTools, toolLevels, toolSubjects } from '../utils/tools';

const gradeLevels = {
  '초1-2': '초등', '초3-4': '초등', '초5-6': '초등', '중1-3': '중학교',
  '고공통': '고등학교', '고선택': '고등학교',
};

// 주소에 적힌 검색어는 한 박자 늦게 돌아옵니다. 그 값을 입력창에 바로 묶으면 조합 중인 한글이 옛 글자로 되돌아가
// '빛'이 '비빛비'처럼 겹칩니다. 그래서 친 글자는 여기서 들고, 쓰고 있지 않을 때만 주소의 검색어에 맞춥니다.
function GameSearch({ query, onSearch }) {
  const input = useRef(null);
  const [text, setText] = useState(query);
  useEffect(() => { if (document.activeElement !== input.current) setText(query); }, [query]);
  return <label className="search">
    <span className="search__field"><SearchIcon />
      <input ref={input} type="search" aria-label="게임 검색" placeholder="게임명, 단원, 성취기준" value={text}
        onChange={e => {
          setText(e.target.value);
          onSearch(e.target.value.replace(/[ㄱ-ㅎㅏ-ㅣ]+$/, '')); // 아직 글자가 안 된 자음·모음은 찾지 않습니다
        }} /></span>
  </label>;
}

export default function MainPage() {
  const tools = useApiData(api.getTools);
  const { saved, toggle } = useSavedTools();
  const [intro, setIntro] = useState(null);
  const [params, setParams] = useSearchParams();
  const shared = tools.data.filter(t => t.isGame).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
  const games = [...shared,...shelfIds.map(id => tools.data.find(t => t.id === id)).filter(Boolean)];
  const used = games.flatMap(toolSubjects);
  const subjects = [...new Set([...SUBJECTS, ...used])].filter(subject => used.includes(subject));
  const filters = {
    level: LEVELS.slice(1).filter(level => params.getAll('level').includes(level)),
    subject: subjects.filter(subject => params.getAll('subject').includes(subject)),
    query: params.get('query') || '',
    sort: params.get('sort')==='popular'?'popular':'latest',
  };
  function change(key,value) {
    const next = new URLSearchParams(params);
    next.delete(key);
    if (Array.isArray(value)) {
      value.forEach(item => next.append(key, item));
      if (key === 'level' && value.length && !value.includes(gradeLevels[next.get('grade')])) {
        next.delete('grade');
      }
    } else if (value !== ALL && value) {
      next.set(key, value);
    }
    setParams(next,{ replace:true });
  }
  const group = params.get('group') || ALL;
  const grades = Object.keys(gradeLevels).filter(grade => !filters.level.length || filters.level.includes(gradeLevels[grade]));
  const grade = grades.includes(params.get('grade')) ? params.get('grade') : ALL;
  const search = options => filterTools(games,options).filter(t =>
    (group !== 'shared' || t.isGame) && (grade === ALL || t.standard?.grade === grade));
  const results = search(filters);
  const subjectCounts = Object.fromEntries(subjects.map(subject => [subject, search({...filters, subject:[subject]}).length]));
  // 조건이 없으면 학교급별로 한 줄씩, 조건을 고르면 결과를 한꺼번에 보여 줍니다.
  const filtered = filters.level.length || filters.subject.length || filters.query.trim() || group !== ALL || grade !== ALL;
  const card = t => <ToolCard tool={t} key={t.id} saved={saved.has(t.id)} onToggleSave={toggle}/>;
  function showAll(level) {
    change('level', [level]);
    document.getElementById('archive').scrollIntoView();
  }
  return <div className="game-shelf">
    <MarqueeGame games={games} onIntro={setIntro} />
    {intro && <GameIntro tool={intro} onClose={()=>setIntro(null)} />}
    <div id="archive" className="container shelf-body">
      <div className="shelf-heading">
        <h2>게임 교실 <span>{results.length}</span></h2>
        <GameSearch query={filters.query} onSearch={value=>change('query',value)} />
        <Link to="/upload" className="btn btn--dark shelf-upload">게임 올리기</Link>
      </div>
      <div className="shelf-filter">
        <div className="shelf-tools">
          <CategoryChoices className="shelf-levels" label="학교급" options={LEVELS.slice(1)} selected={filters.level}
            onChange={values => change('level', values)} />
          <select aria-label="게임 구분" value={group} onChange={e=>change('group',e.target.value)}>
            <option value={ALL}>모든 게임</option><option value="shared">개인 공유 게임</option>
          </select>
          <select aria-label="학년군" value={grade} onChange={e=>change('grade',e.target.value)}>
            <option value={ALL}>모든 학년군</option>
            {grades.map(g=><option key={g}>{g}</option>)}
          </select>
          <select aria-label="정렬" value={filters.sort} onChange={e=>change('sort',e.target.value)}>
            <option value="latest">추천순</option><option value="popular">인기순</option>
          </select>
        </div>
        <CategoryChoices className="shelf-subjects" label="교과" options={subjects} selected={filters.subject}
          counts={subjectCounts} onChange={values => change('subject', values)} />
      </div>
      {tools.loading ? <div className="empty">게임을 불러오고 있습니다…</div> :
       tools.error ? <div className="empty">게임을 불러오지 못했습니다.<button className="btn btn--line" onClick={tools.reload}>다시 시도</button></div> :
       !results.length ? <div className="empty">조건에 맞는 게임이 없습니다.<button className="btn btn--line" onClick={()=>setParams({})}>조건 초기화</button></div> :
       filtered ? <div className="card-grid">{results.map(card)}</div> :
       LEVELS.slice(1).map(level => {
         const row = results.filter(t => toolLevels(t).includes(level));
         return row.length > 0 && <ShelfRow key={level} title={level} count={row.length} onAll={()=>showAll(level)}>{row.map(card)}</ShelfRow>;
       })}
    </div>
  </div>;
}
