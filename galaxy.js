/* Neon research network: blue-to-pink nodes and links on a 2D canvas (no dependencies). */
(function () {
  'use strict';
  var canvas = document.getElementById('galaxy');
  var ctx = canvas && canvas.getContext('2d');
  if (!ctx) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 0, H = 0, nodes = [], LINK = 130, raf = 0, last = 0;
  var P = { x: -999, y: -999, wave: 0, wx: 0, wy: 0 }; /* انگشت کاربر و موج ضربه */

  function color(x, a) {
    var t = Math.max(0, Math.min(1, x / W));
    return 'rgba(' + Math.round(30 + 225 * t) + ',' + Math.round(170 - 125 * t) + ',' + Math.round(255 - 50 * t) + ',' + a + ')';
  }
  function build() {
    var n = Math.max(40, Math.min(110, Math.round(W * H / 11000)));
    nodes = [];
    for (var i = 0; i < n; i++) {
      var hub = i % 11 === 0;
      nodes.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * 9, vy: (Math.random() - .5) * 9, r: hub ? 3.6 : 1 + Math.random() * 1.2, hub: hub, p: Math.random() });
    }
  }
  function resize() {
    var w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    var rebuild = w !== W || Math.abs(h - H) > 160; /* ignore the mobile address bar */
    W = w; if (rebuild) H = h;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (rebuild) build();
    draw(0);
  }
  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < nodes.length; i++) {
      var a = nodes[i];
      for (var j = i + 1; j < nodes.length; j++) {
        var b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, max = a.hub || b.hub ? LINK * 1.5 : LINK, d = Math.sqrt(dx * dx + dy * dy);
        if (d > max) continue;
        ctx.strokeStyle = color((a.x + b.x) / 2, (1 - d / max) * .48);
        ctx.lineWidth = .8;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        if (!reduce && a.hub) { /* a signal travelling from each hub */
          var k = (t * .25 + a.p + j * .13) % 1;
          if (j % 4 === 0) { ctx.fillStyle = color(a.x, .8); ctx.fillRect(a.x - dx * k - 1, a.y - dy * k - 1, 2, 2); }
        }
      }
    }
    nodes.forEach(function (n) { /* نخ‌های نور از انگشت به گره‌ها */
      var d = Math.hypot(n.x - P.x, n.y - P.y);
      if (d < 170) { ctx.strokeStyle = 'rgba(255,205,130,' + (1 - d / 170) * .8 + ')'; ctx.beginPath(); ctx.moveTo(P.x, P.y); ctx.lineTo(n.x, n.y); ctx.stroke(); }
    });
    if (P.wave > 0) { ctx.strokeStyle = 'rgba(160,180,255,' + P.wave + ')'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(P.wx, P.wy, (1 - P.wave) * 260, 0, 7); ctx.stroke(); }
    nodes.forEach(function (n) {
      if (n.hub) { ctx.fillStyle = color(n.x, .14); ctx.beginPath(); ctx.arc(n.x, n.y, n.r * 3.4, 0, 7); ctx.fill(); }
      ctx.fillStyle = color(n.x, n.hub ? .95 : .7); ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, 7); ctx.fill();
    });
  }
  function frame(now) {
    var dt = Math.min((now - last) / 1000, .05); last = now;
    nodes.forEach(function (n) {
      n.x += n.vx * dt; n.y += n.vy * dt;
      var dx = n.x - P.wx, dy = n.y - P.wy, d = Math.hypot(dx, dy) || 1;
      if (P.wave > 0 && Math.abs(d - (1 - P.wave) * 260) < 24) { n.x += dx / d * 4; n.y += dy / d * 4; }
      n.x = Math.max(0, Math.min(W, n.x)); n.y = Math.max(0, Math.min(H, n.y));
      if (n.x < 0 || n.x > W) n.vx *= -1;
      if (n.y < 0 || n.y > H) n.vy *= -1;
    });
    P.wave = Math.max(0, P.wave - dt * 1.3);
    draw(now / 1000);
    raf = requestAnimationFrame(frame);
  }
  function start() { cancelAnimationFrame(raf); if (!reduce && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  addEventListener('resize', resize);
  addEventListener('pointermove', function (e) { P.x = e.clientX; P.y = e.clientY; }, { passive: true });
  addEventListener('pointerdown', function (e) { P.x = P.wx = e.clientX; P.y = P.wy = e.clientY; P.wave = 1; }, { passive: true });
  addEventListener('pointerup', function () { P.x = P.y = -999; }, { passive: true });
  document.addEventListener('visibilitychange', start);
  resize(); start();
  window.__galaxyReady = true;
})();
