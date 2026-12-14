// 스크롤하면 상단 메뉴에 얇은 선과 그림자
(function () {
  const nav = document.querySelector('.nav');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

// 화면에 들어올 때 부드럽게 나타나기
(function () {
  const targets = [...document.querySelectorAll(
    '.hero-text, .hero-visual, .section-title, .about-card, .skill-card, .pcard, .contact-list'
  )];
  if (!('IntersectionObserver' in window)) return;
  targets.forEach((el) => el.classList.add('reveal'));
  // 소개 카드는 순서대로
  document.querySelectorAll('.about-card').forEach((el, i) => { el.style.transitionDelay = `${150 + i * 110}ms`; });
  // 기술 카드는 순서대로 조금씩 늦게 떠오르게 (2열이라 같은 줄 오른쪽 카드가 살짝 뒤따라옴)
  document.querySelectorAll('.skill-card').forEach((el, i) => { el.style.transitionDelay = `${(i % 2) * 120 + Math.floor(i / 2) * 60}ms`; });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  targets.forEach((el) => io.observe(el));
})();

// 프로젝트 상세 창: 카드나 첫 화면 휴대폰 그림을 누르면 열림. 주소(#safemate 등)로도 바로 열리고, 뒤로 가기로 닫힘
(function () {
  const modal = document.querySelector('.project-modal');
  const dialog = modal.querySelector('.pm-dialog');
  const scroller = modal.querySelector('.pm-scroll');
  const nav = modal.querySelector('.pm-nav');
  const panels = [...modal.querySelectorAll('.project-panels > .project')];
  const ids = panels.map((p) => `#${p.id}`);
  const titleOf = (p) => p.querySelector('.project-head h2').firstChild.textContent.trim();
  let opener = null;   // 닫은 뒤 포커스를 돌려줄 곳
  let pushed = false;  // 이 창을 열면서 방문 기록을 하나 추가했는지
  let closeTimer;

  panels.forEach((p) => {
    const h = p.querySelector('.project-head h2');
    h.id = `${p.id}-title`;
  });

  const show = (i) => {
    panels.forEach((p, n) => { p.hidden = n !== i; });
    modal.querySelectorAll('video').forEach((v) => v.pause());
    dialog.setAttribute('aria-labelledby', `${panels[i].id}-title`);
    const prev = panels[i - 1], next = panels[i + 1];
    nav.innerHTML =
      (prev ? `<a class="prev" href="#${prev.id}"><small>← 이전 프로젝트</small><b>${titleOf(prev)}</b></a>` : '') +
      (next ? `<a class="next" href="#${next.id}"><small>다음 프로젝트 →</small><b>${titleOf(next)}</b></a>` : '');
    scroller.scrollTop = 0;
  };

  const open = (i) => {
    clearTimeout(closeTimer);
    show(i);
    if (modal.hidden) {
      const gap = window.innerWidth - document.documentElement.clientWidth;
      document.documentElement.style.paddingRight = gap ? `${gap}px` : '';
      document.documentElement.classList.add('modal-open');
      modal.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => modal.classList.add('open')));
    }
    scroller.scrollTop = 0;  // 창이 보이는 상태에서 맨 위로 (숨겨진 동안에는 적용되지 않음)
    modal.querySelector('.pm-close').focus({ preventScroll: true });
  };

  const hide = () => {
    if (modal.hidden) return;
    modal.classList.remove('open');
    modal.querySelectorAll('video').forEach((v) => v.pause());
    const done = () => {
      modal.hidden = true;
      document.documentElement.classList.remove('modal-open');
      document.documentElement.style.paddingRight = '';
      if (opener) opener.focus({ preventScroll: true });
      opener = null;
    };
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) done(); else closeTimer = setTimeout(done, 320);
  };

  // 닫기: 열면서 기록을 추가했으면 뒤로 가기, 아니면(주소로 바로 들어온 경우) 주소에서 #만 지움
  const close = () => {
    if (pushed) { pushed = false; history.back(); return; }
    history.replaceState(null, '', location.pathname + location.search + '#projects');
    hide();
  };

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) { close(); return; }
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    const link = e.target.closest('a[href^="#"]');
    const i = link ? ids.indexOf(link.hash) : -1;
    if (i < 0) return;
    e.preventDefault();
    if (modal.hidden) {
      opener = link;
      history.pushState({ project: true }, '', link.hash);
      pushed = true;
    } else {
      history.replaceState(history.state, '', link.hash);  // 창 안에서 이전·다음 이동은 기록을 늘리지 않음
    }
    open(i);
  });

  window.addEventListener('popstate', () => {
    const i = ids.indexOf(location.hash);
    if (i >= 0) { pushed = !!(history.state && history.state.project); open(i); }
    else { pushed = false; hide(); }
  });

  // Esc로 닫기, Tab은 창 안에서만 돎
  modal.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    const items = [...dialog.querySelectorAll('a[href], button, video[controls], [tabindex]:not([tabindex="-1"])')]
      .filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  const first = ids.indexOf(location.hash);
  if (first >= 0) {
    opener = document.querySelector(`.pcard[href="${location.hash}"]`);
    open(first);
  }
})();
