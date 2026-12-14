/* GLOBAL LOCAL 클릭형 껍데기 — 휴대폰 화면과 동작
   서버·DB·외부 호출 없음. 새로고침하면 처음 상태로 돌아간다. */
(function () {
  'use strict';
  const GL = window.GL, DB = GL.DB;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const S = GL.S = {
    view: 'app', role: 'member', lang: 'ko', marks: true,
    stack: [{ name: 'home' }], city: 'seoul', area: 'yeonnam', cat: 'all', q: '', wide: false, localTab: 'stores',
    sheet: null, sel: null, stepSel: '00', nav: true,
    saved: new Set(['p2']), tr: {}, trCache: new Set(), pending: new Set(), ai: new Set(), blocked: new Set(), joined: new Set(),
    coupons: {}, log: [], usage: {}, audit: [], push: false, adClicked: false,
    draft: { type: 'q', cat: 'life', title: '', body: '', img: 0 }, ans: '', signup: { email: '', type: 'traveler' },
    biz: { imp: 1, clicks: 0, issued: 0, redeemed: 0, budget: 100000 },
    calc: Object.assign({}, GL.CALC0), seq: 100
  };

  const L = (ko, en) => (S.lang === 'ko' ? ko : en);
  const P = o => (o ? (o[S.lang] || o.ko || o.orig) : '');
  GL.esc = esc; GL.L = L;

  /* ── 작은 부품 ── */
  const IC = {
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
    x: '<path d="M6 6l12 12M18 6 6 18"/>'
  };
  const ic = (n, c) => `<svg class="ic${c ? ' ' + c : ''}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
  GL.ic = ic;

  const user = id => DB.users[id];
  const meId = () => ({ member: 'me', biz: 'bizme', admin: 'adminme' }[S.role] || null);
  const types = () => ({ traveler: L('여행객', 'Traveler'), resident: L('거주 외국인', 'Resident'), local: L('현지 주민', 'Local'), biz: L('사업자', 'Business'), admin: L('운영자', 'Moderator') });
  const badge = t => `<span class="bdg bdg-${t}">${types()[t]}</span>`;
  const avatar = (u, lg) => `<span class="av av-${u.type}${lg ? ' av-lg' : ''}" aria-hidden="true">${esc(Array.from(u.name)[0])}</span>`;
  const ago = m => m < 60 ? L(`${m}분 전`, `${m}m ago`) : m < 1440 ? L(`${Math.floor(m / 60)}시간 전`, `${Math.floor(m / 60)}h ago`) : L(`${Math.floor(m / 1440)}일 전`, `${Math.floor(m / 1440)}d ago`);
  const mk = id => `<button type="button" class="mk k-${GL.cost(id).kind}${S.sel === id ? ' on' : ''}" data-act="cost" data-id="${id}" title="${esc(GL.cost(id).name)} — 눌러서 설계 메모 보기">${id}</button>`;
  GL.mk = mk;
  const city = () => GL.CITIES.find(c => c.id === S.city);
  const area = () => city().areas.find(a => a.id === S.area);
  const post = id => DB.posts.find(p => p.id === id);
  const top = () => S.stack[S.stack.length - 1];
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
  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }

  /* ── 이동 ── */
  function go(name, params) { S.stack.push(Object.assign({ name }, params || {})); S.sheet = null; S.nav = true; if (name === 'home') S.biz.imp++; }
  function tab(name) { S.stack = [{ name }]; S.sheet = null; S.nav = true; if (name === 'home') S.biz.imp++; }
  function back() { if (S.stack.length > 1) S.stack.pop(); else S.stack = [{ name: 'home' }]; S.sheet = null; S.nav = true; }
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
      const note = miss ? L('번역 미연동 · 준비된 샘플 없음 → 원문 표시', 'Translation not connected · no sample → original shown') : L('자동 번역 · Mock 샘플', 'Auto-translated · mock sample');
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
        <span class="cnt">${ic('chat')}${n}</span>
        <button type="button" class="savebtn${saved ? ' on' : ''}" data-act="save" data-id="${p.id}" aria-pressed="${saved}" aria-label="${L('저장', 'Save')}">${ic('mark')}</button>
      </div>
    </article>`;
  }
  function adCard() {
    const s = DB.stores[0];
    return `<article class="card ad" data-act="ad" tabindex="0" role="link">
      <div class="cmeta"><span class="adtag">${L('광고', 'Ad')}</span><b>${esc(P(s.name))}</b><span class="dim">${L('가상 매장', 'Sample store')}</span><span class="sp"></span>${mk('A11')}</div>
      <h3>${esc(P(s.coupon))}</h3>
      <p class="exc">${esc(P(s.intro))}</p>
    </article>`;
  }
  const visible = () => DB.posts.filter(p => !p.hidden && !S.blocked.has(p.author));

  /* ── 화면 ── */
  const SC = {};

  SC.home = () => {
    const list = visible().filter(p => p.area === S.area && (S.cat === 'all' || p.cat === S.cat || (S.cat === 'q' && p.type === 'q')));
    const cards = list.map(card);
    if (S.area === 'yeonnam' && S.cat === 'all' && cards.length > 1) cards.splice(2, 0, adCard());
    return `<header class="top home">
        <button type="button" class="citybtn" data-act="go" data-to="city">${ic('pin')}<span><b>${esc(P(area().name))}</b><small>${esc(P(city().name))}</small></span>${ic('down')}</button>
        <span class="sp"></span>${mk('A10')}
        <button type="button" class="iconbtn" data-act="go" data-to="noti" aria-label="${L('알림', 'Notifications')}">${ic('bell')}<i class="dot"></i></button>
      </header>
      <button type="button" class="ask" data-act="write">
        <span class="ask-q">Q</span>
        <span><b>${L('동네 사람에게 물어보세요', 'Ask the neighborhood')}</b><small>${L('어떤 언어로 써도 됩니다', 'Write in any language')}</small></span>
        ${ic('right')}
      </button>
      <div class="chips" role="tablist">${GL.CATS.map(c => `<button type="button" role="tab" aria-selected="${S.cat === c.id}" class="chip${S.cat === c.id ? ' on' : ''}" data-act="cat" data-id="${c.id}">${L(c.ko, c.en)}</button>`).join('')}</div>
      <div class="feed">${cards.join('') || empty(L('아직 글이 없어요', 'Nothing here yet'), L('첫 질문을 남겨 보세요', 'Be the first to ask'))}</div>`;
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
      <button type="button" class="ghost wide" data-act="loginTest">${L('테스트 계정으로 로그인', 'Log in with test account')}</button>
      <div class="or"><span>${L('또는', 'or')}</span></div>
      <div class="row"><div class="socials">${['Google', 'Apple', 'Kakao'].map(n => `<button type="button" class="ghost" data-act="social" data-v="${n}">${n}</button>`).join('')}</div>${mk('A05')}</div>
      <div class="row"><button type="button" class="ghost grow" data-act="sms">${L('휴대폰 인증 (비활성)', 'Phone verification (off)')}</button>${mk('A07')}</div>
    </div>`;
  };

  SC.me = () => {
    const id = meId();
    if (!id) return `<header class="top"><h1>${L('내 정보', 'Me')}</h1></header><div class="form">${empty(L('로그인하면 질문하고 저장할 수 있어요', 'Log in to ask and save'), '')}<button type="button" class="btn wide" data-act="go" data-to="login">${L('가입·로그인', 'Sign up / Log in')}</button></div>`;
    const u = user(id);
    const item = (act, label, sub, extra, lock) => `<button type="button" class="mrow" data-act="${act}">${lock ? ic('lock') : ''}<span><b>${label}</b>${sub ? `<small>${sub}</small>` : ''}</span><span class="sp"></span>${extra || ''}${ic('right')}</button>`;
    return `<header class="top"><h1>${L('내 정보', 'Me')}</h1></header>
      <div class="profile">${avatar(u, true)}<div><b>${esc(u.name)}</b>${badge(u.type)}<small class="dim">${L('가상 계정', 'Sample account')} · ${esc(P(area().name))}</small></div></div>
      <div class="menu">
        ${item('go" data-to="saved', L('저장한 글', 'Saved posts'), S.saved.size + L('개', ''))}
        <div class="mrow static"><span><b>${L('화면 언어', 'Display language')}</b><small>${L('일본어·중국어·태국어는 확장 후보', 'Japanese, Chinese and Thai are planned')}</small></span><span class="sp"></span>${mk('A01')}
          <span class="seg sm"><button type="button" class="${S.lang === 'ko' ? 'on' : ''}" aria-pressed="${S.lang === 'ko'}" data-act="lang" data-v="ko">한국어</button><button type="button" class="${S.lang === 'en' ? 'on' : ''}" aria-pressed="${S.lang === 'en'}" data-act="lang" data-v="en">EN</button></span></div>
        ${item('go" data-to="noti', L('알림', 'Notifications'), S.push ? L('푸시 켜짐 (가상)', 'Push on (sample)') : L('앱 안에서만', 'In-app only'))}
        ${item('gate" data-to="biz" data-role="biz', L('사업자 센터', 'Business center'), L('매장·쿠폰·광고 성과', 'Store, coupons, ad results'), '', S.role !== 'biz')}
        ${item('gate" data-to="admin" data-role="admin', L('운영자 검수', 'Moderation'), L('신고 처리와 이력', 'Reports and history'), '', S.role !== 'admin')}
        ${item('go" data-to="soon', L('확장 예정 기능', 'Coming later'), L('마켓 · AI 도우미 · 채팅', 'Market · AI helper · Chat'))}
        ${item('logout', L('로그아웃', 'Log out'))}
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
    const s = DB.stores.find(x => x.id === cur.id), c = S.coupons[s.id];
    return hdr(P(s.name)) + `<div class="detail">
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
    const m = DB.meetups.find(x => x.id === cur.id), full = m.n >= m.cap, joined = S.joined.has(m.id), h = user(m.host);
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

  SC.biz = () => {
    const b = S.biz, spent = b.redeemed * 2000, won = n => n.toLocaleString('ko-KR') + L('원', ' KRW');
    const tile = (label, v, sub) => `<div class="tile"><small>${label}</small><b>${v}</b>${sub ? `<span>${sub}</span>` : ''}</div>`;
    return hdr(L('사업자 센터', 'Business center'), `<span class="stage-tag">${L('1차 확장', 'Phase 2')}</span>`) + `<div class="form">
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
      <p class="hint">${L('이 캠페인은 쿠폰 사용 건만 과금합니다. 같은 방문에 클릭 요금을 겹쳐 받지 않습니다. 피드의 광고 → 쿠폰 받기 → 사용 처리를 눌러 보면 숫자가 바뀝니다.', 'This campaign charges only for redeemed coupons, never for the click as well. Tap the feed ad → get coupon → mark as used to see the numbers move.')}</p>
      <div class="plan"><div><b>${L('사업자 구독', 'Business plan')}</b><small>${L('다국어 페이지 · 쿠폰 · 통계 — 월 39,000원부터 (가설)', 'Multilingual page · coupons · stats — from 39,000 KRW/mo (assumed)')}</small></div><button type="button" class="ghost" data-act="pay">${L('구독 신청', 'Subscribe')}</button>${mk('A12')}</div>
    </div>`;
  };

  SC.admin = () => {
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

  function phone() {
    const cur = top();
    const tabs = [['home', 'home', L('홈', 'Home')], ['search', 'search', L('검색', 'Search')], ['write', 'plus', L('글쓰기', 'Write')], ['local', 'shop', L('동네', 'Around')], ['me', 'user', L('내 정보', 'Me')]];
    const root = S.stack[0].name;
    return `<div class="addr"><span class="lk">${ic('lock')}</span><span class="url">localhost:3000/<b>${S.lang}</b>/${S.city}/${S.area}</span>${mk('A15')}${mk('A16')}${mk('A14')}</div>
      <div class="phone">
        <div class="stat"><span>9:41</span><span class="fake">${L('가상 데이터', 'Sample data')}</span></div>
        <div class="scr${S.nav ? ' enter' : ''}" id="scr">${SC[cur.name](cur)}</div>
        ${sheet()}
        <nav class="nav" aria-label="${L('주 메뉴', 'Main')}">${tabs.map(([n, i, l]) => `<button type="button" class="${n === 'write' ? 'fab ' : ''}${root === n ? 'on' : ''}" data-act="${n === 'write' ? 'write' : 'tab'}" data-to="${n}" ${root === n ? 'aria-current="page"' : ''}>${ic(i)}<span>${l}</span></button>`).join('')}</nav>
      </div>`;
  }
  GL.phone = phone;

  /* ── 그리기 ── */
  function render() {
    const scr = document.getElementById('scr'), keep = scr && !S.nav ? scr.scrollTop : 0;
    const act = document.activeElement, fid = act && act.id && !S.nav ? act.id : null, pos = fid && act.selectionStart != null ? act.selectionStart : null;
    document.body.classList.toggle('marks-on', S.marks);
    document.documentElement.lang = S.view === 'app' ? S.lang : 'ko';
    GL.renderRail();
    document.getElementById('stage').innerHTML = S.view === 'app' ? phone() : S.view === 'steps' ? GL.renderSteps() : GL.renderCalc();
    document.getElementById('stage').className = 'stage v-' + S.view;
    GL.renderInsp();
    if (S.view === 'calc') GL.calcUpdate();
    const n = document.getElementById('scr'); if (n) n.scrollTop = keep;
    if (fid) { const f = document.getElementById(fid); if (f) { f.focus(); if (pos != null && f.setSelectionRange && f.type !== 'email') { try { f.setSelectionRange(pos, pos); } catch (e) { /* 일부 입력 유형은 지원하지 않음 */ } } } }
    S.nav = false;
  }
  GL.render = render;

  /* ── 동작 ── */
  const A = {
    back, closeSheet() { S.sheet = null; },
    go(el) { go(el.dataset.to, el.dataset.id ? { id: el.dataset.id } : null); },
    tab(el) { tab(el.dataset.to); },
    open(el) { go('post', { id: el.dataset.id }); },
    write() { if (needLogin()) return; go('write'); },
    cat(el) { S.cat = el.dataset.id; },
    wide(el) { S.wide = el.dataset.v === '1'; },
    ltab(el) { S.localTab = el.dataset.v; },
    dtype(el) { S.draft.type = el.dataset.v; },
    dcat(el) { S.draft.cat = el.dataset.id; },
    stype(el) { S.signup.type = el.dataset.v; },
    lang(el) { S.lang = el.dataset.v; S.sel = 'A01'; },
    cost(el) { S.sel = el.dataset.id; },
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
      setTimeout(() => { S.pending.delete(key); S.tr[key] = 1; S.trCache.add(key); logCall('A02', `번역 ${pair}`, n, '자'); render(); }, 650);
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
      S.stack = [{ name: 'home' }, { name: 'post', id: p.id }]; S.nav = true;
      toast(L('글을 올렸어요', 'Posted'));
    },
    more(el) { S.sheet = { type: 'more', id: el.dataset.id }; },
    report(el) { if (needLogin()) return; S.sheet = { type: 'report', kind: el.dataset.kind, pid: el.dataset.pid, aid: el.dataset.aid }; },
    sendReport(el) {
      const s = S.sheet;
      DB.reports.unshift({ id: 'r' + (++S.seq), kind: s.kind, pid: s.pid, aid: s.aid, reason: el.dataset.reason, by: meId(), status: 'open' });
      S.sheet = null; toast(L('신고를 접수했어요 — 운영자 검수 큐에 들어갑니다', 'Report received — added to the moderation queue'));
    },
    block(el) { S.blocked.add(el.dataset.id); S.sheet = null; S.stack = [{ name: 'home' }]; S.nav = true; toast(L('차단했어요. 이 사용자의 글이 보이지 않습니다', 'Blocked. Their posts are now hidden')); },
    del(el) { DB.posts = DB.posts.filter(p => p.id !== el.dataset.id); S.sheet = null; S.stack = [{ name: 'home' }]; S.nav = true; toast(L('삭제했어요', 'Deleted')); },
    area(el) { S.area = el.dataset.id; S.cat = 'all'; S.sel = 'A03'; tab('home'); },
    gps() { logCall('A04', '위치 → 지역 변환(지오코딩)', 1, '회'); toast(L('위치를 요청하지 않습니다. 지역을 직접 골라 주세요', 'Location is not requested. Please pick an area')); },
    map() { logCall('A04', '지도 로드', 1, '회'); toast(L('지도는 아직 연결하지 않았어요', 'The map is not connected yet')); },
    signup() { logCall('A06', '인증 메일 발송', 1, '통'); S.sheet = { type: 'inbox' }; },
    verify() { S.role = 'member'; DB.users.me.type = S.signup.type; S.sheet = null; tab('home'); toast(L('가입을 마쳤어요 (가상 계정)', 'Signed up (sample account)')); },
    loginTest() { S.role = 'member'; tab('home'); toast(L('테스트 계정으로 들어왔어요', 'Logged in with the test account')); },
    social(el) { logCall('A05', `${el.dataset.v} 로그인 요청`, 1, '회'); S.role = 'member'; tab('home'); toast(L(`${el.dataset.v} 창은 열지 않았어요 — 테스트 계정으로 들어왔습니다`, `No ${el.dataset.v} window was opened — test account used`)); },
    sms() { S.sel = 'A07'; toast(L('휴대폰 인증은 꺼져 있습니다', 'Phone verification is off')); },
    logout() { S.role = 'guest'; tab('home'); toast(L('로그아웃했어요', 'Logged out')); },
    push() { S.push = !S.push; if (S.push) { logCall('A10', '푸시 발송', 1, '건'); toast(L('실제 푸시는 보내지 않습니다', 'No real push is sent')); } },
    gate(el) {
      if (S.role !== el.dataset.role) return toast(el.dataset.role === 'biz' ? L('사업자 계정만 들어갈 수 있어요. 왼쪽 「보는 사람」을 사업자로 바꿔 보세요', 'Business accounts only. Switch the viewer on the left') : L('운영자만 들어갈 수 있어요. 왼쪽 「보는 사람」을 운영자로 바꿔 보세요', 'Moderators only. Switch the viewer on the left'));
      go(el.dataset.to);
    },
    ad() { if (!S.adClicked) { S.adClicked = true; S.biz.clicks++; } S.sel = 'A11'; go('store', { id: 's1' }); },
    coupon(el) { if (needLogin()) return; S.coupons[el.dataset.id] = { code: 'GL-' + Math.random().toString(36).slice(2, 6).toUpperCase() + '-' + (1000 + Math.floor(Math.random() * 9000)), used: false }; S.biz.issued++; S.sel = 'A11'; toast(L('쿠폰을 받았어요', 'Coupon added')); },
    redeem(el) { S.coupons[el.dataset.id].used = true; S.biz.redeemed++; S.sel = 'A11'; toast(L('사용 처리했어요 — 사업자 센터의 숫자가 바뀝니다', 'Marked as used — business figures updated')); },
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
    /* 바깥 패널 */
    view(el) { S.view = el.dataset.v; S.nav = true; },
    role(el) { S.role = el.dataset.v; if (['biz', 'admin'].includes(top().name) && top().name !== S.role) tab('me'); S.sheet = null; },
    marks() { S.marks = !S.marks; },
    jump(el) { const d = el.dataset; S.view = 'app'; if (d.role) S.role = d.role; else if (S.role === 'guest' && ['write', 'saved'].includes(d.to)) S.role = 'member'; if (d.to === 'home') S.biz.imp++; S.stack = d.to === 'home' ? [{ name: 'home' }] : [{ name: 'home' }, Object.assign({ name: d.to }, d.id ? { id: d.id } : {})]; if (['search', 'local', 'me'].includes(d.to)) S.stack = [{ name: d.to }]; S.sheet = null; S.nav = true; },
    step(el) { S.stepSel = el.dataset.id; S.view = 'steps'; },
    calcReset() { S.calc = Object.assign({}, GL.CALC0); S.nav = true; },
    clearLog() { S.log = []; S.usage = {}; }
  };

  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
    const fn = A[el.dataset.act]; if (!fn) return;
    fn(el); render();
  });
  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('article[data-act]')) { e.preventDefault(); e.target.click(); }
    if (e.key === 'Escape' && S.sheet) { S.sheet = null; render(); }
  });
  document.addEventListener('input', e => {
    const b = e.target.dataset.bind; if (!b) return;
    if (b.startsWith('calc.')) { S.calc[b.slice(5)] = +e.target.value; return GL.calcUpdate(); }
    const [a, k] = b.split('.'); if (k) S[a][k] = e.target.value; else S[a] = e.target.value;
    if (b === 'q') document.getElementById('results').innerHTML = results();
    if (a === 'draft') { const dl = document.getElementById('dlang'); if (dl) dl.innerHTML = `${ic('globe')}${L('작성 언어', 'Language')}: ${GL.LANG[detect(S.draft.title + S.draft.body)]}`; }
  });

  GL.start = render;
})();
