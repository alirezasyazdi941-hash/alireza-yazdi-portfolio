/* نام سه‌بعدی: هر حرف را می‌شود گرفت، کشید و پرتاب کرد؛ رها که شود فنری برمی‌گردد. */
(function () {
  var h = document.getElementById('name'), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var letters = [], mo = new MutationObserver(build), ZWJ = '\u200d';
  var noNext = 'اآأإدذرزژو'; /* این حروف به حرف بعد نمی‌چسبند */

  function build() {
    mo.disconnect();
    var text = h.textContent.replace(/\u200d/g, '').trim(), fa = /[\u0600-\u06ff]/.test(text);
    var words = fa ? text.split(' ') : text.replace('Pour Hosein', 'Pour\u00a0Hosein').split(' ');
    h.textContent = ''; h.setAttribute('aria-label', text); h.classList.toggle('latin', !fa); letters = [];
    words.forEach(function (w) {
      var line = document.createElement('span'); line.className = 'word'; line.setAttribute('aria-hidden', 'true');
      Array.from(w).forEach(function (c, i, all) {
        var s = document.createElement('span'); s.className = 'ch';
        var before = fa && i && noNext.indexOf(all[i - 1]) < 0, after = fa && i < all.length - 1 && noNext.indexOf(c) < 0;
        s.textContent = (before ? ZWJ : '') + c + (after ? ZWJ : '');
        line.appendChild(s); grab(s);
      });
      h.appendChild(line); h.appendChild(document.createTextNode(' '));
    });
    mo.observe(h, { childList: true });
  }

  function grab(el) {
    var o = { el: el, x: 0, y: 0, vx: 0, vy: 0, held: false }, px, py;
    letters.push(o);
    el.addEventListener('pointerdown', function (e) {
      e.preventDefault(); o.held = true; px = e.clientX - o.x; py = e.clientY - o.y;
      el.setPointerCapture(e.pointerId); el.classList.add('held'); run();
    });
    el.addEventListener('pointermove', function (e) {
      if (!o.held) return;
      var x = e.clientX - px, y = e.clientY - py;
      o.vx = x - o.x; o.vy = y - o.y; o.x = x; o.y = y; run();
    });
    function drop() { o.held = false; el.classList.remove('held'); if (reduce) { o.x = o.y = o.vx = o.vy = 0; } run(); }
    el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop);
  }

  var raf = 0;
  function run() { if (!raf) raf = requestAnimationFrame(step); }
  function step() {
    raf = 0; var busy = false;
    letters.forEach(function (o) {
      if (!o.held) { o.vx = (o.vx - o.x * .09) * .84; o.vy = (o.vy - o.y * .09) * .84; o.x += o.vx; o.y += o.vy; }
      var moving = o.held || Math.abs(o.x) + Math.abs(o.y) + Math.abs(o.vx) + Math.abs(o.vy) > .3;
      if (!moving) o.x = o.y = o.vx = o.vy = 0;
      busy = busy || (moving && !o.held);
      var clamp = function (v) { return Math.max(-45, Math.min(45, v)); };
      o.el.style.transform = moving ? 'translate3d(' + o.x + 'px,' + o.y + 'px,' + (o.held ? 90 : 0) + 'px) rotateY(' + clamp(o.x * .35) + 'deg) rotateX(' + clamp(-o.y * .35) + 'deg) rotate(' + clamp(o.vx) * .5 + 'deg)' + (o.held ? ' scale(1.18)' : '') : '';
    });
    if (busy) run();
  }

  /* کل نام و نورافکن به سمت انگشت می‌چرخند */
  function look(e) {
    var x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5, r = document.documentElement.style;
    r.setProperty('--mx', e.clientX + 'px'); r.setProperty('--my', e.clientY + 'px');
    if (!reduce) { r.setProperty('--ry', (x * 22).toFixed(1) + 'deg'); r.setProperty('--rx', (-y * 16).toFixed(1) + 'deg'); }
  }
  addEventListener('pointermove', look, { passive: true });
  addEventListener('pointerdown', look, { passive: true });
  build();
})();
