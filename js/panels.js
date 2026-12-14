/* GLOBAL LOCAL 클릭형 껍데기 — 바깥 패널(조작판·설계 메모)과 개발 단계·비용 화면 */
(function () {
  'use strict';
  const GL = window.GL, S = GL.S, esc = GL.esc;
  const KIND = { ext: '외부 API · 비용 발생 가능', opt: '선택에 따라 비용', in: '내부 기능 · 외부 API 없음' };
  const chip = id => { const c = GL.cost(id); return `<button type="button" class="cchip k-${c.kind}${S.sel === id ? ' on' : ''}" data-act="cost" data-id="${id}"><b>${id}</b>${esc(c.name)}</button>`; };
  const stepBtns = s => s.split('/').map(x => x.trim()).map(x => `<button type="button" class="slink" data-act="step" data-id="${x}">STEP ${x}</button>`).join(' ');

  /* ── 왼쪽 조작판 ── */
  GL.renderRail = () => {
    const cur = S.stack[S.stack.length - 1].name;
    const views = [['app', '서비스 화면'], ['steps', '개발 단계'], ['calc', '비용·수익']];
    const roles = [['guest', '게스트'], ['member', '회원'], ['biz', '사업자'], ['admin', '운영자']];
    const jumps = [
      ['MVP', [['city', '도시·지역 선택'], ['login', '가입·로그인'], ['home', '홈 피드'], ['post', '질문 상세·번역', 'p2'], ['write', '글쓰기'], ['search', '검색'], ['saved', '저장함'], ['me', '내 정보'], ['noti', '알림']]],
      ['확장 맛보기', [['local', '매장·모임'], ['store', '매장·쿠폰', 's1'], ['meetup', '모임 상세', 'm1'], ['biz', '사업자 센터', '', 'biz'], ['soon', '확장 예정']]],
      ['운영', [['admin', '운영자 검수', '', 'admin']]]
    ];
    document.getElementById('rail').innerHTML = `
      <div class="brand"><span class="wm">Global<br>Local</span><span class="tagline">국경 없는 동네<br><em>껍데기 v0</em></span></div>
      <div class="vtabs" role="tablist" aria-label="보기">${views.map(([v, l]) => `<button type="button" role="tab" aria-selected="${S.view === v}" class="${S.view === v ? 'on' : ''}" data-act="view" data-v="${v}">${l}</button>`).join('')}</div>
      ${S.view === 'app' ? `
      <div class="rgroup"><span class="rlabel">보는 사람</span>
        <div class="pills">${roles.map(([v, l]) => `<button type="button" class="${S.role === v ? 'on' : ''}" aria-pressed="${S.role === v}" data-act="role" data-v="${v}">${l}</button>`).join('')}</div></div>
      <div class="rgroup"><span class="rlabel">화면 언어</span>
        <div class="pills">${[['ko', '한국어'], ['en', 'English']].map(([v, l]) => `<button type="button" class="${S.lang === v ? 'on' : ''}" aria-pressed="${S.lang === v}" data-act="lang" data-v="${v}">${l}</button>`).join('')}</div></div>
      <div class="rgroup"><button type="button" class="tog" role="switch" aria-checked="${S.marks}" data-act="marks"><span class="sw${S.marks ? ' on' : ''}"><i></i></span>API·비용 표식 보기</button>
        <ul class="legend">
          <li><span class="mk k-ext">A02</span>${KIND.ext}</li>
          <li><span class="mk k-opt">A08</span>${KIND.opt}</li>
          <li><span class="mk k-in">A11</span>${KIND.in}</li>
        </ul></div>
      <div class="rgroup jumps"><span class="rlabel">화면 바로가기</span>
        ${jumps.map(([g, list]) => `<div class="jg"><span>${g}</span>${list.map(([to, l, id, role]) => `<button type="button" class="jlink${cur === to ? ' on' : ''}" data-act="jump" data-to="${to}"${id ? ` data-id="${id}"` : ''}${role ? ` data-role="${role}"` : ''}>${l}</button>`).join('')}</div>`).join('')}
      </div>` : `<p class="rnote">${S.view === 'steps' ? '단계를 누르면 하는 일과 그 단계에서 걸리는 API·비용 항목이 나옵니다.' : '슬라이더를 움직이면 숫자가 바로 바뀝니다. 모든 값은 가설입니다.'}</p>`}
      <div class="rfoot">가상 데이터 · 설치 없음<br>외부 요청 0건</div>`;
  };

  /* ── 오른쪽 설계 메모 ── */
  let lastSel = null;
  function costCard(c) {
    const fresh = lastSel !== c.id;
    const row = (k, v) => (v ? `<dt>${k}</dt><dd>${v}</dd>` : '');
    return `<section class="ccard k-${c.kind}${fresh ? " pop" : ""}">
      <div class="cc-top"><span class="cid">${c.id}</span><span class="cstat">${esc(c.status)}</span><span class="sp"></span><button type="button" class="xbtn" data-act="cost" data-id="" aria-label="닫기">${GL.ic('x')}</button></div>
      <h3>${esc(c.name)}</h3>
      <p class="ckind">${KIND[c.kind]}</p>
      <dl>
        ${row('외부 API', esc(c.ext))}
        ${row('비용이 붙는 단위', esc(c.unit))}
        ${row('계산식', c.formula ? esc(c.formula) : '')}
        ${row('밖으로 나가는 데이터', esc(c.sends))}
        ${row('지금의 대체 방식', esc(c.fallback))}
        ${row('도입 단계', stepBtns(c.step))}
        ${row('파일럿 기준 <i>제안</i>', esc(c.pilot))}
      </dl>
      <div class="ctags">${c.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>
      <p class="demo"><b>이 껍데기에서</b>${esc(c.demo)}</p>
      ${c.note ? `<p class="note">${esc(c.note)}</p>` : ''}
    </section>`;
  }

  GL.renderInsp = () => {
    const c = S.sel ? GL.cost(S.sel) : null;
    let ctx = '';
    const selNow = c ? c.id : null;
    if (S.view === 'app') {
      const m = GL.SCREENS[S.stack[S.stack.length - 1].name];
      ctx = `<div class="ihead"><span class="eyebrow">설계 메모 · 지금 화면</span><h2>${esc(m.title)}</h2><p>${m.group} · ${stepBtns(m.step)}</p></div>
        ${c ? costCard(c) : `<p class="ihint">화면의 <span class="mk k-ext">A02</span> 같은 표식을 누르면, 그 기능에 어떤 외부 API와 비용이 걸리는지 여기에 나옵니다.</p>`}
        <section class="isec"><h4>이 화면의 API·비용 지점</h4>${m.costs.length ? `<div class="chipset">${m.costs.map(chip).join('')}</div>` : `<p class="nil">없음 — 자체 서버 기능만으로 동작합니다.</p>`}</section>
        <section class="isec"><h4>이 화면이 쓰는 내부 API <i>/api/v1</i></h4><ul class="apis">${m.apis.map(a => `<li><code>${esc(a)}</code></li>`).join('')}</ul></section>`;
    } else {
      ctx = `<div class="ihead"><span class="eyebrow">설계 메모</span><h2>${S.view === 'steps' ? 'API·비용 항목' : '계산에 쓰인 항목'}</h2><p>항목을 누르면 상세가 열립니다.</p></div>
        ${c ? costCard(c) : ''}
        <section class="isec"><h4>전체 16개 항목</h4><div class="chipset">${GL.COST.map(x => chip(x.id)).join('')}</div></section>`;
    }
    const used = Object.keys(S.usage);
    const fmt = n => (Number.isInteger(n) ? n.toLocaleString('ko-KR') : n.toFixed(1));
    const log = `<section class="isec log"><h4>가짜 호출 기록${used.length ? `<button type="button" class="slink" data-act="clearLog">지우기</button>` : ''}</h4>
        <p class="zero">실제 외부 호출 <b>0건</b></p>
        ${used.length ? `<p class="nil">아래는 연동돼 있었다면 발생했을 사용량입니다.</p>
          <table class="tot"><tbody>${used.map(id => { const u = S.usage[id]; return `<tr><td><button type="button" class="mk k-${GL.cost(id).kind}" data-act="cost" data-id="${id}">${id}</button></td><td>${esc(GL.cost(id).name)}</td><td class="num">${u.calls}회</td><td class="num">${fmt(u.n)}${u.unit}</td></tr>`; }).join('')}</tbody></table>
          <ol class="ent">${S.log.slice(0, 8).map(e => `<li><span>${e.id}</span>${esc(e.what)}<b>${fmt(e.n)}${e.unit}</b></li>`).join('')}</ol>`
          : `<p class="nil">번역 보기, 소셜 로그인, 지도 같은 기능을 눌러 보면 여기에 쌓입니다.</p>`}
      </section>`;
    document.getElementById('insp').innerHTML = ctx + log;
    lastSel = selNow;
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
        <p>한 번에 한 단계만 진행하고, 단계가 끝날 때마다 멈춰서 승인을 받습니다. STEP 00~10은 이 PC 안에서만 작업하므로 새로 드는 비용이 없고, 외부 서비스는 STEP 11의 승인서가 통과된 뒤에만 연결합니다.</p></header>
      <div class="path"><span>먼저 가는 길</span>${['00', '01', '02', '03', '04', '05', '10'].map(x => `<b>${x}</b>`).join('<i>→</i>')}<i>→</i><em>MVP 검증</em><i>→</i>${['06', '07', '08', '09'].map(x => `<b class="e">${x}</b>`).join('')}<i>→</i><b class="g">11</b></div>
      <div class="track">${nodes}</div>
      <section class="paper sdetail">
        <div class="sd-head"><span class="num">STEP ${sel.id}</span><h2>${esc(sel.title)}</h2><span class="gtag g-${sel.group}">${GROUP[sel.group]}</span><span class="sp"></span><span class="state">${sel.id === '00' ? '문서 작성 완료 · 검토 대기' : sel.id === '01' ? '다음 차례 · 승인 대기' : '앞 단계 승인 뒤 시작'}</span></div>
        <p class="goal">${esc(sel.goal)}</p>
        <div class="cols">
          <div><h4>하는 일</h4><ul>${sel.scope.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
          <div><h4>결과물</h4><p>${esc(sel.out)}</p><h4>끝나는 조건</h4><p>${esc(sel.done)}</p>
            <h4>이 단계에 걸린 API·비용 항목</h4>${sel.costs.length ? `<div class="chipset">${sel.costs.map(chip).join('')}</div>` : '<p>없음 — 로컬 작업만 합니다.</p>'}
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
})();
