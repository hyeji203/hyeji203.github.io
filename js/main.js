// 스크롤하면 상단 메뉴에 얇은 선과 그림자
(function () {
  const nav = document.querySelector('.nav');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

// 화면에 들어올 때 부드럽게 나타나기
(function () {
  const targets = document.querySelectorAll(
    '.hero-text, .hero-visual, .section-title, .about-card, .skill-card, .project-head, .media-row, .point-card, .story, .tr-head, .tr-item, .contact-list'
  );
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

// 프로젝트 탭: 누른 프로젝트만 보여 주고, 주소(#safemate 등)로도 바로 열 수 있게
(function () {
  const box = document.querySelector('.project-box');
  const tabs = [...box.querySelectorAll('.project-tabs a')];
  const panels = tabs.map((t) => document.querySelector(t.hash));

  const show = (i) => {
    tabs.forEach((t, n) => {
      t.setAttribute('aria-selected', n === i);
      t.tabIndex = n === i ? 0 : -1;
      panels[n].hidden = n !== i;
    });
  };
  const indexOf = (hash) => tabs.findIndex((t) => t.hash === hash);
  const toTop = () => {
    const top = box.getBoundingClientRect().top + window.scrollY - document.querySelector('.nav').offsetHeight;
    window.scrollTo({ top, behavior: 'instant' });
  };

  box.querySelector('.project-tabs').setAttribute('role', 'tablist');
  tabs.forEach((t, i) => {
    t.id = `tab-${t.hash.slice(1)}`;
    t.setAttribute('role', 'tab');
    t.setAttribute('aria-controls', t.hash.slice(1));
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].setAttribute('aria-labelledby', t.id);
    t.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const next = tabs[(i + step + tabs.length) % tabs.length];
      next.click();
      next.focus({ preventScroll: true });
    });
  });

  // 탭과 첫 화면의 프로젝트 사진 등, 프로젝트로 가는 모든 링크
  document.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    const link = e.target.closest('a[href^="#"]');
    const i = link ? indexOf(link.hash) : -1;
    if (i < 0) return;
    e.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    show(i);
    toTop();
  });
  window.addEventListener('popstate', () => {
    const i = indexOf(location.hash);
    if (i >= 0) { show(i); toTop(); }
  });

  const first = indexOf(location.hash);
  show(Math.max(first, 0));
  // 브라우저의 기본 이동이 끝난 뒤 탭 위치로 맞춤
  if (first >= 0) window.addEventListener('load', () => document.fonts.ready.then(() => [100, 600].forEach((ms) => setTimeout(toTop, ms))));
})();
