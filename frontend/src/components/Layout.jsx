import { useEffect, useLayoutEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Footer from './Footer';
import Header from './Header';

// 자료 이름을 제목으로 쓰는 페이지(/tools/:id 등)는 각 페이지가 직접 정합니다.
const TITLES = {
  '/': '쌤메이드 | 게임 교실과 수업 도우미', '/main': '게임 교실', '/kit': '수업 도우미', '/lesson': '교과서로 게임 바꾸기',
  '/guide': '이용 방법', '/beta': '베타 서비스 안내', '/register': '게임 등록', '/ai': 'AI 교육', '/ai/new': 'AI 교육에 올리기', '/board': '게시판', '/board/new': '게시판 글쓰기', '/plans': '도입 안내', '/upload': '게임 올리기', '/my': '내 보관함', '/admin': '운영자 확인',
};

// 페이지를 옮길 때 맨 위로, "/#archive" 처럼 # 이 있으면 그 섹션으로 스크롤합니다.
// 위쪽 목록이 늦게 불러와져 화면이 밀려도, 사용자가 직접 스크롤하기 전까지(최대 2초) 위치를 다시 맞춥니다.
function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return undefined;
    }
    const id = decodeURIComponent(hash.slice(1));
    const scroll = () => document.getElementById(id)?.scrollIntoView();
    const frame = requestAnimationFrame(scroll);

    const observer = new ResizeObserver(scroll);
    observer.observe(document.body);
    const stop = () => {
      observer.disconnect();
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
      window.removeEventListener('keydown', stop);
    };
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });
    window.addEventListener('keydown', stop);
    const timer = setTimeout(stop, 2000);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      stop();
    };
  }, [pathname, hash]);

  return null;
}

export default function Layout() {
  const { pathname } = useLocation();
  useLayoutEffect(() => { // 페이지가 직접 정하는 제목(usePageTitle)보다 먼저 정해야 덮어쓰지 않습니다
    const title = TITLES[pathname];
    document.title = !title ? '쌤메이드' : pathname === '/' ? title : `${title} | 쌤메이드`;
  }, [pathname]);

  return (
    <>
      <ScrollManager />
      <Header />
      <main>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
