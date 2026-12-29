import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import BetaSignup, { BetaPass } from '../components/BetaSignup';
import Manual, { Shot, Steps } from '../components/Manual';

// 베타 서비스 안내. 첫 화면의 '베타 서비스 안내' 버튼에서 들어옵니다.
const sections = (reserve) => [
  {
    id: 'about', title: '쌤메이드는 어떤 곳인가요',
    children: <>
      <p>선생님이 수업 시간에 바로 꺼내 쓰는 <b>교실 게임</b>과 <b>수업 도구</b>를 모아 둔 곳입니다. 진도에 맞는 게임을 찾아 교실 화면 하나로 시작할 수 있고, 직접 만든 게임을 올려 다른 선생님과 나눌 수도 있습니다.</p>
      <p>프로그램을 설치하거나 회원가입을 하지 않아도 둘러보고 실행할 수 있습니다.</p>
      <Shot src="/landing/beta-shelf.webp" alt="교실 게임 자료실에서 수학 게임 열네 개를 모아 본 화면" caption="게임 수업 자료실" />
    </>,
  },
  {
    id: 'use', title: '수업에서 이렇게 씁니다',
    children: <>
      <Steps items={[
        ['진도에 맞는 게임을 고릅니다', '학교급, 교과, 학년으로 거르거나 검색합니다. 게임마다 수업 목표와 인원, 걸리는 시간이 적혀 있습니다.'],
        ['진행 방식을 정합니다', '교실 화면 하나로 반 전체가 함께 하거나, 학생 기기로 모둠전(12팀까지)과 개인전(40명까지)을 엽니다.'],
        ['게임으로 수업합니다', '학생은 QR 코드나 참가 코드로 들어옵니다. 라운드가 끝날 때마다 정답과 점수를 함께 확인합니다.'],
        ['정리하고 평가합니다', '게임에 딸린 학습지를 인쇄하고, 게임 기록을 학생 평가표로 이어서 씁니다.'],
      ]} />
      <Shot src="/landing/beta-setup.webp" alt="삼색 금고 게임에서 모둠전, 개인전, 교실 화면과 제한 시간을 고르는 화면" caption="진행 방식을 고르는 화면" />
      <p>화면별 자세한 사용법은 <Link to="/guide">이용 방법</Link>에 있습니다.</p>
    </>,
  },
  {
    id: 'benefits', title: '베타 기간 혜택',
    children: <>
      <BetaPass />
      <table className="gd-table">
        <tbody>
          <tr><th scope="row">이용권 3회</th><td>사전신청한 선생님께 무료 다운로드 이용권을 드립니다. 이메일 주소 하나에 한 번 받습니다.</td></tr>
          <tr><th scope="row">모든 기능 무료</th><td>베타 기간에는 교실 게임, 수업 도구, 학습지 인쇄, 학생 평가표를 모두 무료로 씁니다. 결제 정보를 묻지 않습니다.</td></tr>
          <tr><th scope="row">의견 반영</th><td>1차 베타에 참여한 선생님들의 의견으로 다음에 만들 기능을 정합니다.</td></tr>
        </tbody>
      </table>
    </>,
  },
  {
    id: 'reserve', title: '사전신청하는 방법',
    children: <>
      <Steps items={[
        ['이메일, 학교, 과목을 적습니다', '이 세 가지만 받습니다.'],
        ['베타가 열리면 이메일을 받습니다', '적어 주신 주소로 일정과 이용권 쓰는 방법을 보내 드립니다.'],
        ['이용권으로 자료를 내려받습니다', '마음에 드는 자료를 세 번까지 무료로 받습니다.'],
      ]} />
      <div><button type="button" className="btn btn--dark" onClick={reserve}>사전신청 예약</button></div>
    </>,
  },
  {
    id: 'notice', title: '알아 두실 점',
    children: (
      <ul className="gd-list">
        <li>베타 기간에는 화면과 기능이 바뀔 수 있습니다.</li>
        <li>정식 요금은 아직 정하지 않았습니다.</li>
        <li>학생은 가입 없이 별명으로 참가합니다. 이름, 연락처, 학번을 묻지 않습니다.</li>
        <li>학년이나 학교에서 함께 쓰려면 <Link to="/plans">도입 안내</Link>에서 문의를 남겨 주세요.</li>
      </ul>
    ),
  },
];

export default function BetaPage() {
  const [reserving, setReserving] = useState(false);
  const list = useMemo(() => sections(() => setReserving(true)), []);
  return (
    <>
      <Manual
        title="베타 서비스 안내"
        lead="쌤메이드를 수업에서 어떻게 쓰는지, 베타 기간에 무엇을 받을 수 있는지 모았습니다."
        actions={<>
          <button type="button" className="btn btn--dark" onClick={() => setReserving(true)}>사전신청 예약</button>
          <Link to="/main" className="btn btn--line">게임 둘러보기</Link>
        </>}
        sections={list}
      />
      {reserving && <BetaSignup onClose={() => setReserving(false)} />}
    </>
  );
}
