import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import AdminPage from './pages/AdminPage';
import AssessPage from './pages/AssessPage';
import LandingPage from './pages/LandingPage';
import MainPage from './pages/MainPage';
import LessonPage from './pages/LessonPage';
import MyPage from './pages/MyPage';
import NotFoundPage from './pages/NotFoundPage';
import RunPage from './pages/RunPage';
import ToolDetailPage from './pages/ToolDetailPage';
import UploadPage from './pages/UploadPage';
import Arena from './arena/Arena';

// 페이지 주소
//   /                  랜딩 (검색·목록·스포트라이트)
//   /main              공유 자료실
//   /tools/:id         수업 도구 상세 (실행, 공유, 내 자료 관리)
//   /tools/:id/run     수업 도구 실행 (전체 화면)
//   /assess/:id        학생 평가표 (이 브라우저에만 저장)
//   /upload            자료 올리기 (?edit=<id> 수정)
//   /my                내 보관함 (저장한 도구, 내가 올린 자료)
//   /admin             운영자 확인 (메뉴에 없음, ADMIN_KEY 필요)
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<LandingPage />} />
        <Route path="main" element={<MainPage />} />
        <Route path="lesson" element={<LessonPage />} />
        <Route path="tools/:id" element={<ToolDetailPage />} />
        <Route path="assess/:id" element={<AssessPage />} />
        <Route path="upload" element={<UploadPage />} />
        <Route path="my" element={<MyPage />} />
        <Route path="admin" element={<AdminPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      <Route path="tools/:id/run" element={<RunPage />} />
      <Route path="arena/:game" element={<Arena host />} />
      <Route path="join/:code?" element={<Arena />} />
    </Routes>
  );
}
