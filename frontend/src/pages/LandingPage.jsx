import { useMemo, useState } from 'react';
import BetaSignup from '../components/BetaSignup';
import { shelfIds } from '../components/GameArt';
import { useApiData } from '../hooks/useApiData';
import { Beta, Questions, Share } from '../landing/Closing';
import Opening from '../landing/Opening';
import Problem from '../landing/Problem';
import SceneNav from '../landing/SceneNav';
import Solution from '../landing/Solution';
import Subjects from '../landing/Subjects';
import Values from '../landing/Values';
import { api } from '../lib/api';
import '../landing/landing.css';

// 서비스 소개: 어떤 문제를, 어떻게 풀고, 무엇이 좋아지는지 순서대로 보여 줍니다.
// 검색과 전체 목록은 자료실(/main)이 맡습니다.
export default function LandingPage() {
  const tools = useApiData(api.getTools);
  const faqs = useApiData(api.getFaqs);
  const [reserving, setReserving] = useState(false);
  const reserve = () => setReserving(true);
  const games = useMemo(() => tools.data.filter((t) => t.isGame || shelfIds.includes(t.id)), [tools.data]);

  return (
    <div className="lp">
      <SceneNav />
      <Opening tools={games} onReserve={reserve} />
      <Problem />
      <Solution />
      <Subjects tools={games} />
      <Values />
      <Share />
      <Questions faqs={faqs.data} error={faqs.error} />
      <Beta onReserve={reserve} />
      {reserving && <BetaSignup onClose={() => setReserving(false)} />}
    </div>
  );
}
