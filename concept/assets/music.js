// /concept/music: the lyric-video player. Plays straight through; #slug deep links; the lyrics follow the song.
(function () {
  'use strict';
  const M = window.MUSIC || {}, songs = M.songs || [], times = M.times || {}, LEAD = +M.lead || 0, V = M.video || '/music/v/';
  const vid = document.getElementById('vid'), items = [...document.querySelectorAll('#tracks li')], box = document.getElementById('lyrics-body');
  const follow = document.getElementById('follow');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cur = 0, lines = [], at = -1, timer = null;

  function renderLyrics(s) {
    box.replaceChildren();
    for (const sec of s.lyrics) {
      const d = document.createElement('div'), b = document.createElement('b');
      d.className = 'sec'; b.textContent = sec.name; d.append(b);
      for (const ln of sec.lines) { const sp = document.createElement('span'); sp.className = 'ln'; sp.textContent = ln; d.append(sp); }
      box.append(d);
    }
    if (!s.lyrics.length) { const p = document.createElement('p'); p.className = 'ln-none'; p.textContent = 'An instrumental: no words, just the shop.'; box.append(p); }
    lines = [...box.querySelectorAll('.ln')]; at = -1; box.scrollTop = 0;
  }

  function show(i, play) {
    const s = songs[i]; if (!s) return;
    cur = i;
    if (vid.getAttribute('src') !== V + s.slug + '.mp4') { vid.poster = V + s.slug + '.jpg'; vid.src = V + s.slug + '.mp4'; }
    document.getElementById('np-title').textContent = s.title;
    document.getElementById('np-sub').textContent = s.sub;
    const n = songs[i + 1];
    document.getElementById('np-next').textContent = n ? 'Next: ' + n.title : '';
    renderLyrics(s);
    items.forEach((li, k) => li.classList.toggle('on', k === i));
    if (play) vid.play().catch(() => {});
    if (history.replaceState) history.replaceState(null, '', '#' + s.slug);
  }

  // Follow along: light the line being sung (the timings the video itself was drawn from) and keep it in view
  // inside the lyrics box. The page itself never scrolls.
  function tick() {
    const t = times[songs[cur] && songs[cur].slug];
    if (!t || !lines.length) return;
    const now = vid.currentTime - LEAD;
    let k = -1;
    for (let j = 0; j < t.length; j++) { if (now >= t[j][0] - 0.05) k = j; else break; }
    const live = k >= 0 && now < t[k][1] + 0.35;
    if (k === at && box.dataset.live === String(live)) return;
    at = k; box.dataset.live = String(live);
    lines.forEach((el, j) => { el.classList.toggle('now', live && j === k); el.classList.toggle('past', j < k || (j === k && !live)); });
    if (follow.checked && k >= 0 && lines[k]) {
      const top = lines[k].offsetTop - box.clientHeight / 3;   // the box is position:relative, so offsetTop is within it
      box.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' });
    }
  }
  vid.addEventListener('play', () => { clearInterval(timer); timer = setInterval(tick, 150); tick(); });
  vid.addEventListener('pause', () => { clearInterval(timer); timer = null; tick(); });
  vid.addEventListener('seeked', tick);
  vid.addEventListener('ended', () => { if (cur + 1 < songs.length) show(cur + 1, true); });

  document.getElementById('tracks').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) show(+b.dataset.i, true);
  });

  const start = songs.findIndex(s => '#' + s.slug === location.hash);
  show(start < 0 ? 0 : start, false);
  if (start < 0 && history.replaceState) history.replaceState(null, '', location.pathname);
  if (start >= 0 && items[start]) { const ol = document.getElementById('tracks'); ol.scrollTop = items[start].offsetTop - ol.offsetTop - 60; }
})();
