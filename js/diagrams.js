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

  /* ================= 문제: 신고 → 처분 깔때기 ================= */
  D.funnel = (el) => {
    const s = svg(el);
    const rows = [
      ['신고 접수', 6481, '2021 ~ 2026.8', C.c1],
      ['자체 종결', 4368, '67.4% · 사실 확인 어려움', C.muted],
      ['행정처분', 204, '3.1%', C.c3],
    ];
    const X = 330, W = 1120, H = 96, Y0 = 80, GAP = 54;
    const bars = rows.map(([name, n, sub, col], i) => {
      const y = Y0 + i * (H + GAP), g = add(s, 'g');
      text(g, X - 30, y + H / 2 + 12, name, { size: 34, weight: 700, anchor: 'end' });
      add(g, 'rect', { x: X, y, width: W, height: H, rx: 14, fill: C.card, stroke: C.line, 'stroke-width': 2 });
      g.bar = add(g, 'rect', { x: X, y, width: 0, height: H, rx: 14, fill: rgba(col, 0.55), stroke: col, 'stroke-width': 2 });
      g.num = text(g, X + 24, y + H / 2 + 14, '0', { size: 40, weight: 800, mono: true });
      text(g, X + W - 20, y + H / 2 + 10, sub, { size: 26, color: C.fg, anchor: 'end' });
      g.n = n; g.w = Math.max(14, (W * n) / 6481);
      return g;
    });
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.2 });
    bars.forEach((b) => {
      tl.set(b.bar, { attr: { width: 0 } });
      const v = { n: 0 };
      tl.to(b.bar, { attr: { width: b.w }, duration: 0.9, ease: 'power2.out' });
      tl.to(v, { n: b.n, duration: 0.9, ease: 'power2.out', onUpdate: () => { b.num.textContent = Math.round(v.n).toLocaleString('ko-KR'); } }, '<');
      tl.to({}, { duration: 0.25 });
    });
    tl.fromTo(bars[2].bar, { attr: { fill: rgba(C.c3, 0.55) } }, { attr: { fill: rgba(C.c3, 0.95) }, duration: 0.4, yoyo: true, repeat: 3 });
    tl.to({}, { duration: 2.5 });
    return tl;
  };

  /* ================= 아키텍처: 영수증 한 장의 여행 ================= */
  D.arch = (el) => {
    const s = svg(el, 1600, 640);
    const Y = 300, Wb = 190, Hb = 120;
    const xs = [40, 270, 500, 730, 960, 1190];
    const spec = [
      ['관광객', '사진 · 장소 입력', C.fg, false],
      ['① 추출', '비전 LLM', C.c2, true],
      ['② 확인', '관광객이 수정', C.c1, false],
      ['③ 경로', '카카오 실시간', C.c1, false],
      ['④ 판정', '요금 엔진(코드)', C.c3, false],
      ['⑤ 신고서', '템플릿 + 설명', C.c1, false],
    ];
    const nodes = spec.map(([l, sub, col, ai], i) => {
      const g = box(s, xs[i], Y - Hb / 2, Wb, Hb, { label: l, sub, color: col, size: 32, subSize: 21 });
      if (ai) g.rect.setAttribute('stroke-dasharray', '10 8');
      if (i === 4) { g.rect.setAttribute('stroke-width', 4); g.rect.setAttribute('fill', rgba(C.c3, 0.18)); }
      return g;
    });
    for (let i = 0; i < 5; i++) add(s, 'line', { x1: xs[i] + Wb, y1: Y, x2: xs[i + 1] - 6, y2: Y, stroke: C.muted, 'stroke-width': 3, 'marker-end': 'url(#arrow)' });
    // 외부
    const ext = [
      [xs[1], '비전 LLM', '영수증 읽기', C.c2, true],
      [xs[3], '카카오 API', '장소 · 도로 경로', C.c1, false],
      [xs[5], '서울관광 MCP', '도움받을 곳', C.ok, false],
    ].map(([x, l, sub, col, ai]) => {
      const g = box(s, x, 40, Wb, 96, { label: l, sub, color: col, size: 26, subSize: 19 });
      if (ai) g.rect.setAttribute('stroke-dasharray', '10 8');
      add(s, 'line', { x1: x + Wb / 2, y1: 136, x2: x + Wb / 2, y2: Y - Hb / 2 - 6, stroke: col, 'stroke-width': 2, 'stroke-dasharray': '6 6', 'marker-end': 'url(#arrow)' });
      return g;
    });
    // 출력
    const outs = [
      [430, '관광객 결과 화면', '등급 · 배수 · 자기 언어 설명', C.c1],
      [800, '한국어 신고서', '서울시 · 구청 담당자가 검산', C.c3],
      [1170, '재단 대시보드', '구간 · 시간대 · CSV', C.ok],
    ].map(([x, l, sub, col]) => box(s, x, 480, 330, 110, { label: l, sub, color: col, size: 28, subSize: 20 }));
    outs.forEach((o) => add(s, 'line', { x1: nodes[5].cx, y1: Y + Hb / 2, x2: o.cx, y2: 476, stroke: C.line, 'stroke-width': 2, 'marker-end': 'url(#arrow)' }));
    text(s, 1420, Y + 8, '판정에 AI 없음', { size: 22, color: C.c3, weight: 700 });
    text(s, 1420, Y + 38, '같은 입력 = 같은 판정', { size: 20, color: C.muted });

    const tok = dot(s, 14, C.c1);
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.8 });
    tl.set(tok, { x: nodes[0].cx, y: Y, opacity: 1, attr: { fill: C.c1 } });
    tl.from([...nodes, ...ext, ...outs], { opacity: 0, y: 14, stagger: 0.05, duration: 0.35 });
    const go = (i, col) => { tl.to(tok, { x: nodes[i].cx, y: Y, duration: 0.55, ease: 'power2.inOut' }); flash(tl, nodes[i], col); };
    go(1, C.c2); tl.to(tok, { y: 88, x: ext[0].cx, duration: 0.35 }).to(tok, { y: Y, x: nodes[1].cx, duration: 0.35 });
    go(2, C.c1); go(3, C.c1); tl.to(tok, { y: 88, x: ext[1].cx, duration: 0.35 }).to(tok, { y: Y, x: nodes[3].cx, duration: 0.35 });
    tl.set(tok, { attr: { fill: C.c3 } }); go(4, C.c3);
    tl.fromTo(nodes[4].rect, { attr: { 'stroke-width': 4 } }, { attr: { 'stroke-width': 9 }, duration: 0.25, yoyo: true, repeat: 1 });
    go(5, C.c1); tl.to(tok, { y: 88, x: ext[2].cx, duration: 0.35 }).to(tok, { y: Y, x: nodes[5].cx, duration: 0.35 });
    outs.forEach((o, i) => {
      tl.to(tok, { x: o.cx, y: o.cy, duration: 0.45, ease: 'power2.inOut' }); flash(tl, o, [C.c1, C.c3, C.ok][i]);
      if (i < 2) tl.set(tok, { x: nodes[5].cx, y: Y });
    });
    tl.to(tok, { opacity: 0, duration: 0.3 }).to({}, { duration: 1.5 });
    return tl;
  };

  /* ================= 판정 공식: 명동 → 김포공항 48만원 ================= */
  D.formula = (el) => {
    const s = svg(el, 1600, 600);
    const steps = [
      ['도로 경로 20km × 우회 허용 1.2', '24,000m'],
      ['승하차 시각 14:02 → 14:42', '2,400초'],
      ['4,800 + 171×100 + 80×100 (거리·시간 모두 합산)', '29,900원'],
      ['× 할증 1.0 (주간) + 반올림 여유 200원', '30,100원'],
    ];
    const rows = steps.map(([l, v], i) => {
      const y = 50 + i * 82, g = add(s, 'g');
      text(g, 60, y + 42, l, { size: 30 });
      g.v = text(g, 960, y + 42, v, { size: 34, weight: 800, anchor: 'end', mono: true, color: i === 3 ? C.ok : C.fg });
      add(g, 'line', { x1: 60, y1: y + 64, x2: 960, y2: y + 64, stroke: C.line, 'stroke-width': 1 });
      return g;
    });
    // 막대 비교
    const BX = 1060, BY = 520, BH = 440;
    add(s, 'line', { x1: BX - 20, y1: BY, x2: 1560, y2: BY, stroke: C.line, 'stroke-width': 2 });
    const up = add(s, 'rect', { x: BX, y: BY, width: 150, height: 0, fill: rgba(C.ok, 0.6), stroke: C.ok, 'stroke-width': 2, rx: 6 });
    const ch = add(s, 'rect', { x: BX + 230, y: BY, width: 150, height: 0, fill: rgba(C.c3, 0.6), stroke: C.c3, 'stroke-width': 2, rx: 6 });
    text(s, BX + 75, BY + 40, '정상 상한', { size: 24, anchor: 'middle', color: C.ok, weight: 700 });
    text(s, BX + 305, BY + 40, '청구 금액', { size: 24, anchor: 'middle', color: C.c3, weight: 700 });
    const upH = BH / 15.95;
    const lu = text(s, BX + 75, BY - upH - 14, '30,100', { size: 24, anchor: 'middle', mono: true });
    const lc = text(s, BX + 305, BY - BH - 14, '480,000', { size: 24, anchor: 'middle', mono: true });
    const big = text(s, 1500, 200, '15.95배', { size: 64, weight: 800, anchor: 'end', color: C.c3 });
    const grade = text(s, 1500, 260, '명백한 초과', { size: 34, weight: 700, anchor: 'end', color: C.c3 });
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1 });
    tl.set([lu, lc, big, grade], { opacity: 0 }).set(up, { attr: { y: BY, height: 0 } }).set(ch, { attr: { y: BY, height: 0 } });
    tl.from(rows, { opacity: 0, x: -20, stagger: 0.45, duration: 0.4 });
    tl.to(up, { attr: { y: BY - upH, height: upH }, duration: 0.5 }).to(lu, { opacity: 1, duration: 0.2 });
    tl.to(ch, { attr: { y: BY - BH, height: BH }, duration: 1.1, ease: 'power2.in' }).to(lc, { opacity: 1, duration: 0.2 });
    tl.fromTo(big, { opacity: 0, scale: 0.7, transformOrigin: '100% 50%' }, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2)' });
    tl.to(grade, { opacity: 1, duration: 0.3 }).to({}, { duration: 2.5 });
    return tl;
  };

  /* ================= 등급 눈금 ================= */
  D.grades = (el) => {
    const s = svg(el, 1600, 420);
    const X0 = 120, X1 = 1480, Y = 200, max = 2.0;
    const px = (r) => X0 + ((X1 - X0) * Math.min(r, max)) / max;
    const zones = [[0, 1.0, '정상', C.ok], [1.0, 1.5, '확인 필요', '#f5b942'], [1.5, 2.0, '명백한 초과', C.c3]];
    zones.forEach(([a, b, l, col]) => {
      add(s, 'rect', { x: px(a), y: Y - 40, width: px(b) - px(a), height: 80, fill: rgba(col, 0.28), stroke: col, 'stroke-width': 2 });
      text(s, (px(a) + px(b)) / 2, Y - 62, l, { size: 32, weight: 700, anchor: 'middle', color: col });
    });
    [0, 0.5, 1.0, 1.5, 2.0].forEach((r) => text(s, px(r), Y + 82, r === 2 ? '2.0+' : r.toFixed(1), { size: 24, anchor: 'middle', mono: true, color: C.muted }));
    text(s, X0, Y + 140, '청구 미터요금 ÷ 정상 요금 상한', { size: 26, color: C.muted });
    const cases = [[0.82, '예: 정상 범위', C.ok], [1.24, '예: 확인 필요', '#f5b942'], [15.95, '명동→김포 48만원', C.c3]];
    const pins = cases.map(([r, l, col]) => {
      const g = add(s, 'g');
      add(g, 'line', { x1: 0, y1: -52, x2: 0, y2: 52, stroke: col, 'stroke-width': 4 });
      g.t = text(g, 0, 90, l, { size: 22, anchor: 'middle', color: col, weight: 700 });
      g.x = px(r);
      return g;
    });
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1 });
    pins.forEach((p) => {
      tl.fromTo(p, { x: X0, y: Y, opacity: 0 }, { x: p.x, y: Y, opacity: 1, duration: 0.9, ease: 'power2.out' });
      tl.to({}, { duration: 0.4 });
    });
    tl.to({}, { duration: 2 }).to(pins, { opacity: 0, duration: 0.3 });
    return tl;
  };

  /* ================= 본선 24시간 ================= */
  D.day = (el) => {
    const s = svg(el);
    const Y = 200, X0 = 120, STEP = 272;
    const ph = [['16:00 시작', '저장소 · 키 · 서버'], ['하네스 투입', 'Ralph 루프'], ['엔진 · API', '테스트 먼저'],
      ['화면 · MCP', '대시보드'], ['배포 · 게이트', 'check.sh 통과'], ['리허설 3회', '백업 영상']];
    add(s, 'line', { x1: X0, y1: Y, x2: X0 + STEP * 5, y2: Y, stroke: C.line, 'stroke-width': 6, 'stroke-linecap': 'round' });
    const prog = add(s, 'line', { x1: X0, y1: Y, x2: X0, y2: Y, stroke: C.c1, 'stroke-width': 6, 'stroke-linecap': 'round' });
    const nodes = ph.map(([n, sub], i) => {
      const x = X0 + i * STEP, g = add(s, 'g');
      g.c = add(g, 'circle', { cx: x, cy: Y, r: 46, fill: '#0b1026', stroke: C.line, 'stroke-width': 3 });
      text(g, x, Y + 12, String(i + 1), { size: 32, weight: 800, anchor: 'middle', mono: true });
      text(g, x, Y - 72, n, { size: 28, weight: 700, anchor: 'middle' });
      text(g, x, Y + 88, sub, { size: 21, color: C.muted, anchor: 'middle' });
      g.x = x;
      return g;
    });
    const fin = box(s, 400, 440, 800, 90, { label: '문서만 들고 가서, 현장에서 만든다', color: C.ok, size: 30, fill: rgba(C.ok, 0.1) });
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1 });
    tl.set(prog, { attr: { x2: X0 } }).set(fin, { opacity: 0 }).set(nodes.map((n) => n.c), { attr: { fill: '#0b1026', stroke: C.line } });
    nodes.forEach((n, i) => {
      if (i) tl.to(prog, { attr: { x2: n.x }, duration: 0.45, ease: 'power1.inOut' });
      tl.to(n.c, { attr: { fill: rgba(C.c2, 0.55), stroke: C.c1 }, duration: 0.25 });
    });
    tl.fromTo(fin, { opacity: 0, scale: 0.9, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(2)' });
    tl.to({}, { duration: 2.5 });
    return tl;
  };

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
