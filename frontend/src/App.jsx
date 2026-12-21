import { useCallback, useMemo, useState } from 'react';
import Archive from './components/Archive';
import Footer from './components/Footer';
import Header from './components/Header';
import Hero from './components/Hero';
import Info from './components/Info';
import Join from './components/Join';
import Process from './components/Process';
import Service from './components/Service';
import Spotlight from './components/Spotlight';
import { ALL, SPOTLIGHT_COUNT } from './constants/filters';
import { useApiData } from './hooks/useApiData';
import { useSavedTools } from './hooks/useSavedTools';
import { api } from './lib/api';
import { filterTools } from './utils/tools';

const DEFAULT_FILTERS = { level: ALL, subject: ALL, sort: 'popular', query: '' };

export default function App() {
  const tools = useApiData(api.getTools);
  const faqs = useApiData(api.getFaqs);
  const { saved, toggle: toggleSave } = useSavedTools();

  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [spotId, setSpotId] = useState(null);

  // 목록 필터링
  const visibleTools = useMemo(() => filterTools(tools.data, filters), [tools.data, filters]);

  // 스포트라이트: 인기순 상위 N개. '자세히'로 고른 도구가 그 밖이면 맨 뒤에 붙입니다.
  const spotItems = useMemo(() => {
    const top = [...tools.data].sort((a, b) => b.uses - a.uses).slice(0, SPOTLIGHT_COUNT);
    const picked = tools.data.find((t) => t.id === spotId);
    return picked && !top.includes(picked) ? [...top, picked] : top;
  }, [tools.data, spotId]);
  const spotIndex = Math.max(0, spotItems.findIndex((t) => t.id === spotId));

  const changeFilter = (patch) => setFilters((prev) => ({ ...prev, ...patch }));

  const search = (query) => {
    changeFilter({ query });
    document.getElementById('archive')?.scrollIntoView();
  };

  // 사용/리믹스 수가 바뀐 도구를 목록에 반영
  const updateTool = useCallback(
    (updated) => tools.setData((prev) => prev.map((t) => (t.id === updated.id ? updated : t))),
    [tools],
  );

  return (
    <>
      <Header />
      <main>
        <Hero tools={tools.data} query={filters.query} onSearch={search} />
        <Service />
        <Archive
          tools={visibleTools}
          loading={tools.loading}
          error={tools.error}
          onRetry={tools.reload}
          filters={filters}
          onChangeFilter={changeFilter}
          onReset={() => setFilters(DEFAULT_FILTERS)}
          saved={saved}
          onToggleSave={toggleSave}
          onOpen={setSpotId}
        />
        <Spotlight
          items={spotItems}
          index={spotIndex}
          onChangeIndex={(i) => setSpotId(spotItems[i].id)}
          onToolUpdate={updateTool}
        />
        <Process />
        <Info faqs={faqs.data} faqError={faqs.error} />
        <Join />
      </main>
      <Footer />
    </>
  );
}
