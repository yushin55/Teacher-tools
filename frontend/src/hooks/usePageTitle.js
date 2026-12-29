import { useEffect } from 'react';

export const SITE = '쌤메이드';

// 브라우저 탭과 방문 기록에 보이는 제목. 값이 아직 없으면 그대로 둡니다.
export function usePageTitle(title) {
  useEffect(() => {
    if (title) document.title = `${title} | ${SITE}`;
  }, [title]);
}
