import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MarqueeGame, shelfIds } from '../components/GameArt';
import GameIntro from '../components/GameIntro';
import ToolCard from '../components/ToolCard';
import CategoryChoices from '../components/CategoryChoices';
import { SearchIcon } from '../components/Icons';
import { ALL, LEVELS } from '../constants/filters';
import { useApiData } from '../hooks/useApiData';
import { useSavedTools } from '../hooks/useSavedTools';
import { api } from '../lib/api';
import { filterTools, toolSubjects } from '../utils/tools';

const gradeLevels = {
  '초1-2': '초등', '초3-4': '초등', '초5-6': '초등', '중1-3': '중학교',
  '고공통': '고등학교', '고선택': '고등학교',
};

export default function MainPage() {
  const tools = useApiData(api.getTools);
  const { saved, toggle } = useSavedTools();
  const [intro, setIntro] = useState(null);
  const [params, setParams] = useSearchParams();
  const shared = tools.data.filter(t => t.isGame).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
  const games = [...shared,...shelfIds.map(id => tools.data.find(t => t.id === id)).filter(Boolean)];
  const subjects = [...new Set(games.flatMap(toolSubjects))];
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
  const results = filterTools(games,filters).filter(t =>
    (group !== 'shared' || t.isGame) && (grade === ALL || t.standard?.grade === grade));
  return <div className="game-shelf">
    <MarqueeGame games={games} onIntro={setIntro} />
    {intro && <GameIntro tool={intro} onClose={()=>setIntro(null)} />}
    <div id="archive" className="container shelf-body">
      <div className="shelf-heading">
        <h2>교실 게임 <span>{results.length}</span></h2>
        <Link to="/upload" className="btn btn--dark btn--sm">＋ 게임 올리기</Link>
        <label className="search">
          <span className="search__field"><SearchIcon />
            <input type="search" aria-label="게임 검색" placeholder="게임명, 단원, 성취기준" value={filters.query}
              onChange={e=>change('query',e.target.value)} /></span>
        </label>
      </div>
      <div className="shelf-tools">
        <CategoryChoices label="학교급" options={LEVELS.slice(1)} selected={filters.level}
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
      <div className="shelf-subjects">
        <strong>교과</strong>
        <CategoryChoices label="교과" options={subjects} selected={filters.subject}
          onChange={values => change('subject', values)} />
      </div>
      {tools.loading ? <div className="empty">게임을 불러오고 있습니다…</div> :
       tools.error ? <div className="empty">게임을 불러오지 못했습니다.<button className="btn btn--line" onClick={tools.reload}>다시 시도</button></div> :
       results.length ? <div className="card-grid">{results.map(t=><ToolCard tool={t} key={t.id} saved={saved.has(t.id)} onToggleSave={toggle}/>)}</div> :
       <div className="empty">조건에 맞는 게임이 없습니다.<button className="btn btn--line" onClick={()=>setParams({})}>조건 초기화</button></div>}
    </div>
  </div>;
}
