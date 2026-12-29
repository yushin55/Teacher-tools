import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { lessonHtml } from '../lessons/lessonHtml';
import StrategyBook from '../lessons/StrategyBook';
import { canAssess } from '../components/Assessment';
import { LearningGoal } from '../components/CurriculumPicker';
import RulesVideo from '../arena/RulesVideo';
import ScreenScore from '../arena/ScreenScore';
import { classroomFrame } from '../arena/classroomFrame';
import { takesNotes } from '../arena/ExitNote';
import { sendFonts } from '../arena/frameFonts';
import { CLAP_GAMES, useClapMic } from '../arena/clapMic';
import { useJudgeRelay } from '../arena/judgeRelay';
import { hasRulesVideo } from '../arena/rulesScripts';
import { adaptStrategy, supportsBook } from '../lessons/strategy';
import { useApiData } from '../hooks/useApiData';
import { usePageTitle } from '../hooks/usePageTitle';
import { useTool } from '../hooks/useTool';
import { api } from '../lib/api';
import { getAdminKey, getToken } from '../lib/storage';

// 올린 HTML 을 설치 없이 실행하는 전체 화면 페이지.
//
// 보안: sandbox 에 allow-same-origin 을 주지 않아서 iframe 안의 코드는
// 쌤메이드 사이트의 저장소·쿠키·화면에 접근할 수 없는 별도 출처로 실행됩니다.
const SANDBOX = 'allow-scripts allow-forms allow-modals allow-popups allow-downloads';

export default function RunPage() {
  const { id } = useParams();
  return <GameRun key={id} id={id} />;
}

function GameRun({ id }) {
  const { rounds, fromSetup, book, classroom } = useLocation().state ?? {};
  const frameRef = useRef(null);
  const [gameBox, setGameBox] = useState(null); // 정답 팝업을 게임판 위에 띄울 자리
  const [custom, setCustom] = useState(book || null);
  const { data: tool, error: toolError } = useTool(id);
  const html = useApiData(
    useCallback(() => api.getToolHtml(id, { token: getToken(id), adminKey: getAdminKey() }), [id]),
    null,
  );
  const [reloadKey, setReloadKey] = useState(0);
  const game = id.startsWith('studio-') ? id.slice(7) : '';
  useClapMic(frameRef, CLAP_GAMES.includes(game), reloadKey);
  useJudgeRelay(frameRef, game === 'choice', reloadKey);
  const [rules, setRules] = useState(() => !fromSetup && hasRulesVideo(game));
  const stageRef = useRef(null);
  const goal = useRef(null);
  const leave = useRef(null);
  const navigate = useNavigate();
  const playing = useRef(false); // 라운드가 진행되는 동안. 이때 나가면 점수가 사라지므로 한 번 묻습니다
  const [leaveTo, setLeaveTo] = useState('/main');
  const counted = useRef(false);

  usePageTitle(tool?.title);

  // 한 번 열 때마다 사용 수 +1 (공개된 자료만)
  useEffect(() => {
    if (counted.current || tool?.status !== 'published' || tool.private || !html.data) return;
    counted.current = true;
    api.countUse(id).catch(() => {});
  }, [id, tool?.status, html.data]);

  // 게임을 새로 열면 언제나 'intro' 부터 오므로 따로 되돌리지 않습니다
  useEffect(() => {
    const hear = (e) => {
      if (e.source !== frameRef.current?.contentWindow) return;
      if (e.data?.ssam === 'start') playing.current = true;
      if (e.data?.ssam === 'finish' || e.data?.ssam === 'intro') playing.current = false;
      if (e.data?.ssam === 'list') navigate('/main'); // 수업 정리 화면의 '게임 목록'
      if (e.data?.ssam === 'notes' && game && takesNotes(game)) navigate(`/arena/${game}?write=1`, { state: { book: custom } }); // '학생 글 받기'
    };
    window.addEventListener('message', hear);
    return () => window.removeEventListener('message', hear);
  }, [navigate, game, custom]);
  const askFirst = (to) => (e) => {
    if (!playing.current || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    setLeaveTo(to);
    leave.current.showModal();
  };

  const fullscreen = () => stageRef.current?.requestFullscreen?.();

  const back = game ? '/arena/'+game : '/tools/'+id;
  const error = toolError || html.error;
  const page = html.data && adaptStrategy(lessonHtml(html.data.html, id, rounds), id, custom);

  return (
    <div className={game ? 'run run--game' : 'run'}>
      <header className="run__bar">
        <nav className="run__nav" aria-label="돌아가기">
          <Link to="/main" className="run__back" onClick={askFirst('/main')}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>
            게임 목록
          </Link>
          <Link to={back} state={game ? { book: custom } : undefined} className="run__back" onClick={askFirst(back)}>{game ? '진행 설정' : '자세히 보기'}</Link>
        </nav>
        <div className="run__title">
          <strong>{tool?.title ?? '불러오는 중'}</strong>
          {tool && (
            <span className="muted">
              {tool.author}, {tool.level} {tool.subject}
            </span>
          )}
        </div>
        <div className="run__actions">
          {(tool?.standard || tool?.objective || tool?.unit) &&
            <button type="button" className="btn btn--line btn--sm" onClick={()=>goal.current.showModal()}>수업 목표</button>}
          {tool && canAssess(tool) && <Link to={`/assess/${id}`} className="btn btn--line btn--sm">평가표</Link>}
          {tool?.hasWorksheet && <Link to={`/tools/${id}/sheet`} target="_blank" rel="noopener" className="btn btn--line btn--sm">
            {custom || rounds?.length ? '기본 학습지 인쇄' : '학습지 인쇄'}
          </Link>}
          {hasRulesVideo(game) && <button type="button" className="btn btn--line btn--sm" onClick={() => setRules(true)}>소개 영상</button>}
          {supportsBook(id) && <StrategyBook key={id} id={id} book={custom} onApply={(value) => {
            setCustom(value);
            setReloadKey((k) => k + 1);
          }} />}
          <button type="button" className="btn btn--line btn--sm" onClick={() => setReloadKey((k) => k + 1)}>
            처음부터
          </button>
          <button type="button" className="btn btn--dark btn--sm" onClick={fullscreen}>
            전체 화면
          </button>
        </div>
      </header>

      <div className="run__stage" ref={stageRef}>
        <dialog className="strategy-book" ref={goal} aria-label="수업 목표">
          {tool && <LearningGoal tool={tool}/>}
          <button type="button" className="btn btn--dark" onClick={()=>goal.current.close()}>게임으로 돌아가기</button>
        </dialog>
        <dialog className="run__leave" data-game={game} ref={leave} aria-label="게임 나가기">
          <h2>게임을 여기서 끝낼까요?</h2>
          <p>아직 라운드가 남았습니다. 나가면 지금까지 얻은 점수가 사라집니다.</p>
          <div>
            <button type="button" onClick={() => leave.current.close()}>계속 하기</button>
            <button type="button" onClick={() => navigate(leaveTo, { state: leaveTo === back && game ? { book: custom } : undefined })}>{leaveTo === '/main' ? '게임 목록으로 나가기' : '진행 설정으로 나가기'}</button>
          </div>
        </dialog>
        {rules && (
          <div className="run__rules" role="dialog" aria-label="게임 소개 영상">
            <div className="run__rules-box">
              <RulesVideo game={game} onNext={() => setRules(false)} nextLabel="게임 시작" />
              <button type="button" className="run__rules-skip" onClick={() => setRules(false)}>영상 닫고 바로 시작</button>
            </div>
          </div>
        )}
        {error && (
          <div className="empty run__message">
            <strong>{error.status === 404 ? '실행할 수 있는 자료가 아닙니다' : '불러오지 못했습니다'}</strong>
            <span>
              {error.status === 404
                ? '링크로 올린 자료이거나, 삭제·비공개된 자료입니다.'
                : error.message}
            </span>
            {tool?.url && (
              <a href={tool.url} target="_blank" rel="noopener noreferrer" className="btn btn--dark btn--sm">
                링크로 열기
              </a>
            )}
            <Link to={`/tools/${id}`} className="btn btn--line btn--sm">
              자세히 보기로 돌아가기
            </Link>
          </div>
        )}
        {!error && !html.data && <div className="empty run__message">불러오는 중입니다</div>}
        {!error && html.data && (
          <div className="run__game" ref={setGameBox}>
            <iframe
              key={reloadKey}
              ref={frameRef}
              className="run__frame"
              title={tool?.title ?? '수업 도구'}
              sandbox={SANDBOX}
              srcDoc={game && classroom ? classroomFrame(page, classroom) : page}
              onLoad={game ? () => sendFonts(frameRef.current) : undefined}
              allow="fullscreen; autoplay"
            />
          </div>
        )}
        {game && classroom && !error && html.data && <ScreenScore setup={classroom} frame={frameRef} host={gameBox} game={game} />}
      </div>
    </div>
  );
}
