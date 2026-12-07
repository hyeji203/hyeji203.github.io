// 사진 표시: ?photo=off → 숨김, ?photo=on → 인쇄(PDF)에도 표시. 기본은 화면에만 표시.
(function () {
  const v = new URLSearchParams(location.search).get('photo');
  if (v === 'on' || v === 'off') document.body.dataset.photo = v;
})();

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
    '.hero-text, .profile-photo, .section-title, .about-main, .about-card, .skill-card, .project-head, .media-row, .point-card, .story, .tr-head, .tr-item, .contact-list'
  );
  if (!('IntersectionObserver' in window)) return;
  targets.forEach((el) => el.classList.add('reveal'));
  // 소개 오른쪽 카드는 위에서부터 차례로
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
