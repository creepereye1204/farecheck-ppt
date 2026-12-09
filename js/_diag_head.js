/**
 * GSAP 애니메이션 도식
 * <div class="diagram" data-diagram="이름"></div> 가 있는 슬라이드에 들어가면 재생,
 * 나가면 정지합니다. 새 도식은 D.이름 = (el) => gsap.timeline 을 반환하도록 추가.
 */
(() => {
  if (!window.gsap) return;
  const NS = 'http://www.w3.org/2000/svg';
  const C = {
    c1: '#4cc9f0', c2: '#7b5cff', c3: '#f72585', ok: '#3ddc97',
    fg: '#e8ecff', muted: '#9aa3c7',
    card: 'rgba(255,255,255,0.06)', line: 'rgba(255,255,255,0.18)',
  };
  const rgba = (hex, a) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
  };

  /* ---------- SVG 헬퍼 ---------- */
  function svg(el, w = 1600, h = 600) {
    el.innerHTML = '';
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', `0 0 ${w} ${h}`);
    s.setAttribute('width', '100%');
    s.setAttribute('height', '100%');
    const defs = add(s, 'defs');
    for (const [id, col] of [['arrow', C.muted], ['arrowPink', C.c3]]) {
      const m = add(defs, 'marker', { id, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 8, markerHeight: 8, orient: 'auto-start-reverse' });
      add(m, 'path', { d: 'M0,0 L10,5 L0,10 z', fill: col });
    }
    el.appendChild(s);
    return s;
  }
  function add(p, tag, attrs = {}, text) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    p.appendChild(e);
    return e;
  }
  function text(p, x, y, str, { size = 28, color = C.fg, weight = 400, anchor = 'start', mono = false } = {}) {
    const t = add(p, 'text', { x, y, fill: color, 'font-size': size, 'font-weight': weight, 'text-anchor': anchor }, str);
    if (mono) t.setAttribute('font-family', "'JetBrains Mono', monospace");
    return t;
  }
  function box(p, x, y, w, h, { label, sub, color = C.c1, fill = C.card, r = 18, size = 30, subSize = 22 } = {}) {
    const g = add(p, 'g');
    g.rect = add(g, 'rect', { x, y, width: w, height: h, rx: r, fill, stroke: color, 'stroke-width': 2 });
    if (label) g.label = text(g, x + w / 2, y + h / 2 + (sub ? -8 : size * 0.35), label, { size, weight: 700, anchor: 'middle' });
    if (sub) g.sub = text(g, x + w / 2, y + h / 2 + subSize + 8, sub, { size: subSize, color: C.muted, anchor: 'middle' });
    g.cx = x + w / 2; g.cy = y + h / 2;
    return g;
  }
  function dot(p, r = 10, color = C.c1) {
    const c = add(p, 'circle', { cx: 0, cy: 0, r, fill: color });
    c.style.filter = `drop-shadow(0 0 10px ${color})`;
    return c;
  }
  const flash = (tl, g, color, pos) =>
    tl.fromTo(g.rect, { attr: { fill: rgba(color, 0.45) } }, { attr: { fill: C.card }, duration: 0.7, ease: 'power2.out' }, pos);

  const D = {};

  /* ================= 진화 타임라인 ================= */
