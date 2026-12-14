<?php
/*
 * autohousenwa.com/concept — the redesigned home page (2026-12-13): a drive through the Ozarks to the shop.
 * Six road signs carry the homepage (services, the Volvo specialist, the numbers, how we work, the customer
 * experience billboard, and the address). The signs are real HTML (readable without JavaScript and to search
 * engines); assets/drive.js paints the valley, drives between them, and runs AutoHouse Radio on the dash.
 * Title and LocalBusiness JSON-LD carried over from the live index.php.
 */
include __DIR__ . '/includes/site.php';
include __DIR__ . '/includes/services-data.php';
$page_title = 'AutoHouse Automotive Repair & Diagnostics - Fayetteville, AR';
$page_desc = 'Volvo specialist and full-service auto repair in Fayetteville, AR, founded in 2013 by a two-time Volvo Vista Challenge champion. Diagnostics-first; European and all makes. Schedule online.';
$page_path = '/';
$page_class = 'drive';
$with_schema = true;
$head_extra = '<link rel="preload" href="' . $base . '/assets/cockpit.webp" as="image" fetchpriority="high">'
    . '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=VT323&display=swap">';
include __DIR__ . '/includes/layout-head.php';
$current_page = 'home';
include __DIR__ . '/includes/header.php';

// The radio's songs (the owner's pick, in his order). Titles and lengths from /music/songs.json; the timed lyric
// lines (captions) from assets/radio/captions.json, which tools/build-captions.py writes.
$radio_slugs = ['check-engine', 'fresh-oil', 'lord-deliver-me-from-the-pothole', 'cabin-air-filter', 'volvo-people', 'squeal', 'auto-start-stop'];
$all_songs = json_decode(file_get_contents(__DIR__ . '/../music/songs.json'), true) ?: [];
$captions = json_decode(file_get_contents(__DIR__ . '/assets/radio/captions.json'), true) ?: ['lead' => 0, 'songs' => []];
$radio = [];
foreach ($radio_slugs as $slug) {
    foreach ($all_songs as $song) {
        if ($song['slug'] === $slug) {
            $radio[] = ['slug' => $slug, 'title' => $song['title'], 'dur' => $song['dur'], 'lines' => $captions['songs'][$slug] ?? []];
        }
    }
}
// Line icons for the service tiles on the first sign.
$icons = [
    'oil' => '<path d="M6 20h22l10-6 4 3-12 13H10a4 4 0 0 1-4-4z"/><path d="M14 20v-5h8v5"/><path d="M42 26c0 3-2 5-2 5s-2-2-2-5c0-2 2-4 2-4s2 2 2 4z"/>',
    'brakes' => '<circle cx="24" cy="24" r="16"/><circle cx="24" cy="24" r="5"/><path d="M9 14a18 18 0 0 1 10-7"/><path d="M33 9l5 6-6 5"/>',
    'diag' => '<rect x="6" y="9" width="36" height="24" rx="3"/><path d="M11 25l6-7 5 5 6-9 6 6"/><path d="M18 41h12M24 33v8"/>',
    'tire' => '<circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="7"/><path d="M24 7v6M24 35v6M7 24h6M35 24h6M12 12l4 4M32 32l4 4M36 12l-4 4M12 36l4-4"/>',
    'battery' => '<rect x="6" y="14" width="36" height="24" rx="3"/><path d="M13 14v-4h6v4M29 14v-4h6v4"/><path d="M13 26h8M30 22v8M26 26h8"/>',
    'ac' => '<path d="M24 5v38M7.5 14.5l33 19M7.5 33.5l33-19"/><path d="M19 8l5 4 5-4M19 40l5-4 5 4"/>',
    'inspect' => '<rect x="10" y="6" width="24" height="34" rx="2"/><path d="M15 15h14M15 22h9"/><circle cx="32" cy="32" r="7"/><path d="M37 37l5 5"/>',
    'schedule' => '<rect x="6" y="9" width="36" height="32" rx="3"/><path d="M6 18h36M15 5v8M33 5v8"/><path d="M17 29l5 5 9-10"/>',
];
function tile_svg($d) { return '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' . $d . '</svg>'; }
$drive = ['base' => $base, 'services' => $services, 'radio' => $radio, 'lead' => $captions['lead']];
?>
<div id="scene" aria-hidden="true"><canvas id="sky"></canvas><canvas id="ground"></canvas><canvas id="world"></canvas><div class="atmosphere"></div></div>

<main id="main" aria-label="A drive through the Ozarks to AutoHouse, in six roadside stops">
  <div id="signs">

    <section class="road-sign sign-blue" data-index="0" data-name="Services" aria-labelledby="s0">
      <div class="sign-face">
        <div class="sign-meta"><span>Next exit <span class="sep">·</span> Fayetteville</span><span class="number">01</span></div>
        <div class="sign-heading"><h1 id="s0">AutoHouse Automotive: everything your car needs</h1></div>
        <div class="svc-grid">
<?php foreach ($services as $id => $s): ?>
          <a class="svc" href="<?= $base ?>/service_details.php?id=<?= $id ?>" data-svc="<?= $id ?>"><?= tile_svg($icons[$s['icon']]) ?><span><?= h($s['tile']) ?></span></a>
<?php endforeach; ?>
          <a class="svc" href="#" onclick="showScheduler(); return false;"><?= tile_svg($icons['schedule']) ?><span>Schedule</span></a>
        </div>
        <div class="sign-bottom"><span>Diagnostics-first <span class="sep">·</span> Volvo specialist <span class="sep">·</span> All makes</span></div>
      </div>
      <div class="posts" aria-hidden="true"><i></i><i></i></div>
    </section>

    <section class="road-sign" data-index="1" data-name="Volvo specialist" aria-labelledby="s1">
      <div class="sign-face">
        <div class="sign-meta"><span>Stop 02 <span class="sep">·</span> Volvo specialist</span><span class="number">02</span></div>
        <div class="sign-heading"><h2 id="s1">Founded by a two-time Volvo Vista champion</h2></div>
        <p>A two-time winner of Volvo’s global technician competition, ranked in the top 1% of factory-trained Volvo technicians worldwide. A third of our work is Volvo, and we service all makes.</p>
        <div class="sign-bottom"><span>XC90 <span class="sep">·</span> XC60 <span class="sep">·</span> S60 <span class="sep">·</span> XC40 <span class="sep">·</span> V70 <span class="sep">·</span> V90 CC</span></div>
      </div>
      <div class="posts" aria-hidden="true"><i></i><i></i></div>
    </section>

    <section class="road-sign" data-index="2" data-name="By the numbers" aria-labelledby="s2">
      <div class="sign-face">
        <div class="sign-meta"><span>Stop 03 <span class="sep">·</span> By the numbers</span><span class="number">03</span></div>
        <div class="sign-heading"><h2 id="s2">1,388 repair orders in 2025</h2></div>
        <p>A 4.9 average across 150+ reviews on Google, CARFAX, Yelp and Angi, and 38% of our customers came back more than once.</p>
        <div class="sign-bottom"><span>Serving Northwest Arkansas since 2013</span></div>
      </div>
      <div class="posts" aria-hidden="true"><i></i><i></i></div>
    </section>

    <section class="road-sign" data-index="3" data-name="How we work" aria-labelledby="s3">
      <div class="sign-face">
        <div class="sign-meta"><span>Stop 04 <span class="sep">·</span> How we work</span><span class="number">04</span></div>
        <div class="sign-heading"><h2 id="s3">Diagnose first. Explain clearly.</h2></div>
        <p>We test, measure and verify before recommending work, and you get a clear explanation of what we found, why it matters and what your options are. No pressure into unnecessary repairs.</p>
        <div class="sign-bottom"><span>Evidence, not assumptions</span></div>
      </div>
      <div class="posts" aria-hidden="true"><i></i><i></i></div>
    </section>

    <section class="road-sign billboard" data-index="4" data-name="Your car, in the loop" aria-labelledby="s4">
      <div class="sign-face bb-face">
        <div class="bb-lights" aria-hidden="true"><i></i><i></i><i></i></div>
        <p class="bb-kicker">Your car, in the loop</p>
        <h2 id="s4">Clear answers, right on your phone</h2>
        <ul class="bb-list">
<?php foreach ($roe_features as $i => $f): ?>
          <li class="bb-item<?= $i === 0 ? ' current' : '' ?>"><strong><?= h($f['t']) ?></strong><span><?= h($f['d']) ?></span></li>
<?php endforeach; ?>
        </ul>
        <div class="bb-foot">
          <div class="bb-ctrls"><button class="bb-prev" type="button" aria-label="Previous">‹</button><button class="bb-pause" type="button" aria-pressed="false" aria-label="Pause turning">❚❚</button><button class="bb-next" type="button" aria-label="Next">›</button></div>
          <a class="bb-roe" href="<?= $roe_url ?>" rel="noopener">Our people, powered by <img src="<?= $base ?>/assets/roe-mark.svg" width="62" height="24" alt="RO Engine"></a>
        </div>
      </div>
      <div class="posts bb-posts" aria-hidden="true"><i></i><i></i><i></i></div>
    </section>

    <section class="road-sign sign-blue" data-index="5" data-name="Find us" aria-labelledby="s5">
      <div class="sign-face">
        <div class="sign-meta"><span>Stop 06 <span class="sep">·</span> Find us</span><span class="number">06</span></div>
        <div class="sign-heading with-logo"><img class="sign-logo" src="<?= $base ?>/assets/autohouse-logo.webp" width="400" height="400" alt="AutoHouse Automotive"><h2 id="s5">Your next stop</h2></div>
        <p class="sign-address">432 N Main Ave<br>Fayetteville, AR 72701</p>
        <div class="sign-actions">
          <a class="sign-action" href="#" onclick="showScheduler(); return false;">Schedule Online</a>
          <a class="sign-action ghost" href="<?= $quote_url ?>" data-roengine-quote>Request a Quote</a>
        </div>
        <a class="sign-phone" href="<?= $tel ?>"><?= $phone ?></a>
        <div class="sign-bottom"><span>Mon–Fri 8–6 <span class="sep">·</span> Calls answered 24/7 for scheduling</span></div>
      </div>
      <div class="posts" aria-hidden="true"><i></i><i></i></div>
    </section>

  </div>
  <p class="sr-only">A two-lane highway through the Ozark hills of Northwest Arkansas: farmhouses, a red barn with cows, a small store called Dollar Generally, a green steel truss bridge over the White River, a hot-air balloon, and AutoHouse’s shop at the end of the road. A raccoon waves from the shoulder.</p>
</main>

<div class="route-menu"><div class="route-label">The drive <span id="count">01 / 06</span></div><nav aria-label="Roadside stops" id="stops"></nav></div>
<canvas id="cockpit" aria-hidden="true"></canvas>
<canvas id="gauges" aria-hidden="true"></canvas>
<div class="cluster-cc" id="cluster-cc" aria-hidden="true"><div class="cl-text"></div></div>
<div class="dash-info" aria-hidden="true"><div class="gear">D</div><div class="speed"><span id="speed">0</span><small>MPH</small></div></div>

<div class="head-unit" id="head-unit" role="group" aria-label="AutoHouse Radio, on the dash screen">
  <div class="hu-strip hu-left"><button type="button" id="hu-prev" class="hu-key hu-side" aria-label="Previous song"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5.5h2.4v13H6zM19 5.5v13L9.6 12z" fill="currentColor"/></svg></button><button type="button" id="hu-play" class="hu-key hu-play" aria-label="Play AutoHouse Radio"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg></button><button type="button" id="hu-next" class="hu-key hu-side" aria-label="Next song"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.6 5.5H18v13h-2.4zM5 5.5v13L14.4 12z" fill="currentColor"/></svg></button></div>
  <div class="hu-screen">
    <button type="button" class="hu-open" id="hu-screen" aria-haspopup="dialog" aria-label="AutoHouse Radio: choose a song">
      <span class="hu-row" aria-hidden="true"><span class="hu-band">AH-FM <b>100.9</b></span><span class="hu-eq"><i></i><i></i><i></i><i></i><i></i></span><span id="hu-status">PRESS PLAY</span></span>
      <span class="hu-title" id="hu-title">AUTOHOUSE RADIO</span>
      <span class="hu-bar" aria-hidden="true"><i id="hu-prog"></i></span>
    </button>
    <button type="button" class="hu-cc" id="hu-cc" aria-pressed="true" aria-label="Lyrics captions">CC</button>
  </div>
  <div class="hu-strip hu-right"><button type="button" class="hu-key hu-list" id="hu-list" aria-haspopup="dialog" aria-label="Song list"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 7h14M5 12h14M5 17h9"/></svg></button></div>
</div>

<div class="drive-bar">
  <span class="scroll-hint"><span class="mouse" aria-hidden="true"></span><span>Scroll, swipe or use the arrows to drive</span></span>
  <span class="drive-ctrls"><button id="prev" type="button" aria-label="Previous stop">←</button><button id="next" type="button" aria-label="Next stop">→</button></span>
  <button id="motion" type="button" aria-pressed="false">Reduce motion</button>
</div>
<p class="sr-only" id="announcement" aria-live="polite"></p>

<div class="fly-backdrop" id="fly-backdrop" hidden></div>
<aside class="flyout" id="flyout" role="dialog" aria-modal="true" aria-labelledby="fly-title" hidden>
  <button class="fly-close" id="fly-close" type="button" aria-label="Close">×</button>
  <div class="fly-scroll"><img class="fly-photo" id="fly-photo" alt="" width="800" height="800">
    <div class="fly-body"><div class="fly-kicker">AutoHouse service</div><h2 id="fly-title"></h2><p id="fly-intro"></p>
      <h3>What’s included</h3><ul id="fly-list"></ul>
      <dl class="service-facts"><div><dt>Typical range</dt><dd id="fly-price"></dd></div><div><dt>Estimated time</dt><dd id="fly-time"></dd></div></dl></div></div>
  <div class="fly-actions"><button class="btn btn-gold" id="fly-book" type="button">Schedule Online</button>
    <div class="fly-row"><a href="<?= $quote_url ?>" data-roengine-quote>Request a Quote</a><a id="fly-more" href="<?= $base ?>/services.php">Full details</a><a href="<?= $tel ?>">Call <?= $phone ?></a></div></div>
</aside>

<audio id="radio-audio" preload="none"></audio>
<div class="radio-cc" id="radio-cc" aria-hidden="true"></div>
<div class="book-backdrop" id="radio-backdrop" hidden></div>
<div class="radio-modal" id="radio" role="dialog" aria-modal="true" aria-labelledby="radio-heading" hidden>
  <button class="rm-close" id="radio-close" type="button" aria-label="Close">×</button>
  <div class="rm-scroll">
    <div class="rm-kicker">On the dash · AH-FM 100.9</div>
    <h2 id="radio-heading">AutoHouse Radio</h2>
    <p class="rm-sub">Songs from the shop. Keep driving; the music keeps playing.</p>
    <ul class="rm-list" id="radio-list"></ul>
    <div class="rm-now">
      <div class="rm-title" id="radio-now"><small>Ready</small>Pick a song</div>
      <input class="rm-seek" id="radio-seek" type="range" min="0" max="100" step="0.1" value="0" aria-label="Seek">
      <div class="rm-times"><span id="radio-cur">0:00</span><span id="radio-dur">0:00</span></div>
      <label class="rm-cc"><input type="checkbox" id="radio-captions" checked> Show the lyrics as captions</label>
      <div class="rm-ctrls"><button class="rm-btn" id="radio-prev" type="button" aria-label="Previous song"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="currentColor"><path d="M6 5h2v14H6zM20 5v14L9 12z"/></svg></button><button class="rm-btn play" id="radio-play" type="button" aria-label="Play AutoHouse Radio">▶</button><button class="rm-btn" id="radio-next" type="button" aria-label="Next song"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="currentColor"><path d="M16 5h2v14h-2zM4 5v14l11-7z"/></svg></button></div>
    </div>
    <p class="rm-more"><a href="<?= $base ?>/music/">All 46 songs, with lyrics and videos →</a></p>
  </div>
</div>

<script>window.DRIVE = <?= json_encode($drive, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG) ?>;</script>
<script src="<?= $base ?>/assets/drive.js?v=1" defer></script>
<?php include __DIR__ . '/includes/footer.php'; ?>
