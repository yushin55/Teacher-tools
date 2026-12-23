import { Link } from 'react-router-dom';

// 올린 사람 이름. 로그인하고 올린 자료면 그 사람의 프로필로 이어집니다.
export default function Author({ tool }) {
  const name = tool.author || '익명';
  return tool.ownerId ? <Link to={`/users/${tool.ownerId}`} className="author-link">{name}</Link> : name;
}
