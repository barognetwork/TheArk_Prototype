/* GLOBAL LOCAL 시안 — 설계 메모 데이터: API·비용 항목, 화면별 내부 API, 개발 단계, 손익 기본값
   설계 문서(TheArk_Platform)가 기준이며, 바뀌면 여기를 함께 고친다. */
window.GL = window.GL || {};

/* ── API·비용 항목 (API_COST_REGISTER.md A01~A16 기준, 분류·파일럿 기준은 제안) ── */
GL.COST = [
  { id: 'A01', name: 'UI 언어 전환', kind: 'in', ext: '불필요', unit: '번역 문구 제작 인력', fallback: '정적 locale 사전 (ko/en)', step: '05', status: '로컬 구현', pilot: '내부 기능', sends: '없음',
    tags: ['즉시 개발 가능'], demo: '화면 위쪽의 KO·EN이나 내 정보의 언어 설정을 바꾸면 메뉴·버튼 문구가 바뀝니다.' },
  { id: 'A02', name: '게시글·댓글 자동 번역', kind: 'ext', ext: '클라우드 사용 시 필요 (로컬 모델도 가능)', unit: '문자 수 · 토큰 · 모델 연산량', formula: '신규 번역 원문 문자량 × 대상 언어 수 × 공급자 단가 (캐시 적중분 제외)', fallback: 'Mock 번역 + 준비된 고정 샘플', step: '05', status: '보류 · 승인 대기', pilot: '파일럿 전 필수', sends: '사용자가 쓴 게시글·댓글 원문',
    tags: ['외부 API 필요', '비용 발생 가능', '사용자 승인 필요', '보안·법률 검토', '추가 검토 필요'], demo: '글 상세에서 「번역 보기」를 누르면 예시가 있는 글은 번역문이 보입니다. 같은 글에서 원문을 보고 다시 번역하면 저장된 결과를 써서 모의 사용량이 0자로 표시됩니다.',
    note: '기획서가 MVP의 핵심 경험으로 둔 기능입니다. 실제 번역을 연결하기 전에 원문이 어느 나라에서 처리되고 얼마나 보관되는지 확인합니다.' },
  { id: 'A03', name: '도시·지역 선택', kind: 'in', ext: '불필요', unit: '지역 데이터 구축·유지 인력', fallback: '시드 데이터에서 직접 선택', step: '03', status: '로컬 구현', pilot: '내부 기능', sends: '없음',
    tags: ['즉시 개발 가능'], demo: '도시 선택 화면에서 지역을 고르면 피드가 그 지역 기준으로 바뀝니다.' },
  { id: 'A04', name: '실제 지도·장소·주소 검색', kind: 'ext', ext: '상용 지도 공급자 사용 시 필요', unit: '지도 로드 · 장소 검색 · 지오코딩 요청 수', formula: 'SKU별 요청 수 × 단가 (무료 한도·계약 반영)', fallback: '목록과 텍스트(가상) 주소', step: '06', status: '보류 · 승인 대기', pilot: '파일럿 이후', sends: '검색어, 좌표',
    tags: ['외부 API 필요', '비용 발생 가능', '사용자 승인 필요', '보안·법률 검토'], demo: '「내 위치로 찾기」나 매장의 지도 자리를 누르면 GPS·지도 요청 없이 대체 화면만 보여 줍니다.',
    note: '위치정보를 다루면 위치정보 관련 법률 검토 대상입니다. 정확한 실시간 위치는 공개하지 않습니다.' },
  { id: 'A05', name: '소셜 로그인', kind: 'ext', ext: '제공자별 OAuth 연동 필요', unit: '인증 자체는 건당 단가가 없을 수 있음 (공급자·유료 인증 서비스별 상이)', fallback: '자체 테스트 로그인', step: '03', status: '보류 · 설계만', pilot: '선택', sends: '로그인 요청, 제공자가 넘겨주는 프로필 일부',
    tags: ['외부 API 필요', '외부 서비스 연동 검토', '사용자 승인 필요', '보안·법률 검토'], demo: 'Google·Apple·Kakao 버튼을 누르면 실제 창을 열지 않고 테스트 계정으로 들어갑니다.' },
  { id: 'A06', name: '이메일 인증·비밀번호 복구', kind: 'ext', ext: '메일 API 또는 SMTP 필요', unit: '발송량 · 구독료', fallback: '로컬 수신함 (개발 전용)', step: '03', status: '보류 · 승인 대기', pilot: '파일럿 전 필수', sends: '이메일 주소, 인증 메일 본문',
    tags: ['외부 API 필요', '비용 발생 가능', '사용자 승인 필요'], demo: '이메일로 가입하면 메일을 보내지 않고 화면 안의 로컬 수신함에 인증 코드를 보여 줍니다.',
    note: '인증·복구가 실제로 연동되기 전에는 공개 가입을 열지 않습니다.' },
  { id: 'A07', name: '휴대폰 인증', kind: 'ext', ext: 'SMS·본인인증 제공자 필요', unit: '발송 · 검증 건수', fallback: '비활성', step: '03', status: '보류 · 비활성', pilot: '파일럿 이후', sends: '휴대폰 번호',
    tags: ['외부 API 필요', '비용 발생 가능', '사용자 승인 필요', '보안·법률 검토'], demo: '가입 화면에 버튼만 있고 눌러도 발송하지 않습니다.' },
  { id: 'A08', name: '이미지·첨부 저장', kind: 'opt', ext: '외부 저장소 사용 시 필요', unit: '저장 용량(GB) · 요청 수 · 전송량', fallback: '로컬 파일 또는 텍스트 전용', step: '04', status: '보류 · 로컬 대체', pilot: '선택', sends: '업로드한 이미지 파일',
    tags: ['추가 검토 필요', '외부 서비스 연동 검토', '비용 발생 가능', '보안·법률 검토'], demo: '글쓰기에서 「사진 첨부」를 누르면 가상 사진이 붙고 저장 용량이 기록됩니다.' },
  { id: 'A09', name: '그룹·개인 채팅', kind: 'opt', ext: '자체 구현 가능, 관리형 서비스 사용 시 필요', unit: '동시 연결 수 · 메시지 수 · 서버', fallback: '댓글과 Mock', step: '06 / 09', status: '보류 · 설계만', pilot: '파일럿 이후', sends: '대화 내용 (관리형 사용 시)',
    tags: ['추가 검토 필요', '비용 발생 가능', '보안·법률 검토'], demo: '모임의 「그룹 채팅」을 누르면 연결하지 않고 댓글로 대체된다고 알려 줍니다.' },
  { id: 'A10', name: '웹·앱 푸시 알림', kind: 'ext', ext: '외부 푸시 전달 서비스·플랫폼 연동 필요', unit: '발송 건수 · 서비스 운영비', fallback: '앱 안의 로컬 알림', step: '09', status: '보류 · 로컬 대체', pilot: '파일럿 이후', sends: '기기 토큰, 알림 문구',
    tags: ['외부 API 필요', '비용 발생 가능', '사용자 승인 필요'], demo: '알림 화면의 푸시 스위치를 켜면 발송하지 않고 기록만 남깁니다.' },
  { id: 'A11', name: '광고·쿠폰·QR', kind: 'in', ext: '자체 구현 가능', unit: '서버 · 영업 · 운영비', formula: '광고 수익 = 유효 클릭 × CPC + 검증된 성과 × CPA + 구독 수 × 요금 (같은 이벤트 중복 과금 금지)', fallback: '로컬 원장과 일회용 쿠폰', step: '07', status: '로컬 구현', pilot: '내부 기능', sends: '없음',
    tags: ['즉시 개발 가능', '보안·법률 검토'], demo: '홈의 광고 배너 → 매장 → 쿠폰 받기 → 사용 처리 순서로 누르면 매장·광고 관리(운영자 화면)의 가상 성과가 함께 바뀝니다.',
    note: '광고와 일반 추천을 명확히 구분해 표시해야 합니다(광고 표시 관련 검토).' },
  { id: 'A12', name: '사업자 구독·예약 결제', kind: 'ext', ext: '실제 결제 시 PG 연동 필요', unit: '결제 수수료 · 환불 · 정산 비용', formula: '실제 결제액 × 계약 수수료 + 건별 비용', fallback: '버튼을 누른 횟수만 기록', step: '07 / 09', status: '보류 · 승인 대기', pilot: '파일럿 이후', sends: '결제 정보 (PG사로 직접)',
    tags: ['외부 API 필요', '비용 발생 가능', '사용자 승인 필요', '보안·법률 검토'], demo: '매장의 예약·결제 버튼을 누르면 모의 요청 횟수만 기록합니다. 구독은 손익 계산기의 가정입니다.',
    note: '거래·예약 중개는 전자상거래·여행업 해당 여부를 출시 전에 검토합니다.' },
  { id: 'A13', name: 'AI 추천·요약·도우미', kind: 'ext', ext: '외부 LLM 사용 시 필요 (로컬 모델도 가능)', unit: '토큰 · 검색 · 연산량', fallback: '고정 응답 샘플', step: '09', status: '보류 · 설계만', pilot: '파일럿 이후', sends: '요약할 글 본문, 질문',
    tags: ['외부 API 필요', '비용 발생 가능', '사용자 승인 필요', '추가 검토 필요'], demo: '질문 상세의 「AI 요약」을 누르면 미리 적어 둔 고정 문장만 보여 줍니다.' },
  { id: 'A14', name: '외부 분석·오류 모니터링', kind: 'opt', ext: '선택', unit: '이벤트 · 세션 · 로그 양', fallback: '자체 DB 집계와 로컬 로그', step: '08 / 10', status: '보류 · 로컬 대체', pilot: '선택', sends: '이용 기록, 오류 로그',
    tags: ['추가 검토 필요', '외부 서비스 연동 검토', '비용 발생 가능'], demo: '주소창 옆 A14 또는 웹 공개와 유지 비용에서 확인할 수 있습니다.' },
  { id: 'A15', name: '정식 웹 호스팅·DB·백업', kind: 'ext', ext: '외부 서비스 이용 시 계정 연동 필요', unit: '월 서버 · DB · 저장량 · 트래픽', formula: '서버 + DB + 저장소 + 트래픽 + 백업 + 모니터링', fallback: '로컬 PC (localhost)', step: '11', status: '보류 · 승인 대기', pilot: '파일럿 전 필수', sends: '서비스 전체 데이터',
    tags: ['외부 서비스 연동 검토', '비용 발생 가능', '사용자 승인 필요'], demo: '지금은 서버 없이 정적 파일만 열어 보는 시안입니다.' },
  { id: 'A16', name: '도메인·TLS', kind: 'ext', ext: '도메인 구매 필요 (TLS 인증서는 무료 선택지 있음)', unit: '연 등록료 · 관리', fallback: 'localhost', step: '11', status: '보류 · 승인 대기', pilot: '파일럿 전 필수', sends: '등록자 정보',
    tags: ['비용 발생 가능', '사용자 승인 필요', '추가 검토 필요'], demo: '주소창이 localhost인 이유입니다. 명칭은 상표·도메인 검토도 필요합니다.' }
];
GL.cost = id => GL.COST.find(c => c.id === id);

/* ── 화면별 설계 메모 (내부 API는 ARCHITECTURE.md 기준, 공통 접두어 /api/v1 생략) ── */
GL.SCREENS = {
  city:   { title: '도시·지역 선택', step: '03', group: 'MVP', costs: ['A03', 'A04'], apis: ['GET /cities','GET /cities/{id}/areas','PUT /me/cities/{cityId}'] },
  login:  { title: '회원 가입·로그인', step: '03', group: 'MVP', costs: ['A06', 'A05', 'A07'], apis: ['POST /auth/signup','POST /auth/login','POST /auth/logout','POST /auth/recovery'] },
  home:   { title: '홈', step: '04', group: 'MVP', costs: ['A01', 'A02', 'A11', 'A10'], apis: ['GET /posts','GET /cities/{id}/areas','GET /places','GET /ads/slot (추가 제안)'] },
  post:   { title: '글 상세·답변', step: '04', group: 'MVP', costs: ['A02', 'A13', 'A08'], apis: ['GET /posts/{id}','POST /posts/{id}/comments','PUT /posts/{id}/accepted-answer','POST /translations','PUT /me/bookmarks/{postId}','POST /reports','PUT /me/blocks/{userId}'] },
  write:  { title: '질문·글 작성', step: '04', group: 'MVP', costs: ['A08'], apis: ['POST /posts'] },
  search: { title: '검색', step: '04', group: 'MVP', costs: [], apis: ['GET /posts (검색어·유형 필터)'] },
  saved:  { title: '저장함', step: '04', group: 'MVP', costs: [], apis: ['GET /me/bookmarks','DELETE /me/bookmarks/{postId}'] },
  me:     { title: '내 정보', step: '03', group: 'MVP', costs: ['A01', 'A10'], apis: ['GET /profiles/{id}','PATCH /me'] },
  noti:   { title: '알림', step: '04', group: 'MVP', costs: ['A10'], apis: ['GET /me/notifications (추가 제안)'] },
  local:  { title: '매장·모임 목록', step: '06', group: '1차 확장', costs: ['A04', 'A11'], apis: ['GET /places','GET /meetups (추가 제안)'] },
  store:  { title: '매장 상세·쿠폰', step: '06 / 07', group: '1차 확장', costs: ['A04', 'A11', 'A12'], apis: ['GET /places','POST /coupons (추가 제안)','POST /coupons/{id}/redemptions'] },
  meetup: { title: '모임 상세', step: '06', group: '1차 확장', costs: ['A09'], apis: ['POST /meetups/{id}/participants','DELETE /meetups/{id}/participants (추가 제안)'] },
  biz:    { title: '매장·광고 관리 (운영자)', step: '07', group: '1차 확장', costs: ['A11'], apis: ['POST /business/applications','POST /campaigns','GET /campaigns/{id}/stats (추가 제안)'] },
  admin:  { title: '운영자 검수', step: '04 / 08', group: '운영', costs: [], apis: ['GET /admin/reports','POST /admin/reports/{id}/actions'] },
  soon:   { title: '확장 예정 기능', step: '09', group: '2차 확장', costs: ['A12', 'A13', 'A09'], apis: ['(설계 단계 — 아직 없음)'] }
};

/* ── 개발 단계 (프롬프트 패키지 00~11 요약) ── */
GL.STEPS = [
  { id: '00', title: '사전 분석·개발 설계', group: 'mvp', goal: '분석만 합니다. 구현·설치·계정 연결·배포는 하지 않습니다.',
    scope: ['기획서 기능을 요구사항 ID로 나누고 MVP / 확장 / 승인 대기로 분류', '역할·화면·데이터 모델·권한·내부 API 설계', '기술 스택 후보 비교와 확정', '비용·외부 API·법률 검토 항목 정리'],
    out: 'PROJECT_GOAL · ROADMAP · ARCHITECTURE · SECURITY_POLICY · API_COST_REGISTER · 00_ANALYSIS_REPORT', done: '요구사항과 MVP 경계, 승인 목록, 스택 선택지를 보고하고 결정 대기', costs: [] },
  { id: '01', title: '프로젝트 기본 환경', group: 'mvp', goal: '승인된 스택으로 로컬에서만 도는 뼈대를 만듭니다.',
    scope: ['승인된 패키지만 설치하고 버전 고정', '기본 모델·마이그레이션·시드 구조', '기능 스위치 기본 OFF, Mock 어댑터, 로그 마스킹', '외부 CDN·폰트·지도 타일 자동 요청 없음'],
    out: '로컬 앱, DB 마이그레이션·시드, .env.example, README', done: '로컬 실행·빌드·테스트, 외부 호출 0건 검증', costs: [], gate: '패키지 설치 목록 승인' },
  { id: '02', title: 'UI/UX·디자인 시스템', group: 'mvp', goal: 'PC와 휴대폰에서 쓸 웹 화면을 가상 데이터로 구현합니다.',
    scope: ['여행 예약 사이트처럼 보이지 않게 피드와 질문 작성을 가장 앞에', '홈·도시 선택·피드·상세·작성·검색·저장·프로필·신고·관리자 화면', '공통 색·글자·간격·컴포넌트, 접근성과 긴 다국어 문자열', '지도·채팅·쿠폰·마켓은 비활성 UI로 구분'],
    out: '디자인 토큰, 공통 컴포넌트, 화면 목록', done: '대표 해상도·접근성 검수, 화면 흐름 확인', costs: [], note: '지금 보는 시안이 이 단계의 밑그림 역할을 합니다.' },
  { id: '03', title: '회원·프로필·지역', group: 'mvp', goal: '외부 인증 없이 로컬 테스트용 회원과 지역 기능을 만듭니다.',
    scope: ['가입·로그인·로그아웃, 세션, 안전한 비밀번호 해시', '게스트·회원·운영자 권한 검증, 사업자 계정은 확장안', '국가·도시·지역 선택, 관심 도시 저장 (GPS 요청 없음)', 'OAuth·SMS는 설계만, 메일은 로컬 수신함'],
    out: '회원·지역 모델, 내부 API, 권한 매트릭스', done: '비인가 접근 거절, 외부 메일·OAuth 0건', costs: ['A03', 'A05', 'A06', 'A07'] },
  { id: '04', title: '글로벌 커뮤니티', group: 'mvp', goal: '현지 질문 → 답변 → 저장 → 후기 흐름을 핵심 MVP로 완성합니다.',
    scope: ['도시별 피드, 질문·일반글, 답변·채택, 저장, 팔로우, 검색', '원문과 작성 언어 저장', '신고·차단, 운영자 숨김·복구·처리 이력 (초기 관리자 검수 필수)', '이미지는 로컬 저장만, 초기에는 텍스트 전용도 가능'],
    out: '커뮤니티 화면·내부 API·테스트·검수 도구', done: '게시글·답변 흐름, 타인 수정·삭제 거절, 신고·숨김 검증', costs: ['A08'] },
  { id: '05', title: '다국어·번역', group: 'mvp', goal: 'UI 다국어는 실제로 작동, 사용자 글 번역은 외부 호출 없는 Mock입니다.',
    scope: ['ko / en 기본, ja · zh-CN · zh-TW · th 확장 구조', '번역 인터페이스·Mock·캐시·원문 보기', '공급자 후보 비교 (연결·키 발급·호출 금지)', '월 문자량 산식과 앱 자체 상한 설계'],
    out: 'locale 리소스, 번역 인터페이스·Mock·캐시', done: '원문 보존·실패·캐시 테스트, 실제 번역 요청 0건', costs: ['A01', 'A02'] },
  { id: '06', title: '지역 정보·매장·모임', group: 'ext', goal: 'MVP 검증 뒤 확장 기능을 로컬에서 실험합니다.',
    scope: ['매장·장소·추천·태그를 가상 데이터로', '지도는 인터페이스만, 목록과 텍스트 주소로 대체', '공개 모임 생성·참가·취소·정원 제한·신고', '채팅·푸시 대신 로컬 알림과 댓글'],
    out: '지역·모임 모듈, 지도 어댑터 설계', done: '정원 제한·취소·차단·신고 검증', costs: ['A04', 'A09'] },
  { id: '07', title: '사업자·광고·쿠폰', group: 'ext', goal: '당근형 수익 모델을 돈이 오가지 않는 시뮬레이션으로 만듭니다.',
    scope: ['시안에서는 운영자가 매장·쿠폰·광고를 관리. 사업자 직접 신청은 기획서의 확장안', '언어·도시·카테고리 기반 광고 노출', '유효 클릭·쿠폰 발급·사용, 중복 과금 차단, 가상 예산 원장', '구독 플랜과 모의 매출 (실제 결제 금지)'],
    out: '사업자 화면, 가상 광고·쿠폰·원장, 성과 대시보드', done: '중복 차감·쿠폰 재사용·예산 초과 거절, 실제 과금 0원', costs: ['A11', 'A12'], note: '쿠폰 실험을 진행할 때 매장 등록과 사용 검증이 필요합니다. 시안의 등록 양식은 준비 중입니다.' },
  { id: '08', title: '관리자·운영', group: 'ext', goal: '최소 검수 기능을 운영 가능한 수준으로 넓힙니다.',
    scope: ['회원·사업자·게시글·신고·광고·모임 관리 화면', '신고 접수 → 검토 → 처리 → 이력, 감사 로그', '답변률·첫 답변 시간·재방문 등 지표 집계', '개인정보 내보내기·삭제, 보존기간 정책 초안'],
    out: '관리자 대시보드, 운영 정책 초안, 지표 사전', done: '권한별 테스트, 신고 흐름, 감사 로그 확인', costs: ['A14'] },
  { id: '09', title: '거래·예약·채팅·AI 설계', group: 'ext', goal: '확장 모듈은 설계와 제한된 로컬 Mock까지만 합니다.',
    scope: ['중고거래·예약 상태 모델 설계 (실제 송금·판매 금지)', '채팅 모델과 권한 설계', 'AI 인터페이스와 고정 응답 샘플', '기능별 비용·법률 검토 정리'],
    out: '09_FUTURE_MODULES_SPEC, 선택적 Mock', done: '외부 호출 없는 설계 검토 완료', costs: ['A09', 'A10', 'A12', 'A13'] },
  { id: '10', title: '통합 테스트·보안 검수', group: 'mvp', goal: '공개 배포 없이 MVP와 승인된 확장 기능을 검증합니다.',
    scope: ['회원 → 도시 → 질문 → 답변 → 번역 Mock → 저장 → 신고 → 검수 흐름', 'XSS·CSRF·IDOR·업로드·세션·속도 제한 점검', '모바일·다국어·접근성, 백업·복원', '네트워크 기록으로 외부 호출 0건 확인'],
    out: 'QA_REPORT · SECURITY_REVIEW · RELEASE_CHECKLIST', done: '실제 테스트 결과와 출시 차단 항목 보고', costs: ['A14'] },
  { id: '11', title: '외부 API·정식 배포 승인', group: 'gate', goal: '실행이 아니라 승인용 계획서를 씁니다. 승인 없이는 어떤 연동도 하지 않습니다.',
    scope: ['공급자별 요금·무료 한도·초과 과금·데이터 전송 조사 (공개 문서만)', '번역 → 인증·메일 → 호스팅·DB → 지도 → PG·AI·푸시 순서로 검토', '서비스별 월 예상 비용·최대 지출·앱 자체 차단 한도', '개발·스테이징·운영 분리, 백업, 장애 대응 계획'],
    out: 'EXTERNAL_API_APPROVAL · DEPLOYMENT_PLAN', done: '서비스별 승인 요청서만 제출, 계정·키·결제·배포 변경 0건', costs: ['A02', 'A06', 'A15', 'A16', 'A04', 'A05'] }
];

/* 기획서의 90일 로드맵과 단계·승인 맞춰 보기 (연결은 제안) */
GL.ROADMAP = [
  { when: '1~2주', plan: '외국인·현지인 인터뷰, 경쟁 서비스 비교, 운영 정책 설계', goal: '인터뷰 30명, 사업자 10곳', steps: ['00'], costs: [], money: '인터뷰 준비와 검토 인력 비용' },
  { when: '3~6주', plan: '웹 MVP, 초기 게시글·답변 확보, 기여자 모집', goal: '기여자 30명, 콘텐츠 100건', steps: ['01', '02', '03', '04', '05', '10'], costs: [], money: '개발·검수 인건비와 모집 비용 확인. 외부 서비스 연결은 별도 승인' },
  { when: '7~10주', plan: '서울 단일 상권 파일럿, SNS·숙박 제휴 유입, 매장 무료 등록', goal: '활성 사용자 500명, 매장 30곳', steps: ['07', '08', '11'], costs: ['A02', 'A06', 'A15', 'A16'], money: '호스팅·번역·메일 요금과 운영 인력 확인' },
  { when: '11~12주', plan: '쿠폰·성과형 광고 실험, 수익·운영비 분석', goal: '유료 사업자 5곳, 재집행 의향 확인', steps: ['07'], costs: ['A11', 'A12'], money: '쿠폰은 내부 기능. 실제로 돈을 받으면 결제 승인 필요' }
];

/* 손익 시뮬레이터 기본값 — 기획서 05장의 가설 그대로 */
GL.CALC0 = { mau: 20000, visits: 10, ads: 2, ctr: 3, cpc: 300, redeem: 1000, cpa: 2000, subs: 40, fee: 39000, opex: 15000000,
  items: 12000, chars: 180, langs: 2, cache: 30, price: 30000 };
