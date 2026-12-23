import { useEffect, useState } from 'react';

const SCENES = [['top', '처음'], ['problem', '문제'], ['service', '해결'], ['subjects', '수업 예시'], ['value', '가치'], ['process', '나눔'], ['info', '질문'], ['join', '베타 신청']];

// 왼쪽 가장자리의 눈금. 지금 보고 있는 구역을 알려 주고, 누르면 그 구역으로 갑니다 (넓은 화면에서만).
export default function SceneNav() {
  const [{ current, dark }, setView] = useState({ current: 'top', dark: false });
  useEffect(() => {
    // 화면 한가운데 선에 걸친 구역과, 어두운 바탕(.lp-dark-zone)인지를 찾습니다. 어두우면 눈금을 밝게 그립니다.
    const inside = new Set();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? inside.add(e.target) : inside.delete(e.target)));
      const scene = SCENES.find(([id]) => [...inside].some((el) => el.id === id));
      setView((prev) => ({
        current: scene?.[0] ?? prev.current,
        dark: [...inside].some((el) => el.classList.contains('lp-dark-zone')),
      }));
    }, { rootMargin: '-50% 0px -50% 0px' });
    SCENES.forEach(([id]) => { const el = document.getElementById(id); if (el) observer.observe(el); });
    document.querySelectorAll('.lp-dark-zone').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return (
    <nav className={`lp-nav${dark ? ' is-light' : ''}`} aria-label="페이지 구역">
      {SCENES.map(([id, label]) => (
        <a key={id} href={`#${id}`} aria-current={current === id ? 'true' : undefined}><i /><span>{label}</span></a>
      ))}
    </nav>
  );
}
