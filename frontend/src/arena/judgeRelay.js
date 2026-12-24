import { useEffect } from 'react';
import { request } from '../lib/api';

// 그날의 선택: 게임 화면(iframe)은 서버에 직접 접속할 수 없어서, 판정 요청을 이 페이지가 대신 보내고 답을 돌려줍니다.
//   게임 → { ssam: 'judge', id, scene, pick, reason }   이 페이지 → { ssam: 'judged', id, result | error }
export function useJudgeRelay(frameRef, on, reloadKey) {
  useEffect(() => {
    if (!on) return undefined;
    async function onMessage(e) {
      const frame = frameRef.current?.contentWindow;
      const d = e.data;
      if (!frame || e.source !== frame || !d || d.ssam !== 'judge') return;
      let answer;
      try {
        answer = { result: await request('/api/ai/choice', { method: 'POST', body: { scene: d.scene, pick: d.pick, reason: d.reason } }) };
      } catch (error) {
        answer = { error: error.status === 503 ? 'AI 판정이 아직 설정되지 않았습니다.' : (error.message || 'AI 판정을 받지 못했습니다.') };
      }
      frame.postMessage({ ssam: 'judged', id: d.id, ...answer }, '*');
    }
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [frameRef, on, reloadKey]);
}
