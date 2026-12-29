import { useCallback } from 'react';
import { api } from '../lib/api';
import { getAdminKey, getToken } from '../lib/storage';
import { useApiData } from './useApiData';
import { useAuth } from './useAuth';

// 수업 도구 1개. 내가 올린 자료(수정 키나 계정)거나 운영자면 비공개·점검 대기 자료도 볼 수 있습니다.
export function useTool(id, { worksheet = false } = {}) {
  const uid = useAuth().user?.uid; // 로그인·로그아웃하면 다시 불러옵니다
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fetcher = useCallback(() => {
    const get = worksheet ? api.getToolWorksheet : api.getTool;
    return get(id, { token: getToken(id), adminKey: getAdminKey() });
  }, [id, uid, worksheet]);
  return useApiData(fetcher, null);
}
