import { useCallback, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { PostRow } from '../aiclass/PostParts';
import ToolCard from '../components/ToolCard';
import { useApiData } from '../hooks/useApiData';
import { useAuth } from '../hooks/useAuth';
import { useSavedTools } from '../hooks/useSavedTools';
import { api } from '../lib/api';
import '../styles/profile.css';

// 올린 사람 프로필: 그 사람이 공개한 자료 전체. /users/me 는 내 프로필 주소로 바꿔 줍니다.
export default function ProfilePage() {
  const { id } = useParams();
  const { checking, user } = useAuth();
  if (checking) return <Message title="불러오는 중입니다" />;
  if (id === 'me' && !user) return <Message title="로그인이 필요합니다">오른쪽 위에서 로그인하면 내 프로필을 볼 수 있습니다.</Message>;
  return <Profile key={`${id}-${user?.uid}`} id={id} />;
}

function Profile({ id }) {
  const navigate = useNavigate();
  const { saved, toggle } = useSavedTools();
  const { data, loading, error } = useApiData(useCallback(() => api.getProfile(id), [id]), null);

  useEffect(() => {
    if (id === 'me' && data) navigate(`/users/${data.id}`, { replace: true });
  }, [id, data, navigate]);

  if (loading) return <Message title="불러오는 중입니다" />;
  if (error) return <Message title="불러오지 못했습니다">{error.message}</Message>;

  const { name, mine, hidden, tools, posts = [] } = data;
  const title = name || (mine ? '내 프로필' : '선생님');
  return (
    <div className="container page">
      <div className="profile">
        <span className="profile__mark" aria-hidden="true">{title.slice(0, 1)}</span>
        <div>
          <h1>{title}</h1>
          <p>공개한 자료 {tools.length + posts.length}개</p>
        </div>
        {mine && <Link to="/my" className="btn btn--line btn--sm">내 자료 관리</Link>}
      </div>
      {mine && (
        <p className="notice-box">
          다른 사람에게 보이는 내 프로필입니다.
          {hidden > 0 && ` 비공개이거나 아직 공개되지 않은 자료 ${hidden}개는 여기에 나오지 않습니다.`}
        </p>
      )}
      {tools.length + posts.length === 0 ? (
        <div className="empty">
          <strong>공개한 자료가 없습니다</strong>
          {mine && <Link to="/upload" className="btn btn--dark btn--sm">게임 올리기</Link>}
        </div>
      ) : (
        <>
          {tools.length > 0 && (
            <div className="card-grid">
              {tools.map((tool) => <ToolCard key={tool.id} tool={tool} saved={saved.has(tool.id)} onToggleSave={toggle} />)}
            </div>
          )}
          {posts.length > 0 && (
            <section className="my-section">
              <div className="info__head"><strong>AI 교육</strong></div>
              <ul className="ai-list">{posts.map((post) => <PostRow key={post.id} post={post} />)}</ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}

function Message({ title, children }) {
  return (
    <div className="container page">
      <div className="empty">
        <strong>{title}</strong>
        {children && <span>{children}</span>}
      </div>
    </div>
  );
}
