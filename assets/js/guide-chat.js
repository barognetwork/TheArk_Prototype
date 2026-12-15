/* 시안에서 누른 기능에 맞춰 준비된 설명을 보여 준다. */
(() => {
  'use strict';
  const GL = window.GL;
  const page = document.body.dataset.page;
  const topics = [...(GL.SCREEN_ACTIONS[page] || []), ...GL.SCREENS[page].costs];
  const icon = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M21 11.5c0 4.6-4 8.2-9 8.2-1.2 0-2.4-.2-3.5-.6L3 21l1.5-5A7.6 7.6 0 0 1 3 11.5C3 6.9 7 3.3 12 3.3s9 3.6 9 8.2Z"/>
    <path d="M8 11.5h.2m3.7 0h.2m3.7 0h.2" stroke-width="2.5"/></svg>`;

  GL.initGuideChat = (state, save) => {
    const root = document.createElement('aside');
    root.className = 'guide-chat';
    root.lang = 'ko';
    root.setAttribute('aria-label', '시안 기능 안내');
    root.innerHTML = `
      <button type="button" class="help-launch" aria-expanded="false" aria-controls="guide-popup">
        ${icon}<span>기능·비용 안내</span>
      </button>
      <section id="guide-popup" aria-label="디아크 기능 안내" hidden>
        <header>${icon}<strong>디아크 안내</strong>
          <button type="button" class="help-close" aria-label="안내 접기">×</button>
        </header>
        <div class="help-body">
          <div class="help-reply" aria-live="polite"></div>
          <details class="help-topics"><summary>다른 기능 살펴보기</summary>
            <div class="help-options"></div>
          </details>
        </div>
        <footer><label><input type="checkbox"> 클릭할 때 자동 안내</label><span>시안 내 결제 없음</span></footer>
      </section>`;
    document.body.append(root);
    const launch = root.querySelector('.help-launch');
    const popup = root.querySelector('#guide-popup');
    const close = root.querySelector('.help-close');
    const automatic = root.querySelector('input');
    const reply = root.querySelector('.help-reply');
    const choices = root.querySelector('.help-topics');
    const options = root.querySelector('.help-options');
    let current = null;

    for (const key of [...topics, 'A15', 'A16', 'A14']) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = GL.GUIDE[key].name;
      button.addEventListener('click', () => show(key, true));
      options.append(button);
    }

    function show(key, manual = false) {
      if (!Object.hasOwn(GL.GUIDE, key)) return;
      current = key;
      automatic.checked = state.autoGuide !== false;
      if (!manual && !automatic.checked) {
        popup.hidden = true;
        launch.setAttribute('aria-expanded', 'false');
        return;
      }
      const guide = GL.GUIDE[key];
      const cost = GL.cost(key);
      const escape = GL.esc;
      reply.innerHTML = `
        <div class="help-topic">${escape(guide.name)}</div>
        <div class="help-bubble">
          <strong>어디서 막히나요?</strong>
          <p>${escape(guide.limit)}</p>
        </div>
        <div class="help-bubble help-fee">
          <strong>언제 비용이 드나요?</strong>
          <p>${escape(guide.cost)}</p>
        </div>
        <details><summary>지금 해볼 수 있는 일</summary>
          <p>${escape(guide.now)}</p>
        </details>
        <details><summary>개발·비용 상세 기준</summary>
          ${cost ? `<p>${escape(cost.name)} · ${escape(cost.unit)}</p>
            ${cost.formula ? `<p>${escape(cost.formula)}</p>` : ''}
            <p>연결 방식 · ${escape(cost.ext)}</p>
            <p>전송 정보 · ${escape(cost.sends)}</p>` : ''}
          <p>이 화면의 내부 API 설계</p>
          ${GL.SCREENS[page].apis.map(api => `<code>${escape(api)}</code>`).join('')}
        </details>`;
      choices.open = false;
      popup.hidden = false;
      launch.setAttribute('aria-expanded', 'true');
      root.querySelector('.help-body').scrollTop = 0;
      if (manual) close.focus({ preventScroll: true });
    }

    function collapse(restoreFocus) {
      popup.hidden = true;
      launch.setAttribute('aria-expanded', 'false');
      if (restoreFocus) launch.focus({ preventScroll: true });
    }

    launch.addEventListener('click', () => show(current || topics[0], true));
    close.addEventListener('click', () => collapse(true));
    automatic.addEventListener('change', () => {
      state.autoGuide = automatic.checked;
      save();
      if (!automatic.checked) collapse(true);
    });
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || popup.hidden || state.sheet) return;
      collapse(root.contains(document.activeElement));
      event.stopImmediatePropagation();
    });
    document.addEventListener('pointerdown', event => {
      if (!popup.hidden && !state.sheet && !root.contains(event.target)) collapse(false);
    });
    return { show, open: () => show(current || topics[0], true) };
  };
})();
