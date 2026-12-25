/* Neon research network: blue-to-pink nodes and links on a 2D canvas (no dependencies). */
(function () {
  'use strict';
  var canvas = document.getElementById('galaxy');
  var ctx = canvas && canvas.getContext('2d');
  if (!ctx) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 0, H = 0, nodes = [], LINK = 130, raf = 0, last = 0;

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
    nodes.forEach(function (n) {
      if (n.hub) { ctx.fillStyle = color(n.x, .14); ctx.beginPath(); ctx.arc(n.x, n.y, n.r * 3.4, 0, 7); ctx.fill(); }
      ctx.fillStyle = color(n.x, n.hub ? .95 : .7); ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, 7); ctx.fill();
    });
  }
  function frame(now) {
    var dt = Math.min((now - last) / 1000, .05); last = now;
    nodes.forEach(function (n) {
      n.x += n.vx * dt; n.y += n.vy * dt;
      if (n.x < 0 || n.x > W) n.vx *= -1;
      if (n.y < 0 || n.y > H) n.vy *= -1;
    });
    draw(now / 1000);
    raf = requestAnimationFrame(frame);
  }
  function start() { cancelAnimationFrame(raf); if (!reduce && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  addEventListener('resize', resize);
  document.addEventListener('visibilitychange', start);
  resize(); start();
  window.__galaxyReady = true;
})();
