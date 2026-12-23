import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import Ladder from './Ladder';
import Noise from './Noise';
import Picker from './Picker';
import Roster from './Roster';
import Score from './Score';
import Seats from './Seats';
import Teams from './Teams';
import Timer from './Timer';
import Vote from './Vote';
import Wheel from './Wheel';
import { setMute } from './sfx';
import { useClass, useStored } from './store';
import { TOOLS } from './tools';
import './kit.css';

const VIEWS = { seats: Seats, vote: Vote, picker: Picker, ladder: Ladder, teams: Teams, wheel: Wheel, timer: Timer, noise: Noise, score: Score };
const NEEDS_CLASS = ['seats', 'vote', 'picker', 'ladder', 'teams', 'wheel'];

// 수업 도구 실행 화면 (/kit/:id). 전체 화면에서는 설정을 접고 큰 화면만 보여 줍니다.
export default function KitTool() {
  const { id } = useParams();
  const tool = TOOLS.find((t) => t.id === id), View = VIEWS[id];
  const { students, isSample } = useClass();
  const [mute] = useStored('mute', false);
  const [roster, setRoster] = useState(false);
  const [side, setSide] = useState(true);
  const [full, setFull] = useState(false);

  useEffect(() => {
    if (!tool) return undefined;
    const old = document.title;
    document.title = `${tool.title} | 쌤메이드`;
    return () => { document.title = old; };
  }, [tool]);
  useEffect(() => {
    const change = () => { const on = Boolean(document.fullscreenElement); setFull(on); setSide(!on); };
    document.addEventListener('fullscreenchange', change);
    return () => document.removeEventListener('fullscreenchange', change);
  }, []);
  if (!tool) return <Navigate to="/kit" replace />;

  return (
    <div className={`kt${side ? '' : ' is-wide'}`}>
      <header className="kt-bar">
        <Link to="/kit">← 수업 도구</Link>
        <h1>{tool.title}</h1>
        <div>
          {NEEDS_CLASS.includes(id) && <button type="button" aria-haspopup="dialog" onClick={() => setRoster(true)}>{isSample ? '우리 반 정하기' : `우리 반 ${students.length}명`}</button>}
          <button type="button" aria-pressed={!mute} onClick={() => setMute(!mute)}>{mute ? '소리 켜기' : '소리 끄기'}</button>
          <button type="button" aria-expanded={side} onClick={() => setSide(!side)}>{side ? '설정 접기' : '설정'}</button>
          {document.fullscreenEnabled && <button type="button" onClick={() => (full ? document.exitFullscreen() : document.documentElement.requestFullscreen())}>{full ? '전체 화면 끝' : '전체 화면'}</button>}
        </div>
      </header>
      <main className="kt-main"><View key={id} /></main>
      {roster && <Roster onClose={() => setRoster(false)} />}
    </div>
  );
}
