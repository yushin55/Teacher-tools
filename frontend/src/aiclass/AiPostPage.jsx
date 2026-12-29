import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ReviewBox from '../components/ReviewBox';
import VisibilityButton from '../components/VisibilityButton';
import { STATUS_LABEL } from '../constants/filters';
import { useApiData } from '../hooks/useApiData';
import { useAuth } from '../hooks/useAuth';
import { usePageTitle } from '../hooks/usePageTitle';
import { api } from '../lib/api';
import { getAdminKey, myPosts } from '../lib/storage';
import { copyText } from '../utils/clipboard';
import { lessonAt, linkLabel, playerOf } from './media';
import { LessonList, PostBody, PostCover, PostMeta, PostPlayer } from './PostParts';

// 글 하나 (/ai/:id). 강의가 여럿인 글은 강의마다 주소가 있습니다 (/ai/:id/2)
export default function AiPostPage() {
  const { id, no } = useParams();
  return <PostDetail key={id} id={id} no={no} />;
}

function PostDetail({ id, no }) {
  const navigate = useNavigate();
  const token = myPosts.token(id);
  const uid = useAuth().user?.uid; // 로그인·로그아웃하면 다시 불러옵니다
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fetcher = useCallback(() => api.getPost(id, { token, adminKey: getAdminKey() }), [id, token, uid]);
  const { data: post, setData: setPost, loading, error } = useApiData(fetcher, null);
  const all = useApiData(api.getPosts);
  const [status, setStatus] = useState('');
  const [play, setPlay] = useState(false); // 목록이나 다음 강의를 눌러 넘어오면 바로 재생합니다
  const course = post && lessonAt(post, no);
  usePageTitle(course ? course.now.name : post?.title);

  if (loading && !post) return <div className="container page"><div className="empty">불러오는 중입니다</div></div>;
  if (error || !post) {
    return (
      <div className="container page">
        <div className="empty">
          <strong>{error?.status === 404 ? '글을 찾을 수 없습니다' : '불러오지 못했습니다'}</strong>
          <span>{error?.status === 404 ? '삭제됐거나 비공개인 글입니다.' : error?.message}</span>
          <Link to="/ai" className="btn btn--line btn--sm">목록으로</Link>
        </div>
      </div>
    );
  }

  const published = post.status === 'published' && !post.private; // 다른 사람도 볼 수 있는 상태
  const others = all.data.filter((p) => p.id !== id).slice(0, 5);
  const shown = course ? { ...post, ...course.now } : post; // 화면에 보이는 영상과 글
  const playable = post.kind === 'video' && playerOf(shown.url);
  const pick = () => { setPlay(true); setStatus(''); };
  const open = { href: post.url, target: '_blank', rel: 'noopener noreferrer' };

  const share = async () => {
    const url = new URL(course ? course.now.to : `/ai/${id}`, window.location.origin).href;
    setStatus((await copyText(url)) ? '공유 링크를 복사했습니다.' : `공유 주소 ${url}`);
  };
  const remove = async () => {
    if (!window.confirm(`'${post.title}'을(를) 삭제할까요? 되돌릴 수 없습니다.`)) return;
    try {
      await api.deletePost(id, token);
      myPosts.remove(id);
      navigate('/ai', { replace: true });
    } catch (err) {
      setStatus(err.message);
    }
  };

  return (
    <div className="container page">
      <nav className="breadcrumb" aria-label="위치"><Link to="/ai">AI 교육</Link></nav>

      {post.mine && (
        <div className={`owner-box owner-box--${post.status}`}>
          <div className="owner-box__text">
            <strong>내가 올린 글, {post.private ? '비공개' : STATUS_LABEL[post.status]}</strong>
            <span>
              {post.private && '나만 볼 수 있습니다. '}
              {post.status === 'pending' && '점검에서 확인이 필요한 항목이 있어 운영자가 확인한 뒤 공개됩니다.'}
              {post.status === 'rejected' && '공개되지 않았습니다. 아래 점검 결과를 보고 고쳐서 다시 올려 주세요.'}
              {published && '누구나 볼 수 있습니다.'}
            </span>
          </div>
          <div className="owner-box__actions">
            <VisibilityButton tool={post} onChange={setPost} onError={setStatus} setPrivate={api.setPostPrivate} token={token} />
            <Link to={`/ai/new?edit=${id}`} className="btn btn--line btn--sm">수정</Link>
            <button type="button" className="btn btn--line btn--sm" onClick={remove}>삭제</button>
          </div>
        </div>
      )}
      {post.mine && post.status !== 'published' && <ReviewBox review={post.review} />}

      <div className="ai-post">
        {course && (
          <>
            <div className="ai-lesson">
              <PostPlayer key={shown.url} post={shown} next={course.next} autoPlay={play} onNext={pick} />
              <div className="ai-lesson__move">
                {course.prev && <Link to={course.prev.to} className="btn btn--line" onClick={pick}>이전 강의</Link>}
                {course.next && <Link to={course.next.to} className="btn btn--dark" onClick={pick}>다음 강의<span>: {course.next.name}</span></Link>}
              </div>
            </div>
            <LessonList post={post} course={course} onPick={pick} />
          </>
        )}
        <article>
          {!course && (playable ? <PostPlayer post={post} />
            : post.url && <a className="ai-open" {...open} aria-label={`${post.title} 새 창으로 열기`}><PostCover post={post} /></a>)}
          <h1>{course ? shown.name : post.title}</h1>
          <PostMeta post={post} />
          <p className="ai-post__desc">{shown.desc}</p>
          <div className="ai-post__actions">
            {post.url && !playable && <a className="btn btn--dark" {...open}>{post.kind === 'video' ? '영상 보러 가기' : linkLabel(post.url)}</a>}
            {published && <button type="button" className="btn btn--line" onClick={share}>공유 링크 복사</button>}
            <span role="status" className="status">{status}</span>
          </div>
          {shown.body && <PostBody text={shown.body} />}
          {course && post.body && <PostBody text={post.body} />}
        </article>

        {others.length > 0 && (
          <aside>
            <h2>다른 영상과 자료</h2>
            <ul>
              {others.map((p) => (
                <li key={p.id}>
                  <Link to={`/ai/${p.id}`}><PostCover post={p} /><strong>{p.title}</strong></Link>
                  <PostMeta post={p} />
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>
    </div>
  );
}
