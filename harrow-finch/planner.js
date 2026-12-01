/* Build planner: a live elevation drawing, ballpark price range, schedule and cost split. */
(function () {
  var root = document.getElementById('planner');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var NS = 'http://www.w3.org/2000/svg';

  var TYPES = {
    home: {name: 'New home', unit: 'sq ft', min: 1200, max: 4500, step: 100, def: 2400, rate: [240, 320, 430], hasFloors: true, hasBeds: true, extras: ['garage', 'porch', 'chimney', 'walkout'],
      split: [['Site and foundation', .18], ['Frame and envelope', .32], ['Systems', .2], ['Interiors', .3]]},
    add: {name: 'Addition', unit: 'sq ft', min: 200, max: 1400, step: 50, def: 600, rate: [280, 360, 470], hasFloors: true, hasBeds: false, extras: ['chimney'],
      split: [['Foundation', .14], ['Frame and envelope', .34], ['Systems', .2], ['Interiors', .32]]},
    kit: {name: 'Kitchen', unit: 'sq ft', min: 120, max: 400, step: 10, def: 220, rate: [300, 430, 640], hasFloors: false, hasBeds: false, extras: ['island', 'hood'],
      split: [['Demo and framing', .1], ['Plumbing and electrical', .18], ['Cabinets and counters', .47], ['Tile and finish', .25]]},
    porch: {name: 'Porch or deck', unit: 'sq ft', min: 120, max: 600, step: 20, def: 280, rate: [120, 175, 250], hasFloors: false, hasBeds: false, extras: ['screen', 'fire'],
      split: [['Footings', .15], ['Frame and roof', .4], ['Decking and rail', .3], ['Finish', .15]]}
  };
  var EXTRA_LABEL = {garage: 'Two-car garage', porch: 'Covered porch', chimney: 'Stone chimney', walkout: 'Walkout basement', island: 'Island', hood: 'Range hood', screen: 'Screened', fire: 'Fireplace'};
  var FIN = ['Standard', 'Custom', 'Fine'];
  var S = {type: 'home', size: 2400, floors: 2, beds: 4, fin: 1, x: {garage: true, porch: true, chimney: false, walkout: false, island: true, hood: true, screen: false, fire: false}};

  /* ---------- drawing helpers ---------- */
  function R(x, y, w, h, f, extra) { return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" fill="' + f + '" ' + (extra || '') + '/>'; }
  function P(pts, f, extra) { return '<polygon points="' + pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '" fill="' + f + '" ' + (extra || '') + '/>'; }
  function L(x1, y1, x2, y2, c, w) { return '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="' + c + '" stroke-width="' + (w || 1) + '"/>'; }
  function T(x, y, s, extra) { return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" ' + (extra || '') + '>' + s + '</text>'; }
  var INK = '#1B2A2E', SIDING = '#B98A55', SIDING_D = '#9C7040', STONE = '#8B8F86', ROOF = '#2A3A3E', GLASS = '#D6E4E6', MOSS = '#4F6B4A', FADE = '#C9CFC6', FADE_D = '#B2BAB0';
  var HIGH = '#C9893A', HIGH_D = '#A86F28';
  function sidingLines(x, y, w, h, c) { var s = ''; for (var yy = y + 8; yy < y + h; yy += 8) s += L(x, yy, x + w, yy, c, .8); return s; }
  function win(x, y, w, h) { return R(x, y, w, h, GLASS, 'stroke="' + INK + '" stroke-width="2"') + L(x + w / 2, y, x + w / 2, y + h, INK, 1.2) + L(x, y + h / 2, x + w, y + h / 2, INK, 1.2); }
  function tree(x, base, h) { return P([[x - h * .22, base], [x, base - h], [x + h * .22, base]], '#5E7B58') + P([[x - h * .3, base - h * .25], [x, base - h * .9], [x + h * .3, base - h * .25]], '#4F6B4A') + R(x - 3, base, 6, 10, '#6B4F30'); }
  function stoneTex(x, y, w, h) { var s = ''; for (var yy = y + 7; yy < y + h; yy += 9) { s += L(x, yy, x + w, yy, '#6F736B', .8); for (var xx = x + ((yy / 9 | 0) % 2 ? 9 : 17); xx < x + w; xx += 24) s += L(xx, yy - 9, xx, yy, '#6F736B', .8); } return s; }

  function terrain(base, drop) {
    return '<path d="M0 ' + (base - 26) + ' C140 ' + (base - 26) + ' 170 ' + base + ' 290 ' + base + ' L640 ' + base + ' C720 ' + base + ' 760 ' + (base + drop) + ' 800 ' + (base + drop + 6) + ' L800 380 L0 380Z" fill="#C3CFBF"/>' +
      '<path d="M0 ' + (base + 6) + ' L800 ' + (base + 6 + drop) + ' L800 380 L0 380Z" fill="#AEBBA9" opacity=".55"/>' + tree(54, base - 12, 110) + tree(98, base - 6, 82) + tree(748, base + drop - 2, 120) + tree(702, base + drop, 78);
  }
  function dim(x1, x2, y, label) {
    return L(x1, y, x2, y, INK, 1) + L(x1, y - 5, x1, y + 5, INK, 1) + L(x2, y - 5, x2, y + 5, INK, 1) +
      T((x1 + x2) / 2, y + 17, label, 'text-anchor="middle" font-size="13" fill="' + INK + '"');
  }
  function gable(x0, w, base, h, over, c) { return P([[x0 - over, base], [x0 + w / 2, base - h], [x0 + w + over, base]], c || ROOF) + L(x0 - over, base, x0 + w + over, base, '#0F1A1D', 2); }

  /* a house body: returns svg; opts: x0,w,floors,base,faded,beds */
  function body(o) {
    var fh = 74, s = '', y = o.base - o.floors * fh, sid = o.faded ? FADE : SIDING, sl = o.faded ? FADE_D : SIDING_D, i;
    s += R(o.x0, y, o.w, o.floors * fh, sid) + sidingLines(o.x0, y, o.w, o.floors * fh, sl);
    s += R(o.x0 - 1, o.base - 12, o.w + 2, 12, o.faded ? '#A5ACA3' : STONE);
    var rh = o.w * .21 + 22; s += gable(o.x0, o.w, y, rh, 14, o.faded ? '#6E7B7E' : ROOF);
    var n = Math.max(2, Math.min(6, Math.floor(o.w / 56)));
    for (var f = 0; f < o.floors; f++) {
      var fy = o.base - (f + 1) * fh + 16, cnt = f === 0 ? Math.min(n, 4) : Math.min(n, Math.max(2, o.beds || n));
      if (o.floors === 1) cnt = Math.min(6, Math.max(3, o.beds ? o.beds : n));
      for (i = 0; i < cnt; i++) {
        var cx = o.x0 + o.w * (i + 1) / (cnt + 1);
        if (f === 0 && o.door && Math.abs(cx - (o.x0 + o.w * o.doorAt)) < 28) { continue; }
        s += win(cx - 13, fy, 26, 34);
      }
    }
    if (o.door) { var dx = o.x0 + o.w * o.doorAt; s += R(dx - 15, o.base - 56, 30, 56, o.faded ? '#8E968E' : '#5B3F22', 'stroke="' + INK + '" stroke-width="1.5"') + R(dx + 7, o.base - 30, 3, 3, '#E4C98C'); }
    return s;
  }

  function drawHome() {
    var sq = S.size, fl = S.floors, fw = Math.max(190, Math.min(430, Math.sqrt(sq / fl) * 6.0));
    var gw = S.x.garage ? 150 : 0, pw = S.x.porch ? 110 : 0, total = fw + gw + pw, x0 = (800 - total) / 2 + pw;
    var walk = S.x.walkout, base = walk ? 262 : 292, s = terrain(walk ? 312 : 292, walk ? 14 : 12);
    if (S.x.chimney) { var cx = x0 + fw - 38, top = base - fl * 74 - (fw * .21 + 22) - 18; s += R(cx, top, 28, base - top, STONE) + stoneTex(cx, top, 28, base - top) + R(cx - 4, top - 6, 36, 8, '#6F736B'); }
    if (walk) { s += R(x0, base, fw, 54, STONE) + stoneTex(x0, base, fw, 54) + win(x0 + fw * .2, base + 12, 30, 28) + R(x0 + fw * .62, base + 8, 58, 46, GLASS, 'stroke="' + INK + '" stroke-width="2"') + L(x0 + fw * .62 + 29, base + 8, x0 + fw * .62 + 29, base + 54, INK, 1.4); }
    s += body({x0: x0, w: fw, floors: fl, base: base, beds: S.beds, door: true, doorAt: S.x.porch ? .22 : .5});
    if (S.x.porch) {
      var px = x0 - pw, ph = 74;
      s += P([[px - 8, base - ph - 6], [x0 + 6, base - ph - 22], [x0 + 6, base - ph - 14], [px - 8, base - ph + 2]], '#1F2D30');
      s += R(px - 8, base - 8, pw + 14, 8, '#7B5A33'); for (var k = 0; k < 3; k++) s += R(px + k * (pw / 2.2) - 2, base - ph, 6, ph - 8, SIDING_D);
      s += L(px, base - 30, x0, base - 30, SIDING_D, 3);
    }
    if (S.x.garage) {
      var gx = x0 + fw, gh = 66;
      s += R(gx, base - gh, gw, gh, SIDING) + sidingLines(gx, base - gh, gw, gh, SIDING_D) + R(gx - 1, base - 12, gw + 2, 12, STONE) + gable(gx, gw, base - gh, 36, 10);
      s += R(gx + 18, base - 52, gw - 36, 52, '#E3E0D6', 'stroke="' + INK + '" stroke-width="2"'); for (var g = 1; g < 5; g++) s += L(gx + 18, base - 52 + g * 10.4, gx + gw - 18, base - 52 + g * 10.4, '#A8A59B', 1);
    }
    var ft = Math.round(fw / 6.0 * (S.x.garage ? 1 : 1)); s += dim(x0, x0 + fw, (walk ? 372 : 346), ft + ' ft wide');
    return s;
  }
  function drawAdd() {
    var sq = S.size, second = S.floors === 2, ew = 300, x0 = second ? 250 : 130, base = 292, s = terrain(292, 12);
    var aw = Math.max(110, Math.min(300, Math.sqrt(sq / (second ? 1 : 1)) * 7.2));
    if (second) {
      aw = ew; s += body({x0: x0, w: ew, floors: 1, base: base, door: true, doorAt: .3, faded: true, beds: 3});
      var ys = base - 74 - 74; s = s.replace(/<polygon[^>]*fill="#6E7B7E"[^>]*\/>/, '');
      s += R(x0, base - 148, ew, 74, HIGH) + sidingLines(x0, base - 148, ew, 74, HIGH_D) + gable(x0, ew, base - 148, ew * .21 + 22, 14);
      for (var i = 0; i < 3; i++) s += win(x0 + ew * (i + 1) / 4 - 13, base - 132, 26, 34);
      s += dim(x0, x0 + ew, 346, 'new second floor, about ' + sq + ' sq ft');
    } else {
      s += body({x0: x0, w: 230, floors: 1, base: base, door: true, doorAt: .3, faded: true, beds: 3});
      var ax = x0 + 230 - 6, ah = 74; s += R(ax, base - ah, aw, ah, HIGH) + sidingLines(ax, base - ah, aw, ah, HIGH_D) + R(ax - 1, base - 12, aw + 2, 12, STONE) + gable(ax, aw, base - ah, aw * .2 + 16, 12);
      for (var j = 0; j < Math.max(1, Math.floor(aw / 70)); j++) s += win(ax + aw * (j + 1) / (Math.floor(aw / 70) + 1) - 13, base - 58, 26, 34);
      s += dim(ax, ax + aw, 346, 'new wing, about ' + sq + ' sq ft');
    }
    if (S.x.chimney) { s += R(x0 + 24, 70, 26, 70, STONE) + stoneTex(x0 + 24, 70, 26, 70); }
    return s;
  }
  function drawPorch() {
    var sq = S.size, pw = Math.max(120, Math.min(380, sq * .9)), x0 = 170, fw = 280, base = 292, s = terrain(292, 12);
    s += body({x0: x0 + 60, w: fw, floors: 2, base: base, door: true, doorAt: .62, faded: true, beds: 3});
    var px = x0 + 60 - pw + 80; if (px < 30) px = 30; var pr = x0 + 60 + fw * .85, ww = pr - px, ph = 80;
    s += R(px - 6, base - 10, ww + 12, 10, '#8A6538') + P([[px - 20, base - ph - 14], [pr + 14, base - ph - 14], [pr + 6, base - ph - 30], [px - 12, base - ph - 30]], '#1F2D30') + R(px - 20, base - ph - 14, ww + 34, 6, HIGH_D);
    var n = Math.max(3, Math.round(ww / 70)); for (var i = 0; i <= n; i++) { var cx = px + ww * i / n; s += R(cx - 4, base - ph - 8, 8, ph - 2, HIGH); }
    s += L(px, base - 34, pr, base - 34, HIGH_D, 3) + L(px, base - 56, pr, base - 56, HIGH_D, 2);
    if (S.x.screen) for (var m = 0; m < n; m++) s += R(px + ww * m / n + 5, base - ph - 6, ww / n - 10, ph - 16, '#2A3A3E', 'opacity=".18" stroke="' + INK + '" stroke-width="1"');
    if (S.x.fire) s += R(pr - 40, base - 120, 34, 110, STONE) + stoneTex(pr - 40, base - 120, 34, 110);
    s += dim(px, pr, 346, 'porch about ' + Math.round(ww / 7) + ' ft long, ' + sq + ' sq ft');
    return s;
  }
  function drawKitchen() {
    var sq = S.size, rw = Math.max(380, Math.min(720, 380 + (sq - 120) * 1.2)), x0 = (800 - rw) / 2, fl = 300;
    var cab = ['#E8E4DA', '#C8A06C', '#4A3322'][S.fin], cabD = ['#C9C4B6', '#A9824F', '#33231A'][S.fin], cnt = ['#D9D9D4', '#6F7470', '#2B2B2B'][S.fin], hw = S.fin === 2 ? '#D9B36A' : (S.fin === 1 ? '#3A3A3A' : '#8C8C86');
    var s = R(0, 0, 800, 380, '#F0EEE6') + R(0, fl, 800, 80, '#B79B74') + R(x0 - 30, 40, rw + 60, fl - 40, '#F7F5EE') + L(0, fl, 800, fl, '#8E7752', 2);
    var upper = S.x.hood ? 2 : 3, baseH = 96, cw = rw / (S.size > 250 ? 6 : 5), n = Math.round(rw / cw), i;
    for (i = 0; i < n; i++) {
      var bx = x0 + i * cw;
      s += R(bx + 2, fl - baseH - 14, cw - 4, baseH, cab, 'stroke="' + cabD + '" stroke-width="2"') + R(bx + cw / 2 - 12, fl - baseH + 4, 24, 3, hw);
      if (i === 1) s += R(bx + 8, 100, cw - 16, 92, GLASS, 'stroke="' + INK + '" stroke-width="3"') + L(bx + cw / 2, 100, bx + cw / 2, 192, INK, 1.5) + R(bx + cw / 2 - 3, fl - baseH - 44, 6, 22, '#9AA09C');
      else if (!(S.x.hood && i === Math.floor(n / 2))) s += R(bx + 2, 96, cw - 4, 100, cab, 'stroke="' + cabD + '" stroke-width="2"') + R(bx + cw / 2 - 2, 176, 4, 14, hw);
    }
    s += R(x0, fl - baseH - 22, rw, 10, cnt);
    if (S.x.hood) { var hx = x0 + Math.floor(n / 2) * cw; s += P([[hx + 10, 100], [hx + cw - 10, 100], [hx + cw - 28, 180], [hx + 28, 180]], S.fin === 2 ? '#D9B36A' : '#9AA09C', 'stroke="' + INK + '" stroke-width="1.5"') + R(hx + cw / 2 - 18, 60, 36, 40, '#B8BDB9') + R(hx + 6, fl - baseH - 14 - 4, cw - 12, 4, INK); }
        if (S.x.island) { var iw = Math.min(rw * .62, 150 + (sq - 120) * .9), ix = 400 - iw / 2; s += R(ix, fl + 6, iw, 62, cab, 'stroke="' + cabD + '" stroke-width="2"') + R(ix - 12, fl - 4, iw + 24, 14, cnt) + L(ix + iw / 2, fl + 6, ix + iw / 2, fl + 68, cabD, 2); }
    s += dim(x0, x0 + rw, 30, 'about ' + Math.round(rw / 17) + ' ft of cabinet wall');
    return s;
  }

  /* ---------- numbers ---------- */
  function money(n) { return '$' + Math.round(n / 1000) * 1000 / 1000 + 'k'; }
  function fmt(n) { n = Math.round(n / 5000) * 5000; return n >= 1e6 ? '$' + (n / 1e6).toFixed(2).replace(/0$/, '') + 'M' : '$' + (n / 1000) + 'k'; }
  function calc() {
    var T0 = TYPES[S.type], sq = S.size, r = T0.rate[S.fin], total = sq * r, mo, x = S.x;
    if (S.type === 'home') {
      if (S.floors === 2) total *= .96;
      total += (S.beds - 3) * 14000;
      if (x.garage) total += 56000; if (x.porch) total += 27000; if (x.chimney) total += 19000; if (x.walkout) total += Math.round(sq / S.floors) * 62;
      mo = 7 + sq / 520 + (x.walkout ? 1 : 0) + (S.fin === 2 ? 1.5 : 0);
    } else if (S.type === 'add') {
      if (S.floors === 2) total *= 1.08; if (x.chimney) total += 16000; mo = 3 + sq / 330 + (S.floors === 2 ? .5 : 0);
    } else if (S.type === 'kit') {
      if (x.island) total += 9000 + S.fin * 4000; if (x.hood) total += 3500 + S.fin * 2500; mo = 2 + sq / 140 + (S.fin === 2 ? 1 : 0);
    } else { if (x.screen) total += sq * 38; if (x.fire) total += 14000; mo = 1.5 + sq / 260; }
    return {lo: total * .9, hi: total * 1.15, mo: Math.max(1.5, Math.round(mo * 2) / 2)};
  }

  /* ---------- UI ---------- */
  var svg = $('#pl-svg'), out = {range: $('#pl-range'), mo: $('#pl-mo'), bars: $('#pl-bars'), sum: $('#pl-sum')};
  function draw() {
    var d = S.type === 'home' ? drawHome() : S.type === 'add' ? drawAdd() : S.type === 'porch' ? drawPorch() : drawKitchen();
    var bg = S.type === 'kit' ? '' : '<rect width="800" height="380" fill="#EAF0EC"/><circle cx="660" cy="62" r="26" fill="#F6E7B9" opacity=".8"/>';
    svg.innerHTML = bg + d;
  }
  function controls() {
    var T0 = TYPES[S.type];
    var sz = $('#pl-size'); sz.min = T0.min; sz.max = T0.max; sz.step = T0.step; sz.value = S.size;
    $('#pl-size-out').textContent = S.size.toLocaleString('en-US') + ' ' + T0.unit;
    $('#pl-floors-wrap').hidden = !T0.hasFloors;
    $('#pl-floors-label').textContent = S.type === 'add' ? 'Where does it go' : 'Floors';
    var fo = root.querySelectorAll('#pl-floors button'); fo[0].textContent = S.type === 'add' ? 'Side wing' : 'One'; fo[1].textContent = S.type === 'add' ? 'Second floor' : 'Two';
    fo.forEach(function (b, i) { b.setAttribute('aria-pressed', String(S.floors === i + 1)); });
    $('#pl-beds-wrap').hidden = !T0.hasBeds; $('#pl-beds-out').textContent = S.beds;
    var ex = $('#pl-extras'); ex.innerHTML = '';
    T0.extras.forEach(function (k) {
      var l = document.createElement('label'); l.className = 'chip';
      l.innerHTML = '<input type="checkbox"' + (S.x[k] ? ' checked' : '') + '><span>' + EXTRA_LABEL[k] + '</span>';
      l.querySelector('input').addEventListener('change', function (e) { S.x[k] = e.target.checked; update(); });
      ex.appendChild(l);
    });
    root.querySelectorAll('#pl-fin button').forEach(function (b, i) { b.setAttribute('aria-pressed', String(S.fin === i)); });
    root.querySelectorAll('#pl-type button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.t === S.type)); });
  }
  function update() {
    var T0 = TYPES[S.type], c = calc();
    draw();
    out.range.textContent = fmt(c.lo) + ' to ' + fmt(c.hi);
    out.mo.textContent = c.mo + ' months';
    var mid = (c.lo + c.hi) / 2; out.bars.innerHTML = '';
    T0.split.forEach(function (p, i) {
      var d = document.createElement('div'); d.className = 'seg s' + i; d.style.flexGrow = p[1] * 100;
      d.innerHTML = '<b>' + fmt(mid * p[1]) + '</b><span>' + p[0] + '</span>'; out.bars.appendChild(d);
    });
    var ex = T0.extras.filter(function (k) { return S.x[k]; }).map(function (k) { return EXTRA_LABEL[k].toLowerCase(); });
    var line = T0.name + ', ' + S.size.toLocaleString('en-US') + ' sq ft' + (T0.hasFloors ? (S.type === 'add' ? (S.floors === 2 ? ', second floor' : ', side wing') : ', ' + (S.floors === 1 ? 'one floor' : 'two floors')) : '') + (T0.hasBeds ? ', ' + S.beds + ' bedrooms' : '') + ', ' + FIN[S.fin].toLowerCase() + ' finishes' + (ex.length ? ', ' + ex.join(', ') : '');
    S.line = line + '. Ballpark ' + fmt(c.lo) + ' to ' + fmt(c.hi) + ', about ' + c.mo + ' months.';
    out.sum.textContent = line;
  }
  root.querySelectorAll('#pl-type button').forEach(function (b) {
    b.addEventListener('click', function () {
      S.type = b.dataset.t; var T0 = TYPES[S.type]; S.size = T0.def; S.floors = S.type === 'home' ? 2 : 1; controls(); update();
    });
  });
  $('#pl-size').addEventListener('input', function (e) { S.size = +e.target.value; $('#pl-size-out').textContent = S.size.toLocaleString('en-US') + ' ' + TYPES[S.type].unit; update(); });
  root.querySelectorAll('#pl-floors button').forEach(function (b, i) { b.addEventListener('click', function () { S.floors = i + 1; controls(); update(); }); });
  root.querySelectorAll('#pl-fin button').forEach(function (b, i) { b.addEventListener('click', function () { S.fin = i; controls(); update(); }); });
  $('#pl-beds-minus').addEventListener('click', function () { S.beds = Math.max(2, S.beds - 1); controls(); update(); });
  $('#pl-beds-plus').addEventListener('click', function () { S.beds = Math.min(6, S.beds + 1); controls(); update(); });
  $('#pl-send').addEventListener('click', function (e) {
    var f = document.getElementById('bf'); if (!f) return;
    var map = {home: 'New home', add: 'Addition', kit: 'Kitchen or bath', porch: 'Outdoor'};
    var rad = f.querySelector('input[name=type][value="' + map[S.type] + '"]'); if (rad) rad.checked = true;
    var ta = f.querySelector('textarea'); if (!ta.dataset.dirty) ta.value = 'My plan from the planner: ' + S.line + '\n\n';
  });
  controls(); update();
})();
