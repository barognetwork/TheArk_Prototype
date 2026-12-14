/* GLOBAL LOCAL 시안 — 가상 서비스 데이터
   모든 이름·매장·글은 지어낸 것이다. 외부로 나가는 요청은 아래 시안용 사진뿐이다. */
window.GL = window.GL || {};

GL.LANG = { ko: '한국어', en: 'English', ja: '日本語', 'zh-CN': '简体中文', th: 'ไทย' };

/* ── 가상 서비스 데이터 ── */
GL.CITIES = [
  { id: 'seoul', name: { ko: '서울', en: 'Seoul' }, open: true, areas: [
    { id: 'yeonnam', name: { ko: '홍대·연남', en: 'Hongdae · Yeonnam' } },
    { id: 'seongsu', name: { ko: '성수', en: 'Seongsu' } },
    { id: 'myeongdong', name: { ko: '명동·을지로', en: 'Myeongdong · Euljiro' } },
    { id: 'itaewon', name: { ko: '이태원·한남', en: 'Itaewon · Hannam' } } ] },
  { id: 'busan', name: { ko: '부산', en: 'Busan' }, open: false },
  { id: 'tokyo', name: { ko: '도쿄', en: 'Tokyo' }, open: false },
  { id: 'bangkok', name: { ko: '방콕', en: 'Bangkok' }, open: false }
];

/* ── 시안용 사진 ──
   Unsplash 무료 사진을 주소로 불러온다(파일로 저장하지 않음). [사진 번호, 찍은 사람]
   자리: hero = 홈 검색 영역, area = 동네 카드, city = 준비 중 도시, post = 글 카드, cat = 글 분류 기본, store = 매장 카드 */
GL.PHOTO_BASE = 'https://images.unsplash.com/photo-';
GL.PHOTOS = {
  hero: ['1703825864792-5880081beaaf', 'Elliot Gouy'],
  'area:yeonnam': ['1699962747889-ad55dcf89ac4', 'Rebecca Clarke'],
  'area:seongsu': ['1746234931520-dafe2842b8f3', 'lee seunghyub'],
  'area:myeongdong': ['1538670178144-b8db27bad945', 'Cait Ellis'],
  'area:itaewon': ['1605656761288-05f68742b776', 'KIBOCK DO'],
  'city:busan': ['1723707303970-9e8e73721dd0', 'YMA'],
  'city:tokyo': ['1778512828600-4a6540a1a115', 'Simone Mascellari'],
  'city:bangkok': ['1656299435456-41f88298b11c', 'Mentozs Sys'],
  'post:p1': ['1495150434753-f8ceb319e9dc', 'Markus Krisetya'],
  'post:p2': ['1761303506087-9788d0a98e87', 'Cecelia Chang'],
  'post:p3': ['1784897390386-ed76ed8f79d6', 'Dhiemas Afif Febriyan'],
  'post:p7': ['1662510139857-5f48a756b63b', 'kyoungil kim'],
  'post:p4': ['1689527612745-a90ea8805008', 'Soyoung HAN'],
  'post:p5': ['1775380900537-51cbb8ea9888', 'T (@tanyabarrow)'],
  'post:p6': ['1710880694444-970aaf7e7f97', 'Melody Zimmerman'],
  'store:s1': ['1572268152063-4a744292db1b', 'Kim Deachul'],
  'store:s2': ['1643250048998-7ffa83ae2c63', 'QingYu'],
  'store:s3': ['1604335398980-ededcadcc37d', 'Oli Woodman']
};
Object.assign(GL.PHOTOS, { 'cat:transport': GL.PHOTOS['post:p1'], 'cat:food': GL.PHOTOS['post:p2'], 'cat:life': GL.PHOTOS['post:p7'], 'cat:shopping': GL.PHOTOS['post:p4'], 'cat:meet': GL.PHOTOS['post:p6'] });

GL.CATS = [
  { id: 'all', ko: '전체', en: 'All' }, { id: 'q', ko: '질문만', en: 'Questions' }, { id: 'food', ko: '맛집', en: 'Food' },
  { id: 'transport', ko: '교통', en: 'Transit' }, { id: 'life', ko: '생활', en: 'Daily life' }, { id: 'shopping', ko: '쇼핑', en: 'Shopping' }, { id: 'meet', ko: '모임', en: 'Meetups' }
];

GL.DB = {
  users: {
    me:      { name: '지원', type: 'local' },
    bizme:   { name: '연남국수 사장님', type: 'biz' },
    adminme: { name: '운영자', type: 'admin' },
    u1: { name: 'Liam', type: 'traveler' }, u2: { name: 'さくら', type: 'traveler' }, u3: { name: '민재', type: 'local' },
    u4: { name: '小雨', type: 'traveler' }, u5: { name: 'Ploy', type: 'resident' }, u6: { name: 'Amara', type: 'resident' }, u7: { name: '하린', type: 'local' }
  },
  posts: [
    { id: 'p1', type: 'q', cat: 'transport', area: 'yeonnam', author: 'u1', lang: 'en', mins: 12, saves: 4,
      title: { orig: 'Late-night way back to Yeonnam from the airport?', ko: '밤늦게 공항에서 연남으로 돌아가는 방법이 있을까요?' },
      body: { orig: 'My flight lands around midnight. I have one big suitcase. What do people here usually do at that hour?', ko: '비행기가 자정쯤 도착해요. 큰 캐리어가 하나 있습니다. 이 시간에는 여기 분들이 보통 어떻게 이동하나요?' },
      answers: [
        { id: 'a1', author: 'u3', lang: 'ko', mins: 8, accepted: true, text: { orig: '심야 공항버스를 타고 근처에서 내린 뒤 택시로 갈아타는 분들이 많아요. 짐이 크면 정류장에서 바로 호출하는 게 편했어요.', en: 'Many people take the late-night airport bus, get off nearby and switch to a taxi. With a big suitcase, calling one right at the stop was easiest for me.' } },
        { id: 'a2', author: 'u6', lang: 'en', mins: 5, text: { orig: 'I did the same last month. Keep some cash just in case, and screenshot your address in Korean.', ko: '저도 지난달에 그렇게 했어요. 혹시 모르니 현금을 조금 챙기고, 주소를 한국어로 캡처해 두세요.' } }
      ] },
    { id: 'p2', type: 'q', cat: 'food', area: 'yeonnam', author: 'u2', lang: 'ja', mins: 47, saves: 11,
      title: { orig: '一人でも入りやすい韓国料理のお店はありますか？', ko: '혼자서도 들어가기 편한 한식집이 있을까요?', en: 'Any Korean restaurants that are easy to visit alone?' },
      body: { orig: '初めてのソウル旅行です。一人前から注文できて、カウンター席があるお店を探しています。', ko: '서울 여행은 처음이에요. 1인분부터 주문할 수 있고 카운터석이 있는 곳을 찾고 있습니다.', en: 'It is my first trip to Seoul. I am looking for a place where I can order a single portion and sit at a counter.' },
      answers: [
        { id: 'a3', author: 'u7', lang: 'ko', mins: 30, text: { orig: '골목 안쪽 국숫집들은 1인 손님이 많아서 부담 없어요. 점심 피크만 피하면 바로 앉을 수 있습니다.', en: 'The noodle shops in the back alleys get lots of solo diners, so no pressure at all. Avoid the lunch rush and you can sit right away.' } },
        { id: 'a4', author: 'u5', lang: 'th', mins: 22, text: { orig: 'ฉันไปคนเดียวบ่อยค่ะ ร้านที่มีตู้กดสั่งอาหารจะง่ายที่สุด ไม่ต้องพูดเยอะ', ko: '저는 혼자 자주 가요. 키오스크로 주문하는 가게가 제일 쉬워요. 말을 많이 안 해도 됩니다.', en: 'I often go alone. Places with an ordering kiosk are the easiest — you barely need to talk.' } }
      ] },
    { id: 'p3', type: 'post', cat: 'life', area: 'yeonnam', author: 'u7', lang: 'ko', mins: 95, saves: 6,
      title: { orig: '주말 골목 플리마켓 다녀왔어요', en: 'Went to the weekend alley flea market' },
      body: { orig: '수공예품이랑 중고 책이 많았고, 외국인 손님도 꽤 보였어요. 다음에는 같이 구경 가실 분 있으면 모임으로 열어 볼게요.', en: 'Lots of handmade goods and used books, and quite a few visitors from abroad. If anyone wants to go together next time, I will open a meetup.' },
      answers: [ { id: 'a5', author: 'u1', lang: 'en', mins: 60, text: { orig: 'Sounds great — is it every weekend?', ko: '좋네요. 매주 주말에 열리나요?' } } ] },
    { id: 'p7', type: 'q', cat: 'life', area: 'yeonnam', author: 'me', lang: 'ko', mins: 130, saves: 1,
      title: { orig: '외국인 친구와 걷기 좋은 동네 산책 코스가 있을까요?', en: 'Any good neighborhood walks to take a friend from abroad?' },
      body: { orig: '다음 주에 친구가 놀러 와요. 너무 붐비지 않고 한 시간쯤 걸을 수 있는 길이면 좋겠습니다.', en: 'A friend is visiting next week. Somewhere not too crowded, about an hour on foot, would be ideal.' },
      answers: [ { id: 'a7', author: 'u6', lang: 'en', mins: 90, text: { orig: 'The path along the old rail line is lovely in the late afternoon. Start from the station side and walk toward the quieter end.', ko: '옛 철길을 따라 난 길이 늦은 오후에 참 좋아요. 역 쪽에서 시작해서 조용한 끝 쪽으로 걸어 보세요.' } } ] },
    { id: 'p4', type: 'q', cat: 'shopping', area: 'yeonnam', author: 'u4', lang: 'zh-CN', mins: 180, saves: 3,
      title: { orig: '哪里可以买到适合带回去的小礼物？', ko: '선물로 가져가기 좋은 작은 기념품은 어디서 살 수 있나요?', en: 'Where can I buy small gifts to take home?' },
      body: { orig: '想找一些不太贵、有本地特色的小东西，送给同事。', ko: '너무 비싸지 않고 이 지역 느낌이 나는 작은 물건을 찾고 있어요. 동료들에게 줄 거예요.', en: 'Looking for small, not-too-expensive things with local character, for my coworkers.' },
      answers: [] },
    { id: 'p5', type: 'q', cat: 'life', area: 'yeonnam', author: 'u5', lang: 'th', mins: 320, saves: 2,
      title: { orig: 'มีร้านซักผ้าหยอดเหรียญแถวนี้ไหมคะ', ko: '이 근처에 코인 세탁소가 있나요?', en: 'Is there a coin laundry around here?' },
      body: { orig: 'ย้ายมาอยู่ใหม่ค่ะ เครื่องซักผ้าที่ห้องยังไม่มา', ko: '이사 온 지 얼마 안 됐어요. 방에 세탁기가 아직 안 들어왔습니다.', en: 'I just moved in and the washing machine has not arrived yet.' },
      answers: [ { id: 'a6', author: 'u3', lang: 'ko', mins: 200, text: { orig: '큰길 쪽에 24시간 하는 곳이 몇 군데 있어요. 세제는 자판기에서 살 수 있습니다.', en: 'There are a few 24-hour ones along the main road. You can buy detergent from the vending machine.' } } ] },
    { id: 'p6', type: 'post', cat: 'meet', area: 'seongsu', author: 'u6', lang: 'en', mins: 400, saves: 9,
      title: { orig: 'Language exchange this Saturday — who is in?', ko: '이번 토요일 언어 교환, 같이 하실 분?' },
      body: { orig: 'Casual coffee, half Korean and half English. Beginners welcome.', ko: '편하게 커피 마시면서 한국어 반, 영어 반으로 해요. 초보도 환영합니다.' },
      answers: [] }
  ],
  stores: [
    { id: 's1', name: { ko: '연남국수', en: 'Yeonnam Noodle' }, tags: { ko: ['한식', '1인 식사', '영어 메뉴'], en: ['Korean', 'Solo-friendly', 'English menu'] },
      intro: { ko: '혼자 와도 편한 카운터석 국숫집. 메뉴판에 영어·일본어 설명이 있습니다.', en: 'A counter-seat noodle shop that is easy to visit alone. The menu has English and Japanese notes.' },
      addr: { ko: '서울 마포구 (가상 주소)', en: 'Mapo-gu, Seoul (sample address)' }, coupon: { ko: '첫 방문 음료 1잔', en: 'One free drink on first visit' } },
    { id: 's2', name: { ko: '골목 책방', en: 'Alley Books' }, tags: { ko: ['서점', '기념품'], en: ['Bookshop', 'Souvenirs'] },
      intro: { ko: '독립 출판물과 동네 엽서를 파는 작은 책방.', en: 'A small shop with indie books and neighborhood postcards.' },
      addr: { ko: '서울 마포구 (가상 주소)', en: 'Mapo-gu, Seoul (sample address)' } },
    { id: 's3', name: { ko: '동네 세탁방', en: 'Dongne Laundry' }, tags: { ko: ['생활', '24시간'], en: ['Daily life', '24h'] },
      intro: { ko: '무인 세탁방. 안내문이 4개 언어로 붙어 있습니다.', en: 'Self-service laundry with instructions posted in four languages.' },
      addr: { ko: '서울 마포구 (가상 주소)', en: 'Mapo-gu, Seoul (sample address)' } }
  ],
  meetups: [
    { id: 'm1', title: { ko: '토요일 언어 교환 커피', en: 'Saturday language exchange coffee' }, when: { ko: '토요일 오후 3시', en: 'Sat 3:00 PM' }, place: { ko: '역 근처 카페 (공개 장소)', en: 'Café near the station (public place)' }, cap: 8, n: 6, host: 'u6' },
    { id: 'm2', title: { ko: '골목 플리마켓 같이 구경', en: 'Alley flea market walk' }, when: { ko: '일요일 오전 11시', en: 'Sun 11:00 AM' }, place: { ko: '공원 입구 (공개 장소)', en: 'Park entrance (public place)' }, cap: 6, n: 6, host: 'u7' },
    { id: 'm3', title: { ko: '혼밥 탈출 저녁 모임', en: 'No-more-solo dinner' }, when: { ko: '금요일 저녁 7시', en: 'Fri 7:00 PM' }, place: { ko: '큰길 식당가 (공개 장소)', en: 'Main-street restaurants (public place)' }, cap: 5, n: 2, host: 'u3' }
  ],
  notis: [
    { ko: '민재 님이 내 질문에 답변했어요', en: 'Minjae answered your question', mins: 8 },
    { ko: '저장한 글에 새 답변이 달렸어요', en: 'New answer on a post you saved', mins: 30 },
    { ko: '홍대·연남에 새 모임이 열렸어요', en: 'A new meetup opened in Hongdae · Yeonnam', mins: 240 }
  ],
  reports: [
    { id: 'r1', kind: 'answer', pid: 'p3', aid: 'a5', reason: '스팸·광고', by: 'u7', status: 'open' },
    { id: 'r2', kind: 'post', pid: 'p6', reason: '개인정보 노출', by: 'u3', status: 'open' }
  ]
};
