// PDF용: 쪽마다 아래 여백이 많이 남으면 줄 간격과 소제목 위 간격을 조금씩 넓혀 채운다 (넘치지 않는 범위에서)
(function () {
  const TARGET = 24;   // 남겨 둘 여백(px)
  const MAX_LH = 1.2; // 줄 간격 최대 배율
  const MAX_GAP = 48;  // 덩어리 사이에 더할 최대 간격(px)
  const TEXT = 'p, li, td, th, dd, dt, figcaption, .tr-card > div';

  function spare(pg) {
    const foot = pg.querySelector('.foot');
    const limit = foot ? foot.getBoundingClientRect().top : pg.getBoundingClientRect().bottom;
    let max = 0;
    pg.querySelectorAll('*').forEach(el => {
      if (foot && (el === foot || foot.contains(el))) return;
      if (el.closest('svg') && el.tagName.toLowerCase() !== 'svg') return;
      const r = el.getBoundingClientRect();
      if (r.height) max = Math.max(max, r.bottom);
    });
    return limit - max;
  }

  function fit(pg) {
    if (pg.classList.contains('cover') || spare(pg) <= TARGET) return;
    const texts = [...pg.querySelectorAll(TEXT)].filter(el => !el.closest('pre, code, svg, .foot'));
    const base = texts.map(el => {
      const cs = getComputedStyle(el);
      const lh = parseFloat(cs.lineHeight), fs = parseFloat(cs.fontSize);
      return isNaN(lh) ? 1.5 : lh / fs;
    });
    // 쪽 맨 위 머리(첫 두 덩어리)와 쪽 번호를 뺀 나머지 덩어리 사이에 간격을 고르게 나눈다
    const secs = [...pg.children].filter((el, i) => i >= 2 && !el.classList.contains('foot') && !el.classList.contains('me') && !(el.previousElementSibling && el.previousElementSibling.matches('h3.sec')));
    const secBase = secs.map(el => parseFloat(getComputedStyle(el).marginTop) || 0);
    const apply = (k, gap) => {
      texts.forEach((el, i) => { el.style.lineHeight = (base[i] * k).toFixed(3); });
      secs.forEach((el, i) => { el.style.marginTop = (secBase[i] + gap) + 'px'; });
    };
    let k = 1, gap = 0;
    while (k < MAX_LH) {
      apply(k + 0.02, gap);
      if (spare(pg) < TARGET) { apply(k, gap); break; }
      k += 0.02;
    }
    while (gap < MAX_GAP && secs.length) {
      apply(k, gap + 2);
      if (spare(pg) < TARGET) { apply(k, gap); break; }
      gap += 2;
    }
  }

  function run() { document.querySelectorAll('.page').forEach(fit); }
  if (document.readyState === 'complete') run();
  else window.addEventListener('load', run);
})();
