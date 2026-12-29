import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AssessmentInfo } from '../components/Assessment';
import Author from '../components/Author';
import Cover from '../components/Cover';
import GameAbout from '../components/GameAbout';
import GameFacts from '../components/GameFacts';
import LessonPlan from '../components/LessonPlan';
import { LearningGoal } from '../components/CurriculumPicker';
import RulesVideo from '../arena/RulesVideo';
import { screenOnly } from '../arena/Games';
import { hasRulesVideo } from '../arena/rulesScripts';
import { BookmarkIcon } from '../components/Icons';
import ReviewBox from '../components/ReviewBox';
import RunButton from '../components/RunButton';
import VisibilityButton from '../components/VisibilityButton';
import { STATUS_LABEL } from '../constants/filters';
import { useSavedTools } from '../hooks/useSavedTools';
import { usePageTitle } from '../hooks/usePageTitle';
import { useTool } from '../hooks/useTool';
import { api } from '../lib/api';
import { countView } from '../lib/counts';
import { getToken, removeMine } from '../lib/storage';
import { copyText } from '../utils/clipboard';
import { games } from '../lessons/math';
import { books, supportsBook } from '../lessons/strategy';
import { formatCount, isLinkTool, linkHost, toolLevels, toolSubjects } from '../utils/tools';

// 다른 도구로 옮기면 화면 상태를 새로 시작하도록 id 를 key 로 씁니다.
export default function ToolDetailPage() {
  const { id } = useParams();
  return <ToolDetail key={id} id={id} />;
}

function ToolDetail({ id }) {
  const navigate = useNavigate();
  const { data: tool, setData: setTool, loading, error } = useTool(id);
  const { saved, toggle: toggleSave } = useSavedTools();
  const [status, setStatus] = useState('');

  usePageTitle(tool?.title);

  const token = getToken(id);
  const isMine = Boolean(tool?.mine);
  const published = tool?.status === 'published' && !tool.private; // 다른 사람도 볼 수 있는 상태

  // 공개된 자료를 다른 사람이 열면 조회 수 +1
  useEffect(() => {
    if (published && !isMine) countView(id);
  }, [id, published, isMine]);

  if (loading) return <div className="container page"><div className="empty">불러오는 중입니다</div></div>;
  if (error || !tool) {
    return (
      <div className="container page">
        <div className="empty">
          <strong>{error?.status === 404 ? '수업 도구를 찾을 수 없습니다' : '불러오지 못했습니다'}</strong>
          <span>{error?.status === 404 ? '삭제됐거나 비공개인 자료입니다.' : error?.message}</span>
          <Link to="/main" className="btn btn--line btn--sm">
            목록으로
          </Link>
        </div>
      </div>
    );
  }

  const share = async () => {
    const url = new URL(`/tools/${tool.id}`, window.location.origin).href;
    setStatus((await copyText(url)) ? '공유 링크를 복사했습니다.' : `공유 주소 ${url}`);
  };

  const remove = async () => {
    if (!window.confirm(`'${tool.title}'을(를) 삭제할까요? 되돌릴 수 없습니다.`)) return;
    try {
      await api.deleteTool(tool.id, token);
      removeMine(tool.id);
      navigate('/my', { replace: true });
    } catch (err) {
      setStatus(err.message);
    }
  };

  const isGame = tool.isGame || tool.id === 'whose-side' || id.startsWith('studio-');
  const isSaved = saved.has(tool.id);

  return (
    <div className="container page">
      <nav className="breadcrumb" aria-label="위치">
        {tool.isHelper ? <Link to="/kit#shared-helpers">수업 도우미</Link> : <Link to="/main">게임 교실</Link>}
      </nav>

      {isMine && (
        <div className={`owner-box owner-box--${tool.status}`}>
          <div className="owner-box__text">
            <strong>내가 올린 자료, {tool.private ? '비공개' : STATUS_LABEL[tool.status]}</strong>
            <span>
              {tool.private && '나만 볼 수 있습니다. 목록과 프로필에 나오지 않고, 링크로도 열리지 않습니다. '}
              {tool.status === 'pending' && '점검에서 확인이 필요한 항목이 있어 운영자가 확인한 뒤 공개됩니다.'}
              {tool.status === 'rejected' && '공개되지 않았습니다. 아래 점검 결과를 보고 고쳐서 다시 올려 주세요.'}
              {published && '누구나 볼 수 있습니다.'}
            </span>
          </div>
          <div className="owner-box__actions">
            <VisibilityButton tool={tool} onChange={setTool} onError={setStatus} />
            <Link to={`/upload?edit=${tool.id}`} className="btn btn--line btn--sm">
              수정
            </Link>
            <button type="button" className="btn btn--line btn--sm" onClick={remove}>
              삭제
            </button>
          </div>
        </div>
      )}
      {isMine && tool.status !== 'published' && <ReviewBox review={tool.review} />}

      <div className="spot detail">
        <div className="spot__stage">
          <div className="spot__screen">
            {id.startsWith('studio-') && hasRulesVideo(id.slice(7))
              ? <RulesVideo game={id.slice(7)} />
              : <Cover tool={tool} alt={`${tool.title} 첫 화면`} />}
          </div>
        </div>
        <div className="spot__info">
          <div className="detail__meta">
            <span>{toolLevels(tool).join(', ')} {toolSubjects(tool).join(', ')}</span>
            {isLinkTool(tool) ? linkHost(tool.url) : tool.hasHtml ? '바로 실행' : '예시 자료'}
          </div>
          <h1 className="detail__title">{tool.title}</h1>
          <p className="detail__desc">{tool.about?.story || tool.desc}</p>
          <p className="detail__by">
            <strong><Author tool={tool} /></strong>, {tool.createdAt.slice(0, 10)}{!isGame && `, 사용 ${formatCount(tool.uses)}회`}
          </p>
          {isGame && <GameFacts tool={tool}/>}
          {id.startsWith('studio-') && <p className="note">{screenOnly.includes(id.slice(7))
            ? '교실 화면 하나로 함께 하는 게임입니다. 학생 기기는 필요 없습니다.'
            : '교실 화면 하나로 하거나 학생 기기로 접속합니다. 개인전은 40명, 모둠전은 12모둠까지 함께할 수 있습니다.'}</p>}
          <div className="spot__actions">
            {(tool.hasHtml || tool.url) && <RunButton tool={tool} onUsed={setTool} onMessage={setStatus} />}
            {tool.hasWorksheet && <Link to={`/tools/${id}/sheet`} className="btn btn--line">학습지 인쇄</Link>}
            {published && <>
              <button type="button" className="btn btn--line" onClick={share}>공유 링크 복사</button>
              <button
                type="button"
                className="btn btn--line detail__save"
                aria-pressed={isSaved}
                onClick={() => toggleSave(tool.id)}
              >
                <BookmarkIcon size={17} /> {isSaved ? '저장됨' : '저장'}
              </button>
            </>}
            <span role="status" className="status">
              {status}
            </span>
          </div>

          {tool.hasHtml && games.some((game) => game.id === id) && (
            <Link className="lesson-link" to={`/lesson?game=${id}`}>교과서 PDF로 이 게임 맞춤 설정하기</Link>
          )}
          {supportsBook(id) && <p className="note"><strong>교과서 연동</strong> ‘게임 입장’에서 교과서 PDF와 쪽 범위를 고르면 {books[id.slice(7)] ? books[id.slice(7)].result + '이나 교과서 확인 문제를 연결할 수 있습니다.' : '본편 뒤에 교과서 확인 문제를 추가할 수 있습니다.'}</p>}
          {!tool.lesson && <>
            <GameAbout tool={tool}/>
            <LearningGoal tool={tool}/>
            {(isGame || tool.assessment) && <AssessmentInfo tool={tool}/>}
          </>}
          {tool.memo && !tool.lesson && (
            <section className="detail__tip">
              <h2>수업 활용 팁</h2>
              <p>{tool.memo}</p>
            </section>
          )}
          {tool.original && (
            <p className="detail__origin">
              원작 <Link to={`/tools/${tool.original.id}`}>{tool.original.title}</Link> ({tool.original.author})
            </p>
          )}
        </div>
      </div>
      {tool.lesson && <>
        <LessonPlan tool={tool} />
        <div className="detail__more">
          <div><GameAbout tool={tool}/></div>
          <div>
            <LearningGoal tool={tool}/>
            <AssessmentInfo tool={tool}/>
          </div>
        </div>
      </>}
    </div>
  );
}
