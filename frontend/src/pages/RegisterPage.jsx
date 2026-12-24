import { Link } from 'react-router-dom';
import Manual, { Flow, Steps, Tip } from '../components/Manual';

// 게임 등록 안내. 바이브코딩으로 만든 게임을 신청하는 방법과, 공개된 뒤 어떻게 쓰이는지.
const UPLOAD = (label = '게임 올리기') => <Link to="/upload" className="btn btn--dark">{label}　→</Link>;

const SECTIONS = [
  {
    id: 'flow', title: '전체 흐름',
    children: <>
      <Flow items={[['게임 만들기', 'AI와 대화하며'], ['신청하기', 'HTML 또는 링크'], ['자동 점검', '개인정보 · 외부 전송 · 출처'], ['공개', '바로 또는 운영자 확인 후'], ['교실에서 사용', '다른 선생님도 함께']]} />
      <p>코딩을 몰라도 괜찮습니다. ChatGPT, Claude, Gemini 같은 AI에게 원하는 게임을 말로 설명해 만든 <b>바이브코딩 게임</b>이라면 누구나 신청할 수 있습니다.</p>
    </>,
  },
  {
    id: 'make', title: '게임 준비하기',
    children: <>
      <Steps items={[
        ['AI에게 한 파일짜리 HTML 게임을 부탁합니다', '예: “초등 4학년 분수 덧셈 카드 게임을 HTML 파일 하나로 만들어 줘. 전자칠판에서 크게 보이게.”'],
        ['내 컴퓨터에서 직접 열어 봅니다', '저장한 .html 파일을 더블클릭해 브라우저에서 끝까지 한 판 해 보세요.'],
        ['이미 인터넷에 올렸다면 링크도 됩니다', '누구나 열 수 있는 공개 주소(https://…)여야 합니다.'],
      ]} />
      <h3>이런 게임이면 바로 공개돼요</h3>
      <ul className="gd-check">
        <li><b>학생 개인정보를 받지 않습니다</b> 실명, 연락처, 주소, 학번, 생년월일 같은 입력칸이 없어야 합니다. 별명이나 모둠 이름은 괜찮습니다.</li>
        <li><b>밖으로 데이터를 보내지 않습니다</b> 외부 서버로 요청을 보내거나 Firebase·구글 시트 같은 저장소에 연결하지 않아야 합니다. 잘 알려진 CDN에서 라이브러리를 불러오는 것은 괜찮습니다.</li>
        <li><b>출처를 밝혔습니다</b> 다른 사람의 글·그림·자료를 썼다면 출처를 적어 주세요.</li>
      </ul>
      <Tip>AI에게 “개인정보 입력칸 없이, 인터넷 연결 없이 한 파일로 동작하게 해 줘”라고 덧붙이면 점검을 쉽게 통과합니다.</Tip>
    </>,
  },
  {
    id: 'apply', title: '신청하기',
    children: <>
      <Steps items={[
        ['‘게임 올리기’를 누릅니다', '‘공개 후 교실 게임 목록에 공유하기’가 켜져 있으면 게임으로 등록됩니다.'],
        ['실행 방법을 고릅니다', 'HTML 파일을 올리거나(코드를 붙여 넣어도 됩니다) 공개 링크를 넣습니다.'],
        ['게임 정보를 적습니다', '제목, 설명, 인원, 걸리는 시간, 학교급·교과, 교과서 단원과 수업 목표, 수업 활용 팁을 적습니다. 오른쪽 미리보기로 자료실에 어떻게 보일지 확인할 수 있습니다.'],
        ['표지와 이름을 정합니다', '대표 이미지 주소를 넣거나 모양·색을 고르고, 이름 또는 별명을 적습니다.'],
        ['‘공개 전 점검하기’ 후 ‘올리기’', '올리기 전에 점검 결과를 먼저 볼 수 있습니다. 걸린 항목이 있으면 이유가 표시됩니다.'],
      ]} />
      <div className="gd-cta">{UPLOAD()}<span>로그인하면 올린 게임을 어느 기기에서든 관리할 수 있습니다.</span></div>
    </>,
  },
  {
    id: 'review', title: '점검과 수락',
    children: <>
      <table className="gd-table">
        <thead><tr><th>점검 결과</th><th>그다음</th></tr></thead>
        <tbody>
          <tr><th><span className="gd-badge gd-badge--ok">모두 통과</span></th><td>바로 공개됩니다. 완료 화면에서 ‘실행해 보기’로 확인하세요.</td></tr>
          <tr><th><span className="gd-badge gd-badge--wait">걸린 항목 있음</span></th><td>운영자 확인 대기 상태가 됩니다. 운영자가 내용을 보고 수락하면 공개되고, 그 전까지는 목록에 보이지 않습니다.</td></tr>
          <tr><th><span className="gd-badge">비공개로 올림</span></th><td>나만 볼 수 있습니다. 내 보관함에서 언제든 공개로 바꿀 수 있습니다.</td></tr>
        </tbody>
      </table>
      <Tip>점검에 걸렸다면 완료 화면의 ‘고쳐서 다시 올리기’로 문제 부분만 고쳐 다시 신청하면 됩니다. 점검은 규칙 검사에 더해, 설정되어 있으면 AI가 한 번 더 살펴봅니다.</Tip>
    </>,
  },
  {
    id: 'after', title: '수락된 뒤, 내 게임은 이렇게 쓰입니다',
    children: <>
      <div className="gd-cards">
        <div className="gd-card"><b>게임 수업 자료실에 올라갑니다</b><span>‘개인 공유 게임’과 내가 고른 학교급·교과 목록에 함께 보입니다.</span></div>
        <div className="gd-card"><b>다른 선생님이 교실에서 실행합니다</b><span>상세 화면의 ‘게임 입장’으로 바로 열어 전자칠판에 띄웁니다. 설치나 가입이 필요 없습니다.</span></div>
        <div className="gd-card"><b>저장하고 나눕니다</b><span>선생님들이 내 보관함에 저장하고, 공유 링크로 동료에게 전합니다. 저장 수가 카드에 표시됩니다.</span></div>
        <div className="gd-card"><b>내 이름이 함께 보입니다</b><span>카드와 상세 화면에 만든 사람이 표시되고, 누르면 내가 공개한 자료를 모은 프로필로 갑니다.</span></div>
      </div>
      <Tip title="적어 둔 정보가 그대로 쓰입니다">수업 목표, 교과서 단원, 활용 팁은 상세 화면에서 다른 선생님이 수업을 준비할 때 그대로 읽습니다. 구체적으로 적을수록 많이 쓰입니다.</Tip>
    </>,
  },
  {
    id: 'manage', title: '올린 게임 관리하기',
    children: <>
      <Steps items={[
        ['내 보관함 → 내가 올린 자료', '올린 게임이 모두 모여 있습니다.'],
        ['수정하기', '파일이나 설명을 고쳐 다시 저장합니다. 내용이 바뀌면 다시 점검합니다.'],
        ['공개 · 비공개 바꾸기, 지우기', '언제든 목록에서 내리거나 다시 올릴 수 있습니다.'],
      ]} />
      <Tip kind="warn">로그인하지 않고 올렸다면 같은 브라우저에서만 고칠 수 있습니다. 다른 기기에서도 관리하려면 로그인한 뒤 올려 주세요.</Tip>
    </>,
  },
];

export default function RegisterPage() {
  return (
    <Manual
      eyebrow="SUBMIT YOUR GAME"
      title="게임 등록"
      lead="AI와 함께 직접 만든 게임을 쌤메이드에 신청하는 방법과, 공개된 뒤 다른 교실에서 어떻게 쓰이는지 안내합니다."
      actions={<>{UPLOAD()}<Link to="/guide" className="btn btn--line">이용 방법 보기</Link></>}
      sections={SECTIONS}
    />
  );
}
