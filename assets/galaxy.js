/* ARPHY neural-network background + five-link dock */
(function () {
  var c = document.getElementById('galaxy'), x = c && c.getContext('2d');
  if (!x) return;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, W, H, N = [], L = [];
  var col = function (u) { return u < .45 ? '0,200,255' : u < .62 ? '160,90,255' : '255,40,200'; };
  var seed = 7, r = function () { return (seed = seed * 16807 % 2147483647) / 2147483647; };
  for (var i = 0; i < 90; i++) { var u = r(); N.push({ u: .17 + u * .8, v: .12 + r() * .65, c: col(u), s: i < 14 ? 5 + r() * 6 : 1 + r() * 2, p: r() * 6.3 }); }
  N.forEach(function (a, i) {
    N.map(function (b, j) { return [Math.hypot(a.u - b.u, a.v - b.v), j]; }).sort(function (p, q) { return p[0] - q[0]; })
      .slice(1, a.s > 4 ? 8 : 3).forEach(function (d) { L.push([i, d[1]]); });
  });
  function size() { var d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); if (still) draw(0); }
  function draw(t) {
    x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
    var P = N.map(function (n) { return [n.u * W + Math.sin(t / 2400 + n.p) * 6, n.v * H + Math.cos(t / 2900 + n.p) * 6]; });
    x.lineWidth = .8; x.setLineDash([3, 4]); x.lineDashOffset = -t / 90;
    L.forEach(function (l) { x.strokeStyle = 'rgba(' + N[l[0]].c + ',.3)'; x.beginPath(); x.moveTo(P[l[0]][0], P[l[0]][1]); x.lineTo(P[l[1]][0], P[l[1]][1]); x.stroke(); });
    x.beginPath(); x.strokeStyle = 'rgba(0,200,255,.35)'; x.moveTo(W * .17, H * .92); x.lineTo(W * .95, H * .92); x.stroke();
    x.setLineDash([]);
    N.forEach(function (n, i) {
      x.shadowColor = x.fillStyle = 'rgb(' + n.c + ')'; x.shadowBlur = n.s * 3;
      x.beginPath(); x.arc(P[i][0], P[i][1], n.s * (W < 700 ? .6 : 1), 0, 6.3); x.fill();
    });
    x.shadowBlur = 0;
    x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(0, 0, W, H);
  }
  function loop(t) { if (!document.hidden) draw(t); requestAnimationFrame(loop); }
  addEventListener('resize', size); size();
  if (!still) requestAnimationFrame(loop);

  var dock = document.createElement('nav');
  dock.setAttribute('aria-label', 'ARPHY links');
  dock.style.cssText = 'position:fixed;z-index:20;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom,0px));display:flex;gap:8px';
  [['GitHub', 'https://github.com/alirezasyazdi941-hash', '🐙', '#00c8ff'],
   ['Email', 'mailto:Alireza_Yazdi@nononick.ir', '✉️', '#ff28c8'],
   ['Console', '#phone', '📱', '#00c8ff'],
   ['Tools', 'space/index.html', '🛠️', '#ff28c8'],
   ['ARPHY', 'https://alirezasyazdi941-hash.github.io/ARPHY_Alireza_Pour_Hosein_Yazdi/', '🤖', '#00c8ff']].forEach(function (l) {
    var a = document.createElement('a');
    a.href = l[1]; a.title = l[0]; a.setAttribute('aria-label', l[0]); a.textContent = l[2];
    a.style.cssText = 'width:42px;height:42px;display:grid;place-items:center;border-radius:12px;background:#000c;text-decoration:none;font-size:20px;border:1px solid ' + l[3] + ';box-shadow:0 0 10px ' + l[3];
    dock.appendChild(a);
  });
  document.body.appendChild(dock);
  window.__galaxyReady = true;
})();
