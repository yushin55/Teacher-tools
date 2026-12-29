import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import AdminPage from './pages/AdminPage';
import AssessPage from './pages/AssessPage';
import LandingPage from './pages/LandingPage';
import MainPage from './pages/MainPage';
import LessonPage from './pages/LessonPage';
import MyPage from './pages/MyPage';
import ProfilePage from './pages/ProfilePage';
import NotFoundPage from './pages/NotFoundPage';
import RunPage from './pages/RunPage';
import ToolDetailPage from './pages/ToolDetailPage';
import UploadPage from './pages/UploadPage';
import GuidePage from './pages/GuidePage';
import BetaPage from './pages/BetaPage';
import RegisterPage from './pages/RegisterPage';
import PlansPage from './pages/PlansPage';
import SheetPage from './pages/SheetPage';
import Arena from './arena/Arena';
import KitPage from './kit/KitPage';
import AiPage from './aiclass/AiPage';
import AiPostPage from './aiclass/AiPostPage';
import AiUploadPage from './aiclass/AiUploadPage';
import BoardPage from './board/BoardPage';
import BoardPostPage from './board/BoardPostPage';
import BoardWritePage from './board/BoardWritePage';

const KitTool = lazy(() => import('./kit/KitTool'));
const CounselingJournal = lazy(() => import('./kit/CounselingJournal'));
const RecordReview = lazy(() => import('./kit/RecordReview.jsx'));

// 페이지 주소
//   /                  랜딩 (검색·목록·스포트라이트)
//   /main              게임 수업 (공유 자료실)
//   /kit               수업 도구 (자리 바꾸기, 학급 선거 등)
//   /kit/:id           수업 도구 실행 (전체 화면)
//   /tools/:id         게임 상세 (실행, 공유, 내 자료 관리)
//   /tools/:id/run     게임 실행 (전체 화면)
//   /tools/:id/sheet   게임 활동지 (A4 인쇄)
//   /plans             도입 안내 (비용, 준비물, 학생 정보, 학교 도입 문의)
//   /assess/:id        학생 평가표 (이 브라우저에만 저장)
//   /guide             이용 방법 (설명서)
//   /beta              베타 서비스 안내 (쓰는 법, 베타 혜택, 사전신청)
//   /register          게임 등록 안내 (신청 방법, 공개 후 쓰임)
//   /ai                AI 교육 (바이브코딩 강의 영상, 교육 자료)
//   /ai/:id            AI 교육 글 하나 (강의가 여럿이면 /ai/:id/2 처럼 번호)
//   /ai/new            AI 교육에 올리기 (?edit=<id> 수정)
//   /board             게시판 (선생님들께, 운영진에게, 모두에게)
//   /board/:id         게시판 글 하나 (댓글, 제작 수락)
//   /board/new         게시판 글쓰기 (?to=teachers|staff|all, ?edit=<id> 수정)
//   /upload            자료 올리기 (?edit=<id> 수정)
//   /my                내 보관함 (저장한 도구, 내가 올린 자료)
//   /users/:id         올린 사람 프로필 (공개한 자료 전체, /users/me 는 나)
//   /admin             운영자 확인 (메뉴에 없음, ADMIN_KEY 필요)
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<LandingPage />} />
        <Route path="main" element={<MainPage />} />
        <Route path="kit" element={<KitPage />} />
        <Route path="kit/counseling" element={<Suspense fallback={null}><CounselingJournal /></Suspense>} />
        <Route path="kit/record-review" element={<Suspense fallback={null}><RecordReview /></Suspense>} />
        <Route path="lesson" element={<LessonPage />} />
        <Route path="tools/:id" element={<ToolDetailPage />} />
        <Route path="assess/:id" element={<AssessPage />} />
        <Route path="guide" element={<GuidePage />} />
        <Route path="beta" element={<BetaPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="ai" element={<AiPage />} />
        <Route path="ai/new" element={<AiUploadPage />} />
        <Route path="ai/:id/:no?" element={<AiPostPage />} />
        <Route path="board" element={<BoardPage />} />
        <Route path="board/new" element={<BoardWritePage />} />
        <Route path="board/:id" element={<BoardPostPage />} />
        <Route path="plans" element={<PlansPage />} />
        <Route path="upload" element={<UploadPage />} />
        <Route path="my" element={<MyPage />} />
        <Route path="users/:id" element={<ProfilePage />} />
        <Route path="admin" element={<AdminPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      <Route path="tools/:id/run" element={<RunPage />} />
      <Route path="tools/:id/sheet" element={<SheetPage />} />
      <Route path="kit/:id" element={<Suspense fallback={null}><KitTool /></Suspense>} />
      <Route path="arena/:game" element={<Arena host />} />
      <Route path="join/:code?" element={<Arena />} />
    </Routes>
  );
}
