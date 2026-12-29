# 쌤메이드 (Teacher-tools)

선생님이 만든 수업 도구를 공유하고 교실에서 함께 플레이하는 교사 커뮤니티입니다.

## 실시간 교실 대전

1. 교사용 PC에서 백엔드(127.0.0.1 포트 8000, 단일 프로세스)와 프론트엔드 개발 서버를 실행합니다.
2. 루트에서 별도 터미널로 `npm run classroom`을 실행합니다. 학생용 화면을 빌드하고 사설 네트워크의 4180 포트에 참가 페이지를 엽니다. 네트워크 어댑터가 여러 개면 `npm run classroom -- 192.168.0.15`처럼 교사용 PC의 실제 사설 주소를 지정합니다.
3. [전략 게임 모음](http://localhost:5173/main?format=strategy)에서 **실시간 대전**을 누르고 모둠전(모둠당 한 기기, 최대 12팀)이나 개인전(최대 40명)을 고릅니다. 대기실을 열고 전체 화면으로 전환합니다.
4. 학생들은 같은 네트워크에서 QR을 스캔하거나 표시된 참가 주소에 접속해 6자리 코드와 별명을 입력합니다. 게임을 시작하면 신규 참가가 마감됩니다. 학교 네트워크에서 기기 간 통신을 차단하면 접속할 수 없습니다.
5. 선생님이 단서와 시간을 조절합니다. 답안은 한 번만 제출하며, 시간이 끝나면 제출이 잠깁니다. **결과 공개**를 눌러 채점한 뒤 다음 라운드로 넘어갑니다.
6. 수업 후 **방 종료**를 누르고 학생용 서버 터미널에서 Ctrl+C를 누릅니다. 방 정보는 메모리에만 보관되고 서버가 재시작되거나 2시간 동안 접속이 없으면 만료됩니다.

학생용 서버는 참가 화면과 입장·상태·제출 API만 전달합니다. 인터넷 공개용이 아니며 신뢰할 수 있는 교실망에서 별명을 사용하세요. 두 게임의 PDF 맞춤 설정은 기존 한 화면 실행 모드에서 이용할 수 있습니다.

| 구분 | 기술 |
| --- | --- |
| 프론트엔드 | React 19 + Vite |
| 백엔드 | Python 3.11 + FastAPI |
| 데이터 | Firebase Firestore (백엔드에서 Admin SDK로 접근), Firebase Auth (로그인) |
| AI | Gemini 2.5 Flash (Gemini API): 프롬프트 리믹스, 공개 전 점검 |

> **키 없이도 바로 실행됩니다.** Firebase가 없을 때 개인 업로드는 서버의 `backend/data/games.sqlite3`에 저장됩니다. 배포 시 이 디렉터리에 영구 볼륨을 연결하세요. 기본 예시와 베타 신청은 메모리에 보관됩니다.

게임 등록은 `/upload`에서 진행합니다. HTML 또는 공개 링크를 올리고 학교급과 교과에 맞는 [2022 개정 성취기준](backend/app/STANDARDS.md)을 선택할 수 있습니다. 선택한 PDF 한 쪽은 브라우저에서만 읽어 검색에 활용합니다. 수정과 삭제에는 등록한 브라우저의 수정 키가 필요합니다.
> 화면 작업만 하는 사람은 Firebase/Gemini 키 없이 개발해도 됩니다.

---

## 1. 폴더 구조

```
Teacher-tools/
├─ README.md                  ← 지금 보는 협업 문서
├─ .gitignore                 .env, 서비스 계정 키, node_modules, .venv 제외
├─ package.json               루트에서 npm run dev → frontend 실행 (바로가기)
├─ .vscode/
│  ├─ launch.json             F5 → 백엔드 실행/디버깅
│  └─ extensions.json         권장 확장 (Python, Python Debugger)
│
├─ backend/                   Python · FastAPI
│  ├─ .env.example            환경 변수 예시 (복사해서 .env 로)
│  ├─ requirements.txt        파이썬 패키지 목록
│  ├─ pyproject.toml          pytest 설정
│  ├─ secrets/                서비스 계정 JSON 두는 곳 (git 제외)
│  ├─ app/
│  │  ├─ main.py              서버 진입점, CORS, 라우터 등록, /api/health
│  │  ├─ config.py            .env 읽기 (pydantic-settings)
│  │  ├─ firebase.py          Firebase Admin 초기화 → Firestore 클라이언트
│  │  ├─ vertex.py            Gemini 클라이언트, 텍스트/JSON 생성
│  │  ├─ schemas.py           요청·응답 모델 (Tool, Faq, RemixRequest …)
│  │  ├─ seed_data.py         예시 수업 도구 14개, FAQ 5개
│  │  ├─ routers/
│  │  │  ├─ tools.py          /api/tools   목록·상세·등록·사용/리믹스 수 증가
│  │  │  ├─ faqs.py           /api/faqs
│  │  │  ├─ beta.py           /api/beta    베타 신청
│  │  │  └─ ai.py             /api/ai      리믹스, 공개 전 점검
│  │  └─ services/
│  │     ├─ repository.py     저장소 (Firestore 또는 로컬 SQLite)
│  │     ├─ tool_filter.py    검색·필터·정렬
│  │     └─ ai_service.py     AI 시스템 프롬프트 (문구 수정은 여기서)
│  ├─ scripts/
│  │  └─ seed_firestore.py    예시 데이터를 Firestore 에 올리기
│  └─ tests/                  pytest (키 없이 메모리 저장소로 실행)
│
└─ frontend/                  React · Vite
   ├─ .env.example            환경 변수 예시 (Firebase 웹 설정)
   ├─ index.html
   ├─ vite.config.js          /api → 백엔드 프록시
   ├─ public/fonts/           Pretendard 글꼴 + 라이선스 (SIL OFL 1.1)
   └─ src/
      ├─ main.jsx             진입점
      ├─ App.jsx              전체 상태(필터, 스포트라이트)와 섹션 배치
      ├─ styles/global.css    전체 디자인 (색은 맨 위 :root 변수)
      ├─ constants/filters.js 학교급·교과·정렬·많이 찾는 단어
      ├─ lib/
      │  ├─ api.js            백엔드 호출 함수 모음
      │  └─ firebase.js       Firebase 웹 SDK 초기화 (Auth)
      ├─ hooks/
      │  ├─ useApiData.js     API 목록 불러오기 (로딩/에러/다시 불러오기)
      │  ├─ useSavedTools.js  저장(북마크), localStorage
      │  └─ useAuth.js        Google 로그인
      ├─ utils/tools.js       검색·필터·정렬, 숫자 표기
      └─ components/          화면 섹션별 컴포넌트
         ├─ Header.jsx        상단 메뉴, 로그인
         ├─ Hero.jsx          첫 화면, 검색, 바로가기
         ├─ Marquee.jsx       흘러가는 수업 도구 띠
         ├─ Service.jsx       서비스 소개 4가지
         ├─ Archive.jsx       수업 도구 목록 (탭·칩·정렬)
         ├─ ToolCard.jsx      목록 카드 1개
         ├─ Thumb.jsx         썸네일 그림 (종류별 bodies)
         ├─ Spotlight.jsx     결과물 + 프롬프트 상세
         ├─ RemixPanel.jsx    AI로 우리 반에 맞게 고치기
         ├─ Process.jsx       올리는 과정 4단계
         ├─ Info.jsx          공지사항, 자주 묻는 질문
         ├─ Join.jsx          베타 신청
         ├─ Footer.jsx        푸터, 맨 위로 버튼
         └─ Icons.jsx         공통 아이콘
```

---

## 2. 처음 실행하기

필요한 것: **Python 3.11 이상**, **Node.js 20 이상**

> **요약**: VS Code로 `Teacher-tools` 폴더(루트)를 열고 → 백엔드는 **F5** → 프론트는 터미널에서 **`npm run dev`**

### 2-1. 백엔드: 처음 한 번만 준비

```bash
cd backend
python -m venv .venv            # 꼭 backend/.venv 이름으로 (F5 설정이 이 경로를 씁니다)

# 가상환경 켜기
.venv\Scripts\activate          # Windows (PowerShell / cmd)
source .venv/bin/activate       # macOS / Linux / Git Bash

pip install -r requirements.txt
cp .env.example .env            # Windows cmd: copy .env.example .env  → 값 채우기 (비워도 실행됨)
```

### 2-2. 백엔드 실행: **F5**

1. VS Code에서 **루트 폴더(`Teacher-tools`)** 를 엽니다. (`backend` 폴더만 열면 F5 설정이 안 보입니다)
2. 처음 열면 오른쪽 아래에 **권장 확장 설치** 알림이 뜹니다 → Python, Python Debugger 설치
3. **F5** → 위쪽 실행 목록에서 `Backend: FastAPI (uvicorn)`이 선택돼 있으면 바로 실행됩니다.
   - 코드를 저장하면 자동으로 다시 시작됩니다 (`--reload`)
   - 줄 번호 왼쪽을 눌러 **중단점(breakpoint)** 을 걸고 디버깅할 수 있습니다
   - 끄기: **Shift + F5**
4. 설정 파일: `.vscode/launch.json`

F5 대신 터미널로 켜고 싶다면 (가상환경을 켠 상태에서):

```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

- API 문서(Swagger): http://localhost:8000/docs
- 상태 확인: http://localhost:8000/api/health → `storage`에서 `firestore` 또는 `sqlite` 확인

### 2-3. 프론트엔드 실행: **`npm run dev`**

```bash
cd frontend
npm install                     # 처음 한 번 (루트에서 npm run install:frontend 도 가능)
cp .env.example .env            # Firebase 웹 설정 채우기 (비워도 실행됨, 로그인만 꺼짐)
npm run dev
```

- 루트 폴더에서 바로 `npm run dev`를 쳐도 됩니다. (루트 `package.json`이 frontend 로 넘겨 줍니다)
- 화면: http://localhost:5173
- `/api/...` 요청은 Vite가 자동으로 `localhost:8000`으로 넘겨 줍니다. **백엔드(F5)를 먼저 켜 두세요.**

### 2-4. 테스트

```bash
cd backend
pytest            # .env 에 키가 있어도 Firestore·Gemini 는 건드리지 않습니다
```

```bash
cd frontend
npm run build     # 빌드 오류 확인
```

---

## 3. 환경 변수 (.env)

> ⚠️ **`.env` 파일과 서비스 계정 JSON은 절대 커밋하지 않습니다.** `.gitignore`에 이미 등록돼 있습니다.
> 키는 깃허브가 아닌 **팀 비공개 채널**로 주고받아 주세요.
> 실수로 올렸다면 바로 팀에 알리고 Firebase / Google Cloud 콘솔에서 **키를 폐기 후 재발급**해야 합니다.

### backend/.env

| 변수 | 설명 |
| --- | --- |
| `FIREBASE_PROJECT_ID` | Firebase 프로젝트 ID |
| `FIREBASE_CREDENTIALS_PATH` | 서비스 계정 JSON 경로. 기본값 `./secrets/firebase-service-account.json` |
| `FIREBASE_CREDENTIALS_JSON` | (배포용) JSON 내용을 한 줄 문자열로 넣으면 경로보다 우선 |
| `GEMINI_API_KEY` | Gemini API 키 (Google AI Studio 발급) |
| `VERTEX_MODEL` | 사용할 Gemini 모델. `gemini-2.5-flash`로 설정 |
| `CORS_ORIGINS` | 허용할 프론트 주소 (쉼표 구분) |

### frontend/.env

| 변수 | 설명 |
| --- | --- |
| `VITE_FIREBASE_API_KEY` 외 5개 | Firebase 콘솔 > 프로젝트 설정 > 내 앱 > SDK 구성 값 |
| `VITE_API_BASE_URL` | 배포 시 백엔드 주소. 개발 중엔 비워 둠 (프록시 사용) |

> `VITE_`로 시작하는 값은 **브라우저에 그대로 노출**됩니다. Firebase 웹 설정은 원래 공개용이라 괜찮지만,
> **Gemini API 키와 서비스 계정 키는 프론트 .env에 넣지 마세요.** AI 호출은 반드시 백엔드를 거칩니다.

### 키 발급 방법

1. **Firebase 서비스 계정 (백엔드)**: Firebase 콘솔 > 프로젝트 설정 > 서비스 계정 > *새 비공개 키 생성*
   → 받은 JSON을 `backend/secrets/firebase-service-account.json`으로 저장
2. **Firebase 웹 설정 (프론트)**: Firebase 콘솔 > 프로젝트 설정 > 일반 > 내 앱(웹) 추가 > 구성 값 복사
   → Authentication > 로그인 방법에서 **Google** 사용 설정
3. **Firestore**: Firebase 콘솔 > Firestore Database 만들기 → 예시 데이터 올리기
   ```bash
   cd backend
   python -m scripts.seed_firestore          # 없는 문서만 추가
   python -m scripts.seed_firestore --force  # 덮어쓰기
   ```
4. **Gemini API**: [Google AI Studio](https://aistudio.google.com/apikey)에서 API 키 발급 → `backend/.env`에 입력
   ```env
   GEMINI_API_KEY=발급받은_키
   VERTEX_MODEL=gemini-2.5-flash
   ```

---

## 4. API 목록

| 메서드 | 경로 | 설명 |
| --- | --- | --- |
| GET | `/api/health` | 서버 상태, 저장소 종류(firestore/sqlite), AI 설정 여부 |
| GET | `/api/tools` | 수업 도구 목록. 쿼리: `level`, `subject`, `q`, `sort`(popular/latest/remix) |
| GET | `/api/tools/{id}` | 수업 도구 1개 |
| POST | `/api/tools` | 자료 올리기 → `status: pending`으로 저장 (점검 후 공개) |
| POST | `/api/tools/{id}/use` | 실행하기 → 사용 수 +1 |
| POST | `/api/tools/{id}/remix` | 프롬프트 가져가기 → 리믹스 수 +1 |
| GET | `/api/faqs` | 자주 묻는 질문 |
| POST | `/api/beta` | 베타 신청 `{ "email": "..." }` |
| GET · POST | `/api/board` | 게시판 글 목록 · 글쓰기 (`category`: game/site/ai/other/free, 이름 대신 `school`·`subject`) |
| GET · PUT · DELETE | `/api/board/{id}` | 글 하나와 댓글·수락 목록 · 수정 · 삭제 |
| POST | `/api/board/{id}/view` | 조회수 +1 |
| POST · DELETE | `/api/board/{id}/comments`, `/comments/{댓글 id}` | 댓글 쓰기 · 삭제. `X-Admin-Key`를 함께 보내면 운영진 댓글 |
| POST · DELETE | `/api/board/{id}/take` | 게임 요청 수락(여러 명 가능) · 취소 |
| POST | `/api/ai/remix` | 프롬프트를 학교급·교과·요청에 맞게 고침 (Gemini) |
| POST | `/api/ai/review` | 공개 전 점검 초안: 개인정보·외부 전송·출처 (Gemini) |

자세한 요청/응답 형식은 서버 실행 후 http://localhost:8000/docs 에서 확인하세요.

### Firestore 컬렉션

| 컬렉션 | 문서 id | 주요 필드 |
| --- | --- | --- |
| `tools` | 도구 id (`dictation-quiz` 등) | title, level, subject, desc, tool, prompt, memo, url, author, uses, remixes, badge, createdAt, thumb{kind,color}, status |
| `faqs` | `faq-1` … | q, a, order |
| `beta_signups` | 이메일(소문자) | email, createdAt |
| `board` | 게시판 글 id | category, title, body, school, subject, views, comments, takers, createdAt, ownerId(응답에 넣지 않음), editTokenHash |
| `board_replies` | 댓글·수락 id | postId, kind(comments/takers), school, subject, body, byAuthor, byAdmin, createdAt, ownerId, editTokenHash |

필드를 추가·변경할 때는 **`backend/app/schemas.py`와 `seed_data.py`를 함께** 고쳐 주세요.

---

## 5. 협업 규칙

### 브랜치

```
main            배포 가능한 상태만
feat/<내용>     새 기능      예) feat/upload-form
fix/<내용>      버그 수정    예) fix/search-empty
docs/<내용>     문서
```

1. `main`에서 최신을 받고 (`git pull origin main`) 작업합니다.
2. push 하기 전에 `pytest`(백엔드)와 `npm run build`(프론트)가 통과하는지 확인합니다.

### 커밋 메시지

```
feat: 자료 올리기 폼 추가
fix: 검색어 초기화 안 되는 문제 수정
docs: README 환경 변수 설명 보완
refactor: / style: / test: / chore:
```

### 역할 나누기 팁

- **프론트 담당**: `frontend/src/components/`에서 작업. 백엔드는 키 없이 켜 두기만 하면 됩니다.
- **백엔드 담당**: 새 API는 `routers/`에 파일 추가 → `main.py`에 `include_router`. DB 접근은 `services/repository.py`에만 둡니다.
- **AI 담당**: 프롬프트 문구는 `services/ai_service.py`, 모델 호출 방식은 `vertex.py`.
- API 형식을 바꾸면 `frontend/src/lib/api.js`도 같이 고치고 커밋 메시지에 적어 주세요.

---

## 6. 자주 고칠 곳

| 바꾸고 싶은 것 | 파일 |
| --- | --- |
| 예시 수업 도구, 프롬프트, 숫자 | `backend/app/seed_data.py` → `TOOLS` (Firestore 사용 시 seed 스크립트 재실행) |
| 자주 묻는 질문 | `backend/app/seed_data.py` → `FAQS` |
| 학교급·교과·정렬·많이 찾는 단어 | `frontend/src/constants/filters.js` |
| 색상, 글꼴, 간격 | `frontend/src/styles/global.css` 맨 위 `:root` |
| 문구 (제목, 설명, 공지사항) | `frontend/src/components/` 각 섹션 파일 |
| 썸네일 모양 추가 | `frontend/src/components/Thumb.jsx`의 `bodies` + `backend/app/schemas.py`의 `ThumbKind` |
| AI 지시문 | `backend/app/services/ai_service.py` |

---

## 7. 할 일 (TODO)

- [ ] `[게시일]`, `[운영 주체]`, `[문의 이메일]`, `[이용 요금 안내]`, `[점검 기준 문서 링크]`처럼 `[ ]`로 표시한 자리 채우기
- [ ] 수업 도구 데이터는 모두 **예시**. 실제 자료로 교체
- [ ] 각 수업 도구의 실제 실행 링크(`url`) 등록 (지금은 "실행하기"를 누르면 안내 문구만 표시)
- [ ] 자료 올리기 화면 만들기 (백엔드 `POST /api/tools`, `POST /api/ai/review`는 준비됨)
- [ ] 점검(pending → published) 관리자 화면 / 권한
- [ ] 로그인 사용자 확인: 프론트에서 Firebase ID 토큰 전송 → 백엔드에서 `firebase_admin.auth.verify_id_token` 검증
- [ ] 저장(북마크)을 localStorage 대신 Firestore `users/{uid}/saved`에 저장
- [ ] 공지사항을 Firestore `notices` 컬렉션 + API로 전환
- [ ] Firestore 보안 규칙 설정 (현재 구조는 백엔드만 DB에 접근하므로 클라이언트 읽기/쓰기는 모두 막아도 됨)
- [ ] 배포 (예: 프론트 Firebase Hosting, 백엔드 Cloud Run)
