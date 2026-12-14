/* AutoHouse redesign: shared page behaviour (menu, hero drift, FAQ deep links). The home page's drive is drive.js. */
(function () {
  'use strict';
  // Phone/tablet menu.
  var toggle = document.querySelector('.menu-toggle'), nav = document.getElementById('site-nav');
  if (toggle && nav) {
    var setOpen = function (open) { nav.classList.toggle('open', open); toggle.setAttribute('aria-expanded', String(open)); };
    toggle.addEventListener('click', function () { setOpen(toggle.getAttribute('aria-expanded') !== 'true'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); toggle.focus(); } });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
  }
  // The painted valley in the hero drifts slower than the page (a little parallax). Off with reduced motion.
  var art = document.querySelector('.hero-art'), reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (art && !reduce.matches) {
    var ticking = false;
    var drift = function () { ticking = false; var y = Math.min(window.scrollY, 700); art.style.transform = 'translate3d(0,' + (y * 0.28).toFixed(1) + 'px,0)'; };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(drift); } }, { passive: true });
  }
  // Open the FAQ question a link points to, e.g. faq.php#i-lost-the-key-to-my-wheel-locks-now-what
  if (location.hash) {
    var d = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (d && d.tagName === 'DETAILS') { d.open = true; d.scrollIntoView(); }
  }
})();
