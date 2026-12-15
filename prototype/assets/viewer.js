/* GLOBAL LOCAL 프로토타입 뷰어 — 실제 화면(../index.html)을 틀 안에 띄우고 옆에 설계 메모를 붙인다.
   web.html은 브라우저 창 틀, app.html은 휴대폰 틀. 실제 화면과는 창 사이 메시지로만 주고받는다. */
(function () {
  'use strict';
  const GL = window.GL;
  const MODE = document.body.dataset.mode === 'app' ? 'app' : 'web';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  GL.esc = esc;
  /* view·stepSel·calc는 뷰어가 직접 갖고, 나머지는 틀 안의 실제 화면이 알려 준 값을 받아 적는다 */
  const S = GL.S = { view: 'screen', stepSel: '00', calc: Object.assign({}, GL.CALC0),
    page: 'home', role: 'member', lang: 'ko', marks: true, sel: null, action: null, log: [], usage: {}, city: 'seoul', area: 'yeonnam', live: false };
  const svg = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const IC_X = svg('<path d="M6 6l12 12M18 6 6 18"/>');
  const menuIcon = svg('<path d="M3 5h18M3 12h18M3 19h18"/>');
  const webIcon = svg('<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4M8 21h8"/>');
  const phoneIcon = svg('<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>');
  const mk = id => `<button type="button" class="mk k-${GL.cost(id).kind}${S.sel === id ? ' on' : ''}" data-act="cost" data-id="${id}" title="${esc(GL.cost(id).name)}">${id}</button>`;
  const KIND = { ext: '외부 서비스 요금 확인', opt: '도입 방식에 따라 달라짐', in: '인력과 서버 비용' };
  const chip = id => { const c = GL.cost(id); return `<button type="button" class="cchip k-${c.kind}${S.sel === id ? ' on' : ''}" data-act="cost" data-id="${id}"><b>${id}</b>${esc(c.name)}</button>`; };
  const stepBtns = s => s.split('/').map(x => x.trim()).map(x => `<button type="button" class="slink" data-act="step" data-id="${x}">STEP ${x}</button>`).join(' ');

  /* ── 왼쪽 조작판 ── */
  GL.renderRail = () => {
    const cur = S.page, screen = S.view === 'screen';
    const roles = [['guest', '게스트'], ['member', '회원'], ['admin', '운영자']];
    const jumps = [
      ['기본 기능', [['city', '도시·지역 선택'], ['login', '가입·로그인'], ['home', '홈'], ['post', '질문 상세·번역', 'p2'], ['write', '글쓰기'], ['search', '검색'], ['saved', '저장함'], ['me', '내 정보'], ['noti', '알림']]],
      ['확장 맛보기', [['local', '매장·모임'], ['store', '매장·쿠폰', 's1'], ['meetup', '모임 상세', 'm1'], ['biz', '매장·광고 관리', '', 'admin'], ['soon', '확장 예정']]],
      ['운영', [['admin', '운영자 검수', '', 'admin']]]
    ];
    const frameTab = (mode, label, file, icon) => MODE === mode
      ? `<button type="button" aria-pressed="${screen}" class="${screen ? 'on' : ''}" data-act="view" data-v="screen">${icon}${label}</button>`
      : `<a href="${file}">${icon}${label}</a>`;
    document.getElementById('toolbar').innerHTML = `
      <div class="brand">
        <button type="button" class="menu-btn" data-act="menu" aria-expanded="${document.body.classList.contains('menu-open')}" aria-controls="rail" aria-label="화면 목록">${menuIcon}</button>
        <span class="wm">디아크</span><span class="tagline">프로토타입</span>
      </div>
      <nav class="vtabs" aria-label="보기">
        ${frameTab('web', '웹 화면', 'web.html', webIcon)}
        ${frameTab('app', '앱 화면', 'app.html', phoneIcon)}
        <button type="button" aria-pressed="${S.view === 'steps'}" class="${S.view === 'steps' ? 'on' : ''}" data-act="view" data-v="steps">개발 단계</button>
        <button type="button" aria-pressed="${S.view === 'calc'}" class="${S.view === 'calc' ? 'on' : ''}" data-act="view" data-v="calc">비용·수익</button>
      </nav>
      <a class="open-site" href="../index.html" target="_blank" rel="noopener">시안만 새 창에서 보기 ↗</a>
      ${MODE === 'web' && screen ? '<button class="to-guide" data-act="help">기능·비용 안내</button>' : '<a class="to-guide" href="#insp">기능·비용 ↓</a>'}`;
    document.getElementById('rail').innerHTML = `
      <div class="rail-title">${screen ? '미리보기 설정' : '보기 안내'}<button type="button" class="menu-btn" data-act="menu" aria-label="화면 목록 닫기">${IC_X}</button></div>
      ${screen ? `
      <div class="rgroup"><span class="rlabel">보는 사람</span>
        <div class="pills">${roles.map(([v, l]) => `<button type="button" class="${S.role === v ? 'on' : ''}" aria-pressed="${S.role === v}" data-act="role" data-v="${v}">${l}</button>`).join('')}</div></div>
      <div class="rgroup"><span class="rlabel">화면 언어</span>
        <div class="pills">${[['ko', '한국어'], ['en', 'English']].map(([v, l]) => `<button type="button" class="${S.lang === v ? 'on' : ''}" aria-pressed="${S.lang === v}" data-act="lang" data-v="${v}">${l}</button>`).join('')}</div></div>
      <div class="rgroup"><button type="button" class="tog" role="switch" aria-checked="${S.marks}" data-act="marks"><span class="sw${S.marks ? ' on' : ''}"><i></i></span>기능별 비용 표식 보기</button>
        <details class="legend"><summary>비용 표식 읽는 법</summary><ul>
          <li><span class="mk k-ext">A02</span>${KIND.ext}</li>
          <li><span class="mk k-opt">A08</span>${KIND.opt}</li>
          <li><span class="mk k-in">A11</span>${KIND.in}</li>
        </ul></details></div>
      <div class="rgroup jumps">
        ${jumps.map(([g, list]) => `<div class="jg"><span>${g}</span>${list.map(([to, l, id, role]) => `<button type="button" aria-current="${cur === to ? 'page' : 'false'}" class="jlink${cur === to ? ' on' : ''}" data-act="jump" data-to="${to}"${id ? ` data-id="${id}"` : ''}${role ? ` data-role="${role}"` : ''}>${l}</button>`).join('')}</div>`).join('')}
      </div>
      <button type="button" class="rlink" data-act="reset">처음 상태로 되돌리기</button>` : `<p class="rnote">${S.view === 'steps' ? '단계를 누르면 하는 일과 그 단계에서 걸리는 API·비용 항목이 나옵니다.' : '슬라이더를 움직이면 숫자가 바로 바뀝니다. 모든 값은 가설입니다.'}</p>`}
      <a class="rail-site" href="../index.html" target="_blank" rel="noopener">시안만 새 창에서 보기 ↗</a>`;
  };

  /* ── 오른쪽 설계 메모 ── */
  let lastPanel = '';
  function costDetails(c) {
    const row = (label, value) => value ? `<dt>${label}</dt><dd>${esc(value)}</dd>` : '';
    return `<details class="connection">
      <summary>연결 조건과 계산 기준 · ${c.id}</summary>
      <dl>
        ${row('서비스', c.name)}
        ${row('진행 상태', c.status)}
        ${row('검토 항목', c.tags.join(' · '))}
        ${row('연결 방식', c.ext)}
        ${row('비용 단위', c.unit)}
        ${row('계산식', c.formula)}
        ${row('전송할 정보', c.sends)}
        ${row('시안의 대체 방식', c.fallback)}
        <dt>관련 단계</dt><dd>${stepBtns(c.step)}</dd>
        ${row('시범 운영 제안', c.pilot)}
      </dl>
      <p class="demo"><b>시안에서 해보기</b>${esc(c.demo)}</p>
      ${c.note ? `<p class="note">${esc(c.note)}</p>` : ''}
    </details>`;
  }

  function guideCard(key, selected) {
    const guide = GL.GUIDE[key], cost = GL.cost(key);
    return `<section class="guide" aria-label="기능별 점검 결과">
      <div class="guide-head">
        <h3>${esc(guide.name)}</h3>
        <span>${esc(guide.status)}</span>
        ${selected ? `<button class="xbtn" data-act="cost" data-id="" aria-label="선택 해제">${IC_X}</button>` : ''}
      </div>
      <dl class="checks">
        <dt>지금 할 수 있는 일</dt><dd>${esc(guide.now)}</dd>
        <dt>여기서 막혀요</dt><dd>${esc(guide.limit)}</dd>
        <dt>비용이 드는 때</dt><dd>${esc(guide.cost)}</dd>
      </dl>
      ${cost ? costDetails(cost) : ''}
    </section>`;
  }

  function guideList(keys, current) {
    return `<div class="guide-list">${keys.map(key => {
      const guide = GL.GUIDE[key], cost = GL.cost(key);
      const marker = cost ? `<b class="mk k-${cost.kind}">${key}</b>` : '';
      return `<button type="button" data-act="cost" data-id="${key}" aria-pressed="${current === key}">
        <span>${esc(guide.name)}</span>${marker}<small>${esc(guide.status)}</small>
      </button>`;
    }).join('')}</div>`;
  }

  GL.renderInsp = () => {
    const panel = document.getElementById('insp');
    const screen = S.view === 'screen';
    const steps = S.view === 'steps';
    const selection = S.action || S.sel;
    const page = GL.SCREENS[S.page];
    const step = GL.STEPS.find(item => item.id === S.stepSel);
    const keys = screen ? [...(GL.SCREEN_ACTIONS[S.page] || []), ...page.costs] : step.costs;
    const current = selection || (screen ? keys[0] : null);
    const context = [S.view, screen ? S.page : S.stepSel, current, Boolean(selection)].join('/');
    const samePanel = context === lastPanel;
    const restoreFocus = samePanel && panel.contains(document.activeElement);
    const expanded = samePanel ? [...panel.querySelectorAll('details[open]')].map(el => el.className) : [];
    const title = screen ? page.title : steps ? step.title : '비용과 수익';
    const meta = screen ? stepBtns(page.step) : steps ? 'STEP ' + step.id : '가상 계산';
    const access = ['admin', 'biz'].includes(S.page) && S.role !== 'admin'
      ? '왼쪽에서 운영자를 선택하면 이 화면을 볼 수 있어요.'
      : ['write', 'saved', 'me'].includes(S.page) && S.role === 'guest'
        ? '왼쪽에서 회원을 선택하면 이 기능을 시험할 수 있어요.' : '';
    let ctx = `<header class="ihead">
        <div><span>기능 점검과 비용</span>${meta}</div>
        <h2>${esc(title)}</h2>
        <p>시안에서 실제 결제는 발생하지 않아요.</p>
      </header>
      ${screen && access ? `<p class="access">${access}</p>` : ''}
      ${steps ? `<p class="step-cost">${GL.STEP_COSTS[step.id]}</p>` : ''}
      ${current ? guideCard(current, selection) : ''}`;
    if (screen) {
      ctx += `<section class="isec"><h4>이 화면의 기능별 상태</h4>${guideList(keys, current)}</section>
        <details class="common"><summary>웹 공개와 유지 비용</summary>${guideList(['A15','A16','A14'], current)}
          <p class="nil">앱스토어에 출시할 때는 개발자 등록비와 기기별 테스트·업데이트 비용을 따로 잡아요.</p>
        </details>
        <details class="technical"><summary>개발용 메모 · 내부 API 설계</summary>
          <ul class="apis">${page.apis.map(a => `<li><code>${esc(a)}</code></li>`).join('')}</ul>
        </details>`;
    } else {
      if (steps && keys.length) ctx += `<section class="isec"><h4>이 단계의 기능</h4>${guideList(keys, current)}</section>`;
      ctx += `<section class="isec"><h4>전체 비용 항목</h4><div class="chipset">${GL.COST.map(x => chip(x.id)).join('')}</div></section>`;
    }
    const used = Object.keys(S.usage);
    const fmt = n => (Number.isInteger(n) ? n.toLocaleString('ko-KR') : n.toFixed(1));
    const log = `<section class="isec log"><h4>모의 사용 기록${used.length ? `<button type="button" class="slink" data-act="clearLog">지우기</button>` : ''}</h4>
        <p class="nil">버튼을 눌러 본 기록이에요. 실제 청구량은 서비스 요금제에 따라 달라져요.</p>
        ${used.length ? `
          <table class="tot"><tbody>${used.map(id => { const u = S.usage[id]; return `<tr><td><button type="button" class="mk k-${GL.cost(id).kind}" data-act="cost" data-id="${id}">${id}</button></td><td>${esc(GL.cost(id).name)}</td><td class="num">${u.calls}회</td><td class="num">${fmt(u.n)}${esc(u.unit)}</td></tr>`; }).join('')}</tbody></table>
          <ol class="ent">${S.log.slice(0, 8).map(e => `<li><span>${e.id}</span>${esc(e.what)}<b>${fmt(e.n)}${esc(e.unit)}</b></li>`).join('')}</ol>`
          : `<p class="nil">번역 보기, 소셜 로그인, 지도 같은 기능을 눌러 보면 여기에 쌓입니다.</p>`}
      </section>`;
    panel.innerHTML = ctx + log;
    for (const detail of panel.querySelectorAll('details')) {
      detail.open = expanded.includes(detail.className);
    }
    if (restoreFocus) panel.querySelector('.xbtn, .guide-list [aria-pressed="true"]')?.focus({ preventScroll: true });
    if (!samePanel) {
      panel.scrollTop = 0;
      if (selection && panel.offsetTop >= stage.offsetTop + stage.offsetHeight) panel.scrollIntoView();
    }
    lastPanel = context;
  };

  /* ── 개발 단계 ── */
  const GROUP = { mvp: 'MVP 경로', ext: '확장', gate: '승인 관문' };
  GL.renderSteps = () => {
    const sel = GL.STEPS.find(s => s.id === S.stepSel) || GL.STEPS[0];
    const nodes = GL.STEPS.map(s => `<button type="button" class="node g-${s.group}${s.id === sel.id ? ' on' : ''}" aria-pressed="${s.id === sel.id}" data-act="step" data-id="${s.id}">
        <i>${s.id}</i><span>${esc(s.title)}</span><small>${GROUP[s.group]}${s.costs.length ? ` · 비용 항목 ${s.costs.length}` : ''}</small></button>`).join('');
    const road = GL.ROADMAP.map(r => `<tr><th scope="row">${r.when}</th><td>${esc(r.plan)}<small>목표(가설): ${esc(r.goal)}</small></td>
        <td>${r.steps.map(x => `<button type="button" class="slink" data-act="step" data-id="${x}">${x}</button>`).join(' ')}</td>
        <td>${r.costs.length ? `<div class="chipset">${r.costs.map(chip).join('')}</div>` : '없음'}<small>${esc(r.money)}</small></td></tr>`).join('');
    return `<div class="page">
      <header class="phd"><span class="eyebrow">DEVELOPMENT PLAN</span><h1>개발은 이렇게 진행됩니다</h1>
        <p>단계를 선택하면 오른쪽에서 필요한 인력과 결제 시점을 확인할 수 있어요. 로컬 개발에도 작업 시간이 들고, 유료 서비스를 연결하면 사용료가 추가돼요.</p></header>
      <div class="path"><span>먼저 가는 길</span>${['00', '01', '02', '03', '04', '05', '10'].map(x => `<b>${x}</b>`).join('<i>→</i>')}<i>→</i><em>MVP 검증</em><i>→</i>${['06', '07', '08', '09'].map(x => `<b class="e">${x}</b>`).join('')}<i>→</i><b class="g">11</b></div>
      <div class="track">${nodes}</div>
      <section class="paper sdetail">
        <div class="sd-head"><span class="num">STEP ${sel.id}</span><h2>${esc(sel.title)}</h2><span class="gtag g-${sel.group}">${GROUP[sel.group]}</span><span class="sp"></span><span class="state">${sel.id === '00' ? '문서 작성 완료 · 검토 대기' : sel.id === '01' ? '다음 차례 · 승인 대기' : '앞 단계 승인 뒤 시작'}</span></div>
        <p class="goal">${esc(sel.goal)}</p>
        <div class="cols">
          <div><h4>하는 일</h4><ul>${sel.scope.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
          <div><h4>결과물</h4><p>${esc(sel.out)}</p><h4>끝나는 조건</h4><p>${esc(sel.done)}</p>
            <h4>이 단계에 걸린 API·비용 항목</h4>${sel.costs.length ? `<div class="chipset">${sel.costs.map(chip).join('')}</div>` : '<p>외부 서비스 없이 진행할 수 있어요. 작업 시간은 따로 계산해요.</p>'}
            ${sel.gate ? `<h4>시작 전에 필요한 승인</h4><p>${esc(sel.gate)}</p>` : ''}</div>
        </div>
        ${sel.note ? `<p class="pnote">${esc(sel.note)}</p>` : ''}
      </section>
      <section class="paper">
        <h2>기획서의 90일 일정과 맞춰 보기</h2>
        <p class="sub">기획서 06장의 로드맵에 개발 단계와 승인 항목을 이어 붙인 것입니다. 연결은 제안이며, 확정 기준은 ROADMAP.md를 따릅니다.</p>
        <div class="tblwrap"><table class="rm"><thead><tr><th scope="col">기간</th><th scope="col">기획서의 실행 내용</th><th scope="col">필요한 단계</th><th scope="col">먼저 받아야 할 승인 · 비용</th></tr></thead><tbody>${road}</tbody></table></div>
      </section>
    </div>`;
  };

  /* ── 비용·수익 계산 ── */
  const SL = {
    mau: ['월 활성 이용자', 0, 200000, 1000, v => v.toLocaleString('ko-KR') + '명'], visits: ['1인당 월 방문', 1, 30, 1, v => v + '회'], ads: ['방문당 광고 노출', 1, 5, 1, v => v + '회'],
    ctr: ['광고 클릭률', 0.5, 10, 0.5, v => v + '%'], cpc: ['클릭당 단가', 100, 500, 10, v => v.toLocaleString('ko-KR') + '원'],
    redeem: ['월 쿠폰 사용', 0, 10000, 100, v => v.toLocaleString('ko-KR') + '건'], cpa: ['사용 건당 단가', 1000, 5000, 100, v => v.toLocaleString('ko-KR') + '원'],
    subs: ['구독 사업자', 0, 500, 5, v => v + '곳'], fee: ['월 구독료', 39000, 99000, 1000, v => v.toLocaleString('ko-KR') + '원'],
    opex: ['월 운영비', 5000000, 50000000, 500000, v => won(v)],
    items: ['월 신규 글·댓글', 0, 200000, 1000, v => v.toLocaleString('ko-KR') + '건'], chars: ['글 하나의 평균 길이', 20, 1000, 10, v => v + '자'], langs: ['번역해 줄 언어 수', 1, 5, 1, v => v + '개'],
    cache: ['캐시로 재사용되는 비율', 0, 90, 5, v => v + '%'], price: ['100만 자당 단가', 0, 100000, 1000, v => v.toLocaleString('ko-KR') + '원']
  };
  function won(n) {
    const a = Math.abs(n), sign = n < 0 ? '−' : '';
    if (a >= 1e8) return sign + (a / 1e8).toFixed(2).replace(/\.?0+$/, '') + '억 원';
    if (a >= 1e4) return sign + Math.round(a / 1e4).toLocaleString('ko-KR') + '만 원';
    return sign + Math.round(a).toLocaleString('ko-KR') + '원';
  }
  const slider = k => { const [label, min, max, step] = SL[k]; return `<label class="sl"><span>${label}</span><output id="o-${k}"></output><input type="range" data-bind="calc.${k}" min="${min}" max="${max}" step="${step}" value="${S.calc[k]}"></label>`; };

  GL.renderCalc = () => `<div class="page">
      <header class="phd"><span class="eyebrow">COST &amp; REVENUE</span><h1>비용과 수익을 움직여 보기</h1>
        <p>기획서 05장의 가설 숫자에서 시작합니다. 실측 전 가정이며 매출 예측이 아닙니다.</p></header>
      <section class="paper">
        <div class="sd-head"><h2>월 손익 시뮬레이터</h2><span class="sp"></span><button type="button" class="pbtn" data-act="calcReset">기획서 값으로 되돌리기</button></div>
        <div class="calc">
          <div class="inputs">
            <fieldset><legend><i class="swt s1"></i>클릭형 광고</legend>${['mau', 'visits', 'ads', 'ctr', 'cpc'].map(slider).join('')}</fieldset>
            <fieldset><legend><i class="swt s2"></i>성과형 광고 (쿠폰)</legend>${['redeem', 'cpa'].map(slider).join('')}</fieldset>
            <fieldset><legend><i class="swt s3"></i>사업자 구독</legend>${['subs', 'fee'].map(slider).join('')}</fieldset>
            <fieldset><legend><i class="swt s0"></i>운영비</legend>${slider('opex')}</fieldset>
          </div>
          <div class="out">
            <div class="vtiles">
              <div><small>월 매출</small><b id="v-rev"></b></div>
              <div><small>월 운영비</small><b id="v-opex"></b></div>
              <div><small>월 영업손익</small><b id="v-pl"></b><span id="v-pls"></span></div>
              <div><small>손익이 0이 되는 활성 이용자</small><b id="v-be"></b><span>다른 값이 그대로일 때</span></div>
            </div>
            <div class="bars" aria-hidden="true">
              <div class="brow"><span>매출</span><div class="btrack"><i class="s1" id="b-1"></i><i class="s2" id="b-2"></i><i class="s3" id="b-3"></i></div></div>
              <div class="brow"><span>운영비</span><div class="btrack"><i class="s0" id="b-0"></i></div></div>
            </div>
            <table class="lgd"><caption class="vh">매출 구성과 운영비</caption><tbody>
              <tr><th scope="row"><i class="swt s1"></i>클릭형 광고</th><td id="l-1"></td></tr>
              <tr><th scope="row"><i class="swt s2"></i>성과형 광고</th><td id="l-2"></td></tr>
              <tr><th scope="row"><i class="swt s3"></i>사업자 구독</th><td id="l-3"></td></tr>
              <tr><th scope="row"><i class="swt s0"></i>운영비</th><td id="l-0"></td></tr>
            </tbody></table>
          </div>
        </div>
        <p class="pnote">초기 개발 투자와 세금은 빠져 있습니다. 이용자가 늘면 번역비·운영비와 광고 물량도 함께 바뀝니다.</p>
      </section>
      <section class="paper">
        <div class="sd-head"><h2>번역 비용 어림</h2><span class="sp"></span>${chip('A02')}</div>
        <div class="calc">
          <div class="inputs"><fieldset><legend>사용량</legend>${['items', 'chars', 'langs', 'cache'].map(slider).join('')}</fieldset>
            <fieldset><legend>단가 <em>임의 가정값</em></legend>${slider('price')}</fieldset></div>
          <div class="out">
            <div class="vtiles">
              <div><small>한 달에 과금되는 글자 수</small><b id="v-ch"></b><span>캐시 재사용분 제외</span></div>
              <div><small>한 달 번역비</small><b id="v-tc"></b><span>글자 수 × 단가</span></div>
              <div><small>하루 상한으로 잡을 글자 수</small><b id="v-cap"></b><span>월 사용량 ÷ 30 × 1.5 (제안)</span></div>
            </div>
            <p class="formula">신규 글·댓글 수 × 평균 길이 × 언어 수 × (1 − 캐시 비율) × 단가</p>
          </div>
        </div>
        <p class="pnote">단가는 확인하지 않은 임의 숫자입니다. 실제 단가와 무료 한도는 STEP 11에서 공급자 공식 문서로 확인한 뒤 넣습니다. 예산 알림만으로는 과금이 멈추지 않으므로 앱 자체에 하루 상한을 둡니다.</p>
      </section>
    </div>`;

  GL.calcUpdate = () => {
    const c = S.calc, set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    Object.keys(SL).forEach(k => set('o-' + k, SL[k][4](c[k])));
    const perUser = c.visits * c.ads * (c.ctr / 100) * c.cpc;
    const r1 = c.mau * perUser, r2 = c.redeem * c.cpa, r3 = c.subs * c.fee, rev = r1 + r2 + r3, pl = rev - c.opex;
    set('v-rev', won(rev)); set('v-opex', won(c.opex)); set('v-pl', won(pl));
    const pls = document.getElementById('v-pls');
    if (pls) { pls.textContent = pl >= 0 ? '▲ 흑자' : '▼ 적자'; pls.className = pl >= 0 ? 'up' : 'dn'; }
    const need = c.opex - r2 - r3;
    set('v-be', need <= 0 ? '0명 (다른 매출로 충당)' : perUser <= 0 ? '도달 불가' : '약 ' + Math.ceil(need / perUser).toLocaleString('ko-KR') + '명');
    const max = Math.max(rev, c.opex, 1);
    [[1, r1, '클릭형 광고'], [2, r2, '성과형 광고'], [3, r3, '사업자 구독'], [0, c.opex, '운영비']].forEach(([i, v, name]) => {
      const b = document.getElementById('b-' + i); if (b) { b.style.width = (v / max * 100) + '%'; b.title = `${name} ${won(v)}`; }
      set('l-' + i, won(v));
    });
    const ch = c.items * c.chars * c.langs * (1 - c.cache / 100);
    set('v-ch', Math.round(ch).toLocaleString('ko-KR') + '자'); set('v-tc', won(ch / 1e6 * c.price)); set('v-cap', Math.round(ch / 30 * 1.5).toLocaleString('ko-KR') + '자');
  };

  /* ── 가운데 틀과 실제 화면 사이의 연결 ── */
  const $ = id => document.getElementById(id);
  const frame = $('frame'), live = $('live'), paper = $('paper'), stage = $('stage');
  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    const toggle = document.querySelector('.toolbar .menu-btn');
    toggle.setAttribute('aria-expanded', String(open));
    if (open) document.querySelector('.rail .menu-btn').focus();
    else toggle.focus({ preventScroll: true });
  }
  const ORIGIN = /^https?:$/.test(location.protocol) ? location.origin : '*';
  const send = (act, data) => { try { frame.contentWindow.postMessage({ gl: 1, type: 'cmd', act, data: data || {} }, ORIGIN); } catch (e) { /* 틀이 아직 안 떴으면 넘어간다 */ } };


  function render() {
    const screen = S.view === 'screen';
    const webPreview = MODE === 'web' && screen;
    document.body.classList.toggle('web-preview', webPreview);
    document.body.classList.toggle('marks-on', S.marks);
    GL.renderRail();
    $('insp').hidden = webPreview;
    if (!webPreview) GL.renderInsp();
    live.hidden = !screen; paper.hidden = screen;
    stage.className = 'stage v-' + S.view;
    if (!screen) { paper.innerHTML = S.view === 'steps' ? GL.renderSteps() : GL.renderCalc(); if (S.view === 'calc') GL.calcUpdate(); }
    if (MODE === 'app') $('addr').innerHTML = `<strong>앱 미리보기</strong>
      <span class="preview-page">${S.live ? esc(GL.SCREENS[S.page].title) : '불러오는 중…'}</span>
      <span class="sp"></span>${mk('A15')}${mk('A16')}${mk('A14')}`;
  }

  const A = {
    help() { send('help'); },
    view(el) {
      S.view = el.dataset.v;
      S.action = null;
      S.sel = null;
      if (S.view === 'screen') send('cost', { id: '' });
    },
    step(el) { S.stepSel = el.dataset.id; S.view = 'steps'; S.action = null; S.sel = null; },
    calcReset() { S.calc = Object.assign({}, GL.CALC0); },
    cost(el) {
      const id = el.dataset.id;
      S.sel = GL.cost(id) ? id : null;
      S.action = !S.sel && Object.hasOwn(GL.GUIDE, id) ? id : null;
      if (S.view === 'screen') send('cost', { id: S.sel || '' });
    },
    role(el) { S.role = el.dataset.v; send('role', { v: S.role }); },
    lang(el) { S.lang = el.dataset.v; send('lang', { v: S.lang }); },
    marks() { S.marks = !S.marks; send('marks', { v: S.marks ? '1' : '0' }); },
    jump(el) {
      const d = el.dataset;
      S.view = 'screen';
      S.action = null;
      send('jump', { to: d.to, id: d.id || '', role: d.role || '' });
    },
    clearLog() { S.log = []; S.usage = {}; send('clearLog'); },
    reset() { send('reset'); }
  };
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
    if (el.dataset.act === 'menu') {
      setMenu(!document.body.classList.contains('menu-open'));
      return;
    }
    if (['jump', 'view', 'step'].includes(el.dataset.act)) document.body.classList.remove('menu-open');
    const fn = A[el.dataset.act]; if (!fn) return;
    fn(el); render();
    if (el.dataset.act === 'cost' && e.detail === 0) {
      document.querySelector('#insp .xbtn, #insp .guide-list [aria-pressed="true"]')?.focus();
    }
  });
  document.addEventListener('input', e => {
    const b = e.target.dataset.bind; if (!b || !b.startsWith('calc.')) return;
    S.calc[b.slice(5)] = +e.target.value; GL.calcUpdate();
  });
  /* 틀 안의 실제 화면이 지금 상태를 알려 올 때 */
  window.addEventListener('message', e => {
    const d = e.data;
    if (e.source !== frame.contentWindow || !d || d.gl !== 1 || d.type !== 'state') return;
    /* 받은 값은 아는 형태만 골라서 적는다 */
    const known = id => !!GL.cost(id), str = v => String(v == null ? '' : v).slice(0, 80), num = v => (Number.isFinite(+v) ? +v : 0);
    const nextPage = Object.hasOwn(GL.SCREENS, d.page) ? d.page : 'home';
    if (nextPage !== S.page || known(d.sel)) S.action = null;
    S.page = nextPage;
    S.role = ['guest', 'member', 'admin'].includes(d.role) ? d.role : 'member';
    S.lang = d.lang === 'en' ? 'en' : 'ko';
    S.marks = d.marks !== false;
    if (S.view === 'screen') {
      S.sel = known(d.sel) ? d.sel : null;
      if (GL.SCREEN_ACTIONS[S.page]?.includes(d.action)) S.action = d.action;
    }
    S.city = str(d.city).replace(/[^a-z0-9-]/gi, ''); S.area = str(d.area).replace(/[^a-z0-9-]/gi, '');
    S.log = (Array.isArray(d.log) ? d.log : []).filter(x => x && known(x.id)).slice(0, 30).map(x => ({ id: x.id, what: str(x.what), n: num(x.n), unit: str(x.unit) }));
    S.usage = {};
    Object.keys(d.usage && typeof d.usage === 'object' ? d.usage : {}).filter(known).forEach(id => { const u = d.usage[id] || {}; S.usage[id] = { n: num(u.n), unit: str(u.unit), calls: num(u.calls) }; });
    S.live = true; render();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && document.body.classList.contains('menu-open')) setMenu(false);
  });
  render();
})();
