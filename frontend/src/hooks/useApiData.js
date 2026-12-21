import { useCallback, useEffect, useState } from 'react';

// 백엔드에서 목록을 불러오는 공통 훅.
// 반환: { data, setData, loading, error, reload }
export function useApiData(fetcher, initial = []) {
  const [data, setData] = useState(initial);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetcher()
      .then((result) => !cancelled && setData(result))
      .catch((err) => !cancelled && setError(err))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [fetcher]);

  useEffect(load, [load]);

  return { data, setData, loading, error, reload: load };
}
