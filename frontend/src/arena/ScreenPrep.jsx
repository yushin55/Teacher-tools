import { useNavigate } from 'react-router-dom';
import { useClass, useStored } from '../kit/store';
import { parseNames } from '../kit/logic';
import { catalog } from './Games';

// 교실 화면의 '02 시작 준비'. 참여자(모둠·개인)와 정답 점수, 라운드 제한 시간을 정하고 게임을 엽니다.
// 학생 이름은 서버로 보내지 않고 이 브라우저에만 저장합니다.
const WHO = [
  ['team', '모둠별', '모둠마다 점수를 쌓아요'],
  ['solo', '개인별', '학생마다 점수를 쌓아요'],
  ['none', '기록 안 함', '점수판 없이 진행해요'],
];
const POINTS = [1, 5, 10];
const TIMES = [0, 30, 60, 90, 120, 180];
const MAX_TEAMS = 12;
const teamName = (i) => `${i + 1}모둠`;
const timeLabel = (t) => (!t ? '없음' : t % 60 ? `${t}초` : `${t / 60}분`);

export default function ScreenPrep({ game, book, onBack }) {
  const navigate = useNavigate();
  const cls = useClass();
  const [who, setWho] = useStored('screen-who', 'team');
  const [teams, setTeams] = useStored('screen-teams', [0, 1, 2, 3].map(teamName));
  const [solo, setSolo] = useStored('screen-solo', '');
  const [points, setPoints] = useStored('screen-points', 10);
  const [seconds, setSeconds] = useStored('screen-seconds', 0);
  const students = parseNames(solo).map((s) => s.name);
  const players = who === 'team' ? teams.map((t, i) => t.trim() || teamName(i)) : who === 'solo' ? students : [];
  const ready = who === 'none' || players.length > 0;

  function resize(n) {
    const count = Math.max(2, Math.min(MAX_TEAMS, n));
    setTeams(Array.from({ length: count }, (_, i) => teams[i] ?? teamName(i)));
  }
  function start() {
    navigate(`/tools/studio-${game}/run`, {
      state: { fromSetup: true, book, classroom: { who, players, points, seconds } },
    });
  }

  return (
    <div className="ar-setup ar-prep">
      <div className="ar-hero">
        <small>{catalog[game][1]}</small>
        <h1>{catalog[game][0]}</h1>
        <p>라운드마다 정답을 맞힌 모둠이나 학생을 눌러 점수를 쌓고, 게임이 끝나면 최종 순위를 보여 줍니다.</p>
        <img className="ar-prep__cover" src={`/covers/play/${game}.webp`} alt="" />
      </div>
      <div className="ar-box">
        <small>누가 점수를 받나요?</small>
        <div className="ar-times ar-who" role="group" aria-label="점수 기록 방식">
          {WHO.map(([key, title, help]) => (
            <button key={key} type="button" aria-pressed={who === key} onClick={() => setWho(key)}>
              <b>{title}</b><span>{help}</span>
            </button>
          ))}
        </div>

        {who === 'team' && <>
          <div className="ar-row">
            <small>모둠 이름</small>
            <div className="ar-row ar-stepper" role="group" aria-label="모둠 수">
              <button type="button" aria-label="모둠 하나 빼기" disabled={teams.length <= 2} onClick={() => resize(teams.length - 1)}>−</button>
              <b>{teams.length}모둠</b>
              <button type="button" aria-label="모둠 하나 더하기" disabled={teams.length >= MAX_TEAMS} onClick={() => resize(teams.length + 1)}>+</button>
            </div>
          </div>
          <div className="ar-teamnames">
            {teams.map((t, i) => (
              <input key={i} aria-label={`${i + 1}번째 모둠 이름`} maxLength={12} value={t} placeholder={teamName(i)}
                onChange={(e) => setTeams(teams.map((v, j) => (j === i ? e.target.value : v)))} />
            ))}
          </div>
        </>}

        {who === 'solo' && <>
          <div className="ar-row">
            <small>학생 명단 {students.length}명</small>
            {cls.byName && <button type="button" className="ar-mini" onClick={() => setSolo(cls.students.map((s) => s.name).join('\n'))}>
              우리 반 명단 불러오기
            </button>}
          </div>
          <textarea className="ar-names-input" rows={6} value={solo} onChange={(e) => setSolo(e.target.value)}
            aria-label="학생 명단" placeholder={'한 줄에 한 명씩 적거나 붙여 넣으세요. (최대 40명)\n별명이나 번호만 적어도 됩니다.'} />
        </>}

        {who !== 'none' && <>
          <small>정답 한 번에 주는 점수</small>
          <div className="ar-times ar-points" role="group" aria-label="정답 점수">
            {POINTS.map((p) => (
              <button key={p} type="button" aria-pressed={points === p} onClick={() => setPoints(p)}>{p}점</button>
            ))}
          </div>
        </>}

        <small>라운드 제한 시간</small>
        <div className="ar-times ar-clock-set" role="group" aria-label="라운드 제한 시간">
          {TIMES.map((t) => (
            <button key={t} type="button" aria-pressed={seconds === t} onClick={() => setSeconds(t)}>{timeLabel(t)}</button>
          ))}
        </div>
        <label className="ar-row ar-custom-time">
          <span>직접 입력</span>
          <input type="number" min={0} max={600} step={5} inputMode="numeric" value={seconds || ''} placeholder="0"
            onChange={(e) => setSeconds(Math.max(0, Math.min(600, Math.round(Number(e.target.value) || 0))))} />
          <span>초</span>
        </label>

        <div className="ar-row ar-prep__go">
          <button type="button" onClick={onBack}>진행 설정으로</button>
          <button type="button" className="ar-go" disabled={!ready} onClick={start}>
            {ready ? '게임 시작' : '참여자를 적어 주세요'}
          </button>
        </div>
      </div>
    </div>
  );
}
