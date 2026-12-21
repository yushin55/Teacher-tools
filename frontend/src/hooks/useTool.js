import { useCallback } from 'react';
import { api } from '../lib/api';
import { getAdminKey, getToken } from '../lib/storage';
import { useApiData } from './useApiData';

// 수업 도구 1개. 내가 올린 자료(수정 키)거나 운영자면 점검 대기 중인 자료도 볼 수 있습니다.
export function useTool(id) {
  const fetcher = useCallback(() => api.getTool(id, { token: getToken(id), adminKey: getAdminKey() }), [id]);
  return useApiData(fetcher, null);
}
