import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LEVELS, SUBJECTS } from '../constants/filters';
import { api } from '../lib/api';
import { copyText } from '../utils/clipboard';

// Vertex AI 로 프롬프트를 우리 반에 맞게 고치는 패널 (백엔드 POST /api/ai/remix)
export default function RemixPanel({ tool }) {
  const navigate = useNavigate();
  const [level, setLevel] = useState(tool.level);
  const [subject, setSubject] = useState(tool.subject);
  const [request, setRequest] = useState('');
  const [result, setResult] = useState('');
  const [status, setStatus] = useState({ loading: false, message: '' });

  const submit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, message: '' });
    setResult('');
    try {
      const res = await api.remixPrompt({ toolId: tool.id, level, subject, request });
      setResult(res.prompt);
      setStatus({ loading: false, message: '' });
    } catch (err) {
      setStatus({ loading: false, message: err.message });
    }
  };

  const copy = async () => {
    const ok = await copyText(result);
    setStatus({ loading: false, message: ok ? '고친 프롬프트를 복사했습니다.' : '복사하지 못했습니다. 직접 선택해 복사해 주세요.' });
  };

  // 고친 프롬프트를 채운 채로 리믹스 올리기 화면으로
  const remixUpload = () => navigate(`/upload?remix=${tool.id}`, { state: { prompt: result } });

  return (
    <form className="remix" onSubmit={submit}>
      <div className="remix__row">
        <label className="remix__field">
          <span>학교급</span>
          <select value={level} onChange={(e) => setLevel(e.target.value)}>
            {LEVELS.slice(1).map((lv) => (
              <option key={lv}>{lv}</option>
            ))}
          </select>
        </label>
        <label className="remix__field">
          <span>교과</span>
          <select value={subject} onChange={(e) => setSubject(e.target.value)}>
            {SUBJECTS.slice(1).map((sb) => (
              <option key={sb}>{sb}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="remix__field">
        <span>추가 요청 (선택)</span>
        <input
          type="text"
          maxLength={500}
          placeholder="예: 문제 수를 5개로, 다문화 학생을 위해 쉬운 낱말로"
          value={request}
          onChange={(e) => setRequest(e.target.value)}
        />
      </label>
      <div className="remix__actions">
        <button type="submit" className="btn btn--dark btn--sm" disabled={status.loading}>
          {status.loading ? '고치는 중…' : 'AI로 고쳐 받기'}
        </button>
        {result && (
          <>
            <button type="button" className="btn btn--line btn--sm" onClick={copy}>
              복사하기
            </button>
            <button type="button" className="btn btn--line btn--sm" onClick={remixUpload}>
              이 프롬프트로 리믹스 올리기
            </button>
          </>
        )}
        <span role="status" className="status">
          {status.message}
        </span>
      </div>
      {result && <div className="prompt-box">{result}</div>}
    </form>
  );
}
