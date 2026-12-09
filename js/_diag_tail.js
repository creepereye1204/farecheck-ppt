  /* ---------- 재생 관리 ---------- */
  let active = null;
  document.addEventListener('slide:enter', (e) => {
    if (active) { active.kill(); active = null; }
    const el = e.detail.slide.querySelector('[data-diagram]');
    const fn = el && D[el.dataset.diagram];
    if (fn) active = fn(el);
    // 디버그: ?seek=초 → 해당 시점에 정지 (스크린샷 확인용)
    const seek = new URLSearchParams(location.search).get('seek');
    if (active && seek) active.seek(+seek, false).pause();
  });
  window.Diagrams = D;
})();
