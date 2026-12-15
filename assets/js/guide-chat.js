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
        <header>${icon}<strong class="help-topic"></strong>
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
    const body = root.querySelector('.help-body');
    const footer = root.querySelector('footer');
    const choices = root.querySelector('.help-topics');
    const options = root.querySelector('.help-options');
    let current = null;
    let anchor = null;

    // 키보드로 실행하면 클릭 좌표 대신 해당 버튼의 가운데를 쓴다.
    function pointFor(event, element) {
      const rect = element.getBoundingClientRect();
      const x = event.detail ? event.clientX : rect.left + rect.width / 2;
      const y = event.detail ? event.clientY : rect.top + rect.height / 2;
      const edge = x < innerWidth / 2 ? rect.right - x : x - rect.left;
      return { x, y, touch: event.pointerType === 'touch', edge: clamp(edge, 0, 48) };
    }

    const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
    function place() {
      if (popup.hidden || !popup.getClientRects().length) return;
      const view = window.visualViewport;
      const left = (view?.offsetLeft || 0) + 12;
      const top = (view?.offsetTop || 0) + 12;
      const right = left + Math.min(view?.width || innerWidth, document.documentElement.clientWidth) - 24;
      let bottom = top + (view?.height || innerHeight) - 24;
      const nav = document.querySelector('.nav');
      if (nav?.offsetHeight) {
        bottom = Math.min(bottom, nav.getBoundingClientRect().top - 12);
        const composer = document.querySelector('.composer');
        if (composer && composer.getBoundingClientRect().top > top + 260) {
          bottom = Math.min(bottom, composer.getBoundingClientRect().top - 8);
        }
      }
      const gap = anchor?.touch ? 28 : 18;
      const x = clamp(anchor?.x ?? right, left, right);
      const y = clamp(anchor?.y ?? bottom, top, bottom);
      const sideGap = Math.max(gap, (anchor?.edge || 0) + 14);
      const sideSpace = Math.max(x - left, right - x) - sideGap;
      const side = anchor && sideSpace >= 310;
      const width = Math.min(372, side ? sideSpace : right - left);
      const above = y - top > bottom - y;
      const space = (above ? y - top : bottom - y) - gap;
      const vertical = anchor && !side && space >= 190;
      const height = Math.min(560, vertical ? space : bottom - top);
      // 낮은 화면은 설정까지 함께 스크롤해 설명을 읽을 공간을 확보한다.
      const compact = height < 365;
      const footerParent = compact ? body : popup;
      if (footer.parentElement !== footerParent) footerParent.append(footer);
      popup.classList.toggle('compact', compact);
      popup.style.width = width + 'px';
      popup.style.maxHeight = height + 'px';
      const h = popup.offsetHeight;
      let px = right - width, py = bottom - h, tip = '';
      if (side) {
        const onRight = right - x >= x - left;
        px = onRight ? x + sideGap : x - sideGap - width;
        py = clamp(y - 54, top, bottom - h);
        tip = onRight ? 'left' : 'right';
      } else if (vertical) {
        px = clamp(x - width / 2, left, right - width);
        py = above ? y - gap - h : y + gap;
        tip = above ? 'bottom' : 'top';
      }
      // 인증·신고 창의 버튼은 안내가 가리지 않게 한다.
      const sheet = document.querySelector('.sheet');
      if (sheet) {
        const box = sheet.getBoundingClientRect();
        px = x < box.left + box.width / 2 ? box.left - width - 20 : box.right + 20;
        tip = '';
      }
      root.style.left = px + 'px';
      root.style.top = py + 'px';
      root.dataset.tip = tip;
      root.style.setProperty('--tip', (side ? clamp(y - py, 26, h - 26) : clamp(x - px, 26, width - 26)) + 'px');
    }
    new ResizeObserver(place).observe(popup);
    window.addEventListener('resize', place);
    window.visualViewport?.addEventListener('resize', place);
    window.visualViewport?.addEventListener('scroll', place);

    for (const key of [...topics, 'A15', 'A16', 'A14']) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = GL.GUIDE[key].name;
      button.addEventListener('click', () => show(key, true, anchor));
      options.append(button);
    }

    function show(key, manual = false, point = null) {
      if (!Object.hasOwn(GL.GUIDE, key)) return;
      current = key;
      automatic.checked = state.autoGuide !== false;
      if (!manual && !automatic.checked) {
        collapse(false);
        return;
      }
      const guide = GL.GUIDE[key];
      const cost = GL.cost(key);
      const escape = GL.esc;
      anchor = point;
      root.querySelector('.help-topic').textContent = guide.name;
      reply.innerHTML = `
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
      place();
      launch.setAttribute('aria-expanded', 'true');
      body.scrollTop = 0;
      if (manual) close.focus({ preventScroll: true });
    }

    function collapse(restoreFocus) {
      popup.hidden = true;
      anchor = null;
      root.removeAttribute('style');
      delete root.dataset.tip;
      launch.setAttribute('aria-expanded', 'false');
      if (restoreFocus) launch.focus({ preventScroll: true });
    }

    launch.addEventListener('click', event => show(current || topics[0], true, pointFor(event, launch)));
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
    return { show, pointFor, open: () => show(current || topics[0], true) };
  };
})();
