// 실제로 실행 중인 예시 앱 화면 캡처 (frontend/public/covers/app-*.webp).
// 기능 소개 그림과 이용 방법 휴대폰 화면에서 '진짜 수업 도구 화면'으로 씁니다.
// 다시 찍으려면 backend/app/sample_apps 의 HTML 을 1280×800 으로 실행한 상태로 캡처하세요.
export const APP_SHOTS = {
  timer: '/covers/app-group-timer.webp',
  pizza: '/covers/app-fraction-pizza.webp',
  dice: '/covers/app-dice-probability.webp',
};

export default function AppShot({ app, alt = '' }) {
  return (
    <div className="appshot">
      <img src={APP_SHOTS[app]} alt={alt} loading="lazy" decoding="async" />
    </div>
  );
}
