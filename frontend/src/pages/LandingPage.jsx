import { useMemo, useState } from 'react';
import Archive from '../components/Archive';
import Hero from '../components/Hero';
import Info from '../components/Info';
import Join from '../components/Join';
import Process from '../components/Process';
import Service from '../components/Service';
import Spotlight from '../components/Spotlight';
import { ALL, SPOTLIGHT_COUNT } from '../constants/filters';
import { useApiData } from '../hooks/useApiData';
import { useSavedTools } from '../hooks/useSavedTools';
import { api } from '../lib/api';
import { filterTools } from '../utils/tools';

const DEFAULT_FILTERS = { level: ALL, subject: ALL, sort: 'popular', query: '' };

export default function LandingPage() {
  const tools = useApiData(api.getTools);
  const faqs = useApiData(api.getFaqs);
  const { saved, toggle: toggleSave } = useSavedTools();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const visibleTools = useMemo(() => filterTools(tools.data, filters), [tools.data, filters]);

  // 스포트라이트: 인기순 상위 N개
  const spotItems = useMemo(
    () => [...tools.data].sort((a, b) => b.uses - a.uses).slice(0, SPOTLIGHT_COUNT),
    [tools.data],
  );

  const changeFilter = (patch) => setFilters((prev) => ({ ...prev, ...patch }));

  const search = (query) => {
    changeFilter({ query });
    document.getElementById('archive')?.scrollIntoView();
  };

  // 사용 수가 바뀐 도구를 목록에 반영
  const updateTool = (updated) =>
    tools.setData((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));

  return (
    <>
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
      />
      <Spotlight items={spotItems} onToolUpdate={updateTool} />
      <Process />
      <Info faqs={faqs.data} faqError={faqs.error} />
      <Join />
    </>
  );
}
