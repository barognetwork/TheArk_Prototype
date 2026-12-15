/* GLOBAL LOCAL 시안 — 실제 화면 (웹·앱 공용)
   서비스 서버·DB 없이 시안용 사진만 외부에서 불러온다. 상태는 이 브라우저 탭 안(sessionStorage)에만 남는다.
   화면 폭이 넓으면 웹 배치, 좁으면 앱 배치로 보인다. */
(function () {
  'use strict';
  const GL = window.GL, DB = GL.DB;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ── 지금 페이지와 주소 ── */
  const PAGE = document.body.dataset.page || 'home', ROOT = document.body.dataset.root || '';
  const CUR = { name: PAGE, id: new URLSearchParams(location.search).get('id') };
  const EMBED = window.parent !== window; /* 프로토타입 뷰어(prototype/web.html, app.html) 안에서 열렸는지 */
  const APPVIEW = EMBED && window.name === 'gl-app'; /* 웹 화면의 「앱」 미리보기 틀 안에서 열렸는지 */
  if (APPVIEW) document.documentElement.classList.add('in-app');
  const FILE = { noti: 'notifications', biz: 'business', soon: 'coming-soon' };
  const href = (name, id) => ROOT + (name === 'home' ? 'index.html' : 'pages/' + (FILE[name] || name) + '.html') + (id ? '?id=' + encodeURIComponent(id) : '');

  const S = GL.S = {
    role: 'member', lang: 'ko', marks: true,
    city: 'seoul', area: 'yeonnam', cat: 'all', q: '', wide: false, localTab: 'stores',
    sheet: null, sel: null, flash: null,
    saved: new Set(['p2']), tr: {}, trCache: new Set(), pending: new Set(), ai: new Set(), blocked: new Set(), joined: new Set(),
    coupons: {}, log: [], usage: {}, audit: [], push: false, adClicked: false,
    draft: { type: 'q', cat: 'life', title: '', body: '', img: 0 }, ans: '', signup: { email: '', type: 'traveler' },
    biz: { imp: 0, clicks: 0, issued: 0, redeemed: 0, budget: 100000 }, seq: 100
  };

  /* ── 페이지를 옮겨도 이어지도록 탭 안에 저장 ── */
  const KEY = 'gl.state.v1', SETS = ['saved', 'trCache', 'ai', 'blocked', 'joined'];
  let guidePoint = null;
  function save(nextSelection = null) {
    try {
      const o = Object.assign({}, S); SETS.forEach(k => { o[k] = Array.from(S[k]); }); delete o.pending; delete o.sheet;
      // 이전 화면에서 열었던 비용 설명은 다음 화면의 첫 안내를 가리지 않게 한다.
      o.sel = nextSelection;
      sessionStorage.setItem(KEY, JSON.stringify({ S: o, point: nextSelection ? guidePoint : null, DB: { users: DB.users, posts: DB.posts, meetups: DB.meetups, reports: DB.reports } }));
    } catch (e) { /* 저장소를 쓸 수 없으면 이 페이지 안에서만 유지 */ }
  }
  function load() {
    try {
      const raw = sessionStorage.getItem(KEY); if (!raw) return;
      const o = JSON.parse(raw); SETS.forEach(k => { o.S[k] = new Set(o.S[k]); });
      Object.assign(S, o.S); Object.assign(DB, o.DB); S.pending = new Set(); S.sheet = null;
      guidePoint = o.point || null;
      if (!['guest', 'member', 'admin'].includes(S.role)) S.role = 'member';
    } catch (e) { /* 읽지 못하면 처음 상태로 시작 */ }
  }
  load();
  let NAV = null, REPLACE = false, HALT = false, entering = true;

  const L = (ko, en) => (S.lang === 'ko' ? ko : en);
  const P = o => (o ? (o[S.lang] || o.ko || o.orig) : '');
  GL.esc = esc; GL.L = L;
  const webGuide = !EMBED || window.name === 'gl-web';
  const chat = webGuide ? GL.initGuideChat(S, save) : null;

  /* ── 작은 부품 ── */
  const IC = {
    phone: '<rect x="7" y="3" width="10" height="18" rx="2.2"/><path d="M10.5 17.5h3"/>',
    home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    shop: '<path d="M4 9.5 5.5 4h13L20 9.5"/><path d="M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0"/><path d="M5.5 12.5V20h13v-7.5"/>',
    user: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1-4 4-5.5 7.5-5.5s6.5 1.5 7.5 5.5"/>',
    bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/>',
    back: '<path d="M14.5 5 8 12l6.5 7"/>',
    mark: '<path d="M6.5 4h11v16.5l-5.5-4-5.5 4z"/>',
    more: '<circle cx="5.5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18.5" cy="12" r="1.2"/>',
    pin: '<path d="M12 21s6.5-6 6.5-11a6.5 6.5 0 0 0-13 0c0 5 6.5 11 6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    down: '<path d="m6 9.5 6 6 6-6"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c3 3 3 14 0 17M12 3.5c-3 3-3 14 0 17"/>',
    chat: '<path d="M4.5 5.5h15V16h-8L7 19.5V16H4.5z"/>',
    img: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="m4.5 16 4.5-4.5 4 4 2.5-2.5 4 4"/><circle cx="15.5" cy="9.5" r="1.3"/>',
    lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
    flag: '<path d="M6 20.5V4.5h11l-2 4 2 4H6"/>',
    spark: '<path d="M12 4v5M12 15v5M4 12h5M15 12h5M7 7l2.5 2.5M14.5 14.5 17 17M17 7l-2.5 2.5M9.5 14.5 7 17"/>',
    right: '<path d="m9.5 5 6.5 7-6.5 7"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    ask: '<circle cx="12" cy="12" r="8.5"/><path d="M9.5 9.5a2.6 2.6 0 1 1 3.6 2.4c-.8.4-1.1.9-1.1 1.8"/><path d="M12 16.8v.2"/>',
    bowl: '<path d="M3.5 11.5h17a8.5 8.5 0 0 1-17 0z"/><path d="M8 20h8M9 8c0-1.5 1.5-1.5 1.5-3M13.5 8c0-1.5 1.5-1.5 1.5-3"/>',
    bus: '<rect x="5" y="4" width="14" height="13" rx="2.5"/><path d="M5 11.5h14M8 17v2.5M16 17v2.5"/><path d="M8.5 14.3v.2M15.5 14.3v.2"/>',
    life: '<path d="M4 11 12 4.5 20 11"/><path d="M6 9.5V19.5h12V9.5"/><path d="M10 19.5v-5h4v5"/>',
    bag: '<path d="M5.5 8.5h13l-1 11.5h-11z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/>',
    people: '<circle cx="9" cy="9" r="3.2"/><path d="M3 19.5c.6-3.4 3-4.8 6-4.8s5.4 1.4 6 4.8"/><path d="M15.5 6.2a3 3 0 0 1 0 5.6M17.5 14.9c1.9.5 3.1 1.9 3.5 4.6"/>',
    ticket: '<path d="M4 7.5h16v3a1.8 1.8 0 0 0 0 3.6v3H4v-3a1.8 1.8 0 0 0 0-3.6z"/><path d="M14 8v8.5" stroke-dasharray="1.5 2.5"/>'
  };
  const ic = (n, c) => `<svg class="ic${c ? ' ' + c : ''}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
  GL.ic = ic;

  const user = id => DB.users[id];
  const meId = () => ({ member: 'me', admin: 'adminme' }[S.role] || null);
  const types = () => ({ traveler: L('여행객', 'Traveler'), resident: L('거주 외국인', 'Resident'), local: L('현지 주민', 'Local'), biz: L('사업자', 'Business'), admin: L('운영자', 'Moderator') });
  const badge = t => `<span class="bdg bdg-${t}">${types()[t]}</span>`;
  const avatar = (u, lg) => `<span class="av av-${u.type}${lg ? ' av-lg' : ''}" aria-hidden="true">${esc(Array.from(u.name)[0])}</span>`;
  const ago = m => m < 60 ? L(`${m}분 전`, `${m}m ago`) : m < 1440 ? L(`${Math.floor(m / 60)}시간 전`, `${Math.floor(m / 60)}h ago`) : L(`${Math.floor(m / 1440)}일 전`, `${Math.floor(m / 1440)}d ago`);
  const mk = id => `<button type="button" class="mk k-${GL.cost(id).kind}${S.sel === id ? ' on' : ''}" data-act="cost" data-id="${id}" title="${esc(GL.cost(id).name)} — 눌러서 설계 메모 보기">${id}</button>`;
  GL.mk = mk;
  const city = () => GL.CITIES.find(c => c.id === S.city);
  const area = () => city().areas.find(a => a.id === S.area);
  const post = id => DB.posts.find(p => p.id === id);
  const len = s => Array.from(s || '').length;

  function detect(text) {
    if (/[぀-ヿ]/.test(text)) return 'ja';
    if (/[가-힣]/.test(text)) return 'ko';
    if (/[฀-๿]/.test(text)) return 'th';
    if (/[一-鿿]/.test(text)) return 'zh-CN';
    return 'en';
  }

  /* ── 가짜 외부 호출 기록: 실제였다면 과금됐을 사용량 ── */
  function logCall(id, what, n, unit) {
    S.log.unshift({ id, what, n, unit });
    if (S.log.length > 30) S.log.pop();
    const u = S.usage[id] || (S.usage[id] = { n: 0, unit, calls: 0 });
    u.n += n; u.calls += 1;
    S.sel = id;
  }

  let toastTimer;
  function toast(msg) { S.flash = msg; showToast(msg); }
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }

  /* ── 이동 ── */
  function go(name, params, replace) {
    if (!SC[name]) return;
    S.sheet = null;
    if (name === PAGE && !(params && params.id)) { window.scrollTo(0, 0); return; } /* 이미 그 페이지면 옮기지 않는다 */
    NAV = href(name, params && params.id); REPLACE = !!replace;
  }
  const PARENT = { store: 'local', meetup: 'local', saved: 'me', biz: 'me', admin: 'me', soon: 'me' };
  function back() {
    let same = false;
    try { same = !!document.referrer && new URL(document.referrer).host === location.host && history.length > 1; } catch (e) { /* 주소를 읽지 못하면 상위 화면으로 */ }
    S.sheet = null;
    if (same) history.back(); else go(PARENT[PAGE] || 'home');
  }
  function needLogin() { if (S.role !== 'guest') return false; S.sheet = { type: 'login' }; return true; }

  /* ── 번역 표시 ── */
  const trKey = k => k + '>' + S.lang;
  function trText(k, lang, o) {
    if (lang === S.lang) return { text: o.orig, cls: '' };
    const key = trKey(k);
    if (S.pending.has(key)) return { text: o.orig, cls: ' shim' };
    if (S.tr[key]) return o[S.lang] ? { text: o[S.lang], cls: ' is-tr' } : { text: o.orig, cls: '', miss: true };
    return { text: o.orig, cls: '' };
  }
  function trRow(k, lang, n, miss) {
    const from = `<span class="lang">${ic('globe')}${GL.LANG[lang]}</span>`;
    if (lang === S.lang) return `<div class="trrow">${from}</div>`;
    const key = trKey(k), attrs = `data-act="tr" data-k="${k}" data-n="${n}" data-from="${lang}"`;
    if (S.pending.has(key)) return `<div class="trrow">${from}<span class="trnote">${L('번역 중…', 'Translating…')}</span></div>`;
    if (S.tr[key]) {
      const note = miss ? L('번역 예시가 없어 원문을 표시합니다', 'No sample available. Showing the original.') : L('번역 예시', 'Sample translation');
      return `<div class="trrow">${from}<span class="trnote on">${note}</span><button type="button" class="lnk" ${attrs}>${L('원문 보기', 'Show original')}</button>${mk('A02')}</div>`;
    }
    return `<div class="trrow">${from}<button type="button" class="lnk strong" ${attrs}>${L('번역 보기', 'Translate')}</button>${mk('A02')}</div>`;
  }

  /* ── 공통 머리말 ── */
  const hdr = (title, right) => `<header class="top"><button type="button" class="iconbtn" data-act="back" aria-label="${L('뒤로', 'Back')}">${ic('back')}</button><h1>${esc(title)}</h1><span class="sp"></span>${right || ''}</header>`;
  const empty = (t, sub) => `<div class="empty"><b>${t}</b><span>${sub || ''}</span></div>`;

  /* ── 카드 ── */
  function card(p) {
    const u = user(p.author), foreign = p.lang !== S.lang;
    const title = foreign && p.title[S.lang] ? p.title[S.lang] : p.title.orig;
    const body = foreign && p.body[S.lang] ? p.body[S.lang] : p.body.orig;
    const n = p.answers.filter(a => !a.hidden).length;
    const saved = S.saved.has(p.id);
    return `<article class="card" data-act="open" data-id="${p.id}" tabindex="0" role="link">
      <div class="cmeta">${avatar(u)}<b>${esc(u.name)}</b>${badge(u.type)}<span class="dim">${ago(p.mins)}</span></div>
      <h3>${p.type === 'q' ? '<span class="qm">Q</span>' : ''}${esc(title)}</h3>
      <p class="exc">${esc(body)}</p>
      <div class="cfoot">
        <span class="lang">${ic('globe')}${GL.LANG[p.lang]}</span>
        ${foreign && p.title[S.lang] ? `<span class="trnote on">${L('번역 미리보기', 'Translated preview')}</span>${mk('A02')}` : ''}
        <span class="sp"></span>
        <span class="cnt${p.type === 'q' && n === 0 ? ' waiting' : ''}">${ic('chat')}${p.type === 'q' && n === 0 ? L('첫 답변 대기', 'Awaiting first answer') : n}</span>
        <button type="button" class="savebtn${saved ? ' on' : ''}" data-act="save" data-id="${p.id}" aria-pressed="${saved}" aria-label="${L('저장', 'Save')}">${ic('mark')}</button>
      </div>
    </article>`;
  }
  const visible = () => DB.posts.filter(p => !p.hidden && !S.blocked.has(p.author));

  /* ── 화면 ── */
  const SC = {};
  const loginGate = title => hdr(title) + `<div class="form">${empty(L('로그인하면 질문하고 저장할 수 있어요', 'Log in to ask and save'), L('둘러보기는 누구나 할 수 있습니다', 'Anyone can browse'))}<a class="btn wide" href="${href('login')}">${L('가입·로그인', 'Sign up / Log in')}</a></div>`;
  const roleGate = title => hdr(title) + `<div class="form">${empty(L('운영자 전용 화면입니다', 'Operators only'), L('시안에서는 테스트 계정으로 바꿔 볼 수 있습니다', 'In this prototype you can switch to a test account'))}<button type="button" class="btn wide" data-act="loginTest" data-v="admin" data-stay="1">${L('운영자 테스트 계정으로 보기', 'View as the operator test account')}</button></div>`;
  const missing = () => hdr('') + empty(L('찾을 수 없는 페이지입니다', 'Page not found'), L('주소가 바뀌었거나 없는 항목입니다', 'The item may have moved or does not exist'));

  /* ── 홈 ── */
  const sec = (title, sub, more) => `<div class="sec"><div><h2>${title}</h2>${sub ? `<small>${sub}</small>` : ''}</div><span class="sp"></span>${more || ''}</div>`;
  /* 시안용 사진 — 번호가 정해진 꼴(숫자-16진수)일 때만 넣고, 불러오지 못하면 지워서 회색 상자가 보이게 한다 */
  const photo = (w, h, ...keys) => {
    const p = keys.map(k => GL.PHOTOS[k]).find(Boolean);
    return p && /^\d+-[0-9a-f]+$/.test(p[0]) ? `<img class="ph" src="${GL.PHOTO_BASE}${p[0]}?w=${w}&h=${h}&fit=crop&q=70&auto=format" alt="" loading="lazy" decoding="async">` : '';
  };
  const CATIC = { q: 'ask', food: 'bowl', transport: 'bus', life: 'life', shopping: 'bag', meet: 'people' };
  const catName = id => { const c = GL.CATS.find(x => x.id === id); return c ? L(c.id === 'q' ? '질문' : c.ko, c.en) : ''; };
  function hotTile(p) {
    const foreign = p.lang !== S.lang, title = foreign && p.title[S.lang] ? p.title[S.lang] : p.title.orig;
    const n = p.answers.filter(a => !a.hidden).length, a = city().areas.find(x => x.id === p.area);
    return `<article class="pcard" data-act="open" data-id="${p.id}" tabindex="0" role="link">
      <div class="cover">${photo(480, 320, 'post:' + p.id, 'cat:' + p.cat)}${ic(CATIC[p.cat] || 'chat')}${p.answers.some(x => x.accepted) ? `<span class="cvtag">${L('채택 완료', 'Answered')}</span>` : ''}</div>
      <div class="pbody"><small>${catName(p.cat)} · ${esc(P(a && a.name))}</small><h3>${esc(title)}</h3>
        <div class="ptags"><span>${GL.LANG[p.lang]}</span>${foreign && p.title[S.lang] ? `<span>${L('번역 제공', 'Translated')}</span>` : ''}</div>
        <div class="tmeta"><span class="cnt">${ic('chat')}${L(`답변 ${n}`, `${n} answers`)}</span><span class="cnt">${ic('mark')}${p.saves}</span></div></div>
    </article>`;
  }
  function storeTile(s, i) {
    const ad = i === 0;
    return `<article class="pcard" data-act="${ad ? 'ad' : 'go'}" data-to="store" data-id="${s.id}" tabindex="0" role="link">
      <div class="cover">${photo(480, 320, 'store:' + s.id)}${ic('shop')}${ad ? `<span class="adtag">${L('광고', 'Ad')}</span>` : ''}</div>
      <div class="pbody"><small>${L('가상 매장', 'Sample store')} · ${esc(P(s.tags)[0])}</small><h3>${esc(P(s.name))}</h3>
        <div class="ptags">${P(s.tags).slice(1, 3).map(t => `<span>${esc(t)}</span>`).join('')}</div>
        <div class="tmeta">${s.coupon ? `<span class="cpn">${ic('ticket')}${esc(P(s.coupon))}</span>` : `<span>${L('쿠폰 없음', 'No coupon')}</span>`}${ad ? `<span class="sp"></span>${mk('A11')}` : ''}</div></div>
    </article>`;
  }
  function meetTile(m) {
    const full = m.n >= m.cap;
    return `<article class="mcard" data-act="go" data-to="meetup" data-id="${m.id}" tabindex="0" role="link">
      <div class="when">${esc(P(m.when))}</div>
      <h3>${esc(P(m.title))}</h3>
      <div class="tmeta"><span>${esc(P(m.place))}</span><span class="sp"></span><span class="cap${full ? ' full' : ''}">${m.n}/${m.cap}${full ? ' · ' + L('마감', 'Full') : ''}</span></div>
    </article>`;
  }
  const TOPICS = [['공항', 'airport'], ['세탁', 'laundry'], ['선물', 'gifts'], ['한식', 'Korean'], ['산책', 'walk'], ['플리마켓', 'flea market'], ['언어 교환', 'language exchange'], ['캐리어', 'suitcase'], ['기념품', 'small gifts'], ['카운터석', 'counter']];

  SC.home = () => {
    const all = visible().filter(p => p.area === S.area);
    const list = all.filter(p => S.cat === 'all' || p.cat === S.cat || (S.cat === 'q' && p.type === 'q'));
    const hot = all.filter(p => p.type === 'q').slice().sort((x, y) => y.answers.length - x.answers.length).slice(0, 6);
    const cats = GL.CATS.filter(c => c.id !== 'all');
    const s1 = DB.stores[0], m1 = DB.meetups[0], ex = post('p2');
    const areas = city().areas.map(a => `<button type="button" class="acard${S.area === a.id ? ' on' : ''}" aria-pressed="${S.area === a.id}" data-act="area" data-id="${a.id}">${photo(320, 420, 'area:' + a.id)}<b>${esc(P(a.name))}</b><small>${L(`글 ${visible().filter(p => p.area === a.id).length}개`, `${visible().filter(p => p.area === a.id).length} posts`)}</small></button>`).join('')
      + GL.CITIES.filter(c => !c.open).map(c => `<span class="acard off">${photo(320, 420, 'city:' + c.id)}<b>${esc(P(c.name))}</b><small>${L('준비 중', 'Coming later')}</small></span>`).join('');
    return `<header class="top home m-only">
        <a class="citybtn" href="${href('city')}">${ic('pin')}<span><b>${esc(P(area().name))}</b><small>${esc(P(city().name))}</small></span>${ic('down')}</a>
        <span class="sp"></span>${mk('A10')}
        <a class="iconbtn" href="${href('noti')}" aria-label="${L('알림', 'Notifications')}">${ic('bell')}<i class="dot"></i></a>
      </header>
      <section class="hero">${photo(1600, 640, 'hero')}
        <div class="hero-in">
          <h1>${L('동네 사람에게 물어보세요', 'Ask the neighborhood')}</h1>
          <p>${L(`${esc(P(area().name))}에 사는 사람들이 여러 언어로 답해 드려요`, `People living in ${esc(P(area().name))} answer in many languages`)}</p>
          <form class="hsearch" data-form="search" role="search">${ic('search')}<label class="vh" for="hq">${L('검색어', 'Search')}</label>
            <input id="hq" type="search" data-bind="q" value="${esc(S.q)}" placeholder="${L('세탁, 공항, 선물…', 'laundry, airport, gifts…')}" autocomplete="off">
            <button type="submit" class="hbtn">${L('검색하기', 'Search')}</button></form>
        </div>
        <div class="bubbles" aria-hidden="true"><span>안녕하세요</span><span>Hello</span><span>こんにちは</span><span>你好</span><span>สวัสดี</span></div>
      </section>
      <div class="catrow">${cats.map(c => `<button type="button" class="catbtn${S.cat === c.id ? ' on' : ''}" aria-pressed="${S.cat === c.id}" data-act="hcat" data-id="${c.id}"><i>${ic(CATIC[c.id])}</i><span>${catName(c.id)}</span></button>`).join('')}
        <a class="catbtn" href="${href('local')}"><i>${ic('shop')}</i><span>${L('매장', 'Stores')}</span></a>
        <a class="catbtn" data-guide="A11" href="${href('local')}"><i>${ic('ticket')}</i><span>${L('쿠폰', 'Coupons')}</span></a>
      </div>
      ${sec(L('지금 동네 소식', 'Happening now'))}
      <div class="hscroll promos">
        <article class="promo main" data-act="write" tabindex="0" role="link"><span><small>${L('어떤 언어로 써도 됩니다', 'Write in any language')}</small><b>${L('궁금한 것을 동네에 물어보세요', 'Ask anything about the area')}</b><i>${L('질문하기', 'Ask now')}</i></span>${ic('ask')}</article>
        <article class="promo pic" data-act="ad" tabindex="0" role="link"><span><small><em class="adtag">${L('광고', 'Ad')}</em> ${esc(P(s1.name))}${mk('A11')}</small><b>${esc(P(s1.coupon))}</b><i>${L('쿠폰 받기', 'Get coupon')}</i></span><figure class="pthumb">${photo(360, 360, 'store:' + s1.id)}</figure></article>
        <article class="promo pic" data-act="go" data-to="meetup" data-id="${m1.id}" tabindex="0" role="link"><span><small>${esc(P(m1.when))} · ${L(`${m1.n}/${m1.cap}명 참여`, `${m1.n}/${m1.cap} joined`)}</small><b>${esc(P(m1.title))}</b><i>${L('모임 보기', 'See meetup')}</i></span><figure class="pthumb">${photo(360, 360, 'meetup:' + m1.id, 'cat:meet')}</figure></article>
      </div>
      ${sec(L('동네 둘러보기', 'Browse areas'), esc(P(city().name)), `<a class="seeall" href="${href('city')}">${L('더 보기', 'More')}</a>`)}
      <div class="hscroll areas">${areas}</div>
      ${hot.length ? sec(L('답변이 많은 질문', 'Most-answered questions'), esc(P(area().name))) + `<div class="hscroll pgrid hot">${hot.map(hotTile).join('')}</div>` : ''}
      <div id="feedh">${sec(L('최근 글', 'Latest posts'), '', `<button type="button" class="seeall" data-act="write">${L('글쓰기', 'Write')}</button>`)}</div>
      <div class="chips" role="tablist">${GL.CATS.map(c => `<button type="button" role="tab" aria-selected="${S.cat === c.id}" class="chip${S.cat === c.id ? ' on' : ''}" data-act="cat" data-id="${c.id}">${L(c.ko, c.en)}</button>`).join('')}</div>
      <div class="feed">${list.map(card).join('') || empty(L('아직 글이 없어요', 'Nothing here yet'), L('첫 질문을 남겨 보세요', 'Be the first to ask'))}</div>
      ${sec(L('동네 혜택', 'Local deals'), L('가상 매장', 'Sample stores'), `<a class="seeall" href="${href('local')}">${L('더 보기', 'More')}</a>`)}
      <div class="hscroll pgrid">${DB.stores.map(storeTile).join('')}</div>
      ${sec(L('이번 주 모임', 'Meetups this week'), '', `<button type="button" class="seeall" data-act="meets">${L('더 보기', 'More')}</button>`)}
      <div class="hscroll mgrid">${DB.meetups.map(meetTile).join('')}</div>
      ${ex ? `<div class="bandwrap"><section class="band">
        <div><small>${L('자동 번역 · 원문 보존', 'Auto-translation · original kept')}</small><h2>${L('어떤 언어로 써도 통하는 동네', 'Any language works here')}</h2>
          <p>${L('글은 쓴 사람의 언어 그대로 저장하고, 읽는 사람의 언어로 번역해 보여 줍니다. 원문은 언제든 다시 볼 수 있습니다.', 'Posts are stored in the writer’s language and shown translated for the reader. The original is always one tap away.')}</p>
          <div class="row"><button type="button" class="ghost" data-act="open" data-id="p2" data-guide="A02">${L('번역 예시 보기', 'See an example')}</button>${mk('A02')}</div></div>
        <div class="demo-chat" aria-hidden="true">
          <div class="bub b1"><small>${GL.LANG[ex.lang]} · ${L('원문', 'Original')}</small>${esc(ex.title.orig)}</div>
          <div class="bub b2"><small>한국어 · ${L('자동 번역', 'Auto-translated')}</small>${esc(ex.title.ko)}</div>
          <div class="bub b2"><small>English · ${L('자동 번역', 'Auto-translated')}</small>${esc(ex.title.en)}</div>
        </div></section></div>` : ''}
      <div class="feats w-only">
        <div class="feat"><i>${ic('ask')}</i><h3>${L('내 언어로 질문하기', 'Ask in your language')}</h3><p>${L('한국어가 서툴러도 괜찮아요. 쓰기 편한 언어로 남기면 동네 사람들이 읽고 답합니다.', 'No Korean needed. Write in the language you are comfortable with.')}</p><button type="button" class="ghost" data-act="write">${L('질문하기', 'Ask a question')}</button></div>
        <div class="feat"><i>${ic('chat')}</i><h3>${L('아는 만큼 답하기', 'Answer what you know')}</h3><p>${L('살면서 알게 된 동네 이야기를 나눠 주세요. 질문한 사람이 도움이 된 답변을 채택합니다.', 'Share what you have learned living here. Askers mark the answer that helped.')}</p><button type="button" class="ghost" data-act="hcat" data-id="q">${L('질문 둘러보기', 'Browse questions')}</button></div>
        <div class="feat"><i>${ic('ticket')}</i><h3>${L('동네 혜택 받기', 'Get local deals')}</h3><p>${L('매장 소개와 쿠폰을 내 언어로 볼 수 있습니다. 실제 결제는 연결돼 있지 않습니다.', 'See stores and coupons in your language. No real payments are connected.')}</p><button type="button" class="ghost" data-act="stores">${L('매장·쿠폰 보기', 'See stores & coupons')}</button></div>
      </div>
      <div class="w-only">${sec(L('디아크는 이렇게 운영합니다', 'How The Ark works'))}</div>
      <div class="whys w-only">
        <div class="why"><i>${ic('globe')}</i><h3>${L('원문은 그대로', 'Originals stay intact')}</h3><p>${L('번역은 덧붙여 보여 줄 뿐, 쓴 글을 바꾸지 않습니다.', 'Translation is an overlay. Your text is never changed.')}</p></div>
        <div class="why"><i>${ic('pin')}</i><h3>${L('동네 단위로', 'Neighborhood by neighborhood')}</h3><p>${L('고른 지역의 글과 매장, 모임만 모아 보여 줍니다.', 'You see posts, stores and meetups for the area you pick.')}</p></div>
        <div class="why"><i>${ic('flag')}</i><h3>${L('신고와 검수', 'Reports and moderation')}</h3><p>${L('신고된 글은 운영자가 확인하고, 처리 이력을 남깁니다.', 'Reported content is reviewed by moderators, with a record kept.')}</p></div>
        <div class="why"><i>${ic('ticket')}</i><h3>${L('광고는 광고라고', 'Ads are labeled')}</h3><p>${L('광고와 쿠폰은 일반 글과 구분해 표시합니다.', 'Ads and coupons are clearly marked apart from posts.')}</p></div>
      </div>
      <div class="w-only">${sec(L('많이 찾는 주제', 'Popular topics'))}</div>
      <div class="topics w-only">${TOPICS.map(([ko, en], i) => `<button type="button" class="topic" data-act="topic" data-q="${esc(L(ko, en))}"><b>${i + 1}</b>${esc(L(ko, en))}</button>`).join('')}</div>`;
  };

  SC.post = cur => {
    const p = post(cur.id);
    if (!p || p.hidden) return hdr('') + empty(L('볼 수 없는 글입니다', 'This post is unavailable'), L('운영자가 숨겼거나 삭제된 글입니다', 'Hidden by a moderator or deleted'));
    const u = user(p.author), k = 'p:' + p.id, saved = S.saved.has(p.id);
    const t = trText(k, p.lang, p.title), b = trText(k, p.lang, p.body);
    const mine = p.author === meId();
    const answers = p.answers.map(a => {
      if (a.hidden) return `<div class="ans hid">${L('운영자가 숨긴 답변입니다', 'Hidden by a moderator')}</div>`;
      if (S.blocked.has(a.author)) return '';
      const au = user(a.author), ak = 'a:' + a.id, at = trText(ak, a.lang, a.text);
      return `<div class="ans${a.accepted ? ' acc' : ''}">
        <div class="cmeta">${avatar(au)}<b>${esc(au.name)}</b>${badge(au.type)}<span class="dim">${ago(a.mins)}</span>${a.accepted ? `<span class="accb">${ic('check')}${L('채택', 'Accepted')}</span>` : ''}</div>
        <p class="txt${at.cls}">${esc(at.text)}</p>
        ${trRow(ak, a.lang, len(a.text.orig), at.miss)}
        <div class="ansact">
          ${mine && p.type === 'q' && !a.accepted ? `<button type="button" class="lnk strong" data-act="accept" data-pid="${p.id}" data-aid="${a.id}">${L('이 답변 채택', 'Accept answer')}</button>` : ''}
          <button type="button" class="lnk" data-act="report" data-kind="answer" data-pid="${p.id}" data-aid="${a.id}">${L('신고', 'Report')}</button>
        </div>
      </div>`;
    }).join('');
    const count = p.answers.filter(a => !a.hidden).length;
    return hdr(p.type === 'q' ? L('질문', 'Question') : L('글', 'Post'),
        `<button type="button" class="iconbtn${saved ? ' on' : ''}" data-act="save" data-id="${p.id}" aria-pressed="${saved}" aria-label="${L('저장', 'Save')}">${ic('mark')}</button>
         <button type="button" class="iconbtn" data-act="more" data-id="${p.id}" aria-label="${L('더보기', 'More')}">${ic('more')}</button>`) +
      `<div class="detail">
        <div class="cmeta">${avatar(u, true)}<span class="who"><b>${esc(u.name)}</b>${badge(u.type)}<small class="dim">${ago(p.mins)} · ${esc(P(area().name))}</small></span></div>
        <h2 class="${t.cls.trim()}">${p.type === 'q' ? '<span class="qm">Q</span>' : ''}${esc(t.text)}</h2>
        <p class="txt${b.cls}">${esc(b.text)}</p>
        ${p.img ? `<div class="imgph">${ic('img')}${L('사진 ' + p.img + '장 (가상)', p.img + ' photo(s) (sample)')}${mk('A08')}</div>` : ''}
        ${trRow(k, p.lang, len(p.title.orig) + len(p.body.orig), t.miss)}
        ${p.type === 'q' ? `<div class="aibox">
            <button type="button" class="aibtn" data-act="ai" data-id="${p.id}">${ic('spark')}${L('AI로 답변 요약', 'Summarize answers with AI')}</button>${mk('A13')}
            ${S.ai.has(p.id) ? `<p class="aiout"><b>${L('고정 샘플', 'Fixed sample')}</b>${L('실제 요약이 아닙니다. 연동 전에는 미리 적어 둔 문장만 보여 줍니다.', 'Not a real summary. Until connected, only a pre-written sentence is shown.')}</p>` : ''}
          </div>` : ''}
      </div>
      <div class="sech">${L('답변', 'Answers')} <b>${count}</b></div>
      <div class="answers">${answers || empty(L('아직 답변이 없어요', 'No answers yet'), L('아는 내용이 있다면 첫 답변을 남겨 주세요', 'Know something? Leave the first answer'))}</div>
      <div class="composer">
        <label class="vh" for="ans">${L('답변 입력', 'Your answer')}</label>
        <textarea id="ans" rows="2" data-bind="ans" placeholder="${L('답변을 남겨 주세요 (어떤 언어든 괜찮아요)', 'Write an answer (any language)')}">${esc(S.ans)}</textarea>
        <button type="button" class="btn" data-act="answer" data-id="${p.id}">${L('등록', 'Post')}</button>
      </div>`;
  };

  SC.write = () => {
    if (S.role === 'guest') return loginGate(L('글쓰기', 'Write'));
    const d = S.draft, lang = detect(d.title + d.body);
    const cats = GL.CATS.filter(c => c.id !== 'all' && c.id !== 'q');
    return hdr(L('글쓰기', 'Write')) + `<div class="form">
      <div class="seg" role="tablist">
        <button type="button" role="tab" aria-selected="${d.type === 'q'}" class="${d.type === 'q' ? 'on' : ''}" data-act="dtype" data-v="q">${L('질문', 'Question')}</button>
        <button type="button" role="tab" aria-selected="${d.type === 'post'}" class="${d.type === 'post' ? 'on' : ''}" data-act="dtype" data-v="post">${L('일반글', 'Post')}</button>
      </div>
      <div class="fl"><span class="lb">${L('주제', 'Topic')}</span>
        <div class="chips wrap">${cats.map(c => `<button type="button" class="chip${d.cat === c.id ? ' on' : ''}" aria-pressed="${d.cat === c.id}" data-act="dcat" data-id="${c.id}">${L(c.ko, c.en)}</button>`).join('')}</div></div>
      <div class="fl"><label class="lb" for="dt">${L('제목', 'Title')}</label>
        <input id="dt" type="text" maxlength="80" data-bind="draft.title" value="${esc(d.title)}" placeholder="${L('예: 근처에 늦게까지 여는 약국이 있나요?', 'e.g. Is there a late-night pharmacy nearby?')}"></div>
      <div class="fl"><label class="lb" for="db">${L('내용', 'Details')}</label>
        <textarea id="db" rows="5" maxlength="1000" data-bind="draft.body" placeholder="${L('상황을 조금만 더 적어 주시면 답변이 빨라져요', 'A little context helps people answer faster')}">${esc(d.body)}</textarea></div>
      <div class="row">
        <button type="button" class="ghost" data-act="img">${ic('img')}${d.img ? L(`사진 ${d.img}장 (가상)`, `${d.img} photo(s) (sample)`) : L('사진 첨부', 'Add photo')}</button>${mk('A08')}
        <span class="sp"></span>
        <span class="lang" id="dlang">${ic('globe')}${L('작성 언어', 'Language')}: ${GL.LANG[lang]}</span>
      </div>
      <p class="hint">${L(`${esc(P(area().name))}에 올라갑니다. 다른 언어 사용자는 번역으로 읽고, 원문도 항상 볼 수 있습니다.`, `Posting to ${esc(P(area().name))}. Others read it translated and can always see your original.`)}</p>
      <button type="button" class="btn wide" data-act="submit">${L('올리기', 'Post')}</button>
    </div>`;
  };

  function results() {
    const q = S.q.trim().toLowerCase();
    if (!q) return empty(L('궁금한 것을 검색해 보세요', 'Search the neighborhood'), L('제목과 내용, 번역문까지 함께 찾습니다', 'Titles, text and translations are searched'));
    const hit = visible().filter(p => (S.wide || p.area === S.area) && [p.title.orig, p.title.ko, p.title.en, p.body.orig, p.body.ko, p.body.en].some(t => t && t.toLowerCase().includes(q)));
    return hit.map(card).join('') || empty(L('검색 결과가 없어요', 'No results'), L('질문으로 남겨 보는 건 어떨까요?', 'Try asking it as a question'));
  }
  SC.search = () => `<header class="top"><h1>${L('검색', 'Search')}</h1></header>
    <div class="searchbar">${ic('search')}<label class="vh" for="q">${L('검색어', 'Search')}</label><input id="q" type="search" data-bind="q" value="${esc(S.q)}" placeholder="${L('세탁, 공항, 선물…', 'laundry, airport, gifts…')}" autocomplete="off"></div>
    <div class="chips"><button type="button" class="chip${!S.wide ? ' on' : ''}" aria-pressed="${!S.wide}" data-act="wide" data-v="0">${esc(P(area().name))}</button><button type="button" class="chip${S.wide ? ' on' : ''}" aria-pressed="${S.wide}" data-act="wide" data-v="1">${esc(P(city().name))} ${L('전체', 'all')}</button></div>
    <div class="feed" id="results">${results()}</div>`;

  SC.saved = () => {
    if (S.role === 'guest') return loginGate(L('저장함', 'Saved'));
    const list = visible().filter(p => S.saved.has(p.id));
    return hdr(L('저장함', 'Saved')) + `<div class="feed">${list.map(card).join('') || empty(L('저장한 글이 없어요', 'Nothing saved'), L('글의 책갈피를 누르면 여기에 모입니다', 'Tap the bookmark on a post to keep it here'))}</div>`;
  };

  SC.city = () => hdr(L('도시 선택', 'Choose a city')) + `<div class="form">
      <div class="row"><button type="button" class="ghost" data-act="gps">${ic('pin')}${L('내 위치로 찾기', 'Use my location')}</button>${mk('A04')}<span class="sp"></span>${mk('A03')}</div>
      ${GL.CITIES.map(c => `<section class="cityblk${c.open ? '' : ' off'}">
        <h3>${esc(P(c.name))}${c.open ? '' : `<span class="soon">${L('확장 후보', 'Coming later')}</span>`}</h3>
        ${c.open ? `<div class="arealist">${c.areas.map(a => `<button type="button" class="arow${S.area === a.id ? ' on' : ''}" data-act="area" data-id="${a.id}"><span>${esc(P(a.name))}</span>${S.area === a.id ? ic('check') : ''}</button>`).join('')}</div>` : ''}
      </section>`).join('')}
      <p class="hint">${L('여행 예정지와 지금 선택한 지역은 따로 저장됩니다. 초기 상권은 아직 정해지지 않았고, 위 이름은 예시입니다.', 'Planned destinations and your current area are saved separately. The launch district is undecided; names above are examples.')}</p>
    </div>`;

  SC.login = () => {
    const tp = types();
    return hdr(L('시작하기', 'Get started')) + `<div class="form">
      <p class="warn">${L('테스트 화면입니다. 실제 이메일·비밀번호를 입력하지 마세요.', 'Test screen. Do not enter a real email or password.')}</p>
      <div class="fl"><label class="lb" for="em">${L('이메일', 'Email')}</label><input id="em" type="email" data-bind="signup.email" value="${esc(S.signup.email)}" placeholder="test@example.com" autocomplete="off"></div>
      <div class="fl"><label class="lb" for="pw">${L('비밀번호', 'Password')}</label><input id="pw" type="password" placeholder="${L('8자 이상', '8+ characters')}" autocomplete="off"></div>
      <div class="fl"><span class="lb">${L('나는', 'I am a')}</span><div class="chips wrap">${['traveler', 'resident', 'local'].map(k => `<button type="button" class="chip${S.signup.type === k ? ' on' : ''}" aria-pressed="${S.signup.type === k}" data-act="stype" data-v="${k}">${tp[k]}</button>`).join('')}</div></div>
      <div class="row"><button type="button" class="btn grow" data-act="signup">${L('이메일로 가입', 'Sign up with email')}</button>${mk('A06')}</div>
      <div class="fl"><span class="lb">${L('시안용 테스트 계정으로 바로 들어가기', 'Jump in with a prototype test account')}</span>
        <div class="socials">${[['member', L('회원', 'Member')], ['admin', L('운영자', 'Operator')]].map(([v, l]) => `<button type="button" class="ghost" data-act="loginTest" data-v="${v}">${l}</button>`).join('')}</div></div>
      <div class="or"><span>${L('또는', 'or')}</span></div>
      <div class="row"><div class="socials">${['Google', 'Apple', 'Kakao'].map(n => `<button type="button" class="ghost" data-act="social" data-v="${n}">${n}</button>`).join('')}</div>${mk('A05')}</div>
      <div class="row"><button type="button" class="ghost grow" data-act="sms">${L('휴대폰 인증 (비활성)', 'Phone verification (off)')}</button>${mk('A07')}</div>
    </div>`;
  };

  SC.me = () => {
    const id = meId();
    if (!id) return `<header class="top"><h1>${L('내 정보', 'Me')}</h1></header><div class="form">${empty(L('로그인하면 질문하고 저장할 수 있어요', 'Log in to ask and save'), '')}<a class="btn wide" href="${href('login')}">${L('가입·로그인', 'Sign up / Log in')}</a></div>`;
    const u = user(id);
    const item = (act, label, sub, extra, lock) => `<button type="button" class="mrow" data-act="${act}">${lock ? ic('lock') : ''}<span><b>${label}</b>${sub ? `<small>${sub}</small>` : ''}</span><span class="sp"></span>${extra || ''}${ic('right')}</button>`;
    return `<header class="top"><h1>${L('내 정보', 'Me')}</h1></header>
      <div class="profile">${avatar(u, true)}<div><b>${esc(u.name)}</b>${badge(u.type)}<small class="dim">${L('가상 계정', 'Sample account')} · ${esc(P(area().name))}</small></div></div>
      <div class="menu">
        ${item('go" data-to="saved', L('저장한 글', 'Saved posts'), S.saved.size + L('개', ''))}
        <div class="mrow static"><span><b>${L('화면 언어', 'Display language')}</b><small>${L('일본어·중국어·태국어는 확장 후보', 'Japanese, Chinese and Thai are planned')}</small></span><span class="sp"></span>${mk('A01')}
          <span class="seg sm"><button type="button" class="${S.lang === 'ko' ? 'on' : ''}" aria-pressed="${S.lang === 'ko'}" data-act="lang" data-v="ko">한국어</button><button type="button" class="${S.lang === 'en' ? 'on' : ''}" aria-pressed="${S.lang === 'en'}" data-act="lang" data-v="en">EN</button></span></div>
        ${item('go" data-to="noti', L('알림', 'Notifications'), S.push ? L('푸시 켜짐 (가상)', 'Push on (sample)') : L('앱 안에서만', 'In-app only'))}
        ${item('go" data-to="biz', L('매장·광고 관리', 'Stores & ads admin'), L('매장·쿠폰·광고 등록과 성과', 'Register stores, coupons, ads · results'), '', S.role !== 'admin')}
        ${item('go" data-to="admin', L('운영자 검수', 'Moderation'), L('신고 처리와 이력', 'Reports and history'), '', S.role !== 'admin')}
        ${item('go" data-to="soon', L('확장 예정 기능', 'Coming later'), L('마켓 · AI 도우미 · 채팅', 'Market · AI helper · Chat'))}
        ${item('logout', L('로그아웃', 'Log out'))}
        ${item('reset', L('처음 상태로 되돌리기', 'Reset to the start'), L('시안에서 바꾼 내용을 모두 지웁니다', 'Clears everything changed in this prototype'))}
      </div>`;
  };

  SC.noti = () => hdr(L('알림', 'Notifications')) + `<div class="form">
      <div class="mrow static"><span><b>${L('푸시 알림', 'Push notifications')}</b><small>${L('연동 전에는 앱 안의 알림만 작동합니다', 'Only in-app notifications work until connected')}</small></span><span class="sp"></span>${mk('A10')}
        <button type="button" class="sw${S.push ? ' on' : ''}" role="switch" aria-checked="${S.push}" data-act="push" aria-label="${L('푸시 알림', 'Push notifications')}"><i></i></button></div>
      <div class="nlist">${DB.notis.map(n => `<div class="nrow"><i class="dot"></i><span>${esc(L(n.ko, n.en))}<small class="dim">${ago(n.mins)}</small></span></div>`).join('')}</div>
    </div>`;

  SC.local = () => {
    const stores = DB.stores.map(s => `<article class="card" data-act="go" data-to="store" data-id="${s.id}" tabindex="0" role="link">
        <div class="cmeta"><b>${esc(P(s.name))}</b><span class="dim">${L('가상 매장', 'Sample store')}</span><span class="sp"></span>${s.coupon ? `<span class="cpn">${L('쿠폰', 'Coupon')}</span>` : ''}</div>
        <p class="exc">${esc(P(s.intro))}</p><div class="tags">${P(s.tags).map(t => `<span>${esc(t)}</span>`).join('')}</div></article>`).join('');
    const meets = DB.meetups.map(m => { const full = m.n >= m.cap; return `<article class="card" data-act="go" data-to="meetup" data-id="${m.id}" tabindex="0" role="link">
        <div class="cmeta"><b>${esc(P(m.when))}</b><span class="sp"></span><span class="cap${full ? ' full' : ''}">${m.n}/${m.cap}${full ? ' · ' + L('마감', 'Full') : ''}</span></div>
        <h3>${esc(P(m.title))}</h3><p class="exc">${esc(P(m.place))}</p></article>`; }).join('');
    return `<header class="top"><h1>${L('동네', 'Around')}</h1><span class="sp"></span><span class="stage-tag">${L('1차 확장', 'Phase 2')}</span></header>
      <div class="seg pad" role="tablist">
        <button type="button" role="tab" aria-selected="${S.localTab === 'stores'}" class="${S.localTab === 'stores' ? 'on' : ''}" data-act="ltab" data-v="stores">${L('매장', 'Stores')}</button>
        <button type="button" role="tab" aria-selected="${S.localTab === 'meet'}" class="${S.localTab === 'meet' ? 'on' : ''}" data-act="ltab" data-v="meet">${L('모임', 'Meetups')}</button>
      </div>
      <div class="feed">${S.localTab === 'stores' ? stores : meets}</div>`;
  };

  SC.store = cur => {
    const s = DB.stores.find(x => x.id === cur.id); if (!s) return missing();
    const c = S.coupons[s.id];
    return hdr(P(s.name)) + `<div class="detail">
        <div class="cover">${photo(960, 420, 'store:' + s.id)}${ic('shop')}</div>
        <div class="cmeta"><span class="dim">${L('가상 매장 · 실제 업체가 아닙니다', 'Sample store · not a real business')}</span></div>
        <h2>${esc(P(s.name))}</h2>
        <p class="txt">${esc(P(s.intro))}</p>
        <div class="tags">${P(s.tags).map(t => `<span>${esc(t)}</span>`).join('')}</div>
        <dl class="facts"><dt>${L('주소', 'Address')}</dt><dd>${esc(P(s.addr))}</dd><dt>${L('영업시간', 'Hours')}</dt><dd class="dim">${L('확인 전 — 검증되지 않은 값은 표시하지 않습니다', 'Unverified — not shown until confirmed')}</dd></dl>
        <div class="row"><button type="button" class="mapph grow" data-act="map">${ic('pin')}<span>${L('지도 미연동 — 텍스트 주소로 대체', 'Map not connected — text address instead')}</span></button>${mk('A04')}</div>
      </div>
      ${s.coupon ? `<div class="coupon${c ? ' has' : ''}">
        <div class="row"><b>${esc(P(s.coupon))}</b><span class="sp"></span>${mk('A11')}</div>
        ${!c ? `<button type="button" class="btn wide" data-act="coupon" data-id="${s.id}">${L('쿠폰 받기', 'Get coupon')}</button>`
          : `<div class="code"><div class="qr" aria-hidden="true"></div><div><small>${L('일회용 코드', 'One-time code')}</small><b>${c.code}</b><small>${c.used ? L('사용 완료 · 재사용 불가', 'Used · cannot be reused') : L('매장에서 보여 주세요', 'Show this at the store')}</small></div></div>
             ${c.used ? '' : `<button type="button" class="ghost wide" data-act="redeem" data-id="${s.id}">${L('매장 직원: 사용 처리 (가상)', 'Staff: mark as used (sample)')}</button>`}`}
      </div>` : ''}
      <div class="form"><div class="row"><button type="button" class="ghost grow" data-act="pay">${L('예약·결제 (미연동)', 'Booking & payment (off)')}</button>${mk('A12')}</div></div>`;
  };

  SC.meetup = cur => {
    const m = DB.meetups.find(x => x.id === cur.id); if (!m) return missing();
    const full = m.n >= m.cap, joined = S.joined.has(m.id), h = user(m.host);
    return hdr(L('모임', 'Meetup')) + `<div class="detail">
        <div class="cmeta">${avatar(h)}<b>${esc(h.name)}</b>${badge(h.type)}</div>
        <h2>${esc(P(m.title))}</h2>
        <dl class="facts"><dt>${L('일시', 'When')}</dt><dd>${esc(P(m.when))}</dd><dt>${L('장소', 'Where')}</dt><dd>${esc(P(m.place))}</dd><dt>${L('인원', 'People')}</dt><dd>${m.n} / ${m.cap}</dd></dl>
        <div class="bar" role="img" aria-label="${m.n}/${m.cap}"><i style="width:${Math.round(m.n / m.cap * 100)}%"></i></div>
        <p class="safe">${L('처음 만나는 사이라면 공개된 장소에서 만나세요. 전화번호와 정확한 위치는 공개되지 않습니다.', 'Meet in public places when meeting for the first time. Phone numbers and exact locations are never shown.')}</p>
        <button type="button" class="btn wide${joined ? ' alt' : ''}" data-act="join" data-id="${m.id}" ${!joined && full ? 'disabled' : ''}>${joined ? L('참가 취소', 'Cancel') : full ? L('정원이 찼어요', 'Full') : L('참가하기', 'Join')}</button>
        <div class="row"><button type="button" class="ghost grow" data-act="chat">${ic('chat')}${L('그룹 채팅 (미연동)', 'Group chat (off)')}</button>${mk('A09')}</div>
        <button type="button" class="lnk" data-act="report" data-kind="meetup" data-pid="${m.id}">${L('이 모임 신고', 'Report this meetup')}</button>
      </div>`;
  };

  /* 매장·쿠폰·광고는 운영팀이 직접 등록한다. 상인(사업자)은 로그인하지 않는다 */
  SC.biz = () => {
    const title = L('매장·광고 관리', 'Stores & ads admin');
    if (S.role !== 'admin') return roleGate(title);
    const b = S.biz, spent = b.redeemed * 2000, won = n => n.toLocaleString('ko-KR') + L('원', ' KRW');
    const tile = (label, v, sub) => `<div class="tile"><small>${label}</small><b>${v}</b>${sub ? `<span>${sub}</span>` : ''}</div>`;
    const rows = DB.stores.map((s, i) => `<div class="arow"><span><b>${esc(P(s.name))}</b> <small class="dim">${esc(P(s.tags)[0])}</small></span><span class="row">${s.coupon ? `<span class="cpn">${L('쿠폰', 'Coupon')}</span>` : ''}${i === 0 ? `<span class="adtag">${L('광고 중', 'Ad live')}</span>` : ''}</span></div>`).join('');
    const add = label => `<button type="button" class="ghost grow" data-act="adminNew" data-v="${label}">${ic('plus')}${label}</button>`;
    return hdr(title, `<span class="stage-tag">${L('운영자 전용', 'Operators only')}</span>`) + `<div class="form">
      <p class="hint">${L('매장·쿠폰·광고는 운영팀이 이 화면에서 직접 등록합니다. 상인(사업자)은 로그인하지 않습니다.', 'Our team registers stores, coupons and ads here. Store owners do not log in.')}</p>
      <div class="sech flat">${L('등록된 매장', 'Registered stores')} <b>${DB.stores.length}</b></div>
      <div class="arealist">${rows}</div>
      <div class="row">${add(L('매장 등록', 'Add store'))}${add(L('쿠폰 등록', 'Add coupon'))}${add(L('광고 등록', 'Add ad'))}</div>
      <div class="sech flat">${L('광고 성과', 'Ad results')}</div>
      <p class="warn">${L('가상 집계입니다. 실제 매출·과금이 아닙니다.', 'Simulated figures. Not real revenue or charges.')}</p>
      <div class="row"><b>${esc(P(DB.stores[0].name))} · ${L('성과형 캠페인', 'Performance campaign')}</b><span class="sp"></span>${mk('A11')}</div>
      <div class="tiles">
        ${tile(L('광고 노출', 'Impressions'), b.imp)}
        ${tile(L('유효 클릭', 'Valid clicks'), b.clicks, L('중복 클릭 제외', 'duplicates removed'))}
        ${tile(L('쿠폰 발급', 'Coupons issued'), b.issued)}
        ${tile(L('쿠폰 사용', 'Coupons used'), b.redeemed, L('건당 2,000원 (가설)', '2,000 KRW each (assumed)'))}
        ${tile(L('가상 차감액', 'Simulated spend'), won(spent))}
        ${tile(L('남은 가상 예산', 'Simulated budget left'), won(b.budget - spent))}
      </div>
      <p class="hint">${L('이 캠페인은 쿠폰 사용 건만 과금합니다. 같은 방문에 클릭 요금을 겹쳐 받지 않습니다. 홈의 광고 배너 → 쿠폰 받기 → 사용 처리를 눌러 보면 숫자가 바뀝니다.', 'This campaign charges only for redeemed coupons, never for the click as well. Tap the home ad banner → get coupon → mark as used to see the numbers move.')}</p>
    </div>`;
  };

  SC.admin = () => {
    if (S.role !== 'admin') return roleGate(L('운영자 검수', 'Moderation'));
    const tgt = r => { const p = post(r.pid); if (r.kind === 'meetup') return P(DB.meetups.find(m => m.id === r.pid).title); if (!p) return '—'; return r.kind === 'answer' ? (p.answers.find(a => a.id === r.aid) || { text: { orig: '—' } }).text.orig : p.title.orig; };
    const rows = DB.reports.map(r => `<div class="rep ${r.status}">
        <div class="cmeta"><span class="rtag">${esc(r.reason)}</span><span class="dim">${{ post: L('글', 'Post'), answer: L('답변', 'Answer'), meetup: L('모임', 'Meetup') }[r.kind]} · ${L('신고자', 'by')} ${esc(user(r.by).name)}</span></div>
        <p class="exc">${esc(tgt(r))}</p>
        <div class="row">${r.status === 'open' ? `<button type="button" class="btn sm" data-act="mod" data-id="${r.id}" data-v="hidden">${L('숨김', 'Hide')}</button><button type="button" class="ghost sm" data-act="mod" data-id="${r.id}" data-v="dismissed">${L('문제없음', 'Dismiss')}</button>`
          : `<span class="state">${r.status === 'hidden' ? L('숨김 처리됨', 'Hidden') : L('문제없음 처리됨', 'Dismissed')}</span>${r.status === 'hidden' ? `<button type="button" class="ghost sm" data-act="mod" data-id="${r.id}" data-v="open">${L('복구', 'Restore')}</button>` : ''}`}</div>
      </div>`).join('');
    return hdr(L('운영자 검수', 'Moderation')) + `<div class="form">
      <div class="sech flat">${L('신고 큐', 'Report queue')} <b>${DB.reports.filter(r => r.status === 'open').length}</b></div>
      ${rows || empty(L('처리할 신고가 없어요', 'Queue is empty'), '')}
      <div class="sech flat">${L('처리 이력', 'Audit log')}</div>
      <div class="audit">${S.audit.map(a => `<div>${esc(a)}</div>`).join('') || `<div class="dim">${L('아직 처리한 내역이 없습니다', 'No actions yet')}</div>`}</div>
    </div>`;
  };

  SC.soon = () => hdr(L('확장 예정 기능', 'Coming later')) + `<div class="form">
      <div class="soonc"><div class="row"><b>MARKET</b><span class="stage-tag">${L('2차 확장', 'Phase 3')}</span><span class="sp"></span>${mk('A12')}</div><p>${L('여행용품 나눔·중고거래, 상품·체험 중개. 실제 송금과 판매는 하지 않고 상태 모델만 설계합니다. 전자상거래·여행업 해당 여부를 먼저 검토합니다.', 'Sharing and second-hand trade of travel gear, plus brokered products and experiences. Only the state model is designed; no real payments or sales. Legal review comes first.')}</p></div>
      <div class="soonc"><div class="row"><b>AI ASSISTANT</b><span class="stage-tag">${L('2차 확장', 'Phase 3')}</span><span class="sp"></span>${mk('A13')}</div><p>${L('현지 정보 요약, 질문 추천, 번역 품질 보조. 연동 전에는 고정 응답 샘플만 보여 줍니다.', 'Local info summaries, suggested questions, translation quality help. Only fixed samples until connected.')}</p></div>
      <div class="soonc"><div class="row"><b>${L('실시간 채팅', 'Live chat')}</b><span class="stage-tag">${L('2차 확장', 'Phase 3')}</span><span class="sp"></span>${mk('A09')}</div><p>${L('모임·개인 대화. 초기에는 댓글로 대신하고, 직접 만들지 관리형 서비스를 쓸지는 비용을 비교해 정합니다.', 'Group and direct messages. Comments stand in at first; self-hosted vs managed is decided on cost.')}</p></div>
    </div>`;

  /* ── 아래에서 올라오는 창 ── */
  function sheet() {
    const s = S.sheet; if (!s) return '';
    let h = '';
    if (s.type === 'login') h = `<h3>${L('로그인이 필요해요', 'Log in to continue')}</h3><p>${L('둘러보기는 누구나, 질문·답변·저장은 회원만 할 수 있습니다.', 'Anyone can browse. Asking, answering and saving need an account.')}</p><button type="button" class="btn wide" data-act="go" data-to="login">${L('가입·로그인', 'Sign up / Log in')}</button>`;
    if (s.type === 'more') { const p = post(s.id), mine = p.author === meId(); h = `<h3>${L('이 글', 'This post')}</h3>
      <button type="button" class="srow" data-act="report" data-kind="post" data-pid="${p.id}">${ic('flag')}${L('신고하기', 'Report')}</button>
      ${mine ? `<button type="button" class="srow" data-act="del" data-id="${p.id}">${ic('x')}${L('내 글 삭제', 'Delete my post')}</button>` : `<button type="button" class="srow" data-act="block" data-id="${p.author}">${ic('lock')}${L('이 사용자 차단', 'Block this user')}</button>`}`; }
    if (s.type === 'report') h = `<h3>${L('신고 사유', 'Why are you reporting this?')}</h3>${['스팸·광고|Spam or ads', '사기 의심|Possible scam', '욕설·혐오|Abuse or hate', '개인정보 노출|Personal information', '기타|Other'].map(r => { const [ko, en] = r.split('|'); return `<button type="button" class="srow" data-act="sendReport" data-reason="${ko}">${L(ko, en)}</button>`; }).join('')}`;
    if (s.type === 'inbox') h = `<div class="row"><h3>${L('로컬 수신함 (개발 전용)', 'Local inbox (dev only)')}</h3><span class="sp"></span>${mk('A06')}</div><p>${L('실제 메일은 보내지 않았습니다. 연동 전에는 인증 메일이 이 창에만 나타납니다.', 'No real email was sent. Until connected, verification mail appears only here.')}</p><div class="mail"><small>To: ${esc(S.signup.email || 'test@example.com')}</small><b>${L('인증 코드', 'Verification code')} 482913</b></div><button type="button" class="btn wide" data-act="verify">${L('인증 완료', 'Verify')}</button>`;
    return `<div class="scrim" data-act="closeSheet"></div><div class="sheet" role="dialog" aria-modal="true">${h}<button type="button" class="lnk center" data-act="closeSheet">${L('닫기', 'Close')}</button></div>`;
  }

  /* ── 공통 틀: 웹 머리말·바닥글, 앱 아래 탭 ── */
  const TITLES = () => ({ home: L('홈', 'Home'), post: L('글', 'Post'), write: L('글쓰기', 'Write'), search: L('검색', 'Search'), saved: L('저장함', 'Saved'), city: L('도시 선택', 'Choose a city'),
    login: L('가입·로그인', 'Sign up / Log in'), me: L('내 정보', 'Me'), noti: L('알림', 'Notifications'), local: L('매장·모임', 'Stores & meetups'), store: L('매장', 'Store'), meetup: L('모임', 'Meetup'),
    biz: L('매장·광고 관리', 'Stores & ads admin'), admin: L('운영자 검수', 'Moderation'), soon: L('확장 예정 기능', 'Coming later') });

  function gheader() {
    const me = meId() ? user(meId()) : null;
    return `<div class="gnote">${L('화면 시안 · 글과 매장 정보는 예시입니다', 'Prototype · Posts and places are examples')}</div>
      <header class="gh w-only">
        <a class="logo" href="${href('home')}" aria-label="${L('디아크 홈', 'The Ark home')}"><i aria-hidden="true"></i>디아크</a>
        <span class="sp"></span>
        <button type="button" class="ghl" data-act="appview" aria-haspopup="dialog">${ic('phone')}${L('앱', 'App')}</button>
        <i class="ghsep" aria-hidden="true"></i>
        <a class="ghl${PAGE === 'city' ? ' on' : ''}" href="${href('city')}" title="${L('도시·지역 바꾸기', 'Change city or area')}">${esc(P(city().name))} · ${esc(P(area().name))}${ic('down')}</a>
        <i class="ghsep" aria-hidden="true"></i>
        <details class="ghdrop"><summary class="ghl" aria-label="${L('화면 언어', 'Display language')}">${ic('globe')}${S.lang === 'ko' ? '한국어' : 'English'}${ic('down')}</summary>
          <div class="ghmenu"><button type="button" class="${S.lang === 'ko' ? 'on' : ''}" aria-pressed="${S.lang === 'ko'}" data-act="lang" data-v="ko" lang="ko">한국어</button><button type="button" class="${S.lang === 'en' ? 'on' : ''}" aria-pressed="${S.lang === 'en'}" data-act="lang" data-v="en" lang="en">English</button></div></details>${mk('A01')}
        <i class="ghsep" aria-hidden="true"></i>
        <a class="iconbtn${PAGE === 'noti' ? ' on' : ''}" href="${href('noti')}" aria-label="${L('알림', 'Notifications')}" title="${L('알림', 'Notifications')}">${ic('bell')}<i class="dot"></i></a>
        ${me ? `<a class="ghl me" href="${href('me')}">${avatar(me)}${esc(me.name)}</a><button type="button" class="pill" data-act="write">${L('글쓰기', 'Write')}</button>`
          : `<a class="pill" href="${href('login')}">${L('로그인', 'Log in')}</a>`}
      </header>`;
  }
  /* 웹 화면에서 「앱」을 누르면 뜨는 휴대폰 틀 — 지금 보던 페이지를 앱 배치로 보여 준다 */
  function openApp() {
    if (document.getElementById('appview')) return;
    save();
    const box = document.createElement('div');
    box.id = 'appview'; box.className = 'appview'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', L('앱 화면 미리보기', 'App screen preview'));
    box.innerHTML = `<div class="av-scrim" data-act="appclose"></div>
      <div class="av-box">
        <div class="av-bar"><b>${L('앱 화면', 'App screen')}</b><a href="${ROOT}prototype/app.html" target="_top">${L('설계 메모와 함께 보기', 'View with design notes')}</a><span class="sp"></span><button type="button" class="iconbtn" data-act="appclose" aria-label="${L('닫기', 'Close')}">${ic('x')}</button></div>
        <div class="av-phone"><iframe name="gl-app" title="${L('앱 화면', 'App screen')}" src="${esc(location.pathname + location.search)}"></iframe></div>
      </div>`;
    document.body.appendChild(box); document.body.classList.add('av-open');
    box.querySelector('button').focus();
  }
  function closeApp() {
    const box = document.getElementById('appview'); if (!box) return;
    box.remove(); document.body.classList.remove('av-open');
    load(); S.flash = null; /* 휴대폰 틀 안에서 바뀐 내용(로그인, 쓴 글 등)을 이어받는다 */
  }
  function gfooter() {
    const a = (n, t) => `<a href="${href(n)}">${t}</a>`;
    return `<footer class="gf w-only"><div class="gf-in">
        <div><h4>${L('서비스', 'Service')}</h4>${a('home', L('홈', 'Home'))}${a('search', L('검색', 'Search'))}${a('local', L('매장·모임', 'Stores & meetups'))}${a('city', L('도시·지역 선택', 'Cities & areas'))}</div>
        <div><h4>${L('내 계정', 'Account')}</h4>${a('login', L('가입·로그인', 'Sign up / Log in'))}${a('me', L('내 정보', 'Me'))}${a('saved', L('저장함', 'Saved'))}${a('noti', L('알림', 'Notifications'))}</div>
        <div><h4>${L('운영', 'Operations')}</h4>${a('biz', L('매장·광고 관리', 'Stores & ads admin'))}${a('admin', L('운영자 검수', 'Moderation'))}${a('soon', L('확장 예정 기능', 'Coming later'))}</div>
        <div><h4>${L('시안 안내', 'About this prototype')}</h4><a href="${ROOT}prototype/web.html" target="_top">${L('설계 메모와 함께 보기 · 웹', 'View with design notes · web')}</a><a href="${ROOT}prototype/app.html" target="_top">${L('설계 메모와 함께 보기 · 앱', 'View with design notes · app')}</a><button type="button" data-act="reset">${L('처음 상태로 되돌리기', 'Reset to the start')}</button></div>
      </div>
      <p class="gf-legal">${L('디아크 화면 시안 · 실제 서비스가 아닙니다. 모든 이름·매장·글·주소는 지어낸 가상 데이터이며, 입력한 내용은 이 브라우저 밖으로 전송되지 않습니다. 사진은 Unsplash의 무료 사진이며 시안용입니다.', 'GLOBAL LOCAL design prototype · not a live service. All names, stores, posts and addresses are made up, and nothing you type leaves this browser. Photos are free Unsplash photos used as placeholders.')}</p></footer>`;
  }
  function bnav() {
    const tabs = [['home', 'home', L('홈', 'Home')], ['search', 'search', L('검색', 'Search')], ['write', 'plus', L('글쓰기', 'Write')], ['local', 'shop', L('동네', 'Around')], ['me', 'user', L('내 정보', 'Me')]];
    return `<nav class="nav m-only" aria-label="${L('주 메뉴', 'Main')}">${tabs.map(([n, i, l]) => n === 'write'
      ? `<button type="button" class="fab" data-act="write">${ic(i)}<span>${l}</span></button>`
      : `<a class="${PAGE === n ? 'on' : ''}" href="${href(n)}" ${PAGE === n ? 'aria-current="page"' : ''}>${ic(i)}<span>${l}</span></a>`).join('')}</nav>`;
  }

  /* ── 프로토타입 뷰어에 지금 상태 알리기 (같은 PC 안의 창끼리만 주고받는다) ── */
  const ORIGIN = /^https?:$/.test(location.protocol) ? location.origin : '*';
  function report() {
    const action = guideAction;
    guideAction = null;
    if (action) chat?.show(action, explicitGuide, guidePoint);
    guidePoint = null;
    explicitGuide = false;
    if (!EMBED || APPVIEW) return;
    try { window.parent.postMessage({ gl: 1, type: 'state', page: PAGE, action, role: S.role, lang: S.lang, marks: webGuide ? !!S.webMarks : S.marks, sel: S.sel, log: S.log, usage: S.usage, city: S.city, area: S.area }, ORIGIN); } catch (e) { /* 뷰어가 없으면 넘어간다 */ }
  }

  /* ── 그리기 ── */
  function render() {
    const act = document.activeElement, fid = act && act.id ? act.id : null, pos = fid && act.selectionStart != null ? act.selectionStart : null;
    const y = window.scrollY;
    document.body.classList.toggle('marks-on', EMBED && !APPVIEW && (webGuide ? S.webMarks : S.marks));
    document.documentElement.lang = S.lang;
    document.title = (TITLES()[PAGE] || '') + ' — 디아크';
    const screen = SC[PAGE] || SC.home;
    document.getElementById('app').innerHTML = gheader() + `<main class="scr p-${PAGE}${entering ? ' enter' : ''}" id="scr">${screen(CUR)}</main>` + gfooter() + bnav() + sheet();
    window.scrollTo(0, y);
    if (fid) { const f = document.getElementById(fid); if (f) { f.focus({ preventScroll: true }); if (pos != null && f.setSelectionRange && f.type !== 'email') { try { f.setSelectionRange(pos, pos); } catch (e) { /* 일부 입력 유형은 지원하지 않음 */ } } } }
    entering = false;
    report();
  }
  GL.render = render;

  /* 동작이 끝난 뒤: 다른 페이지로 가야 하면 저장하고 이동, 아니면 다시 그린다 */
  function done() {
    if (HALT) return;
    if (NAV) {
      const u = NAV;
      NAV = null;
      save(guideAction);
      if (REPLACE) location.replace(u); else location.href = u;
      return;
    }
    S.flash = null; render(); save();
  }

  /* ── 동작 ── */
  const A = {
    back, closeSheet() { S.sheet = null; },
    go(el) { go(el.dataset.to, el.dataset.id ? { id: el.dataset.id } : null); },
    open(el) { go('post', { id: el.dataset.id }); },
    write() { if (needLogin()) return; go('write'); },
    cat(el) { S.cat = el.dataset.id; },
    hcat(el) { S.cat = S.cat === el.dataset.id ? 'all' : el.dataset.id; setTimeout(() => { const f = document.getElementById('feedh'); if (f) f.scrollIntoView({ block: 'start' }); }, 0); },
    meets() { S.localTab = 'meet'; go('local'); },
    stores() { S.localTab = 'stores'; go('local'); },
    appview: openApp, appclose: closeApp,
    topic(el) { S.q = el.dataset.q; S.wide = true; go('search'); },
    search() { go('search'); },
    wide(el) { S.wide = el.dataset.v === '1'; },
    ltab(el) { S.localTab = el.dataset.v; },
    dtype(el) { S.draft.type = el.dataset.v; },
    dcat(el) { S.draft.cat = el.dataset.id; },
    stype(el) { S.signup.type = el.dataset.v; },
    lang(el) { S.lang = el.dataset.v; S.sel = 'A01'; },
    cost(el) { S.sel = el.dataset.id || null; },
    save(el) {
      if (needLogin()) return;
      const id = el.dataset.id;
      if (S.saved.has(id)) S.saved.delete(id); else { S.saved.add(id); toast(L('저장했어요', 'Saved')); }
    },
    tr(el) {
      const k = el.dataset.k, key = trKey(k), n = +el.dataset.n, pair = `${el.dataset.from} → ${S.lang}`;
      if (S.tr[key]) { delete S.tr[key]; return; }
      if (S.trCache.has(key)) { S.tr[key] = 1; logCall('A02', `번역 ${pair} · 캐시 적중`, 0, '자'); return; }
      S.pending.add(key);
      setTimeout(() => { S.pending.delete(key); S.tr[key] = 1; S.trCache.add(key); logCall('A02', `번역 ${pair}`, n, '자'); render(); save(); }, 650);
    },
    ai(el) { const p = post(el.dataset.id); S.ai.add(p.id); logCall('A13', 'LLM 요약 요청', len(p.body.orig) + p.answers.reduce((s, a) => s + len(a.text.orig), 0), '자'); },
    accept(el) { const p = post(el.dataset.pid); p.answers.forEach(a => { a.accepted = a.id === el.dataset.aid; }); toast(L('답변을 채택했어요', 'Answer accepted')); },
    answer(el) {
      if (needLogin()) return;
      const text = S.ans.trim(); if (!text) return toast(L('답변 내용을 적어 주세요', 'Write something first'));
      post(el.dataset.id).answers.push({ id: 'a' + (++S.seq), author: meId(), lang: detect(text), mins: 0, text: { orig: text } });
      S.ans = ''; toast(L('답변을 올렸어요', 'Answer posted'));
    },
    img() { S.draft.img = S.draft.img ? 0 : 1; if (S.draft.img) { logCall('A08', '이미지 저장', 1.2, 'MB'); toast(L('가상 사진을 붙였어요 — 실제 파일은 올라가지 않습니다', 'Sample photo attached — no file is uploaded')); } },
    submit() {
      const d = S.draft;
      if (!d.title.trim()) return toast(L('제목을 적어 주세요', 'Add a title'));
      const p = { id: 'p' + (++S.seq), type: d.type, cat: d.cat, area: S.area, author: meId(), lang: detect(d.title + d.body), mins: 0, saves: 0, title: { orig: d.title.trim() }, body: { orig: d.body.trim() }, answers: [], img: d.img };
      DB.posts.unshift(p);
      S.draft = { type: 'q', cat: 'life', title: '', body: '', img: 0 }; S.cat = 'all';
      go('post', { id: p.id }, true);
      toast(L('글을 올렸어요', 'Posted'));
    },
    more(el) { S.sheet = { type: 'more', id: el.dataset.id }; },
    report(el) { if (needLogin()) return; S.sheet = { type: 'report', kind: el.dataset.kind, pid: el.dataset.pid, aid: el.dataset.aid }; },
    sendReport(el) {
      const s = S.sheet;
      DB.reports.unshift({ id: 'r' + (++S.seq), kind: s.kind, pid: s.pid, aid: s.aid, reason: el.dataset.reason, by: meId(), status: 'open' });
      S.sheet = null; toast(L('신고를 접수했어요 — 운영자 검수 큐에 들어갑니다', 'Report received — added to the moderation queue'));
    },
    block(el) { S.blocked.add(el.dataset.id); go('home', null, true); toast(L('차단했어요. 이 사용자의 글이 보이지 않습니다', 'Blocked. Their posts are now hidden')); },
    del(el) { DB.posts = DB.posts.filter(p => p.id !== el.dataset.id); go('home', null, true); toast(L('삭제했어요', 'Deleted')); },
    area(el) { S.area = el.dataset.id; S.cat = 'all'; S.sel = 'A03'; go('home'); },
    gps() { logCall('A04', '위치 → 지역 변환(지오코딩)', 1, '회'); toast(L('위치를 요청하지 않습니다. 지역을 직접 골라 주세요', 'Location is not requested. Please pick an area')); },
    map() { logCall('A04', '지도 로드', 1, '회'); toast(L('지도는 아직 연결하지 않았어요', 'The map is not connected yet')); },
    signup() { logCall('A06', '인증 메일 발송', 1, '통'); S.sheet = { type: 'inbox' }; },
    verify() { S.role = 'member'; DB.users.me.type = S.signup.type; go('home', null, true); toast(L('가입을 마쳤어요 (가상 계정)', 'Signed up (sample account)')); },
    loginTest(el) {
      S.role = el.dataset.v || 'member';
      if (!el.dataset.stay) go('home', null, true);
      toast({ member: L('회원 테스트 계정으로 들어왔어요', 'Logged in as the member test account'), admin: L('운영자 테스트 계정으로 들어왔어요', 'Logged in as the operator test account') }[S.role]);
    },
    social(el) { logCall('A05', `${el.dataset.v} 로그인 요청`, 1, '회'); S.role = 'member'; go('home', null, true); toast(L(`${el.dataset.v} 창은 열지 않았어요 — 테스트 계정으로 들어왔습니다`, `No ${el.dataset.v} window was opened — test account used`)); },
    sms() { S.sel = 'A07'; toast(L('휴대폰 인증은 꺼져 있습니다', 'Phone verification is off')); },
    logout() { S.role = 'guest'; go('home', null, true); toast(L('로그아웃했어요', 'Logged out')); },
    push() { S.push = !S.push; if (S.push) { logCall('A10', '푸시 발송', 1, '건'); toast(L('실제 푸시는 보내지 않습니다', 'No real push is sent')); } },
    ad() { if (!S.adClicked) { S.adClicked = true; S.biz.clicks++; } S.sel = 'A11'; go('store', { id: 's1' }); },
    coupon(el) { if (needLogin()) return; S.coupons[el.dataset.id] = { code: 'GL-' + Math.random().toString(36).slice(2, 6).toUpperCase() + '-' + (1000 + Math.floor(Math.random() * 9000)), used: false }; S.biz.issued++; S.sel = 'A11'; toast(L('쿠폰을 받았어요', 'Coupon added')); },
    redeem(el) { S.coupons[el.dataset.id].used = true; S.biz.redeemed++; S.sel = 'A11'; toast(L('사용 처리했어요 — 매장·광고 관리의 숫자가 바뀝니다', 'Marked as used — ad figures updated')); },
    pay() { logCall('A12', '결제 승인 요청', 1, '건'); toast(L('결제는 연결하지 않았어요. 돈은 오가지 않습니다', 'Payments are not connected. No money moves')); },
    chat() { logCall('A09', '채팅 연결', 1, '회'); toast(L('채팅은 아직 없어요. 지금은 댓글로 대신합니다', 'No chat yet. Comments stand in for now')); },
    join(el) { const m = DB.meetups.find(x => x.id === el.dataset.id); if (needLogin()) return; if (S.joined.has(m.id)) { S.joined.delete(m.id); m.n--; } else if (m.n < m.cap) { S.joined.add(m.id); m.n++; toast(L('참가 신청했어요', 'You are in')); } },
    mod(el) {
      const r = DB.reports.find(x => x.id === el.dataset.id), v = el.dataset.v, p = post(r.pid);
      const tgt = r.kind === 'answer' && p ? p.answers.find(a => a.id === r.aid) : r.kind === 'post' ? p : null;
      if (tgt) tgt.hidden = v === 'hidden';
      r.status = v;
      S.audit.unshift(`${{ hidden: '숨김', dismissed: '문제없음', open: '복구' }[v]} · ${r.reason} · ${r.id} · 운영자`);
    },
    reset() { HALT = true; try { sessionStorage.removeItem(KEY); } catch (e) { /* 저장소 없음 */ } location.replace(href('home')); },
    adminNew(el) { toast(L(`${el.dataset.v} 양식은 아직 만들지 않았어요 — 관리자 화면 설계 때 만듭니다`, `The form for “${el.dataset.v}” is not built yet`)); },
    /* 프로토타입 뷰어가 보내는 조작 */
    role(el) { S.role = el.dataset.v; S.sheet = null; },
    marks(el) {
      const option = webGuide ? 'webMarks' : 'marks';
      S[option] = el.dataset.v != null ? el.dataset.v === '1' : !S[option];
    },
    jump(el) { const d = el.dataset; if (d.role) S.role = d.role; else if (S.role === 'guest' && ['write', 'saved'].includes(d.to)) S.role = 'member'; if (d.to === 'local') S.localTab = 'stores'; go(d.to, d.id ? { id: d.id } : null); },
    clearLog() { S.log = []; S.usage = {}; }
  };

  document.addEventListener('error', e => { if (e.target instanceof HTMLImageElement && e.target.classList.contains('ph')) e.target.remove(); }, true);
  // 페이지 이동 시 안내 키와 클릭 위치를 도착 화면에서 한 번만 사용한다.
  const guideActions = {
    save: 'save', answer: 'answer', accept: 'answer', report: 'review', sendReport: 'review',
    mod: 'review', join: 'join', adminNew: 'register', wide: 'search', hcat: 'feed',
    social: 'A05', area: 'A03', ad: 'A11', cat: 'feed', topic: 'search', search: 'search',
    write: 'write', submit: 'write', block: 'block', tr: 'A02', ai: 'A13', img: 'A08',
    gps: 'A04', map: 'A04', signup: 'A06', verify: 'A06', loginTest: 'account',
    sms: 'A07', push: 'A10', coupon: 'A11', redeem: 'A11', pay: 'A12', chat: 'A09',
    lang: 'A01', ltab: 'directory', stores: 'directory', meets: 'directory'
  };
  const pageGuides = {
    city: 'A03', login: 'account', me: 'account', saved: 'save', noti: 'A10',
    local: 'directory', store: 'A11', meetup: 'join', search: 'search', write: 'write',
    admin: 'review', biz: 'register'
  };
  let guideAction = S.sel;
  let explicitGuide = false;
  document.addEventListener('click', e => {
    const trigger = e.target.closest('#app [data-act], #app a[href], #app button[type=submit]');
    if (chat && trigger) guidePoint = chat.pointFor(e, trigger);
    const link = e.target.closest('#app a[href]');
    if (chat && link && !e.ctrlKey && !e.metaKey && !e.shiftKey && !link.target) {
      const target = Object.keys(pageGuides).find(name => link.getAttribute('href') === href(name));
      if (target) save(link.dataset.guide || pageGuides[target]);
    }
    const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
    const fn = A[el.dataset.act]; if (!fn) return;
    const action = el.dataset.act;
    explicitGuide = action === 'cost';
    guideAction = el.dataset.guide || guideActions[action] || null;
    if (explicitGuide) guideAction = el.dataset.id;
    if (action === 'go') guideAction = pageGuides[el.dataset.to];
    if (action === 'open' && !guideAction) guideAction = 'answer';
    if (action === 'answer' && !S.ans.trim()) guideAction = null;
    if (guideAction) S.sel = null;
    fn(el);
    if (S.sheet?.type === 'login') guideAction = 'account';
    if (action === 'submit' && !NAV) guideAction = null;
    done();
  });
  /* 머리말의 언어 메뉴는 바깥을 누르거나 Esc를 누르면 닫는다 */
  document.addEventListener('click', e => { document.querySelectorAll('.ghdrop[open]').forEach(d => { if (!d.contains(e.target)) d.open = false; }); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelectorAll('.ghdrop[open]').forEach(d => { d.open = false; }); });
  document.addEventListener('submit', e => {
    if (!e.target.matches('[data-form]')) return;
    e.preventDefault(); guideAction = 'search'; A.search(); done();
  });
  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('article[data-act]')) { e.preventDefault(); e.target.click(); }
    if (e.key === 'Escape' && document.getElementById('appview')) { closeApp(); render(); save(); }
    else if (e.key === 'Escape' && S.sheet) { S.sheet = null; render(); }
    else if (e.key === 'Escape' && APPVIEW) { try { window.parent.postMessage({ gl: 1, type: 'appclose' }, ORIGIN); } catch (err) { /* 바깥 창이 없으면 넘어간다 */ } }
  });
  document.addEventListener('input', e => {
    const b = e.target.dataset.bind; if (!b) return;
    const [a, k] = b.split('.'); if (k) S[a][k] = e.target.value; else S[a] = e.target.value;
    if (b === 'q') { const r = document.getElementById('results'); if (r) r.innerHTML = results(); }
    if (a === 'draft') { const dl = document.getElementById('dlang'); if (dl) dl.innerHTML = `${ic('globe')}${L('작성 언어', 'Language')}: ${GL.LANG[detect(S.draft.title + S.draft.body)]}`; }
    save();
  });
  const VIEWER_CMDS = ['role', 'lang', 'marks', 'cost', 'clearLog', 'jump', 'reset'];
  window.addEventListener('message', e => {
    const d = e.data, av = document.querySelector('#appview iframe');
    /* 휴대폰 틀 안에서 Esc를 누르면 닫는다 */
    if (av && e.source === av.contentWindow && d && d.gl === 1 && d.type === 'appclose') { closeApp(); render(); save(); return; }
    if (!EMBED || e.source !== window.parent || !d || d.gl !== 1 || d.type !== 'cmd') return;
    if (d.act === 'help') { chat?.open(); return; }
    if (!VIEWER_CMDS.includes(d.act)) return;
    A[d.act]({ dataset: d.data || {} }); done();
  });
  /* 뒤로 가기로 돌아왔을 때 저장된 상태를 다시 읽는다 */
  window.addEventListener('pageshow', e => { if (e.persisted) { load(); render(); } });

  /* ── 시작 ── */
  const flash = S.flash; S.flash = null;
  if (PAGE === 'home') S.biz.imp++;
  render(); save();
  if (flash) showToast(flash);
})();
