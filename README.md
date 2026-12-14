# 디아크 화면 시안 (와이어프레임)

디아크(GLOBAL LOCAL · 국경 없는 동네)의 화면과 흐름을 실제 구축 전에 눌러 보기 위한 시안입니다. 서버와 DB가 없고, 모든 데이터는 지어낸 가상 데이터입니다.

지금은 **와이어프레임 단계**입니다. 강조색을 아직 정하지 않아 화면은 흰색·회색·검정으로만 그렸습니다. 사진이 들어갈 자리에는 Unsplash의 무료 여행 사진을 시안용으로 넣었고, 사진이 뜨지 않으면 X 표시가 있는 회색 상자가 보입니다.

## 여는 방법

| 보고 싶은 것 | 여는 파일 |
|---|---|
| 실제로 보이는 화면 | `index.html` |
| 웹 화면 + 설계 메모 | `prototype/web.html` |
| 앱 화면 + 설계 메모 | `prototype/app.html` |

웹 배치의 머리말은 한 줄입니다(로고 · 검색 · 앱 · 매장·쿠폰 · 모임 · 지금 동네 · 언어 · 저장함 · 알림 · 로그인). **앱**을 누르면 지금 보던 페이지가 휴대폰 틀 안에 앱 배치로 뜹니다.

매장·쿠폰·광고는 운영팀이 「매장·광고 관리」 화면에서 직접 등록하는 것으로 잡았습니다. 상인(사업자) 로그인은 두지 않고, 계정은 게스트·회원·운영자 세 가지입니다. 설계 문서(TheArk_Platform)에는 아직 사업자 계정과 사업자 구독이 남아 있어, 그쪽을 정리하기 전까지 「개발 단계」와 「비용·수익」 보기에는 예전 내용이 보입니다.

설치할 것이 없습니다. 외부로 나가는 요청은 시안용 사진(`images.unsplash.com`)뿐입니다. `index.html`은 창이 넓으면(900px 이상) 웹 배치로, 좁으면 앱 배치로 보입니다.

눌러서 바꾼 내용(로그인, 쓴 글, 받은 쿠폰 등)은 페이지를 옮겨도 이어지도록 그 브라우저 탭 안에만 저장됩니다. 탭을 닫거나 화면 아래의 「처음 상태로 되돌리기」를 누르면 처음으로 돌아갑니다.

## 폴더 구조

```
index.html              실제 화면 — 홈
pages/                  실제 화면 — 나머지 페이지
  post.html             글 상세·답변·번역 (?id=글 번호)
  write.html            글쓰기
  search.html           검색
  saved.html            저장함
  city.html             도시·지역 선택
  login.html            가입·로그인
  me.html               내 정보
  notifications.html    알림
  local.html            매장·모임 목록
  store.html            매장 상세·쿠폰 (?id=매장 번호)
  meetup.html           모임 상세 (?id=모임 번호)
  business.html         매장·광고 관리 (운영자 전용)
  admin.html            운영자 검수
  coming-soon.html      확장 예정 기능
assets/
  css/site.css          실제 화면의 글자·간격·배치 (색은 회색만)
  js/site.js            실제 화면의 구성과 버튼 동작
  js/data/service.js    가상 글·매장·모임, 도시·지역, 시안용 사진 목록
  js/data/design.js     API·비용 항목, 화면별 내부 API, 개발 단계
prototype/              설계 메모가 붙은 보기 (프로토타입 뷰어)
  web.html              웹 화면을 브라우저 창 틀에 띄움
  app.html              앱 화면을 휴대폰 틀에 띄움
  assets/viewer.css     뷰어 스타일
  assets/viewer.js      조작판, 설계 메모, 개발 단계·비용 계산기
```

## 프로토타입 뷰어에서 볼 수 있는 것

| 보기 | 내용 |
|---|---|
| 웹 화면 · 앱 화면 | 실제 화면을 틀 안에 띄우고, 보는 사람(게스트·회원·운영자)과 언어를 바꿔 볼 수 있습니다 |
| 개발 단계 | STEP 00~11에서 하는 일, 결과물, 끝나는 조건, 단계별 API·비용 항목 |
| 비용·수익 | 기획서 가설에서 시작하는 월 손익 시뮬레이터와 번역 비용 어림 계산기 |

뷰어 안에서는 화면에 `A02` 같은 표식이 보입니다. 누르면 그 기능에 필요한 외부 API, 비용 단위, 지금의 대체 방식이 오른쪽에 나옵니다. 번역·소셜 로그인·지도 같은 기능을 누르면 가짜 동작이 시연되고, 연동돼 있었다면 발생했을 사용량이 기록됩니다. 표식은 `index.html`을 직접 열었을 때는 보이지 않습니다.

## 저장소 관계

| 저장소 | 용도 |
|---|---|
| TheArk_Prototype (여기) | 눌러 보는 시안. 화면과 흐름을 먼저 확인하는 곳 |
| TheArk_Platform | 실제 운영용. 설계 문서가 있고, 구축을 시작하면 실제 코드가 들어갈 곳 |

설계 문서가 기준이고 시안은 그것을 따라갑니다. 설계에서 API 경로, 비용 항목, 단계가 바뀌면 `assets/js/data/design.js`의 해당 항목을 함께 고칩니다.

## 고칠 때 볼 파일

| 바꾸려는 것 | 파일 |
|---|---|
| 가상 글·매장·모임, 도시·지역 | `assets/js/data/service.js` |
| 시안용 사진 바꾸기 | `assets/js/data/service.js`의 `GL.PHOTOS` (사진 번호와 찍은 사람) |
| API·비용 항목 설명 (A01~A16), 화면별 내부 API, 개발 단계 | `assets/js/data/design.js` |
| 화면 구성과 버튼 동작 | `assets/js/site.js` |
| 글자·간격, 웹·앱 배치 | `assets/css/site.css` |
| 강조색을 정한 뒤 넣을 자리 | `assets/css/site.css` 맨 위의 `--green`, `--persim`, `--sky` (지금은 모두 회색) |
| 새 페이지 추가 | `pages/`에 파일을 만들고 `site.js`의 화면 목록(`SC`)에 같은 이름으로 추가 |
| 조작판, 설계 메모, 계산기 | `prototype/assets/viewer.js` |

각 페이지는 CSS·JS를 `site.js?v=날짜시각`처럼 버전 번호를 붙여 불러옵니다. CSS나 JS를 고쳐서 올릴 때는 모든 HTML의 이 번호를 새 값으로 바꿔야, 보는 사람의 브라우저가 예전 파일을 다시 쓰지 않습니다.

고친 뒤에는 `index.html`과 `prototype/web.html`을 새로고침해 눌러 보고, 브라우저 개발자 도구의 네트워크 탭에서 사진(`images.unsplash.com`) 말고 다른 외부 요청이 없는지 확인합니다.

## 시안용 사진

사진은 모두 [Unsplash](https://unsplash.com)의 무료 사진이며, 파일로 저장하지 않고 주소로 불러옵니다. 실제 서비스에 쓸 사진이 정해지면 바꿉니다.

| 자리 | 찍은 사람 |
|---|---|
| 홈 검색 영역 | Elliot Gouy (@gouyelliot) |
| 홍대·연남 | Rebecca Clarke (@rebeccaclarke) |
| 성수 | lee seunghyub (@sobalc) |
| 명동·을지로 | Cait Ellis (@caitellis) |
| 이태원·한남 | KIBOCK DO (@domain) |
| 부산 | YMA (@anhsy) |
| 도쿄 | Simone Mascellari (@simonardo) |
| 방콕 | Mentozs Sys (@mentozs) |
| 글 — 공항버스 | Markus Krisetya (@krisetya) |
| 글 — 한식당 | Cecelia Chang (@ceceliaccc) |
| 글 — 플리마켓 | Dhiemas Afif Febriyan (@afebriyan) |
| 글 — 산책 코스 | kyoungil kim (@saintpapa) |
| 글 — 기념품 | Soyoung HAN (@soflightsto) |
| 글 — 세탁소 | T (@tanyabarrow) |
| 글 — 모임 | Melody Zimmerman (@prairiepilgrim) |
| 매장 — 국수 | Kim Deachul (@wiaone72) |
| 매장 — 책방 | QingYu (@kukaka) |
| 매장 — 세탁방 | Oli Woodman (@braintax) |

## 알아 둘 점

- 홈 화면의 구성은 여행 플랫폼 홈의 일반적인 틀(큰 검색 영역, 분류, 배너, 카드 줄)을 참고했고, 글꼴·문구는 따로 만든 것입니다.
- 프로토타입 뷰어의 어두운 바탕과 노랑·민트 표식은 설계 메모용 도구 색이라 그대로 두었습니다. 서비스 디자인의 색이 아닙니다.
- 상단 로고는 「디아크」입니다. 페이지 제목과 본문 일부에는 아직 GLOBAL LOCAL 이름이 남아 있습니다.
- 표식의 A01~A16과 내부 API 이름은 실제 운영 저장소(TheArk_Platform)의 `API_COST_REGISTER.md`, `ARCHITECTURE.md`를 따릅니다.
- 손익 숫자는 기획서의 가설이고, 번역 단가는 확인하지 않은 임의 값입니다.
- 실제 구축 코드가 아닙니다. 구축 때는 화면 설계의 기준으로만 씁니다.
- 검색 엔진에 잡히지 않도록 모든 페이지에 `noindex`를 넣었습니다.
