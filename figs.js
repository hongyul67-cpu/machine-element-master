/* ══════════════════════════════════════════════════════════════
   기계요소설계 마스터 — 그림 모음 (그림13 · 2026-09-30)
   공용 그리기 도우미 links/fig.js 를 쓴다. index.html(배우기 카드) 과 lesson.js(수업 슬라이드) 가 함께 부른다.

   한 칸의 모양
     키: { cap:'캡션 한 줄', draw:function(){ … } }
     어느 카드에 붙는지는 index.html 의 TOPICS 블록에 적는다 — 블록에 fig:['키'] 가 있으면
     그 블록 바로 아래에 그림이 나온다.

   그림 내용은 배우기 카드(TOPICS) 본문과 훈련교재 「기계요소설계」(_작업/B3 추출본) 를 따랐다.
   카드·교재에 없는 수치는 넣지 않았다. 예외로 적은 수치는 캡션에 「예」 라고 밝혔다.
   교과서·교재 그림을 따라 그리지 않았다 — 같은 개념을 이 규격으로 새로 짰다.

   정답 이름표 — 슬라이드의 빈칸({{ }})·퀴즈 정답이 되는 글자는 ans:1 로 그렸다.
   배우기 카드는 그대로 보여 주고, 슬라이드(lesson.js)는 labels:false 로 불러 ? 로 가린다.

   pitch · pcd · load · belt · stress · fit 6장은 원래 lesson.js 안에만 있던 슬라이드 그림이다.
   여기로 옮겨 규격에 맞게 다시 그리고, 배우기와 슬라이드가 같이 쓴다.
   ══════════════════════════════════════════════════════════════ */
var FIGS = (function () {
  var F = window.FIG;
  if (!F) return {};
  var C = F.C;
  var t = F.t, box = F.box, line = F.line, arrow = F.arrow, callout = F.callout, circle = F.circle,
    path = F.path, poly = F.poly, dim = F.dim;
  var PI = Math.PI;

  /* ── 작은 도우미 ── */
  function r1(v) { return Math.round(v * 10) / 10; }
  function ttl(x, y, s, c) { return t(x, y, s, { a: 'm', b: 1, size: 16, c: c || C.ink }); }
  function note(x, y, s, o) { o = o || {}; return t(x, y, s, { a: o.a || 'm', size: o.size || 13.5, c: o.c || C.sub, b: o.b, ans: o.ans }); }
  function divider(x, y1, y2) { return line(x, y1, x, y2, { c: C.grayM, w: 1.4, dash: '6 5' }); }
  function hdiv(y, x1, x2) { return line(x1, y, x2, y, { c: C.grayM, w: 1.4, dash: '6 5' }); }
  function cline(x1, y1, x2, y2) { return line(x1, y1, x2, y2, { c: C.sub, w: 1, dash: 'center' }); }
  function ell(cx, cy, rx, ry, o) {
    o = o || {};
    return '<ellipse cx="' + r1(cx) + '" cy="' + r1(cy) + '" rx="' + rx + '" ry="' + ry + '" fill="' + (o.fill || 'none') +
      '" stroke="' + (o.c || C.ink) + '" stroke-width="' + (o.w || 1.6) + '"' + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '') + '/>';
  }
  function dot(x, y, r, c) { return '<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + (r || 3) + '" fill="' + (c || C.ink) + '"/>'; }
  function arcPts(cx, cy, r, a0, a1, k) { /* 도(°) 단위, 화면 좌표(y 아래)라 각이 커지면 시계 방향 */
    var p = [], n = k || 18;
    for (var i = 0; i <= n; i++) { var a = (a0 + (a1 - a0) * i / n) * PI / 180; p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    return p;
  }
  function arcArrow(cx, cy, r, a0, a1, o) { return F.route(arcPts(cx, cy, r, a0, a1), o || {}); }
  function arc(cx, cy, r, a0, a1, o) { return poly(arcPts(cx, cy, r, a0, a1, 30), o || {}); }
  /* 기어 윤곽 — 사다리꼴 이. rp 피치원 반지름, z 잇수, m 모듈(화면 px), rot 도 */
  function gearPts(cx, cy, rp, z, m, rot) {
    var ra = rp + m, rr = rp - 1.25 * m, P = 2 * PI / z, a0 = (rot || 0) * PI / 180, pts = [];
    var prof = [[-0.5, rr], [-0.27, rr], [-0.15, ra], [0.15, ra], [0.27, rr]];
    for (var k = 0; k < z; k++) {
      var a = a0 + k * P;
      for (var j = 0; j < prof.length; j++) {
        var q = prof[j];
        pts.push([cx + q[1] * Math.cos(a + q[0] * P), cy + q[1] * Math.sin(a + q[0] * P)]);
      }
    }
    return pts;
  }
  function gear(cx, cy, rp, z, m, o) {
    o = o || {};
    return poly(gearPts(cx, cy, rp, z, m, o.rot), { close: 1, fill: o.fill || C.grayL, c: o.c || C.ink, w: o.w || 1.4 }) +
      (o.hub === false ? '' : circle(cx, cy, o.hub || Math.max(5, rp * 0.2), { fill: '#fff', w: 1.4 }));
  }
  /* 코일 스프링 옆모습 — 세로 */
  function coil(x, y1, y2, w, n, o) {
    o = o || {};
    var pts = [[x, y1]], h = (y2 - y1) / n;
    for (var i = 0; i < n; i++) { pts.push([x - w / 2, y1 + h * (i + 0.25)]); pts.push([x + w / 2, y1 + h * (i + 0.75)]); }
    pts.push([x, y2]);
    return poly(pts, { c: o.c || C.ink, w: o.w || 2.6 });
  }
  /* 두 원에 거는 벨트의 접선 — 바로걸기(open) / 엇걸기(cross) */
  function tangents(x1, y, r1_, x2, r2, cross) {
    var d = x2 - x1, nx = cross ? (r1_ + r2) / d : (r1_ - r2) / d, ny = Math.sqrt(1 - nx * nx), out = [];
    [-1, 1].forEach(function (s) {
      var n = [nx, s * ny];
      var p1 = [x1 + r1_ * n[0], y + r1_ * n[1]];
      var p2 = cross ? [x2 - r2 * n[0], y - r2 * n[1]] : [x2 + r2 * n[0], y + r2 * n[1]];
      out.push([p1, p2]);
    });
    return out;
  }
  function hexNut(x, y, w, h, o) { /* 옆에서 본 육각 너트/머리 */
    o = o || {};
    return box(x, y, w, h, { fill: o.fill || C.grayM, r: 2, w: 1.6 }) +
      line(x + w * 0.25, y, x + w * 0.25, y + h, { c: C.sub, w: 1 }) + line(x + w * 0.75, y, x + w * 0.75, y + h, { c: C.sub, w: 1 });
  }
  function hexNutV(x, y, w, h, o) { /* 세로 볼트에 끼운 너트(가로로 넓다) */
    o = o || {};
    return box(x, y, w, h, { fill: o.fill || C.grayM, r: 2, w: 1.6 }) +
      line(x + w * 0.25, y, x + w * 0.25, y + h, { c: C.sub, w: 1 }) + line(x + w * 0.75, y, x + w * 0.75, y + h, { c: C.sub, w: 1 });
  }

  return {

  /* ═══════════ 1. 기계요소의 종류 ═══════════ */
  five: { cap: '기계요소는 하는 일로 다섯 갈래 — 전달 · 결합 · 지지 · 제동 · 수송',
    draw: function () {
      var s = '', xs = [48, 144, 240, 336, 432];
      var nm = ['전동용', '결합용', '축용', '제어용', '관용'];
      var vb = ['전달', '결합·고정', '연결·지지', '제동·완충', '수송'];
      var cl = [C.blue, C.orange, C.purple, C.red, C.green];
      /* 전동용 — 기어 한 쌍 */
      s += gear(38, 78, 24, 12, 4, { fill: C.blueL, c: C.blue, hub: 5 }) + gear(70, 100, 13, 7, 3.6, { fill: C.blueL, c: C.blue, hub: 4, rot: 180 / 7 + 8 });
      /* 결합용 — 볼트 */
      s += box(126, 52, 36, 16, { fill: C.orangeL, c: C.orange, r: 2 }) + box(135, 68, 18, 52, { fill: C.orangeL, c: C.orange, r: 1 });
      for (var i = 0; i < 6; i++) s += line(135, 80 + i * 7, 153, 84 + i * 7, { c: C.orange, w: 1.2 });
      /* 축용 — 베어링 */
      s += circle(240, 86, 34, { fill: C.purpleL, c: C.purple }) + circle(240, 86, 28, { fill: '#fff', c: C.purple });
      for (var k = 0; k < 8; k++) { var a = k * PI / 4; s += circle(240 + 22 * Math.cos(a), 86 + 22 * Math.sin(a), 5.5, { fill: C.purple, c: C.purple, w: 1 }); }
      s += circle(240, 86, 15, { fill: C.purpleL, c: C.purple }) + circle(240, 86, 8, { fill: '#fff', c: C.purple });
      /* 제어용 — 코일 스프링 */
      s += box(312, 50, 48, 7, { fill: C.redL, c: C.red, r: 2 }) + coil(336, 57, 112, 34, 5, { c: C.red }) + box(312, 112, 48, 7, { fill: C.redL, c: C.red, r: 2 });
      /* 관용 — 파이프와 밸브 */
      s += box(398, 88, 68, 18, { fill: C.greenL, c: C.green, r: 2 }) + F.poly([[418, 97], [446, 82], [446, 112]], { close: 1, fill: C.green, c: C.green, w: 1 }) +
        F.poly([[446, 97], [418, 82], [418, 112]], { close: 1, fill: C.greenL, c: C.green, w: 1.2 }) +
        line(432, 88, 432, 64, { c: C.green, w: 2 }) + line(420, 62, 444, 62, { c: C.green, w: 3 });
      for (var j = 0; j < 5; j++) {
        s += t(xs[j], 150, nm[j], { a: 'm', b: 1, size: 16 }) + t(xs[j], 180, vb[j], { a: 'm', b: 1, size: 15, c: cl[j], ans: 1 });
        if (j) s += divider(xs[j] - 48, 40, 190);
      }
      return F.svg(480, 204, s);
    } },

  joint: { cap: '임시적 체결은 풀었다 다시 조이고, 반영구적 체결은 부숴야 풀린다',
    draw: function () {
      var s = ttl(120, 28, '임시적 체결') + ttl(360, 28, '반영구적 체결') + divider(240, 16, 220);
      /* 볼트·너트 */
      s += box(40, 100, 160, 20, { fill: C.grayL, r: 2 }) + box(40, 120, 160, 20, { fill: C.grayL, r: 2 });
      s += box(111, 72, 18, 90, { fill: C.blueL, c: C.blue, r: 1 });
      s += hexNut(96, 80, 48, 20, { fill: C.blueL }) + hexNut(96, 140, 48, 20, { fill: C.blueL });
      s += callout(140, 88, 170, 62, '볼트', { c: C.blue }) + callout(140, 152, 170, 178, '너트', { c: C.blue });
      s += t(120, 205, '풀었다 다시 조인다', { a: 'm', c: C.green, b: 1, size: 15 });
      /* 리벳 */
      s += box(280, 100, 160, 20, { fill: C.grayL, r: 2 }) + box(280, 120, 160, 20, { fill: C.grayL, r: 2 });
      s += box(352, 96, 16, 48, { fill: C.orangeL, c: C.orange, r: 0 });
      s += path('M340,100 Q360,76 380,100 Z', { fill: C.orangeL, c: C.orange, w: 1.6 }) +
        path('M340,140 Q360,164 380,140 Z', { fill: C.orangeL, c: C.orange, w: 1.6 });
      s += callout(372, 88, 404, 64, '리벳', { c: C.orange });
      s += t(360, 205, '부숴야 풀린다', { a: 'm', c: C.red, b: 1, size: 15 });
      return F.svg(480, 224, s);
    } },

  /* ═══════════ 2. 나사 ═══════════ */
  thread: { cap: '수나사 각부의 이름 — 피치는 이웃한 산과 산 사이의 축 방향 거리',
    draw: function () {
      var s = '', x0 = 120, p = 40, n = 6, xe = x0 + p * n, T = 84, Tr = 108, B = 204, Br = 180;
      var pts = [];
      for (var i = 0; i < n; i++) { pts.push([x0 + i * p, Tr]); pts.push([x0 + i * p + p / 2, T]); }
      pts.push([xe, Tr]); pts.push([xe, B]);
      for (var j = n; j >= 0; j--) { pts.push([x0 + j * p, B]); if (j) pts.push([x0 + j * p - p / 2, Br]); }
      s += poly(pts, { close: 1, fill: C.grayL, w: 2.2 });
      for (var k = 0; k < n; k++) s += line(x0 + k * p + p / 2, T, x0 + k * p + p, B, { c: C.sub, w: 1 });
      s += cline(x0 - 24, 144, xe + 24, 144);
      /* 이름표 */
      s += callout(x0 + 2.5 * p, T, x0 + 2.2 * p, 40, '나사산', { c: C.blue, tc: C.blue, b: 1, a: 'm' });
      s += callout(x0 + 4 * p, Tr, x0 + 4.4 * p, 40, '나사골', { c: C.orange, tc: C.orange, b: 1, a: 'm' });
      s += dim(x0 + p, B, x0 + 2 * p, B, '피치 p', { off: 26, side: -1, c: C.red });
      s += dim(xe + 24, T, xe + 24, B, '', {}) + line(xe + 2, T, xe + 30, T, { c: C.ink, w: 1 }) + line(xe + 2, B, xe + 30, B, { c: C.ink, w: 1 });
      s += t(xe + 34, 132, '바깥지름', { size: 15, b: 1 }) + t(xe + 34, 154, '= 호칭 지름', { size: 13.5, c: C.sub });
      s += dim(x0 - 22, Tr, x0 - 22, Br, '', {}) + line(x0 - 28, Tr, x0 - 2, Tr, { c: C.ink, w: 1 }) + line(x0 - 28, Br, x0 - 2, Br, { c: C.ink, w: 1 });
      s += t(x0 - 30, 144, '골지름', { size: 15, b: 1, a: 'e' });
      return F.svg(480, 262, s);
    } },

  pitch: { cap: '리드 L = 줄 수 n × 피치 p — 한 줄 나사는 L = p, 두 줄 나사는 L = 2p',
    draw: function () {
      var s = t(240, 28, 'L = 줄 수 n × 피치 p', { a: 'm', b: 1, size: 19, c: C.blue }) + divider(240, 46, 236);
      function rod(x0, two) {
        var p = 32, n = 6, T = 132, R = 156, o = '', pts = [];
        for (var i = 0; i < n; i++) { pts.push([x0 + i * p, R]); pts.push([x0 + i * p + p / 2, T]); }
        pts.push([x0 + n * p, R]); pts.push([x0 + n * p, 178]); pts.push([x0, 178]);
        o += poly(pts, { close: 1, fill: C.grayL, w: 2 });
        var c0 = x0 + p / 2;
        o += dim(c0, T, c0 + p, T, '피치 p', { off: 22, size: 14 });
        o += dim(c0, T, c0 + (two ? 2 : 1) * p, T, '리드 L', { off: 56, c: two ? C.red : C.blue, size: 14 });
        return o;
      }
      s += rod(24, false) + rod(264, true);
      s += t(120, 208, '한 줄 나사', { a: 'm', b: 1 }) + t(120, 228, 'L = p', { a: 'm', size: 14, c: C.blue, b: 1 });
      s += t(360, 208, '두 줄 나사', { a: 'm', b: 1 }) + t(360, 228, 'L = 2p', { a: 'm', size: 14, c: C.red, b: 1, ans: 1 });
      return F.svg(480, 246, s);
    } },

  profiles: { cap: '나사산의 모양 — 체결용은 삼각 나사, 운동용(회전을 직선 운동으로)은 사각·사다리꼴·톱니·둥근 나사',
    draw: function () {
      var s = '', xs = [48, 144, 240, 336, 432], Y = 128, base = 150;
      function body(pts) { return poly(pts.concat([[pts[pts.length - 1][0], base], [pts[0][0], base]]), { close: 1, fill: C.grayL, w: 2 }); }
      /* 삼각(60°) */
      (function (cx) { var x = cx - 40, pts = [], h = 34.6;
        for (var i = 0; i < 2; i++) { pts.push([x + i * 40, Y]); pts.push([x + i * 40 + 20, Y - h]); } pts.push([x + 80, Y]);
        s += body(pts) + t(cx, Y - h - 14, '60°', { a: 'm', size: 13.5, c: C.blue, b: 1 }); })(xs[0]);
      /* 사각 */
      (function (cx) { var x = cx - 40, pts = [];
        for (var i = 0; i < 2; i++) { pts.push([x + i * 40, Y]); pts.push([x + i * 40, Y - 20]); pts.push([x + i * 40 + 20, Y - 20]); pts.push([x + i * 40 + 20, Y]); } pts.push([x + 80, Y]);
        s += body(pts); })(xs[1]);
      /* 사다리꼴 */
      (function (cx) { var x = cx - 40, pts = [];
        for (var i = 0; i < 2; i++) { pts.push([x + i * 40 + 2, Y]); pts.push([x + i * 40 + 8, Y - 22]); pts.push([x + i * 40 + 22, Y - 22]); pts.push([x + i * 40 + 28, Y]); } pts.push([x + 80, Y]);
        s += body([[x, Y]].concat(pts)); })(xs[2]);
      /* 톱니 */
      (function (cx) { var x = cx - 40, pts = [[x, Y]];
        for (var i = 0; i < 2; i++) { pts.push([x + i * 40 + 6, Y]); pts.push([x + i * 40 + 6, Y - 26]); pts.push([x + i * 40 + 18, Y - 26]); pts.push([x + i * 40 + 40, Y]); }
        s += body(pts); })(xs[3]);
      /* 둥근 */
      (function (cx) { var x = cx - 40;
        s += path('M' + x + ',' + Y + ' C' + (x + 6) + ',' + Y + ' ' + (x + 8) + ',' + (Y - 24) + ' ' + (x + 20) + ',' + (Y - 24) +
          ' C' + (x + 32) + ',' + (Y - 24) + ' ' + (x + 34) + ',' + Y + ' ' + (x + 40) + ',' + Y +
          ' C' + (x + 46) + ',' + Y + ' ' + (x + 48) + ',' + (Y - 24) + ' ' + (x + 60) + ',' + (Y - 24) +
          ' C' + (x + 72) + ',' + (Y - 24) + ' ' + (x + 74) + ',' + Y + ' ' + (x + 80) + ',' + Y +
          ' L' + (x + 80) + ',' + base + ' L' + x + ',' + base + ' Z', { fill: C.grayL, w: 2 }); })(xs[4]);
      var nm = ['삼각', '사각', '사다리꼴', '톱니', '둥근'];
      for (var j = 0; j < 5; j++) s += t(xs[j], 174, nm[j], { a: 'm', b: 1 });
      /* 갈래 묶음 */
      s += F.path('M10,194 V202 H86 V194', { c: C.blue, w: 1.6 }) + t(48, 222, '체결용', { a: 'm', b: 1, c: C.blue, size: 15 });
      s += F.path('M100,194 V202 H474 V194', { c: C.orange, w: 1.6 }) + t(288, 222, '운동용', { a: 'm', b: 1, c: C.orange, size: 15 });
      return F.svg(480, 240, s);
    } },

  mcode: { cap: 'M10 × 1.5 — 미터 나사 · 바깥지름 10 mm · 피치 1.5 mm',
    draw: function () {
      var s = '';
      s += t(172, 36, 'M', { a: 'm', b: 1, size: 28, c: C.blue }) + t(214, 36, '10', { a: 'm', b: 1, size: 28, c: C.orange }) +
        t(252, 36, '×', { a: 'm', size: 24, c: C.sub }) + t(296, 36, '1.5', { a: 'm', b: 1, size: 28, c: C.green });
      /* 볼트 */
      var T = 118, B = 170, x1 = 250, x2 = 420, p = 20;
      s += hexNut(50, 104, 44, 80, { fill: C.grayM });
      var pts = [[94, T], [x1, T]];
      for (var i = 0; i < (x2 - x1) / p; i++) { pts.push([x1 + i * p + p / 2, T - 8]); pts.push([x1 + i * p + p, T]); }
      pts.push([x2, B]);
      for (var j = (x2 - x1) / p; j > 0; j--) { pts.push([x1 + j * p - p / 2, B + 8]); pts.push([x1 + (j - 1) * p, B]); }
      pts.push([94, B]);
      s += poly(pts, { close: 1, fill: C.grayL, w: 2 }) + cline(40, 144, 440, 144);
      /* M → 설명 */
      s += arrow(160, 52, 110, 88, { c: C.blue, w: 1.6, head: 9 }) + t(40, 78, '미터 나사 (60°)', { size: 14, b: 1, c: C.blue });
      /* 10 → 바깥지름 */
      s += arrow(214, 54, 214, 104, { c: C.orange, w: 1.6, head: 9 }) + dim(200, T, 200, B, '', { c: C.orange }) +
        t(204, 188, '바깥지름 10', { size: 14, b: 1, c: C.orange, a: 's' });
      /* 1.5 → 피치 */
      s += F.route([[300, 54], [300, 80], [x1 + 3 * p + p / 2, 80], [x1 + 3 * p + p / 2, 100]], { c: C.green, w: 1.6, head: 9 });
      s += dim(x1 + 4 * p + p / 2, B + 8, x1 + 5 * p + p / 2, B + 8, '피치 1.5', { off: 16, side: -1, c: C.green, size: 14 });
      s += note(240, 234, 'M10 보통 피치 1.5 mm · 가는 피치 예 1.25 mm');
      return F.svg(480, 250, s);
    } },

  lock: { cap: '나사의 풀림 방지 — 스프링 와셔 · 로크 너트 · 분할 핀',
    draw: function () {
      var s = '', cx = [80, 240, 400];
      for (var i = 0; i < 3; i++) {
        var x = cx[i];
        s += box(x - 62, 164, 124, 22, { fill: C.grayL, r: 2 }) + F.hatch(x - 62, 164, 124, 22, { gap: 10, c: C.grayM });
        s += box(x - 10, 56, 20, 130, { fill: C.grayM, r: 1, w: 1.4 });
        if (i) s += divider(x - 80, 30, 230);
      }
      /* 스프링 와셔 */
      s += hexNutV(cx[0] - 30, 112, 60, 36) + poly([[cx[0] - 30, 150], [cx[0] + 30, 154], [cx[0] + 30, 162], [cx[0] - 30, 158]], { close: 1, fill: C.orangeL, c: C.orange, w: 1.6 });
      s += callout(cx[0] + 24, 157, cx[0] + 52, 134, '와셔', { c: C.orange, tc: C.orange, b: 1 });
      /* 로크 너트 */
      s += hexNutV(cx[1] - 30, 128, 60, 36) + hexNutV(cx[1] - 30, 92, 60, 36);
      s += arrow(cx[1] + 46, 124, cx[1] + 46, 90, { c: C.red, w: 2, head: 9 }) + arrow(cx[1] + 46, 132, cx[1] + 46, 162, { c: C.red, w: 2, head: 9 });
      s += t(cx[1], 70, '서로 밀어낸다', { a: 'm', size: 13.5, c: C.red, b: 1 });
      /* 홈붙이 너트 + 분할 핀 */
      var x = cx[2];
      s += box(x - 30, 110, 60, 54, { fill: C.grayM, r: 2, w: 1.6 }) + box(x - 22, 110, 12, 14, { fill: '#fff', r: 0, w: 1.2 }) +
        box(x + 10, 110, 12, 14, { fill: '#fff', r: 0, w: 1.2 });
      s += circle(x - 40, 116, 6, { fill: 'none', c: C.orange, w: 3 }) + line(x - 34, 116, x + 34, 116, { c: C.orange, w: 3.4 }) +
        F.poly([[x + 34, 116], [x + 44, 132]], { c: C.orange, w: 3.4 }) + F.poly([[x + 30, 116], [x + 40, 100]], { c: C.orange, w: 3.4 });
      s += t(cx[0], 212, '스프링 와셔', { a: 'm', b: 1 }) + t(cx[1], 212, '로크 너트', { a: 'm', b: 1 }) + t(cx[2], 212, '분할 핀', { a: 'm', b: 1 });
      s += note(cx[0], 232, '되돌아가려는 힘') + note(cx[1], 232, '너트 두 개를 겹침') + note(cx[2], 232, '홈붙이 너트에 꽂음');
      return F.svg(480, 248, s);
    } },

  /* ═══════════ 3. 키·핀·코터·리벳 ═══════════ */
  keys: { cap: '키를 끼우는 자리 — 축을 덜 깎을수록 전달하는 힘이 작다 (안장 < 평 < 묻힘 < 접선)',
    draw: function () {
      var s = '', xs = [60, 180, 300, 420], cy = 112, R = 46, r = 28;
      s += arrow(40, 30, 440, 30, { c: C.blue, w: 2 }) + t(240, 20, '전달할 수 있는 힘이 커진다', { a: 'm', size: 13.5, c: C.blue, b: 1, base: 'auto' });
      function boss(x) { return circle(x, cy, R, { fill: C.grayL, w: 1.6 }); }
      function kf(o) { o = o || {}; return { fill: C.orange, c: C.orange, w: 1.2, close: 1 }; }
      /* 안장 키 — 축에 홈 없음 */
      var x = xs[0], yb = cy - Math.sqrt(r * r - 64);
      s += boss(x) + circle(x, cy, r, { fill: C.blueL, c: C.blue });
      s += path('M' + (x - 8) + ',' + r1(yb) + ' L' + (x - 8) + ',' + (cy - r - 12) + ' L' + (x + 8) + ',' + (cy - r - 12) + ' L' + (x + 8) + ',' + r1(yb) +
        ' A' + r + ' ' + r + ' 0 0 0 ' + (x - 8) + ',' + r1(yb) + ' Z', { fill: C.orange, c: C.orange, w: 1.2 });
      /* 평 키 — 축을 평평하게 */
      x = xs[1];
      var yf = cy - r + 5, hx = Math.sqrt(r * r - (cy - yf) * (cy - yf));
      s += boss(x) + path('M' + r1(x - hx) + ',' + yf + ' A' + r + ' ' + r + ' 0 1 0 ' + r1(x + hx) + ',' + yf + ' Z', { fill: C.blueL, c: C.blue, w: 1.6 });
      s += box(x - 10, yf - 12, 20, 12, { fill: C.orange, c: C.orange, r: 0, w: 1.2 });
      /* 묻힘 키 — 축·보스 양쪽 홈 */
      x = xs[2];
      s += boss(x) + circle(x, cy, r, { fill: C.blueL, c: C.blue }) + box(x - 8, cy - r - 9, 16, 19, { fill: C.orange, c: C.orange, r: 0, w: 1.2 });
      /* 접선 키 — 접선 방향, 120° 두 쌍 */
      x = xs[3];
      s += boss(x) + circle(x, cy, r, { fill: C.blueL, c: C.blue });
      [-60, 60].forEach(function (a) {
        s += F.g(box(-4, -r - 8, 22, 12, { fill: C.orange, c: C.orange, r: 0, w: 1.2 }) + line(-4, -r + 4, 18, -r - 8, { c: '#fff', w: 1.2 }), { x: x, y: cy, r: a });
      });
      var nm = ['안장 키', '평 키', '묻힘 키', '접선 키'], nt = ['보스에만 홈', '축을 평평하게', '축·보스 양쪽 홈', '접선 방향 · 두 쌍'];
      for (var i = 0; i < 4; i++) s += t(xs[i], 186, nm[i], { a: 'm', b: 1 }) + note(xs[i], 208, nt[i]);
      return F.svg(480, 224, s);
    } },

  keydim: { cap: '키의 호칭은 나비 × 높이 × 길이 — 예) 평행 키 10 × 8 × 50',
    draw: function () {
      var s = '', ax = 104, ay = 124, b = 80, h = 60, dx = 210, dy = -76;
      s += poly([[ax, ay], [ax + b, ay], [ax + b + dx, ay + dy], [ax + dx, ay + dy]], { close: 1, fill: C.orangeL, c: C.orange, w: 2 });
      s += poly([[ax + b, ay], [ax + b + dx, ay + dy], [ax + b + dx, ay + dy + h], [ax + b, ay + h]], { close: 1, fill: '#fcd9b8', c: C.orange, w: 2 });
      s += box(ax, ay, b, h, { fill: C.orangeL, c: C.orange, r: 0, w: 2 });
      s += dim(ax, ay + h, ax + b, ay + h, '나비 b', { off: 20, side: -1, c: C.blue, size: 15 });
      s += dim(ax, ay, ax, ay + h, '', { off: 18, c: C.red }) + t(ax - 26, ay + h / 2, '높이 h', { a: 'e', size: 15, b: 1, c: C.red });
      s += dim(ax + b, ay + h, ax + b + dx, ay + h + dy, '길이 l', { off: 22, side: -1, c: C.green, size: 15 });
      s += t(240, 250, '나비 × 높이 × 길이', { a: 'm', b: 1, size: 17 });
      return F.svg(480, 270, s);
    } },

  pins: { cap: '핀의 종류 — 평행 · 테이퍼 · 분할 · 스프링 핀',
    draw: function () {
      var s = '', y0 = 42, gap = 54, x1 = 128, x2 = 290;
      var nm = ['평행 핀', '테이퍼 핀', '분할 핀', '스프링 핀'], nt = ['지름이 일정 · 위치 결정', '테이퍼 1/50', '두 갈래를 벌려 풀림 방지', '갈라진 관 · 탄성으로 고정'];
      for (var i = 0; i < 4; i++) {
        var y = y0 + i * gap;
        s += t(18, y, nm[i], { b: 1 }) + note(x2 + 14, y, nt[i], { a: 's' });
        if (i) s += hdiv(y - gap / 2, 14, 466);
      }
      s += box(x1, y0 - 9, x2 - x1, 18, { fill: C.grayM, r: 9, w: 1.6 });
      s += poly([[x1, y0 + gap - 11], [x2, y0 + gap - 7], [x2, y0 + gap + 7], [x1, y0 + gap + 11]], { close: 1, fill: C.grayM, w: 1.6 });
      var y2 = y0 + 2 * gap;
      s += circle(x1 + 8, y2, 9, { fill: 'none', c: C.ink, w: 3 }) + line(x1 + 17, y2 - 4, x2 - 20, y2 - 4, { w: 3.4 }) + line(x1 + 17, y2 + 4, x2 - 20, y2 + 4, { w: 3.4 }) +
        F.poly([[x2 - 20, y2 - 4], [x2, y2 - 16]], { w: 3.4 }) + F.poly([[x2 - 20, y2 + 4], [x2, y2 + 16]], { w: 3.4 });
      var y3 = y0 + 3 * gap;
      s += box(x1, y3 - 10, x2 - x1 - 50, 20, { fill: C.grayM, r: 3, w: 1.6 }) + line(x1 + 4, y3 + 2, x2 - 56, y3 + 2, { c: '#fff', w: 2 });
      s += path('M' + (x2 - 20) + ',' + (y3 - 3) + ' A11 11 0 1 1 ' + (x2 - 20) + ',' + (y3 + 3), { c: C.ink, w: 3.2 });
      return F.svg(480, 244, s);
    } },

  cotter: { cap: '키는 돌리는 힘(회전력), 코터는 당기고 미는 힘(축 방향의 힘)을 전달한다',
    draw: function () {
      var s = ttl(90, 28, '키 — 회전력') + ttl(320, 28, '코터 — 축 방향의 힘') + divider(180, 16, 234);
      var cx = 90, cy = 134;
      s += circle(cx, cy, 50, { fill: C.grayL }) + circle(cx, cy, 30, { fill: C.blueL, c: C.blue }) + box(cx - 8, cy - 40, 16, 20, { fill: C.orange, c: C.orange, r: 0, w: 1.2 });
      s += arcArrow(cx, cy, 64, 200, 330, { c: C.red, w: 2.4 });
      s += callout(cx + 8, cy - 32, cx + 64, cy - 56, '키', { c: C.orange, tc: C.orange, b: 1 });
      /* 코터 이음 */
      var y = 134;
      s += box(206, y - 14, 194, 28, { fill: C.blueL, c: C.blue, r: 2 });
      s += path('M330,' + (y - 32) + ' H450 V' + (y + 32) + ' H330 V' + (y + 16) + ' H404 V' + (y - 16) + ' H330 Z', { fill: C.grayL, w: 1.8 });
      s += poly([[372, y - 56], [388, y - 56], [385, y + 56], [375, y + 56]], { close: 1, fill: C.orange, c: C.orange, w: 1.2 });
      s += arrow(206, y, 186, y, { c: C.red, w: 3, head: 12 }) + arrow(450, y, 470, y, { c: C.red, w: 3, head: 12 });
      s += callout(240, y + 14, 232, y + 50, '로드', { c: C.blue, tc: C.blue, b: 1 });
      s += callout(430, y + 32, 440, y + 60, '소켓', { b: 1 });
      s += callout(386, y - 50, 410, y - 70, '코터', { c: C.orange, tc: C.orange, b: 1 });
      s += note(320, 222, '두 로드를 축 방향으로 잇는 쐐기');
      return F.svg(480, 240, s);
    } },

  rivet: { cap: '리벳 이음 — 판을 겹쳐 잇는 겹치기 이음, 맞대고 덮개판을 대는 맞대기 이음',
    draw: function () {
      var s = ttl(120, 28, '겹치기 이음') + ttl(360, 28, '맞대기 이음') + divider(240, 16, 214);
      function rv(x, yt, yb) {
        return box(x - 7, yt, 14, yb - yt, { fill: C.orangeL, c: C.orange, r: 0 }) +
          path('M' + (x - 16) + ',' + yt + ' Q' + x + ',' + (yt - 22) + ' ' + (x + 16) + ',' + yt + ' Z', { fill: C.orangeL, c: C.orange, w: 1.6 }) +
          path('M' + (x - 16) + ',' + yb + ' Q' + x + ',' + (yb + 22) + ' ' + (x + 16) + ',' + yb + ' Z', { fill: C.orangeL, c: C.orange, w: 1.6 });
      }
      s += box(30, 104, 140, 18, { fill: C.grayL, r: 2 }) + box(76, 122, 140, 18, { fill: C.grayL, r: 2 });
      s += rv(122, 104, 140);
      s += callout(138, 94, 166, 70, '리벳', { c: C.orange, tc: C.orange, b: 1 });
      s += note(120, 190, '판을 겹친다');
      s += box(262, 112, 94, 18, { fill: C.grayL, r: 2 }) + box(364, 112, 94, 18, { fill: C.grayL, r: 2 });
      s += box(300, 94, 120, 18, { fill: C.blueL, c: C.blue, r: 2 });
      s += rv(328, 94, 130) + rv(392, 94, 130);
      s += callout(412, 100, 444, 70, '덮개판', { c: C.blue, tc: C.blue, b: 1, a: 'm' });
      s += note(360, 190, '판을 맞대고 덮개판을 댄다');
      return F.svg(480, 214, s);
    } },

  spline: { cap: '키 하나로 모자라면 — 축 둘레에 같은 키홈을 여러 개 판 스플라인, 잘고 많은 이의 세레이션',
    draw: function () {
      var s = '', xs = [80, 240, 400], cy = 92;
      function ring(pts) { return poly(pts, { close: 1, fill: C.blueL, c: C.blue, w: 1.6 }); }
      /* 키 하나 */
      s += circle(xs[0], cy, 56, { fill: C.grayL }) + circle(xs[0], cy, 36, { fill: C.blueL, c: C.blue }) + box(xs[0] - 8, cy - 46, 16, 20, { fill: C.orange, c: C.orange, r: 0, w: 1.2 });
      /* 각형 스플라인 — 6개 */
      var p = [], z = 6, ro = 42, ri = 32;
      for (var k = 0; k < z; k++) {
        var a = k * 2 * PI / z - PI / 2, w1 = 0.2, w2 = 0.26;
        p.push([xs[1] + ri * Math.cos(a - PI / z), cy + ri * Math.sin(a - PI / z)]);
        p.push([xs[1] + ri * Math.cos(a - w2), cy + ri * Math.sin(a - w2)]);
        p.push([xs[1] + ro * Math.cos(a - w1), cy + ro * Math.sin(a - w1)]);
        p.push([xs[1] + ro * Math.cos(a + w1), cy + ro * Math.sin(a + w1)]);
        p.push([xs[1] + ri * Math.cos(a + w2), cy + ri * Math.sin(a + w2)]);
      }
      s += circle(xs[1], cy, 56, { fill: C.grayL }) + ring(p);
      /* 세레이션 — 삼각 이 28개 */
      var q = [], z2 = 28;
      for (var j = 0; j < z2; j++) {
        var b = j * 2 * PI / z2;
        q.push([xs[2] + 36 * Math.cos(b), cy + 36 * Math.sin(b)]);
        q.push([xs[2] + 42 * Math.cos(b + PI / z2), cy + 42 * Math.sin(b + PI / z2)]);
      }
      s += circle(xs[2], cy, 56, { fill: C.grayL }) + ring(q);
      var nm = ['묻힘 키', '스플라인', '세레이션'], nt = ['키 하나', '같은 키홈 여러 개 · 큰 토크', '잘고 많은 이'];
      for (var i = 0; i < 3; i++) s += t(xs[i], 172, nm[i], { a: 'm', b: 1 }) + note(xs[i], 196, nt[i]);
      return F.svg(480, 214, s);
    } },

  weldzone: { cap: '맞대기 용접부의 단면 — 용착금속 · 열영향부 · 덧살 · 모재',
    draw: function () {
      var s = '', T = 100, B = 150;
      s += box(20, T, 440, B - T, { fill: C.grayL, r: 2 });
      s += path('M178,' + T + ' L222,' + (B + 10) + ' L258,' + (B + 10) + ' L302,' + T + ' Z', { fill: C.yellowL, c: 'none', w: 0 });
      s += path('M196,' + T + ' L232,' + B + ' L248,' + B + ' L284,' + T + ' Z', { fill: C.orangeL, c: C.orange, w: 2 });
      s += path('M192,' + T + ' Q240,' + (T - 34) + ' 288,' + T + ' Z', { fill: C.orangeL, c: C.orange, w: 2 });
      s += path('M178,' + T + ' L222,' + (B + 10) + ' L258,' + (B + 10) + ' L302,' + T, { c: C.orange, w: 1.2, dash: '5 4' });
      s += callout(240, 124, 240, 206, '용착금속', { c: C.orange, tc: C.orange, b: 1, a: 'm' });
      s += callout(290, 128, 360, 200, '열영향부', { c: C.ink, b: 1, a: 's' });
      s += callout(260, 84, 330, 50, '덧살', { c: C.red, tc: C.red, b: 1 });
      s += callout(80, 124, 70, 60, '모재', { b: 1, a: 'm' });
      s += callout(420, 124, 420, 60, '모재', { b: 1, a: 'm' });
      return F.svg(480, 226, s);
    } },

  /* ═══════════ 4. 축과 축이음 ═══════════ */
  shafts: { cap: '축의 종류 — 받는 힘과 쓰임이 다르다',
    draw: function () {
      var s = divider(240, 14, 286) + hdiv(150, 14, 466);
      /* 차축 */
      s += path('M40,86 Q120,100 200,86', { c: C.blue, w: 8 }) + circle(40, 86, 22, { fill: C.grayL }) + circle(200, 86, 22, { fill: C.grayL });
      s += arrow(96, 44, 96, 80, { c: C.red, w: 2.4 }) + arrow(144, 44, 144, 80, { c: C.red, w: 2.4 });
      s += t(120, 124, '차축', { a: 'm', b: 1 }) + note(120, 142, '굽힘 · 차량의 바퀴', { ans: 1 });
      /* 전동축 */
      s += box(270, 76, 180, 16, { fill: C.blueL, c: C.blue, r: 3 }) + box(270, 58, 16, 52, { fill: C.grayM, r: 3 }) + box(434, 62, 16, 44, { fill: C.grayM, r: 3 });
      s += arcArrow(278, 84, 36, 200, 320, { c: C.red, w: 2.2, head: 10 }) + arcArrow(442, 84, 32, 340, 220, { c: C.red, w: 2.2, head: 10 });
      s += t(360, 124, '전동축', { a: 'm', b: 1 }) + note(360, 142, '비틀림 + 굽힘 · 동력 전달', { ans: 1 });
      /* 스핀들 */
      s += box(30, 176, 110, 70, { fill: C.grayL, r: 6 }) + box(140, 198, 44, 26, { fill: C.blueL, c: C.blue, r: 2 }) +
        poly([[184, 190], [206, 196], [206, 226], [184, 232]], { close: 1, fill: C.grayM, w: 1.4 });
      s += callout(160, 198, 160, 172, '주축', { c: C.blue, tc: C.blue, b: 1, a: 'm', size: 14, ans: 1 });
      s += t(120, 264, '스핀들', { a: 'm', b: 1 }) + note(120, 282, '짧고 변형이 적다 · 공작기계', { ans: 1 });
      /* 크랭크축 */
      s += line(262, 216, 316, 216, { c: C.blue, w: 7 }) + line(316, 216, 316, 190, { c: C.blue, w: 7 }) + line(316, 190, 344, 190, { c: C.blue, w: 7 }) +
        line(344, 190, 344, 216, { c: C.blue, w: 7 }) + line(344, 216, 400, 216, { c: C.blue, w: 7 });
      s += line(330, 190, 420, 176, { c: C.sub, w: 5 }) + box(420, 160, 36, 32, { fill: C.grayM, r: 3 });
      s += arrow(438, 200, 460, 200, { c: C.red, w: 2, head: 8, both: true });
      s += arcArrow(330, 216, 20, 40, 150, { c: C.red, w: 2, head: 8 });
      s += t(360, 264, '크랭크축', { a: 'm', b: 1 }) + note(360, 282, '회전 ↔ 왕복', { ans: 1 });
      return F.svg(480, 298, s);
    } },

  couplings: { cap: '커플링은 두 축이 놓인 관계로 고른다 — 일직선 · 평행하게 어긋남 · 한 점에서 교차',
    draw: function () {
      var s = divider(240, 14, 286) + hdiv(150, 14, 466);
      function sh(x1, y1, x2, y2) { return line(x1, y1, x2, y2, { c: C.blue, w: 12 }); }
      function fl(x, y) { return box(x, y - 32, 14, 64, { fill: C.grayM, r: 2, w: 1.4 }); }
      /* 고정 */
      s += cline(20, 70, 220, 70) + sh(24, 70, 104, 70) + sh(136, 70, 216, 70) + fl(104, 70) + fl(122, 70) + dot(120, 52, 3) + dot(120, 88, 3);
      s += t(120, 124, '고정 커플링', { a: 'm', b: 1 }) + note(120, 142, '중심이 일직선');
      /* 플렉시블 */
      s += cline(260, 70, 460, 70) + sh(264, 70, 336, 70) + sh(384, 70, 456, 70) + fl(336, 70) + fl(370, 70);
      s += path('M350,44 q5,5 0,10 q-5,5 0,10 q5,5 0,10 q-5,5 0,10 q5,5 0,10 q-5,5 0,10', { c: C.orange, w: 3 }) +
        path('M356,44 q5,5 0,10 q-5,5 0,10 q5,5 0,10 q-5,5 0,10 q5,5 0,10 q-5,5 0,10', { c: C.orange, w: 3 }) +
        path('M362,44 q5,5 0,10 q-5,5 0,10 q5,5 0,10 q-5,5 0,10 q5,5 0,10 q-5,5 0,10', { c: C.orange, w: 3 });
      s += t(360, 124, '플렉시블 커플링', { a: 'm', b: 1 }) + note(360, 142, '진동·충격을 완화');
      /* 올덤 */
      s += cline(20, 206, 124, 206) + cline(116, 226, 220, 226) + sh(24, 206, 100, 206) + sh(140, 226, 216, 226);
      s += box(100, 176, 12, 56, { fill: C.grayM, r: 2, w: 1.4 }) + box(112, 184, 16, 58, { fill: C.orangeL, c: C.orange, r: 2, w: 1.4 }) + box(128, 196, 12, 56, { fill: C.grayM, r: 2, w: 1.4 });
      s += t(120, 270, '올덤 커플링', { a: 'm', b: 1 }) + note(120, 286, '평행하게 조금 어긋남');
      /* 유니버설 */
      var ox = 360, oy = 216;
      s += cline(262, oy, ox, oy) + cline(ox, oy, ox + 96, oy - 44) + sh(266, oy, ox - 18, oy) + sh(ox + 16, oy - 8, ox + 92, oy - 42);
      s += box(ox - 20, oy - 16, 40, 32, { fill: C.grayM, r: 6, w: 1.4 }) + line(ox - 12, oy, ox + 12, oy, { w: 2 }) + line(ox, oy - 12, ox, oy + 12, { w: 2 });
      s += dot(ox, oy, 4, C.red);
      s += t(360, 270, '유니버설 커플링', { a: 'm', b: 1 }) + note(360, 286, '한 점에서 교차');
      return F.svg(480, 298, s);
    } },

  clutch: { cap: '맞물림 클러치 — 운전 중에 떼면 동력이 끊기고, 붙이면 전달된다',
    draw: function () {
      var s = hdiv(118, 14, 466);
      function jaw(x, y, dir, fill, c) { /* dir 1 = 오른쪽을 향한 이 */
        var o = box(x, y - 30, 30, 60, { fill: fill, c: c, r: 3, w: 1.6 }), bx = dir > 0 ? x + 30 : x;
        for (var i = 0; i < 3; i++) {
          var yy = y - 30 + i * 20 + (dir > 0 ? 0 : 10);
          o += box(dir > 0 ? bx : bx - 12, yy, 12, 10, { fill: fill, c: c, r: 0, w: 1.4 });
        }
        return o;
      }
      function row(y, gap, on) {
        var o = line(24, y, 180, y, { c: C.blue, w: 12 }) + line(250 + gap, y, 456, y, { c: on ? C.blue : C.sub, w: 12 });
        o += jaw(180, y, 1, C.blueL, C.blue) + jaw(250 + gap, y, -1, on ? C.blueL : C.grayL, on ? C.blue : C.sub);
        o += arcArrow(80, y, 24, 200, 330, { c: C.green, w: 2, head: 9 });
        if (on) o += arcArrow(400, y, 24, 200, 330, { c: C.green, w: 2, head: 9 });
        return o;
      }
      s += row(62, 30, false) + arrow(320, 30, 290, 30, { c: C.orange, w: 2, head: 9 }) + t(326, 30, '밀어 넣는다', { size: 13.5, c: C.orange, b: 1 });
      s += t(24, 104, '떨어짐 — 동력 끊김', { b: 1, c: C.red, size: 15 }) + t(456, 104, '정지', { a: 'e', size: 14, c: C.sub, b: 1 });
      s += row(172, -28, true);
      s += t(24, 216, '물림 — 동력 전달', { b: 1, c: C.green, size: 15 }) + t(456, 216, '함께 돈다', { a: 'e', size: 14, c: C.green, b: 1 });
      s += note(240, 244, '커플링은 운전 중에 떼어낼 수 없다');
      return F.svg(480, 260, s);
    } },

  /* ═══════════ 5. 베어링 ═══════════ */
  slideroll: { cap: '미끄럼 베어링은 면이 미끄러지고, 구름 베어링은 볼·롤러가 구른다',
    draw: function () {
      var s = ttl(120, 26, '미끄럼 베어링') + ttl(360, 26, '구름 베어링') + divider(240, 14, 250), cy = 124;
      s += circle(120, cy, 76, { fill: C.grayL }) + circle(120, cy, 60, { fill: C.orangeL, c: C.orange }) + circle(120, cy, 50, { fill: C.blueL, c: C.blue, w: 0 }) +
        circle(120, cy + 4, 46, { fill: C.blueL, c: C.blue });
      s += callout(120, cy + 4, 60, 214, '저널(축)', { c: C.blue, tc: C.blue, b: 1, a: 'm' });
      s += callout(120, cy - 47, 190, 44, '윤활유', { c: C.blue, tc: C.blue, a: 's', size: 14 });
      s += callout(166, cy + 24, 200, 206, '베어링 면', { c: C.orange, tc: C.orange, a: 'm', size: 14 });
      s += circle(360, cy, 76, { fill: C.grayL }) + circle(360, cy, 62, { fill: '#fff' });
      for (var k = 0; k < 10; k++) { var a = k * PI / 5; s += circle(360 + 50 * Math.cos(a), cy + 50 * Math.sin(a), 11, { fill: C.orange, c: C.orange, w: 1 }); }
      s += circle(360, cy, 38, { fill: C.grayL }) + circle(360, cy, 26, { fill: C.blueL, c: C.blue });
      s += callout(360 + 50 * Math.cos(-0.63), cy + 50 * Math.sin(-0.63), 440, 44, '볼', { c: C.orange, tc: C.orange, b: 1 });
      s += note(120, 236, '조용 · 충격에 강함') + note(360, 236, '마찰이 작음 · 규격품');
      return F.svg(480, 252, s);
    } },

  load: { cap: '베어링은 받는 하중의 방향으로 나눈다 — 레이디얼(축에 직각) · 스러스트(축 방향)',
    draw: function () {
      var s = divider(240, 14, 210);
      function unit(x) {
        return cline(x - 100, 110, x + 100, 110) + box(x - 96, 98, 192, 24, { fill: C.blueL, c: C.blue, r: 4 }) +
          box(x - 26, 76, 52, 68, { fill: 'none', c: C.ink, r: 5, w: 3 }) + box(x - 26, 76, 52, 14, { fill: C.grayM, r: 3, w: 1.4 }) + box(x - 26, 130, 52, 14, { fill: C.grayM, r: 3, w: 1.4 });
      }
      s += unit(120) + arrow(120, 22, 120, 72, { c: C.red, w: 4, head: 14 });
      s += t(120, 172, '레이디얼 베어링', { a: 'm', b: 1, c: C.red, ans: 1 }) + note(120, 194, '축에 직각(반지름 방향) 하중', { ans: 1 });
      s += unit(360) + arrow(254, 110, 330, 110, { c: C.blue, w: 4, head: 14 });
      s += t(360, 172, '스러스트 베어링', { a: 'm', b: 1, c: C.blue, ans: 1 }) + note(360, 194, '축 방향 하중', { ans: 1 });
      return F.svg(480, 212, s);
    } },

  brgparts: { cap: '구름 베어링의 구성 — 내륜 · 외륜 · 전동체 · 리테이너',
    draw: function () {
      var s = '', cx = 138, cy = 138;
      s += circle(cx, cy, 108, { fill: C.grayM }) + circle(cx, cy, 90, { fill: '#fff' });
      s += circle(cx, cy, 70, { fill: 'none', c: C.green, w: 5 });
      for (var k = 0; k < 9; k++) { var a = k * 2 * PI / 9 - PI / 2; s += circle(cx + 70 * Math.cos(a), cy + 70 * Math.sin(a), 15, { fill: C.orange, c: C.orange, w: 1 }); }
      s += circle(cx, cy, 52, { fill: C.blueL, c: C.blue }) + circle(cx, cy, 34, { fill: '#fff' });
      s += cline(cx - 120, cy, cx + 120, cy) + cline(cx, cy - 120, cx, cy + 120);
      s += callout(cx + 76, cy - 70, 272, 42, '외륜', { b: 1 }) + note(280, 64, '하우징에 끼운다', { a: 's' });
      s += callout(cx + 70 * Math.cos(-0.35), cy + 70 * Math.sin(-0.35), 272, 106, '전동체(볼·롤러)', { c: C.orange, tc: C.orange, b: 1 }) +
        note(280, 128, '사이에서 구른다', { a: 's' });
      s += callout(cx + 70 * Math.cos(0.35), cy + 70 * Math.sin(0.35), 272, 170, '리테이너(유지기)', { c: C.green, tc: C.green, b: 1 }) +
        note(280, 192, '볼끼리 닿지 않게 간격 유지', { a: 's' });
      s += callout(cx + 30, cy + 34, 272, 234, '내륜', { c: C.blue, tc: C.blue, b: 1 }) + note(280, 256, '축에 끼운다', { a: 's' });
      return F.svg(480, 276, s);
    } },

  brgcode: { cap: '호칭 번호 6204 ZZ 를 왼쪽부터 끊어 읽는다',
    draw: function () {
      var s = '', cols = [[96, '6', C.blue], [150, '2', C.purple], [214, '04', C.orange], [300, 'ZZ', C.green]];
      cols.forEach(function (c) { s += t(c[0], 40, c[1], { a: 'm', b: 1, size: 34, c: c[2] }); });
      var rows = ['형식 번호 — 단열 깊은 홈 볼 베어링', '치수(폭·지름) 계열', '안지름 번호 → 4 × 5 = 20 mm', '양쪽 실드(먼지 막이) · NSK 예'];
      s += hdiv(66, 20, 460);
      for (var i = 0; i < 4; i++) {
        var y = 94 + i * 34, c = cols[i];
        s += t(58, y, c[1], { a: 'm', b: 1, size: 18, c: c[2] }) + t(96, y, rows[i], { size: 14.5, b: 1, c: i === 2 ? C.orange : C.ink });
      }
      s += box(20, 232, 440, 44, { fill: C.grayL, r: 8, w: 1 });
      s += t(40, 254, '00 · 01 · 02 · 03 → 10 · 12 · 15 · 17 mm (외운다)', { size: 14, b: 1 });
      s += t(448, 254, '통상 04~96 × 5', { size: 14, b: 1, c: C.orange, a: 'e' });
      return F.svg(480, 288, s);
    } },

  /* ═══════════ 6. 기어 ═══════════ */
  gearpair: { cap: '잇수 20인 피니언이 1200 rpm 이면 잇수 60인 기어는 400 rpm — 두 기어는 반대로 돈다',
    draw: function () {
      var s = '', m = 3.4, R = m * 60 / 2, r = m * 20 / 2, cx = 142, cy = 138, sx = cx + R + r;
      s += gear(cx, cy, R, 60, m, { fill: C.grayL, hub: 26 }) + gear(sx, cy, r, 20, m, { fill: C.blueL, c: C.blue, rot: 9, hub: 9 });
      s += arcArrow(cx, cy, R + 16, 220, 300, { c: C.ink, w: 2.2 });
      s += arcArrow(sx, cy, r + 14, 320, 220, { c: C.blue, w: 2.2 });
      s += t(cx, cy - 2, '기어', { a: 'm', b: 1, size: 17 });
      s += t(cx, cy + 50, 'Z = 60 · 400 rpm', { a: 'm', size: 14, b: 1 });
      s += t(sx + r + 18, cy + 32, '피니언', { b: 1, c: C.blue, size: 17 }) + t(sx + r + 18, cy + 54, 'Z = 20', { size: 14, b: 1, c: C.blue }) +
        t(sx + r + 18, cy + 74, '1200 rpm', { size: 14, b: 1, c: C.blue });
      s += t(464, 30, 'n₁ × Z₁ = n₂ × Z₂', { a: 'e', b: 1, size: 18, c: C.orange });
      s += t(464, 56, '1200 × 20 = 400 × 60', { a: 'e', size: 14, c: C.sub });
      return F.svg(480, 262, s);
    } },

  pcd: { cap: '맞물리는 두 원이 피치원 — D = m × Z, 중심거리 C = (D₁ + D₂) ÷ 2',
    draw: function () {
      var s = '', m = 5, z1 = 30, z2 = 16, R = m * z1 / 2, r = m * z2 / 2, cx = 132, cy = 140, sx = cx + R + r;
      s += gear(cx, cy, R, z1, m, { fill: C.grayL, c: C.sub, w: 1.1, hub: 12 }) + gear(sx, cy, r, z2, m, { fill: C.grayL, c: C.sub, w: 1.1, rot: 180 / z2, hub: 8 });
      s += circle(cx, cy, R, { fill: 'none', c: C.blue, w: 2.8, dash: '9 5' }) + circle(sx, cy, r, { fill: 'none', c: C.blue, w: 2.8, dash: '9 5' });
      s += dot(cx, cy, 3.5) + dot(sx, cy, 3.5);
      s += line(cx, cy, cx, cy - R, { c: C.orange, w: 1.6 }) + t(cx + 6, cy - R / 2, 'D₁/2', { size: 15, b: 1, c: C.orange });
      s += line(sx, cy, sx, cy - r, { c: C.orange, w: 1.6 }) + t(sx + 6, cy - r / 2, 'D₂/2', { size: 15, b: 1, c: C.orange });
      s += line(cx, cy, cx, cy + R + 30, { c: C.red, w: 1 }) + line(sx, cy, sx, cy + R + 30, { c: C.red, w: 1 });
      s += dim(cx, cy + R + 24, sx, cy + R + 24, '중심거리 C', { c: C.red, size: 15, side: -1 });
      s += callout(cx + R * Math.cos(-2.3), cy + R * Math.sin(-2.3), 30, 26, '피치원', { c: C.blue, tc: C.blue, b: 1, a: 's' });
      s += t(462, 38, 'D = m × Z', { a: 'e', b: 1, size: 17, c: C.blue });
      s += t(462, 64, 'C = (D₁ + D₂) ÷ 2', { a: 'e', b: 1, size: 17, c: C.red });
      return F.svg(480, 282, s);
    } },

  gearaxes: { cap: '두 축의 놓임으로 나눈 기어 — 평행(스퍼) · 교차(베벨) · 어긋남(웜)',
    draw: function () {
      var s = divider(160, 14, 236) + divider(320, 14, 236);
      /* 평행 — 스퍼 기어 옆모습 */
      s += cline(24, 70, 136, 70) + cline(24, 134, 136, 134);
      s += box(66, 26, 28, 88, { fill: C.grayL, r: 2 }) + box(66, 114, 28, 44, { fill: C.blueL, c: C.blue, r: 2 });
      for (var i = 0; i < 5; i++) s += line(66, 34 + i * 16, 94, 34 + i * 16, { c: C.sub, w: 1 });
      /* 교차 — 베벨 기어 */
      var ox = 262, oy = 150, a = 0.7071;
      function fr(ux, uy, vx, vy, fill, c) {
        return poly([[ox + 34 * ux, oy + 34 * uy], [ox + 80 * ux, oy + 80 * uy], [ox + 80 * vx, oy + 80 * vy], [ox + 34 * vx, oy + 34 * vy]], { close: 1, fill: fill, c: c, w: 1.6 });
      }
      s += cline(ox - 100, oy, ox + 10, oy) + cline(ox, oy + 10, ox, oy - 118);
      s += fr(-a, -a, -a, a, C.grayL, C.ink) + fr(-a, -a, a, -a, C.blueL, C.blue);
      /* 어긋남 — 웜 기어 */
      var wx = 400, wy = 78;
      s += gear(wx, wy, 40, 20, 4, { fill: C.grayL, hub: 8 });
      s += box(wx - 64, wy + 44, 128, 26, { fill: C.blueL, c: C.blue, r: 10 });
      for (var j = 0; j < 7; j++) s += line(wx - 54 + j * 16, wy + 46, wx - 46 + j * 16, wy + 68, { c: C.blue, w: 1.4 });
      s += cline(wx - 74, wy + 57, wx + 74, wy + 57) + dot(wx, wy, 3.5, C.red);
      var nm = [['평행', '스퍼 기어'], ['교차', '베벨 기어'], ['어긋남', '웜 기어']], xs = [80, 240, 400];
      for (var k = 0; k < 3; k++) s += t(xs[k], 196, nm[k][0], { a: 'm', b: 1, c: C.orange }) + t(xs[k], 220, nm[k][1], { a: 'm', b: 1, ans: 1 });
      return F.svg(480, 240, s);
    } },

  rack: { cap: '랙과 피니언 — 피니언의 회전 운동이 랙의 직선 운동으로 바뀐다',
    draw: function () {
      var s = '', m = 6.25, z = 16, rp = m * z / 2, cx = 240, cy = 84, pl = cy + rp, pitch = PI * m;
      s += gear(cx, cy, rp, z, m, { fill: C.blueL, c: C.blue, rot: 90, hub: 12 });
      var root = pl + 1.25 * m, pts = [[20, pl + 30], [20, root]];
      for (var k = -8; k <= 8; k++) {
        var tc = cx + (k + 0.5) * pitch; /* 피니언의 이가 들어가는 240 자리가 홈 */
        if (tc - 0.27 * pitch < 24 || tc + 0.27 * pitch > 456) continue;
        pts.push([tc - 0.27 * pitch, root]); pts.push([tc - 0.15 * pitch, pl - m]); pts.push([tc + 0.15 * pitch, pl - m]); pts.push([tc + 0.27 * pitch, root]);
      }
      pts.push([460, root]); pts.push([460, pl + 30]);
      s += poly(pts, { close: 1, fill: C.grayL, w: 1.6 });
      s += arcArrow(cx, cy, rp + 20, 200, 330, { c: C.blue, w: 2.4 });
      s += arrow(300, pl + 58, 180, pl + 58, { c: C.red, w: 3, head: 13 });
      s += t(cx + rp + 28, cy - 30, '피니언 — 회전', { b: 1, c: C.blue });
      s += t(310, pl + 58, '랙 — 직선', { b: 1, c: C.red });
      return F.svg(480, pl + 80, s);
    } },

  friction: { cap: '마찰차 — 이가 없이 마찰력만으로 돌린다 (원통 · 홈 · 원추)',
    draw: function () {
      var s = divider(160, 14, 226) + divider(320, 14, 226);
      /* 원통 */
      s += circle(56, 92, 40, { fill: C.grayL }) + circle(122, 92, 26, { fill: C.blueL, c: C.blue });
      s += arcArrow(56, 92, 52, 150, 250, { c: C.ink, w: 2, head: 9 }) + arcArrow(122, 92, 38, 340, 240, { c: C.blue, w: 2, head: 9 });
      s += dot(56, 92, 3) + dot(122, 92, 3);
      /* 홈 — 단면 */
      var y = 102, zig = [[190, y]];
      for (var i = 0; i < 5; i++) { zig.push([190 + i * 20 + 10, y + 12]); zig.push([190 + (i + 1) * 20, y]); }
      s += poly(zig.concat([[290, 160], [190, 160]]), { close: 1, fill: C.blueL, c: C.blue, w: 1.6 });
      s += poly([[190, 40], [290, 40]].concat(zig.slice().reverse()), { close: 1, fill: C.grayL, w: 1.6 });
      s += arrow(240, 18, 240, 36, { c: C.red, w: 2.4, head: 9 }) + t(252, 22, '미는 힘', { size: 13, c: C.red, b: 1 });
      /* 원추 */
      var ox = 404, oy = 160, a = 0.7071;
      function fr(ux, uy, vx, vy, fill, c) {
        return poly([[ox + 18 * ux, oy + 18 * uy], [ox + 76 * ux, oy + 76 * uy], [ox + 76 * vx, oy + 76 * vy], [ox + 18 * vx, oy + 18 * vy]], { close: 1, fill: fill, c: c, w: 1.6 });
      }
      s += cline(ox - 76, oy, ox + 8, oy) + cline(ox, oy + 8, ox, oy - 130);
      s += fr(-a, -a, -a, a, C.grayL, C.ink) + fr(-a, -a, a, -a, C.blueL, C.blue);
      var nm = [['원통마찰차', '두 축이 평행'], ['홈마찰차', 'V 형 홈 · 큰 동력'], ['원추마찰차', '두 축이 교차']], xs = [80, 240, 400];
      for (var k = 0; k < 3; k++) s += t(xs[k], 192, nm[k][0], { a: 'm', b: 1 }) + note(xs[k], 214, nm[k][1]);
      return F.svg(480, 230, s);
    } },

  module: { cap: '피치원이 같을 때 — 모듈이 크면 잇수는 적고 이는 커진다 (m = D ÷ Z)',
    draw: function () {
      var s = divider(240, 14, 240), rp = 70, cy = 120;
      s += gear(120, cy, rp, 28, 2 * rp / 28, { fill: C.grayL, hub: 12 }) + gear(360, cy, rp, 10, 2 * rp / 10, { fill: C.blueL, c: C.blue, hub: 12 });
      s += circle(120, cy, rp, { fill: 'none', c: C.orange, w: 1.4 }).replace('/>', ' stroke-dasharray="6 5"/>') +
        circle(360, cy, rp, { fill: 'none', c: C.orange, w: 1.4 }).replace('/>', ' stroke-dasharray="6 5"/>');
      s += t(120, 216, '모듈이 작다', { a: 'm', b: 1 }) + note(120, 236, '잇수 많고 이가 작다');
      s += t(360, 216, '모듈이 크다', { a: 'm', b: 1, c: C.blue }) + note(360, 236, '잇수 적고 이가 크다');
      return F.svg(480, 252, s);
    } },

  toothparts: { cap: '기어 각부의 이름 — 피치원 위가 이끝높이, 아래가 이뿌리높이, 상대 기어와의 빈틈이 이끝틈새',
    draw: function () {
      var s = '', m = 36, rp = 700, cx = 280, cy = 150 + rp, ra = rp + m, rr = rp - 1.25 * m;
      var z = 2 * rp / m, p = PI * m;
      function Y(r, x) { return cy - Math.sqrt(r * r - (x - cx) * (x - cx)); }
      s += '<clipPath id="me-tp"><rect x="128" y="2" width="350" height="276" rx="10"/></clipPath><g clip-path="url(#me-tp)">';
      s += poly(gearPts(cx, cy, rp, z, m, -90), { close: 1, fill: C.grayL, w: 2 });
      /* 맞물린 상대 기어 — 위에서 내려온 이 두 개(반지름이 커서 거의 곧다) */
      var up = 150 - 1.25 * m, tip = 150 + m, g = [[180, 40], [388, 40], [388, up]];
      [cx + p / 2, cx - p / 2].forEach(function (gc) {
        g.push([gc + 0.27 * p, up]); g.push([gc + 0.15 * p, tip]); g.push([gc - 0.15 * p, tip]); g.push([gc - 0.27 * p, up]);
      });
      g.push([180, up]);
      s += poly(g, { close: 1, fill: C.blueL, c: C.blue, w: 1.6 });
      s += arc(cx, cy, ra, -104, -76, { c: C.green, w: 1.6, dash: '5 4' }) +
        arc(cx, cy, rp, -104, -76, { c: C.orange, w: 2.2, dash: 'center' }) +
        arc(cx, cy, rr, -104, -76, { c: C.red, w: 1.6, dash: '5 4' }) + '</g>';
      /* 원 이름 — 오른쪽 끝 */
      s += t(470, Y(ra, 470) - 12, '이끝원', { a: 'e', size: 14.5, b: 1, c: C.green });
      s += t(470, Y(rp, 470) - 12, '피치원', { a: 'e', size: 14.5, b: 1, c: C.orange });
      s += t(470, Y(rr, 470) + 16, '이뿌리원', { a: 'e', size: 14.5, b: 1, c: C.red });
      /* 높이 — 왼쪽 */
      var xL = 118, yA = Y(ra, 132), yP = Y(rp, 132), yR = Y(rr, 132);
      [yA, yP, yR].forEach(function (y) { s += line(xL - 6, y, 136, y, { c: C.sub, w: 1 }); });
      s += dim(xL, yA, xL, yP, '', {}) + t(xL - 8, (yA + yP) / 2, '이끝높이', { a: 'e', size: 14, b: 1, c: C.green });
      s += dim(xL, yP, xL, yR, '', {}) + t(xL - 8, (yP + yR) / 2, '이뿌리높이', { a: 'e', size: 14, b: 1, c: C.red });
      s += t(20, 246, '총이높이 = 이끝높이 + 이뿌리높이', { size: 14, b: 1 });
      /* 이끝틈새 — 우리 이끝과 상대 이뿌리 사이 */
      s += callout(cx, (Y(ra, cx) + up) / 2, 212, 20, '이끝틈새', { c: C.purple, tc: C.purple, b: 1, size: 14, a: 'e' });
      return F.svg(480, 280, s);
    } },

  undercut: { cap: '언더컷 — 이뿌리가 깎여 가늘어진 이. 강도가 떨어진다',
    draw: function () {
      var s = divider(240, 14, 220), base = 170;
      s += box(20, base, 200, 18, { fill: C.grayL, r: 0, w: 0 }) + box(260, base, 200, 18, { fill: C.grayL, r: 0, w: 0 });
      s += path('M30,' + base + ' Q70,' + base + ' 80,' + (base - 20) + ' L98,60 H142 L160,' + (base - 20) + ' Q170,' + base + ' 210,' + base, { fill: C.grayL, w: 2.2 });
      s += path('M270,' + base + ' Q312,' + base + ' 322,' + (base - 12) + ' Q334,' + (base - 40) + ' 330,' + (base - 64) + ' L338,60 H382 L390,' + (base - 64) +
        ' Q386,' + (base - 40) + ' 398,' + (base - 12) + ' Q408,' + base + ' 450,' + base, { fill: C.grayL, w: 2.2 });
      s += path('M320,' + (base - 20) + ' L340,' + (base - 64) + ' M400,' + (base - 20) + ' L380,' + (base - 64), { c: C.red, w: 1.4, dash: '4 3' });
      s += callout(330, base - 36, 290, 100, '깎여 나간 곳', { c: C.red, tc: C.red, b: 1, a: 'e', size: 14 });
      s += t(120, 36, '보통 이', { a: 'm', b: 1 }) + t(360, 36, '언더컷', { a: 'm', b: 1, c: C.red });
      s += note(360, 206, '잇수가 적을 때 생긴다');
      s += note(120, 206, '20° 이론 한계 약 17.1', { ans: 1 });
      return F.svg(480, 222, s);
    } },

  backlash: { cap: '백래시 — 맞물린 이와 이 사이에 일부러 두는 틈',
    draw: function () {
      var s = '', p = 90, y = 110, h = 34;
      /* 아래 이 3개 */
      var lo = [[20, 170], [20, y + h]];
      for (var i = 0; i < 4; i++) { var x = 40 + i * p; lo.push([x, y + h]); lo.push([x + 18, y]); lo.push([x + 42, y]); lo.push([x + 60, y + h]); }
      lo.push([460, y + h]); lo.push([460, 170]);
      s += poly(lo, { close: 1, fill: C.grayL, w: 1.8 });
      /* 위 이 — 왼쪽 면이 닿고 오른쪽이 뜬다 */
      var up = [[20, 40], [20, y - 4]];
      for (var j = 0; j < 3; j++) { var ux = 102 + j * p; up.push([ux - 2, y - 4]); up.push([ux + 16, y + h - 4]); up.push([ux + 36, y + h - 4]); up.push([ux + 54, y - 4]); }
      up.push([460, y - 4]); up.push([460, 40]);
      s += poly(up, { close: 1, fill: C.blueL, c: C.blue, w: 1.8 });
      s += callout(214, y + 16, 260, 196, '백래시(틈)', { c: C.orange, tc: C.orange, b: 1, a: 'm' });
      s += path('M' + (102 + p + 54 - 6) + ',' + (y) + ' L' + (130 + p + 42) + ',' + (y + 4), { c: C.orange, w: 3 });
      s += note(240, 222, '없으면 뻑뻑하고, 너무 크면 소음과 충격');
      return F.svg(480, 240, s);
    } },

  cam: { cap: '캠이 돌면 종동절이 오르내린다 — 닿는 부분의 모양으로 종동절을 나눈다',
    draw: function () {
      var s = divider(230, 14, 270), cx = 110, cy = 186, pts = [];
      for (var i = 0; i <= 72; i++) {
        var a = i * 5 * PI / 180, c = Math.cos(a - PI / 2) > 0 ? Math.pow(Math.cos(a - PI / 2), 3) : 0, r = 40 + 34 * c;
        pts.push([cx + r * Math.cos(a - PI), cy - r * Math.sin(a - PI) * -1]);
      }
      s += poly(pts, { close: 1, fill: C.blueL, c: C.blue, w: 2 }) + dot(cx, cy, 4);
      s += box(cx - 6, 36, 12, 82, { fill: C.grayM, r: 2, w: 1.4 }) + circle(cx, 124, 10, { fill: C.orangeL, c: C.orange, w: 1.8 });
      s += box(cx - 26, 56, 14, 26, { fill: C.grayL, r: 1, w: 1.2 }) + box(cx + 12, 56, 14, 26, { fill: C.grayL, r: 1, w: 1.2 });
      s += arrow(cx + 38, 50, cx + 38, 96, { c: C.red, w: 2.2, head: 9, both: true });
      s += arcArrow(cx, cy, 86, 110, 170, { c: C.blue, w: 2, head: 9 });
      s += callout(cx - 40, cy + 20, 30, 256, '캠', { c: C.blue, tc: C.blue, b: 1, a: 's' });
      s += callout(cx + 6, 80, 180, 30, '종동절', { c: C.ink, b: 1, a: 'm' });
      /* 종동절 4종 */
      var xs = [292, 412], ys = [104, 226], nm = ['뾰족', '평판', '곡면', '롤러'];
      for (var k = 0; k < 4; k++) {
        var x = xs[k % 2], y = ys[k > 1 ? 1 : 0];
        s += path('M' + (x - 50) + ',' + (y + 10) + ' Q' + x + ',' + (y - 16) + ' ' + (x + 50) + ',' + (y + 10), { c: C.blue, w: 2 });
        var tip = y - 3;
        if (k === 0) s += box(x - 6, tip - 60, 12, 46, { fill: C.grayM, r: 1, w: 1.4 }) + poly([[x - 6, tip - 14], [x + 6, tip - 14], [x, tip]], { close: 1, fill: C.grayM, w: 1.4 });
        if (k === 1) s += box(x - 6, tip - 62, 12, 54, { fill: C.grayM, r: 1, w: 1.4 }) + box(x - 30, tip - 8, 60, 8, { fill: C.grayM, r: 1, w: 1.4 });
        if (k === 2) s += box(x - 6, tip - 62, 12, 50, { fill: C.grayM, r: 1, w: 1.4 }) + path('M' + (x - 12) + ',' + (tip - 12) + ' Q' + x + ',' + (tip + 8) + ' ' + (x + 12) + ',' + (tip - 12) + ' Z', { fill: C.grayM, w: 1.4 });
        if (k === 3) s += box(x - 6, tip - 66, 12, 46, { fill: C.grayM, r: 1, w: 1.4 }) + circle(x, tip - 10, 10, { fill: C.orangeL, c: C.orange, w: 1.6 });
        s += t(x, y + 30, nm[k] + ' 종동절', { a: 'm', size: 14, b: 1 });
      }
      return F.svg(480, 272, s);
    } },

  /* ═══════════ 7. 벨트 · 체인 · 로프 ═══════════ */
  belt: { cap: '바로걸기는 두 축이 같은 방향, 엇걸기는 반대 방향으로 돈다 — n₁ × D₁ = n₂ × D₂',
    draw: function () {
      var s = t(240, 26, 'n₁ × D₁ = n₂ × D₂', { a: 'm', b: 1, size: 18, c: C.orange }) + divider(240, 44, 234);
      function pair(x1, cross, c) {
        var y = 116, R = 40, r = 24, x2 = x1 + 150, o = '';
        tangents(x1, y, R, x2, r, cross).forEach(function (tg) { o += line(tg[0][0], tg[0][1], tg[1][0], tg[1][1], { c: c, w: 3.4 }); });
        o += circle(x1, y, R, { fill: C.grayL }) + circle(x2, y, r, { fill: C.grayL }) + dot(x1, y, 3) + dot(x2, y, 3);
        o += arcArrow(x1, y, R - 12, 200, 320, { c: C.ink, w: 2, head: 9 });
        o += cross ? arcArrow(x2, y, r - 8, 320, 200, { c: C.red, w: 2, head: 8 }) : arcArrow(x2, y, r - 8, 200, 320, { c: C.green, w: 2, head: 8 });
        o += t(x1, y + R + 16, 'D₁', { a: 'm', size: 14, c: C.sub, b: 1 }) + t(x2, y + r + 16, 'D₂', { a: 'm', size: 14, c: C.sub, b: 1 });
        return o;
      }
      s += pair(52, false, C.blue) + pair(292, true, C.red);
      s += t(120, 200, '바로걸기', { a: 'm', b: 1, c: C.blue }) + note(120, 222, '두 축이 같은 방향', { ans: 1 });
      s += t(360, 200, '엇걸기', { a: 'm', b: 1, c: C.red }) + note(360, 222, '두 축이 반대 방향', { ans: 1 });
      return F.svg(480, 240, s);
    } },

  vbelt: { cap: 'V 벨트는 풀리의 홈에 끼워져 벗겨지지 않고 미끄럼이 적다 — 단면은 M·A·B·C·D·E 순으로 커진다',
    draw: function () {
      var s = ttl(120, 26, '평벨트') + ttl(360, 26, 'V 벨트') + divider(240, 14, 186);
      s += box(40, 110, 160, 50, { fill: C.grayL, r: 2 }) + box(56, 94, 128, 16, { fill: C.orangeL, c: C.orange, r: 2 });
      s += note(120, 176, '평평한 면에 얹힌다');
      s += path('M280,80 H330 L350,140 H370 L390,80 H440 V160 H280 Z', { fill: C.grayL, w: 1.8 });
      s += poly([[330, 70], [390, 70], [372, 124], [348, 124]], { close: 1, fill: C.orangeL, c: C.orange, w: 1.8 });
      s += arrow(318, 86, 338, 94, { c: C.red, w: 2, head: 8 }) + arrow(402, 86, 382, 94, { c: C.red, w: 2, head: 8 });
      s += note(360, 176, '홈의 양옆 면에 꽉 끼인다');
      /* 단면 크기 */
      s += hdiv(196, 14, 466);
      var nm = ['M', 'A', 'B', 'C', 'D', 'E'], x = 40;
      for (var i = 0; i < 6; i++) {
        var w = 16 + i * 8, h = 10 + i * 4.4, yb = 268;
        s += poly([[x, yb - h], [x + w, yb - h], [x + w - h * 0.3, yb], [x + h * 0.3, yb]], { close: 1, fill: i ? C.grayM : C.orangeL, c: i ? C.ink : C.orange, w: 1.4 });
        s += t(x + w / 2, yb + 16, nm[i], { a: 'm', b: 1, size: 14 });
        x += w + 26;
      }
      s += arrow(40, 216, 440, 216, { c: C.sub, w: 1.4, head: 9 }) + t(240, 208, '단면이 커진다', { a: 'm', size: 13, c: C.sub, base: 'auto' });
      return F.svg(480, 296, s);
    } },

  timing: { cap: '타이밍 벨트 — 벨트 안쪽의 이가 풀리의 이와 맞물려 미끄럼 없이 전달한다',
    draw: function () {
      var s = '', cx = 130, cy = 118, rp = 58, z = 18, m = 5;
      s += gear(cx, cy, rp, z, m, { fill: C.grayL, hub: 14 });
      /* 위쪽 반을 감은 벨트 */
      var ro = rp + 14, ri = rp + 2;
      s += path('M' + (cx - ro) + ',' + cy + ' A' + ro + ' ' + ro + ' 0 0 1 ' + cx + ',' + (cy - ro) + ' H460 V' + (cy - ri) + ' H' + cx + ' A' + ri + ' ' + ri + ' 0 0 0 ' + (cx - ri) + ',' + cy + ' Z',
        { fill: C.orangeL, c: C.orange, w: 1.8 });
      var P = 2 * PI / z;
      for (var k = 0; k < 10; k++) {
        var a = -PI + (k + 0.5) * P;
        if (a > -PI / 2 - 0.05) break;
        s += F.g(box(-5, -ri, 10, m + 4, { fill: C.orange, c: C.orange, r: 1, w: 1 }), { x: cx, y: cy, r: r1(a * 180 / PI + 90) });
      }
      var pp = rp * P;
      for (var j = 0; cx + pp * (j + 0.5) < 452; j++) s += box(cx + pp * (j + 0.5) - 5, cy - ri, 10, m + 4, { fill: C.orange, c: C.orange, r: 1, w: 1 });
      s += arrow(300, cy - ro - 18, 400, cy - ro - 18, { c: C.green, w: 2.4 });
      s += callout(260, cy - ri + 7, 300, 150, '벨트 안쪽의 이', { c: C.orange, tc: C.orange, b: 1 });
      s += callout(cx + rp * Math.cos(0.5), cy + rp * Math.sin(0.5), 250, 206, '풀리의 이', { b: 1 });
      return F.svg(480, 230, s);
    } },

  chain: { cap: '롤러 체인 — 한 마디를 잘라 보면 핀 · 부시 · 롤러가 겹쳐 있다',
    draw: function () {
      var s = t(116, 26, '옆에서 본 체인', { a: 'm', b: 1, size: 15 }) + t(356, 26, '한 마디의 단면', { a: 'm', b: 1, size: 15 }) + divider(236, 14, 250);
      var y = 140, p = 44;
      for (var i = 0; i < 5; i++) s += circle(26 + i * p, y, 15, { fill: C.orangeL, c: C.orange });
      for (var j = 0; j < 4; j++) {
        var x = 26 + j * p, inner = j % 2 === 0;
        s += box(x - 14, y - 13, p + 28, 26, { fill: inner ? C.grayL : C.grayM, r: 13, w: 1.6 }).replace('<rect', '<rect opacity="' + (inner ? 0.95 : 0.92) + '"');
      }
      for (var k = 0; k < 5; k++) s += circle(26 + k * p, y, 5, { fill: C.ink, c: C.ink, w: 1 });
      /* 단면 — 핀이 세로 */
      var cx = 310;
      s += box(cx - 60, 60, 120, 12, { fill: C.grayM, r: 2, w: 1.4 }) + box(cx - 60, 208, 120, 12, { fill: C.grayM, r: 2, w: 1.4 });
      s += box(cx - 60, 76, 120, 12, { fill: C.grayL, r: 2, w: 1.4 }) + box(cx - 60, 192, 120, 12, { fill: C.grayL, r: 2, w: 1.4 });
      s += box(cx - 30, 92, 60, 96, { fill: C.orangeL, c: C.orange, r: 3, w: 1.6 });
      s += box(cx - 18, 76, 36, 128, { fill: C.greenL, c: C.green, r: 2, w: 1.6 });
      s += box(cx - 8, 50, 16, 180, { fill: C.blueL, c: C.blue, r: 3, w: 1.6 });
      s += callout(cx, 140, 386, 140, '핀', { c: C.blue, tc: C.blue, b: 1 });
      s += callout(cx + 14, 112, 386, 112, '부시', { c: C.green, tc: C.green, b: 1 });
      s += callout(cx + 26, 168, 386, 168, '롤러', { c: C.orange, tc: C.orange, b: 1 });
      s += callout(cx + 54, 82, 380, 84, '롤러 링크판', { b: 1, size: 14 });
      s += callout(cx + 54, 66, 380, 44, '핀 링크판', { b: 1, size: 14 });
      return F.svg(480, 252, s);
    } },

  distance: { cap: '두 축 사이가 멀어질수록 — 기어 → 벨트 → 체인 → 로프(10 m 이상)',
    draw: function () {
      var s = arrow(20, 150, 462, 150, { c: C.ink, w: 2, head: 11 }) + t(460, 174, '두 축 사이 거리', { a: 'e', size: 14, c: C.sub, b: 1 });
      /* 기어 */
      s += gear(44, 96, 20, 12, 3.4, { fill: C.grayL, hub: 5 }) + gear(78, 96, 12, 7, 3.4, { fill: C.blueL, c: C.blue, hub: 4, rot: 180 / 7 });
      /* 벨트 */
      tangents(142, 96, 18, 212, 12, false).forEach(function (tg) { s += line(tg[0][0], tg[0][1], tg[1][0], tg[1][1], { c: C.blue, w: 2.4 }); });
      s += circle(142, 96, 18, { fill: C.grayL }) + circle(212, 96, 12, { fill: C.grayL });
      /* 체인 */
      tangents(256, 96, 18, 336, 12, false).forEach(function (tg) { s += line(tg[0][0], tg[0][1], tg[1][0], tg[1][1], { c: C.orange, w: 3, dash: '3 3' }); });
      s += gear(256, 96, 16, 12, 2.6, { fill: C.grayL, hub: 4 }) + gear(336, 96, 11, 8, 2.6, { fill: C.grayL, hub: 3 });
      /* 로프 */
      s += line(372, 78, 456, 86, { c: C.green, w: 2.4 }) + line(372, 114, 456, 106, { c: C.green, w: 2.4 });
      s += circle(372, 96, 18, { fill: C.grayL }) + circle(456, 96, 10, { fill: C.grayL });
      var nm = [[62, '기어'], [178, '벨트'], [296, '체인'], [414, '로프']];
      nm.forEach(function (n) { s += t(n[0], 42, n[1], { a: 'm', b: 1 }); });
      s += t(414, 196, '10 m 이상', { a: 'm', b: 1, c: C.green, size: 15, ans: 1 });
      s += t(62, 196, '가깝다', { a: 'm', size: 14, c: C.sub, b: 1 });
      return F.svg(480, 214, s);
    } },

  /* ═══════════ 8. 스프링 · 브레이크 ═══════════ */
  springtypes: { cap: '스프링의 여러 모양 — 압축 코일 · 인장 코일 · 겹판 · 접시',
    draw: function () {
      var s = '', xs = [64, 180, 300, 420];
      s += divider(122, 14, 236) + divider(240, 14, 236) + divider(360, 14, 236);
      /* 압축 코일 */
      s += box(34, 50, 60, 8, { fill: C.grayM, r: 2, w: 1.2 }) + coil(64, 58, 150, 40, 6) + box(34, 150, 60, 8, { fill: C.grayM, r: 2, w: 1.2 });
      s += arrow(64, 18, 64, 46, { c: C.red, w: 2.4, head: 9 }) + arrow(64, 190, 64, 162, { c: C.red, w: 2.4, head: 9 });
      /* 인장 코일 */
      s += circle(180, 44, 10, { fill: 'none', w: 2.6 }) + coil(180, 54, 146, 40, 7) + circle(180, 156, 10, { fill: 'none', w: 2.6 });
      s += arrow(180, 32, 180, 12, { c: C.red, w: 2.4, head: 9 }) + arrow(180, 168, 180, 190, { c: C.red, w: 2.4, head: 9 });
      /* 겹판 */
      for (var i = 0; i < 5; i++) {
        var hw = 100 - i * 18, yy = 92 + i * 9;
        s += path('M' + (300 - hw / 2 - 4) + ',' + (yy - 10 + i) + ' Q300,' + (yy + 14) + ' ' + (300 + hw / 2 + 4) + ',' + (yy - 10 + i), { c: i ? C.ink : C.blue, w: 5 });
      }
      s += box(290, 110, 20, 40, { fill: C.grayM, r: 2, w: 1.2 });
      /* 접시 */
      for (var j = 0; j < 4; j++) {
        var y = 70 + j * 26, up = j % 2 === 0;
        s += poly(up ? [[372, y + 16], [412, y], [428, y], [468, y + 16]] : [[372, y], [412, y + 16], [428, y + 16], [468, y]], { c: C.blue, w: 3.4 });
      }
      s += cline(420, 56, 420, 176);
      var nm = ['압축 코일', '인장 코일', '겹판', '접시'], nt = ['누르면 줄어듦', '당기면 늘어남', '자동차 현가장치', '겹쳐 강성 조절'];
      for (var k = 0; k < 4; k++) s += t(xs[k], 208, nm[k], { a: 'm', b: 1 }) + note(xs[k], 228, nt[k]);
      return F.svg(480, 244, s);
    } },

  springk: { cap: '스프링 상수 k = 하중 W ÷ 처짐 δ — 200 N 에 10 mm 늘어나면 20 N/mm',
    draw: function () {
      var s = '', top = 36;
      s += box(20, 20, 250, 16, { fill: C.grayM, r: 2, w: 1.2 }) + F.hatch(20, 20, 250, 16, { gap: 9, c: C.sub });
      s += coil(80, top, 130, 40, 6) + line(80, 130, 80, 140, { w: 2.6 });
      s += coil(210, top, 170, 40, 6) + line(210, 170, 210, 176, { w: 2.6 }) + box(180, 176, 60, 44, { fill: C.blueL, c: C.blue, r: 4, label: 'W', lc: C.blue });
      s += line(60, 140, 250, 140, { c: C.sub, w: 1, dash: '5 4' });
      s += dim(262, 140, 262, 176, '', { c: C.red }) + t(270, 158, 'δ', { b: 1, c: C.red, size: 18 });
      s += t(80, 164, '하중 없음', { a: 'm', size: 14, c: C.sub, b: 1 });
      s += arrow(210, 222, 210, 250, { c: C.blue, w: 2.4, head: 9 });
      s += box(300, 60, 164, 150, { fill: C.grayL, r: 10, w: 1 });
      s += t(382, 88, 'k = W ÷ δ', { a: 'm', b: 1, size: 19, c: C.orange });
      s += t(382, 124, 'W = 200 N', { a: 'm', size: 15, c: C.blue, b: 1 }) + t(382, 148, 'δ = 10 mm', { a: 'm', size: 15, c: C.red, b: 1 });
      s += t(382, 184, 'k = 20 N/mm', { a: 'm', size: 17, b: 1 });
      return F.svg(480, 262, s);
    } },

  brakes: { cap: '브레이크 — 어디를 눌러 멈추나 (블록 · 밴드 · 내확 · 원판)',
    draw: function () {
      var s = divider(240, 14, 296) + hdiv(156, 14, 466);
      function drum(x, y, r) { return circle(x, y, r, { fill: C.grayL }) + circle(x, y, 8, { fill: '#fff' }); }
      /* 블록 */
      s += drum(100, 72, 40) + path('M148,42 Q136,72 148,102 L164,102 L164,42 Z', { fill: C.orange, c: C.orange, w: 1.4 });
      s += line(164, 30, 164, 118, { c: C.sub, w: 4 }) + arrow(204, 72, 172, 72, { c: C.red, w: 2.4, head: 10 });
      s += arcArrow(100, 72, 28, 200, 300, { c: C.blue, w: 2, head: 8 });
      s += t(120, 140, '블록 브레이크', { a: 'm', b: 1 });
      /* 밴드 */
      s += drum(340, 72, 38) + arc(340, 72, 44, 20, 300, { c: C.orange, w: 5 });
      s += line(340 + 44 * Math.cos(0.35), 72 + 44 * Math.sin(0.35), 430, 96, { c: C.orange, w: 3 }) + line(340 + 44 * Math.cos(-1.05), 72 + 44 * Math.sin(-1.05), 430, 34, { c: C.orange, w: 3 });
      s += arrow(430, 96, 450, 116, { c: C.red, w: 2.4, head: 9 });
      s += t(360, 140, '밴드 브레이크', { a: 'm', b: 1 });
      /* 내확 */
      s += circle(100, 224, 50, { fill: C.grayM }) + circle(100, 224, 40, { fill: '#fff' });
      s += arc(100, 224, 34, 120, 240, { c: C.orange, w: 8 }) + arc(100, 224, 34, -60, 60, { c: C.orange, w: 8 });
      s += arrow(84, 224, 70, 224, { c: C.red, w: 2.2, head: 8 }) + arrow(116, 224, 130, 224, { c: C.red, w: 2.2, head: 8 });
      s += t(120, 290, '내확(드럼) 브레이크', { a: 'm', b: 1 });
      /* 원판 */
      s += box(352, 176, 16, 96, { fill: C.grayL, r: 3 }) + line(300, 224, 420, 224, { c: C.blue, w: 8 });
      s += box(334, 190, 14, 30, { fill: C.orange, c: C.orange, r: 2, w: 1 }) + box(372, 190, 14, 30, { fill: C.orange, c: C.orange, r: 2, w: 1 });
      s += arrow(312, 205, 330, 205, { c: C.red, w: 2.2, head: 8 }) + arrow(408, 205, 390, 205, { c: C.red, w: 2.2, head: 8 });
      s += t(360, 290, '원판(디스크) 브레이크', { a: 'm', b: 1 });
      return F.svg(480, 306, s);
    } },

  combo: { cap: '스프링의 자유높이 H · 평균지름 D, 그리고 병렬·직렬로 이었을 때의 상수',
    draw: function () {
      var s = divider(140, 14, 256) + divider(310, 14, 256);
      /* H, D */
      s += box(30, 206, 80, 8, { fill: C.grayM, r: 2, w: 1.2 }) + coil(70, 60, 206, 44, 6);
      s += dim(118, 60, 118, 206, '', { c: C.blue }) + t(124, 134, 'H', { b: 1, c: C.blue, size: 17 });
      s += dim(48, 44, 92, 44, 'D', { c: C.orange, size: 15 });
      s += t(70, 234, '종횡비 H ÷ D', { a: 'm', b: 1, size: 14 }) + note(70, 252, '0.8 ~ 4 가 알맞다', { size: 13 });
      /* 병렬 */
      s += box(160, 206, 132, 8, { fill: C.grayM, r: 2, w: 1.2 }) + box(160, 70, 132, 10, { fill: C.blueL, c: C.blue, r: 2 });
      [184, 226, 268].forEach(function (x) { s += coil(x, 80, 206, 24, 5); });
      s += arrow(226, 30, 226, 64, { c: C.red, w: 2.4, head: 9 });
      s += t(226, 234, '병렬 — 처짐이 같다', { a: 'm', b: 1, size: 14 }) + t(226, 252, 'k = k₁ + k₂ + k₃', { a: 'm', b: 1, size: 14, c: C.blue });
      /* 직렬 */
      s += box(356, 206, 74, 8, { fill: C.grayM, r: 2, w: 1.2 });
      s += coil(393, 162, 206, 26, 3) + box(372, 154, 42, 8, { fill: C.grayL, r: 2, w: 1.2 }) + coil(393, 110, 154, 26, 3) +
        box(372, 102, 42, 8, { fill: C.grayL, r: 2, w: 1.2 }) + coil(393, 70, 102, 26, 3) + box(372, 62, 42, 8, { fill: C.blueL, c: C.blue, r: 2 });
      s += arrow(393, 26, 393, 58, { c: C.red, w: 2.4, head: 9 });
      s += t(393, 234, '직렬 — 힘이 같다', { a: 'm', b: 1, size: 14 }) + t(393, 252, '1/k = 1/k₁ + 1/k₂ + 1/k₃', { a: 'm', b: 1, size: 13, c: C.blue });
      return F.svg(480, 266, s);
    } },

  flywheel: { cap: '플라이휠 — 큰 관성으로 에너지를 맡았다 내놓아 회전을 고르게 만든다',
    draw: function () {
      var s = '', cx = 80, cy = 112;
      s += circle(cx, cy, 58, { fill: C.grayM }) + circle(cx, cy, 44, { fill: C.grayL }) + circle(cx, cy, 12, { fill: '#fff' });
      s += line(cx - 76, cy, cx + 76, cy, { c: C.blue, w: 6 }).replace('stroke-linecap="round"', 'stroke-linecap="butt"');
      s += callout(cx - 40, cy - 40, 24, 30, '무거운 테', { b: 1, size: 14, a: 's' });
      /* 그래프 */
      var gx = 190, gy = 190, gw = 270, gh = 150;
      s += arrow(gx, gy, gx + gw, gy, { c: C.ink, w: 1.6, head: 9 }) + arrow(gx, gy, gx, gy - gh, { c: C.ink, w: 1.6, head: 9 });
      s += t(gx + gw, gy + 18, '시간', { a: 'e', size: 13.5, c: C.sub, b: 1 }) + t(gx + 6, gy - gh + 4, '회전 속도', { size: 13.5, c: C.sub, b: 1 });
      var a = [], b = [];
      for (var i = 0; i <= 60; i++) {
        var x = gx + 8 + i * 4.2, ph = i / 60 * 4 * 2 * PI;
        a.push([x, gy - 80 + 34 * Math.sin(ph)]); b.push([x, gy - 80 + 7 * Math.sin(ph)]);
      }
      s += poly(a, { c: C.red, w: 2.2, dash: '6 4' }) + poly(b, { c: C.blue, w: 3 });
      s += t(462, gy - 130, '플라이휠 없음', { a: 'e', size: 13.5, c: C.red, b: 1 }) + t(462, gy - 26, '플라이휠 있음', { a: 'e', size: 13.5, c: C.blue, b: 1 });
      return F.svg(480, 214, s);
    } },

  /* ═══════════ 9. 관과 밸브 ═══════════ */
  resonance:{cap:'회전수와 진동 · 수업용 예시',draw:function(){
    var s=ttl(240,27,'회전수와 진동 · 수업용 예시');
    ["800 rpm  ←  1,000 rpm  →  1,200 rpm", "위험속도 부근에서 진동이 커짐", "속도 차 200 ÷ 기준 1,000 = 20%", "실제 이격률은 설비별 기준 확인"].forEach(function(label,i){s+=box(9,44+i*43,462,36,{fill:C.grayL,r:5,w:1})+t(240,62+i*43,label,{a:'m',size:16,b:1,c:i%2?C.blue:C.dk});});
    return F.svg(480,225,s);
  }},
  toothshape:{cap:'두 치형 비교',draw:function(){
    var s=ttl(240,27,'두 치형 비교');
    ["인벌류트  ↔  사이클로이드", "기초원에서 실 풀기  ↔  원 굴리기", "일반 동력 전달  ↔  시계 등 정밀 기구", "중심거리 오차에 덜 민감  ↔  더 민감"].forEach(function(label,i){s+=box(9,44+i*43,462,36,{fill:C.grayL,r:5,w:1})+t(240,62+i*43,label,{a:'m',size:16,b:1,c:i%2?C.blue:C.dk});});
    return F.svg(480,225,s);
  }},
  heat:{cap:'강의 열처리 흐름',draw:function(){
    var s=ttl(240,27,'강의 열처리 흐름');
    ["가열 후 노에서 천천히 냉각 → 풀림", "가열 후 공기 중 냉각 → 불림", "경화 목적의 급랭 → 담금질", "담금질 후 재가열 → 뜨임"].forEach(function(label,i){s+=box(9,44+i*43,462,36,{fill:C.grayL,r:5,w:1})+t(240,62+i*43,label,{a:'m',size:16,b:1,c:i%2?C.blue:C.dk});});
    return F.svg(480,225,s);
  }},
  pmetal:{cap:'금속관의 예',draw:function(){
    var s=ttl(240,27,'금속관의 예');
    ["주철관 → 구상흑연 주철 수도관", "강관 → 용접관과 이음매 없는 관", "동관 → 열교환기", "황동관 → 황동으로 만든 관"].forEach(function(label,i){s+=box(9,44+i*43,462,36,{fill:C.grayL,r:5,w:1})+t(240,62+i*43,label,{a:'m',size:16,b:1,c:i%2?C.blue:C.dk});});
    return F.svg(480,225,s);
  }},
  pipepress: { cap: '탄소 강관의 표준 구분 · 허용압력은 재질과 설계 조건에 따라 다름',
    draw: function () {
      var s = ttl(240, 27, '탄소 강관 · 용도와 표준');
      ['일반 배관용','압력 배관용','고압 배관용','고온 배관용(옛 표기)'].forEach(function(label,i){
        var y=59+39*i;
        s+=box(16,y-16,448,32,{fill:C.grayL,r:5,w:1})+t(34,y,label,{size:15,b:1});
        s+=t(440,y,['KS D 3507','KS D 3562','KS D 3564','구 KS D 3570 · 폐지'][i],{a:'e',c:i===3?C.red:C.blue,b:1,size:16});
      });
      s+=note(240,213,'허용압력은 재질·두께·온도·적용 규격으로 확인');
      return F.svg(480,235,s);
    } },

  pipeod: { cap: '강관의 치수는 바깥지름이 기준 — 두께가 두꺼워지면 안지름이 작아진다',
    draw: function () {
      var s = '', xs = [80, 240, 400], cy = 104, R = 56, th = [6, 13, 22];
      for (var i = 0; i < 3; i++) {
        s += circle(xs[i], cy, R, { fill: C.grayM, w: 1.8 }) + circle(xs[i], cy, R - th[i], { fill: '#fff', w: 1.6 });
        s += cline(xs[i] - R - 8, cy, xs[i] + R + 8, cy);
        s += line(xs[i] - R + th[i], cy + 26, xs[i] + R - th[i], cy + 26, { c: C.blue, w: 1.2 }) + dot(xs[i] - R + th[i], cy + 26, 2.5, C.blue) + dot(xs[i] + R - th[i], cy + 26, 2.5, C.blue);
      }
      s += dim(xs[0] - R, cy - R, xs[2] + R, cy - R, '바깥지름은 모두 같다', { off: 16, c: C.orange, size: 14 });
      var nm = ['얇다', '보통', '두껍다'];
      for (var j = 0; j < 3; j++) s += t(xs[j], 184, '두께 ' + nm[j], { a: 'm', b: 1, size: 15 });
      s += t(240, 212, '안지름(파란 선)이 점점 작아진다 · 두께는 스케줄 번호로', { a: 'm', size: 13.5, c: C.blue, b: 1 });
      return F.svg(480, 228, s);
    } },

  valves: { cap: '밸브 — 글로브(유량 조절) · 슬루스(완전 개폐) · 첵(역류 막음) · 안전(압력 넘으면 열림)',
    draw: function () {
      var s = divider(240, 14, 316) + hdiv(164, 14, 466);
      function pipe(x1, x2, y) { return box(x1, y - 16, x2 - x1, 32, { fill: C.grayL, r: 0, w: 1.6 }); }
      /* 글로브 */
      s += pipe(20, 220, 88) + box(80, 88, 80, 18, { fill: C.grayM, r: 0, w: 1.4 });
      s += box(104, 48, 32, 36, { fill: C.orange, c: C.orange, r: 2, w: 1 }) + line(120, 20, 120, 48, { w: 4 }) + line(104, 20, 136, 20, { w: 4 });
      s += arrow(120, 34, 120, 26, { c: C.red, w: 2, head: 8, both: true });
      s += F.route([[26, 96], [74, 96], [74, 76], [166, 76], [166, 96], [214, 96]], { c: C.green, w: 2.2, flow: true, head: 9 });
      s += t(120, 134, '글로브 밸브', { a: 'm', b: 1 }) + note(120, 154, '디스크로 유량 조절', { ans: 1 });
      /* 슬루스 */
      s += pipe(260, 460, 88) + box(350, 30, 20, 50, { fill: C.orange, c: C.orange, r: 2, w: 1 }) + line(360, 14, 360, 30, { w: 4 });
      s += arrow(380, 44, 380, 70, { c: C.red, w: 2, head: 8, both: true });
      s += arrow(266, 88, 454, 88, { c: C.green, w: 2.4, flow: true, head: 10 });
      s += t(360, 134, '슬루스 밸브', { a: 'm', b: 1 }) + note(360, 154, '완전히 열면 저항이 작다', { ans: 1 });
      /* 첵 */
      s += pipe(20, 220, 236) + line(110, 220, 110, 206, { w: 3 }) + path('M110,210 L136,246', { c: C.orange, w: 6 });
      s += arrow(26, 236, 94, 236, { c: C.green, w: 2.4, flow: true, head: 10 }) + arrow(150, 236, 214, 236, { c: C.green, w: 2.4, flow: true, head: 10 });
      s += arrow(212, 196, 150, 196, { c: C.red, w: 2, head: 9 }) + t(170, 186, '✕', { a: 'm', c: C.red, b: 1, size: 16 });
      s += t(120, 282, '첵(역지) 밸브', { a: 'm', b: 1 }) + note(120, 302, '한 방향으로만 · 역류를 막는다');
      /* 안전 */
      s += box(270, 236, 180, 30, { fill: C.grayL, r: 0, w: 1.6 }) + box(344, 210, 32, 26, { fill: C.grayL, r: 0, w: 1.6 });
      s += box(338, 202, 44, 10, { fill: C.orange, c: C.orange, r: 2, w: 1 }) + coil(360, 174, 202, 22, 3) + line(344, 174, 376, 174, { w: 3 });
      s += arrow(300, 251, 350, 251, { c: C.red, w: 2.4, head: 9 }) + t(292, 251, 'P', { a: 'e', b: 1, c: C.red, size: 15 });
      s += arrow(394, 204, 440, 188, { c: C.green, w: 2.2, flow: true, head: 9 });
      s += t(360, 282, '안전 밸브', { a: 'm', b: 1 }) + note(360, 302, '설정 압력에서 자동으로 열림');
      return F.svg(480, 318, s);
    } },

  valves2: { cap: '앵글 밸브는 흐름을 직각으로 꺾고, 나비형 밸브는 원판을 돌려 유량을 조절하고, 감압 밸브는 압력을 낮춰 일정하게',
    draw: function () {
      var s = divider(160, 14, 206) + divider(320, 14, 206);
      /* 앵글 */
      s += path('M40,70 H130 V102 H72 V170 H40 Z', { fill: C.grayL, w: 1.6 });
      s += box(46, 42, 20, 26, { fill: C.orange, c: C.orange, r: 2, w: 1 }) + line(56, 18, 56, 42, { w: 4 });
      s += F.route([[56, 164], [56, 86], [124, 86]], { c: C.green, w: 2.4, flow: true, head: 10 });
      /* 나비형 */
      s += box(176, 70, 128, 40, { fill: C.grayL, r: 0, w: 1.6 });
      s += line(222, 106, 258, 74, { c: C.orange, w: 6 }) + dot(240, 90, 4);
      s += arcArrow(240, 90, 30, 200, 250, { c: C.red, w: 2, head: 8 });
      s += arrow(182, 90, 216, 90, { c: C.green, w: 2.2, flow: true, head: 9 }) + arrow(264, 90, 298, 90, { c: C.green, w: 2.2, flow: true, head: 9 });
      /* 감압 */
      s += box(340, 74, 36, 32, { fill: C.grayL, r: 0, w: 1.6 }) + box(376, 62, 40, 56, { fill: C.grayM, r: 4, w: 1.6 }) + box(416, 80, 44, 20, { fill: C.grayL, r: 0, w: 1.6 });
      s += arrow(344, 90, 374, 90, { c: C.red, w: 5, head: 13 }) + arrow(420, 90, 458, 90, { c: C.blue, w: 2, head: 9 });
      s += t(356, 128, '고압', { a: 'm', size: 13.5, b: 1, c: C.red }) + t(440, 128, '저압', { a: 'm', size: 13.5, b: 1, c: C.blue });
      var nm = [['앵글 밸브', '흐름이 직각으로'], ['나비형 밸브', '원판을 돌려 조절'], ['감압 밸브', '낮추고 일정하게']], xs = [80, 240, 400];
      for (var k = 0; k < 3; k++) s += t(xs[k], 176, nm[k][0], { a: 'm', b: 1 }) + note(xs[k], 198, nm[k][1]);
      return F.svg(480, 214, s);
    } },

  /* ═══════════ 10. 재료와 안전율 ═══════════ */
  sm45c: { cap: 'SM45C — SM 은 기계구조용 탄소강 강재, 45 는 탄소 함유량 약 0.45 %',
    draw: function () {
      var s = t(150, 60, 'SM', { a: 'm', b: 1, size: 40, c: C.blue }) + t(240, 60, '45', { a: 'm', b: 1, size: 40, c: C.orange }) + t(310, 60, 'C', { a: 'm', b: 1, size: 40, c: C.sub });
      s += F.route([[150, 88], [150, 116], [120, 116]], { c: C.blue, w: 1.8, head: 9 }) + t(112, 116, '기계구조용\n탄소강 강재', { a: 'e', b: 1, size: 15, c: C.blue });
      s += F.route([[240, 88], [240, 130]], { c: C.orange, w: 1.8, head: 9 }) + t(240, 150, '탄소 함유량 약 0.45 %', { a: 'm', b: 1, size: 16, c: C.orange, ans: 1 });
      s += t(336, 102, '✕ 지름', { size: 15, b: 1, c: C.red, ans: 1 }) + t(336, 126, '✕ 강도', { size: 15, b: 1, c: C.red, ans: 1 });
      s += note(240, 188, '숫자는 탄소 함유량을 100 배로 적은 것', { ans: 1 });
      return F.svg(480, 206, s);
    } },

  stress: { cap: '응력의 크기 순서 — 인장강도 > 항복점 > 탄성한도 ≥ 허용응력 ≥ 사용응력',
    draw: function () {
      var rows = [['인장(극한)강도', 430], ['항복점', 352], ['탄성한도', 290], ['허용응력', 228], ['사용응력', 170]], s = '';
      rows.forEach(function (r, i) {
        var y = 22 + i * 36, hi = i >= 3;
        s += box(24, y, r[1], 26, { fill: hi ? (i === 3 ? C.blue : C.green) : C.grayL, c: hi ? (i === 3 ? C.blue : C.green) : C.ink, r: 4, w: 1.4 }) +
          t(36, y + 13, r[0], { size: 15, b: 1, c: hi ? '#fff' : C.ink, halo: false });
      });
      s += line(24 + 228, 16, 24 + 228, 206, { c: C.blue, w: 1.2, dash: '5 4' });
      s += t(462, 216, '사용응력 ≤ 허용응력', { a: 'e', size: 14, b: 1, c: C.blue, ans: 1 });
      return F.svg(480, 232, s);
    } },

  sscurve: { cap: '연강을 당길 때의 응력-변형률 곡선 — 기준강도(항복점·극한강도)를 안전율로 나눈 것이 허용응력',
    draw: function () {
      var s = '', ox = 56, oy = 250;
      s += arrow(ox, oy, 462, oy, { c: C.ink, w: 1.6, head: 9 }) + arrow(ox, oy, ox, 20, { c: C.ink, w: 1.6, head: 9 });
      s += t(462, oy + 18, '변형률', { a: 'e', size: 13.5, c: C.sub, b: 1 }) + t(ox + 8, 24, '응력', { size: 13.5, c: C.sub, b: 1 });
      var d = 'M' + ox + ',' + oy + ' L106,112 L112,100 L118,118 C140,116 170,118 190,116 C240,80 300,54 336,54 C370,56 392,74 414,110';
      s += path(d, { c: C.ink, w: 2.6 });
      s += dot(106, 112, 4.5, C.purple) + dot(112, 100, 4.5, C.orange) + dot(336, 54, 4.5, C.red) + t(414, 110, '✕', { a: 'm', size: 16, c: C.ink, b: 1 });
      s += callout(106, 112, 70, 64, '탄성한도', { c: C.purple, tc: C.purple, b: 1, size: 14, a: 'm' });
      s += callout(112, 100, 170, 70, '항복점', { c: C.orange, tc: C.orange, b: 1, size: 14 });
      s += callout(336, 54, 336, 28, '인장(극한)강도', { c: C.red, tc: C.red, b: 1, size: 14, a: 'm' });
      s += t(424, 124, '파단', { size: 13.5, b: 1 });
      s += line(ox, 196, 440, 196, { c: C.blue, w: 1.8, dash: '7 5' }) + t(440, 186, '허용응력 = 기준강도 ÷ 안전율', { a: 'e', size: 14, b: 1, c: C.blue });
      s += line(ox, 226, 300, 226, { c: C.green, w: 1.8, dash: '3 4' }) + t(304, 226, '사용응력', { size: 14, b: 1, c: C.green });
      return F.svg(480, 282, s);
    } },

  fatigue: { cap: '재료의 피로 — 반복 횟수가 많을수록 낮은 응력에서도 파단한다. 끝내 평평해지는 값이 피로한도',
    draw: function () {
      var s = '', ox = 60, oy = 200;
      s += arrow(ox, oy, 462, oy, { c: C.ink, w: 1.6, head: 9 }) + arrow(ox, oy, ox, 20, { c: C.ink, w: 1.6, head: 9 });
      s += t(462, oy + 18, '반복 횟수', { a: 'e', size: 13.5, c: C.sub, b: 1 }) + t(ox + 8, 24, '응력', { size: 13.5, c: C.sub, b: 1 });
      s += path('M70,48 C150,52 190,112 270,132 C320,142 350,144 450,144', { c: C.red, w: 2.8 });
      s += line(ox, 144, 450, 144, { c: C.blue, w: 1.4, dash: '6 5' }) + t(ox + 6, 162, '피로한도', { b: 1, size: 15, c: C.blue });
      s += dot(190, 100, 5, C.orange) + callout(190, 100, 250, 60, '이 응력으로 이만큼 반복하면 파단', { c: C.orange, tc: C.orange, b: 1, size: 13.5 });
      s += note(ox + 6, 186, '아래로는 반복해도 끊어지지 않는다', { a: 's' });
      return F.svg(480, 236, s);
    } },

  /* ═══════════ 11. 공차와 끼워맞춤 ═══════════ */
  fit: { cap: '구멍 ∅50 (+0 / −0.05), 축 ∅50 (+0.15 / +0.05) — 언제나 구멍에서 축을 빼고, 부호로 틈새·죔새를 가린다',
    draw: function () {
      var s = '', z = 196, k = 5.6; /* 0.01 mm = k px */
      function Y(v) { return z - v * 100 * k; }
      var x1 = 170, x2 = 270;
      s += t(20, 28, '구멍 − 축 : + 이면 틈새 · − 이면 죔새', { size: 15, b: 1, c: C.blue });
      s += line(20, z, 460, z, { c: C.ink, w: 1.6 }) + t(20, z - 14, '기준 ∅50', { size: 13.5, b: 1 });
      s += box(x1, Y(0.15), x2 - x1, Y(0.05) - Y(0.15), { fill: C.yellowL, c: C.orange, r: 0, w: 1.6 }) + t((x1 + x2) / 2, Y(0.1), '축', { a: 'm', b: 1, halo: false });
      s += box(x1, Y(0), x2 - x1, Y(-0.05) - Y(0), { fill: C.grayM, c: C.ink, r: 0, w: 1.6 }) + t((x1 + x2) / 2, Y(-0.025), '구멍', { a: 'm', b: 1, halo: false });
      s += t(x1 - 6, Y(0.15), '50.15', { a: 'e', size: 13 }) + t(x1 - 6, Y(0.05), '50.05', { a: 'e', size: 13 });
      s += t(x2 + 6, Y(0) + 9, '50.00', { size: 13 }) + t(x2 + 6, Y(-0.05) + 2, '49.95', { size: 13 });
      /* 최소 죔새 — 구멍 최대(50.00)와 축 최소(50.05) 사이 */
      s += line(x2, Y(0.05), 336, Y(0.05), { c: C.sub, w: 1, dash: '3 3' });
      s += dim(330, Y(0), 330, Y(0.05), '', { c: C.red }) + t(338, Y(0.025), '최소 죔새 0.05', { size: 13.5, b: 1, c: C.red, ans: 1 });
      /* 최대 죔새 — 구멍 최소(49.95)와 축 최대(50.15) 사이 */
      s += line(x2, Y(0.15), 440, Y(0.15), { c: C.sub, w: 1, dash: '3 3' }) + line(x2 + 50, Y(-0.05), 440, Y(-0.05), { c: C.sub, w: 1, dash: '3 3' });
      s += dim(434, Y(0.15), 434, Y(-0.05), '', { c: C.purple }) + t(466, Y(0.15) - 14, '최대 죔새 0.20', { a: 'e', size: 13.5, b: 1, c: C.purple, ans: 1 });
      s += t(20, 262, '두 값이 모두 − → 언제나 죔새 (억지 끼워맞춤)', { size: 14, b: 1 });
      return F.svg(480, 280, s);
    } },

  gdtform: { cap: '기하공차 ① 모양(형상) 공차 여섯 가지 — 데이텀이 필요 없다',
    draw: function () {
      var s = '', xs = [80, 240, 400], ys = [70, 176];
      function frame(x, y) { return box(x - 30, y - 30, 60, 60, { fill: '#fff', c: C.ink, r: 6, w: 1.4 }); }
      var sym = [
        function (x, y) { return line(x - 18, y, x + 18, y, { w: 2.6 }); },
        function (x, y) { return poly([[x - 20, y + 10], [x - 8, y - 10], [x + 20, y - 10], [x + 8, y + 10]], { close: 1, w: 2.6 }); },
        function (x, y) { return circle(x, y, 15, { fill: 'none', w: 2.6 }); },
        function (x, y) { return circle(x, y, 11, { fill: 'none', w: 2.6 }) + line(x - 20, y + 14, x - 4, y - 16, { w: 2.6 }) + line(x + 4, y + 16, x + 20, y - 14, { w: 2.6 }); },
        function (x, y) { return path('M' + (x - 18) + ',' + (y + 8) + ' A18 18 0 0 1 ' + (x + 18) + ',' + (y + 8), { w: 2.6 }); },
        function (x, y) { return path('M' + (x - 18) + ',' + (y + 8) + ' A18 18 0 0 1 ' + (x + 18) + ',' + (y + 8) + ' Z', { w: 2.6 }); }
      ];
      var nm = ['진직도', '평면도', '진원도', '원통도', '선의 윤곽도', '면의 윤곽도'];
      for (var i = 0; i < 6; i++) {
        var x = xs[i % 3], y = ys[i < 3 ? 0 : 1];
        s += frame(x, y) + sym[i](x, y) + t(x, y + 46, nm[i], { a: 'm', b: 1, size: 15 });
      }
      return F.svg(480, 244, s);
    } },

  gdtother: { cap: '기하공차 ② 자세 · 위치 · 흔들림 — 기준이 되는 데이텀이 있어야 한다',
    draw: function () {
      var s = '';
      function frame(x, y) { return box(x - 26, y - 26, 52, 52, { fill: '#fff', c: C.ink, r: 6, w: 1.4 }); }
      function arrowUp(x1, y1, x2, y2) { return arrow(x1, y1, x2, y2, { w: 2.4, head: 9 }); }
      var items = [
        ['자세', C.blue, [['평행도', function (x, y) { return line(x - 12, y + 14, x - 2, y - 14, { w: 2.6 }) + line(x + 2, y + 14, x + 12, y - 14, { w: 2.6 }); }],
          ['직각도', function (x, y) { return line(x - 16, y + 14, x + 16, y + 14, { w: 2.6 }) + line(x, y + 14, x, y - 16, { w: 2.6 }); }],
          ['경사도', function (x, y) { return line(x - 16, y + 14, x + 16, y + 14, { w: 2.6 }) + line(x - 16, y + 14, x + 14, y - 10, { w: 2.6 }); }]]],
        ['위치', C.green, [['위치도', function (x, y) { return circle(x, y, 11, { fill: 'none', w: 2.6 }) + line(x - 18, y, x + 18, y, { w: 2.2 }) + line(x, y - 18, x, y + 18, { w: 2.2 }); }],
          ['동축도', function (x, y) { return circle(x, y, 15, { fill: 'none', w: 2.4 }) + circle(x, y, 7, { fill: 'none', w: 2.4 }); }],
          ['대칭도', function (x, y) { return line(x - 12, y - 10, x + 12, y - 10, { w: 2.4 }) + line(x - 18, y, x + 18, y, { w: 2.4 }) + line(x - 12, y + 10, x + 12, y + 10, { w: 2.4 }); }]]],
        ['흔들림', C.orange, [['원주 흔들림', function (x, y) { return arrowUp(x - 12, y + 14, x + 12, y - 14); }],
          ['온 흔들림', function (x, y) { return arrowUp(x - 16, y + 12, x + 2, y - 14) + arrowUp(x - 2, y + 12, x + 16, y - 14) + line(x - 18, y + 14, x + 6, y + 14, { w: 2.2 }); }]]]
      ];
      var y = 56;
      items.forEach(function (g, gi) {
        var yy = 50 + gi * 94;
        s += t(20, yy, g[0], { b: 1, size: 17, c: g[1] });
        g[2].forEach(function (it, i) {
          var x = 150 + i * 118;
          s += frame(x, yy) + it[1](x, yy) + t(x, yy + 40, it[0], { a: 'm', b: 1, size: 14 });
        });
        if (gi) s += hdiv(yy - 44, 14, 466);
      });
      return F.svg(480, 290, s);
    } },

  datum: { cap: '공차 기입 틀과 데이텀 — 윗면은 데이텀 A(밑면)에 평행해야 한다 (0.02 는 예)',
    draw: function () {
      var s = '';
      s += box(80, 110, 220, 70, { fill: C.grayL, r: 0, w: 2.2 });
      /* 데이텀 삼각형 + 네모 */
      s += poly([[166, 180], [190, 180], [178, 196]], { close: 1, fill: C.ink, c: C.ink, w: 1 });
      s += line(178, 196, 178, 208, { w: 1.4 }) + box(164, 208, 28, 28, { fill: '#fff', r: 0, w: 1.6, label: 'A', size: 16 });
      s += callout(190, 222, 250, 222, '데이텀 A — 기준면', { c: C.blue, tc: C.blue, b: 1, size: 14 });
      /* 공차 기입 틀 */
      var fx = 250, fy = 36;
      s += box(fx, fy, 40, 34, { fill: '#fff', r: 0, w: 1.6 }) + line(fx + 12, fy + 26, fx + 20, fy + 8, { w: 2.4 }) + line(fx + 20, fy + 26, fx + 28, fy + 8, { w: 2.4 });
      s += box(fx + 40, fy, 60, 34, { fill: '#fff', r: 0, w: 1.6, label: '0.02', size: 16, b: 0 }) + box(fx + 100, fy, 34, 34, { fill: '#fff', r: 0, w: 1.6, label: 'A', size: 16 });
      s += F.route([[fx, fy + 17], [230, fy + 17], [230, 104]], { w: 1.4, head: 9 });
      s += t(fx + 20, fy + 52, '기호', { a: 'm', size: 13, c: C.sub, b: 1 }) + t(fx + 70, fy + 52, '공차값', { a: 'm', size: 13, c: C.sub, b: 1 }) + t(fx + 117, fy + 52, '데이텀', { a: 'm', size: 13, c: C.sub, b: 1 });
      s += t(20, 36, '공차 기입 틀', { b: 1, size: 15 });
      return F.svg(480, 250, s);
    } },

  dimsym: { cap: '치수 보조기호와 선 — ∅ 지름 · R 반지름 · C 45° 모떼기 · t 두께, 치수선은 가는 실선 · 중심선은 가는 1점 쇄선',
    draw: function () {
      var s = divider(300, 14, 236);
      /* 축 — 옆모습 */
      var cy = 128;
      s += path('M40,' + (cy - 50) + ' H200 L210,' + (cy - 40) + ' V' + (cy + 40) + ' L200,' + (cy + 50) + ' H40 Z', { fill: C.grayL, w: 2.2 });
      s += cline(24, cy, 232, cy);
      s += dim(80, cy - 50, 80, cy + 50, '∅30', { c: C.blue, size: 16 });
      s += callout(206, cy - 45, 246, cy - 86, 'C2', { c: C.orange, tc: C.orange, b: 1, ans: 1 });
      s += callout(150, cy, 150, 214, '중심선 — 가는 1점 쇄선', { c: C.sub, tc: C.ink, size: 13.5, a: 'm' });
      s += callout(80, cy - 20, 20, 32, '치수선 — 가는 실선', { c: C.blue, tc: C.blue, size: 13.5, a: 's' });
      /* 판 */
      s += path('M320,70 H440 V150 H350 Q320,150 320,120 Z', { fill: C.grayL, w: 2.2 });
      s += callout(328, 140, 350, 200, 'R 반지름', { c: C.red, tc: C.red, b: 1, a: 'm' });
      s += t(410, 110, 't3', { a: 'm', b: 1, size: 18, c: C.green }) + note(410, 176, '판의 두께 3 mm', { c: C.green });
      return F.svg(480, 236, s);
    } },

  /* 2026-12-14 — 슬라이드 「치수를 적을 때의 규칙」 그림. 13·17주 수업(기준면 하나에서 치수 읽기)이 이 장에서 출발한다.
     빈칸 답(중복 · 다음에)은 그림 글자에 넣지 않는다. 25 · 50 · 80 은 예로 든 값이다. */
  dimbase: { cap: '단 붙은 축 — 길이 치수 셋을 모두 왼쪽 기준면 A에서 잰다(25 · 50 · 80 mm는 예)',
    draw: function () {
      var cy = 162, k = 3.75, x0 = 70;
      function X(mm) { return x0 + mm * k; }
      var s = t(20, 30, '기준면 A에서 잰 길이 치수', { size: 15, b: 1, c: C.blue });
      s += path('M' + X(0) + ',' + (cy - 40) + ' H' + X(25) + ' V' + (cy - 30) + ' H' + X(50) + ' V' + (cy - 20) +
        ' H' + X(80) + ' V' + (cy + 20) + ' H' + X(50) + ' V' + (cy + 30) + ' H' + X(25) + ' V' + (cy + 40) + ' H' + X(0) + ' Z',
        { fill: C.grayL, w: 2.2 });
      s += cline(X(0) - 18, cy, X(80) + 18, cy);
      s += line(X(0), cy - 112, X(0), cy + 52, { c: C.red, w: 2.6 });
      s += callout(X(0), cy + 46, X(0) - 26, cy + 66, '기준면 A', { c: C.red, tc: C.red, b: 1, a: 'm' });
      s += line(X(25), cy - 30, X(25), cy - 52, { c: C.blue, w: 1 }) + line(X(50), cy - 20, X(50), cy - 74, { c: C.blue, w: 1 }) +
        line(X(80), cy - 20, X(80), cy - 96, { c: C.blue, w: 1 });
      s += dim(X(0), cy - 46, X(25), cy - 46, '25', { c: C.blue, size: 15 });
      s += dim(X(0), cy - 68, X(50), cy - 68, '50', { c: C.blue, size: 15 });
      s += dim(X(0), cy - 90, X(80), cy - 90, '80', { c: C.blue, size: 15 });
      s += note(X(80) + 70, cy - 60, '치수선 · 치수보조선', { c: C.blue }) + note(X(80) + 70, cy - 40, '가는 실선', { c: C.blue });
      return F.svg(480, 236, s);
    } }

  };
})();
