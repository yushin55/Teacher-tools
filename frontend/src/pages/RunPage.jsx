import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { lessonHtml } from '../lessons/lessonHtml';
import StrategyBook from '../lessons/StrategyBook';
import { canAssess } from '../components/Assessment';
import { LearningGoal } from '../components/CurriculumPicker';
import RulesVideo from '../arena/RulesVideo';
import ScreenScore from '../arena/ScreenScore';
import { classroomFrame } from '../arena/classroomFrame';
import { CLAP_GAMES, useClapMic } from '../arena/clapMic';
import { useJudgeRelay } from '../arena/judgeRelay';
import { hasRulesVideo } from '../arena/rulesScripts';
import { adaptStrategy, supportsBook } from '../lessons/strategy';
import { useApiData } from '../hooks/useApiData';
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
  const counted = useRef(false);

  useEffect(() => {
    if (tool?.title) document.title = `${tool.title} | 쌤메이드`;
    return () => {
      document.title = '쌤메이드 | 선생님이 만든 수업 도구 공유 커뮤니티';
    };
  }, [tool?.title]);

  // 한 번 열 때마다 사용 수 +1 (공개된 자료만)
  useEffect(() => {
    if (counted.current || tool?.status !== 'published' || tool.private || !html.data) return;
    counted.current = true;
    api.countUse(id).catch(() => {});
  }, [id, tool?.status, html.data]);

  const fullscreen = () => stageRef.current?.requestFullscreen?.();

  const error = toolError || html.error;

  return (
    <div className="run">
      <header className="run__bar">
        <Link to={game ? '/arena/'+game : '/tools/'+id} className="run__back">
          ← {game ? '진행 설정' : '자세히 보기'}
        </Link>
        <div className="run__title">
          <strong>{tool?.title ?? '불러오는 중…'}</strong>
          {tool && (
            <span className="muted">
              {tool.author} · {tool.level} {tool.subject}
            </span>
          )}
        </div>
        <div className="run__actions">
          {(tool?.standard || tool?.objective || tool?.unit) &&
            <button type="button" className="btn btn--line btn--sm" onClick={()=>goal.current.showModal()}>수업 목표</button>}
          {tool && canAssess(tool) && <Link to={`/assess/${id}`} className="btn btn--line btn--sm">평가표</Link>}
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
                링크로 열기 ↗
              </a>
            )}
            <Link to={`/tools/${id}`} className="btn btn--line btn--sm">
              자세히 보기로 돌아가기
            </Link>
          </div>
        )}
        {!error && !html.data && <div className="empty run__message">불러오는 중입니다…</div>}
        {!error && html.data && (
          <div className="run__game" ref={setGameBox}>
            <iframe
              key={reloadKey}
              ref={frameRef}
              className="run__frame"
              title={tool?.title ?? '수업 도구'}
              sandbox={SANDBOX}
              srcDoc={(game && classroom ? (h) => classroomFrame(h, classroom.who !== 'none' && classroom.players?.length > 0) : (h) => h)(adaptStrategy(lessonHtml(html.data.html, id, rounds), id, custom))}
              allow="fullscreen; autoplay"
            />
          </div>
        )}
        {game && classroom && !error && html.data && <ScreenScore setup={classroom} frame={frameRef} host={gameBox} hud={game !== 'vault'} />}
      </div>
    </div>
  );
}
