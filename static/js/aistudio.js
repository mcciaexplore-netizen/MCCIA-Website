// AI Studio: count-up numbers when they scroll into view. Without JS (or with reduced motion) the final numbers are already in the HTML.
(function () {
  var els = [].slice.call(document.querySelectorAll('[data-count]'));
  if (!els.length || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var fmt = function (n) { return n.toLocaleString('en-IN'); };
  function run(el) {
    var end = +el.dataset.count, suf = el.dataset.suffix || '', t0 = null, dur = 1400;
    function step(t) {
      if (t0 === null) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(end * e)) + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var io = new IntersectionObserver(function (list) {
    list.forEach(function (x) { if (x.isIntersecting) { run(x.target); io.unobserve(x.target); } });
  }, { threshold: 0.4 });
  els.forEach(function (el) { el.textContent = '0' + (el.dataset.suffix || ''); io.observe(el); });
})();

// AI Studio: copy-email helper with toast, and staggered scroll reveal (both skip gracefully without JS / with reduced motion).
(function () {
  var toast = document.getElementById('ai-toast'), tmr;
  function say(msg) { if (!toast) return; toast.textContent = msg; toast.classList.add('show'); clearTimeout(tmr); tmr = setTimeout(function () { toast.classList.remove('show'); }, 2200); }
  [].forEach.call(document.querySelectorAll('[data-copy]'), function (b) {
    b.addEventListener('click', function () {
      var v = b.dataset.copy;
      var done = function () { say('Email copied: ' + v); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(done, function () { say(v); });
      else { var i = document.createElement('input'); i.value = v; document.body.appendChild(i); i.select(); try { document.execCommand('copy'); done(); } catch (e) { say(v); } i.remove(); }
    });
  });
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var items = [].slice.call(document.querySelectorAll('.ai-card, .ai-story, .ai-steps > *, .ai-stats li, .ai-ins > *'));
  var io = new IntersectionObserver(function (list) {
    list.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
  }, { threshold: 0.15 });
  items.forEach(function (el, i) { el.classList.add('ai-rv'); el.style.transitionDelay = ((i % 4) * 80) + 'ms'; io.observe(el); });
})();
