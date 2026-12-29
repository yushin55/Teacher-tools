import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Author from '../components/Author';
import { KINDS, playerOf, splitLinks } from './media';
import './aiclass.css';

// 글의 대표 그림. 그림이 없으면 영상은 제목, 자료는 첫머리를 종이에 적어 보여 줍니다.
export function PostCover({ post }) {
  const src = post.image || (post.kind === 'video' && playerOf(post.url)?.thumb) || '';
  const [failed, setFailed] = useState('');
  const [shape, setShape] = useState(''); // 세로로 긴 그림(tall)은 문서 첫 장으로 보고 종이처럼 놓습니다
  const shown = src && failed !== src;
  return (
    <span className={`ai-cover ai-cover--${post.kind}${shown && shape !== 'tall' ? ' ai-cover--photo' : ''}`}>
      {shown
        ? <img src={src} alt="" style={shape ? undefined : { opacity: 0 }} loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(src)}
            onLoad={(e) => setShape(e.currentTarget.naturalHeight > e.currentTarget.naturalWidth ? 'tall' : 'wide')} />
        : <span className="ai-cover__text"><b>{post.title || '제목'}</b>{post.kind === 'doc' && <span>{post.body || post.desc}</span>}</span>}
      {post.kind === 'video' && (
        <svg className="ai-cover__play" viewBox="0 0 48 48" width="48" height="48" aria-hidden="true">
          <circle cx="24" cy="24" r="24" fill="#0f2540" /><path d="M19 14.5 34 24l-15 9.5z" fill="#fff" />
        </svg>
      )}
    </span>
  );
}

export function PostRow({ post }) {
  const to = `/ai/${post.id}`;
  return (
    <li className="ai-row">
      <Link to={to} tabIndex={-1} aria-hidden="true"><PostCover post={post} /></Link>
      <div>
        <h2><Link to={to}>{post.title}</Link></h2>
        <p>{post.desc}</p>
        <PostMeta post={post} />
      </div>
    </li>
  );
}

export function PostMeta({ post }) {
  return (
    <span className="ai-meta">
      <b>{KINDS[post.kind]}{post.lessons?.length > 0 && ` ${post.lessons.length}개`}</b>
      <span><Author tool={post} /></span>
      <time dateTime={post.createdAt}>{post.createdAt.slice(0, 10).replaceAll('-', '.')}</time>
      {post.tool && <span>{post.tool} 사용</span>}
    </span>
  );
}

// next(다음 강의)를 주면 영상이 끝났을 때 다음 강의로 가는 화면이 덮입니다
export function PostPlayer({ post, next, autoPlay = false, onNext }) {
  const player = playerOf(post.url);
  const video = useRef(null);
  const [ended, setEnded] = useState(false);
  if (!player) return null;
  const end = () => {
    setEnded(true);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); // 전체 화면에서는 덮는 화면이 보이지 않습니다
  };
  return (
    <div className="ai-player">
      {player.type === 'video'
        ? <video ref={video} src={player.src} poster={post.image || undefined} controls playsInline autoPlay={autoPlay} preload="metadata" aria-label={post.title || '영상 미리보기'}
            onEnded={next && end} onPlay={() => setEnded(false)} />
        : <iframe src={player.src} title={post.title || '영상 미리보기'} allowFullScreen loading="lazy"
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" />}
      {ended && (
        <div className="ai-next">
          <span>다음 강의</span>
          <strong>{next.name}</strong>
          <div>
            <Link to={next.to} className="btn btn--dark" onClick={onNext}>이어서 보기</Link>
            <button type="button" className="btn btn--line" onClick={() => video.current.play()}>다시 보기</button>
          </div>
        </div>
      )}
    </div>
  );
}

// 강의 목록. 누르면 그 강의로 넘어갑니다
export function LessonList({ post, course, onPick }) {
  return (
    <nav className="ai-lessons" aria-label="강의 목록">
      <h2>{post.title}</h2>
      <ol>
        {course.list.map((lesson) => (
          <li key={lesson.no}>
            <Link to={lesson.to} aria-current={lesson === course.now ? 'page' : undefined} onClick={onPick}>
              <span>{lesson.no}강</span>
              <strong>{lesson.title}</strong>
              <small>{[lesson.level, lesson.length].filter(Boolean).join(' ')}</small>
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PostBody({ text }) {
  return (
    <div className="ai-body"><LinkedText text={text} /></div>
  );
}

export const LinkedText = ({ text }) => splitLinks(text).map((part, i) => (
  i % 2 ? <a key={i} href={part} target="_blank" rel="noopener noreferrer nofollow">{part}</a> : part));
