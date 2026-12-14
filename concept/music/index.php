<?php
/*
 * /concept/music — the AutoHouse lyric videos in the new design (replaces the look of /music/index.php; same songs,
 * same behaviour: plays straight through, deep link to a song with #slug). The videos and posters are the live
 * /music/v/ files (not copied). Lyrics follow along with the song: the timings are the ones the videos were rendered
 * from (assets/radio/captions.json, written by tools/build-captions.py).
 */
include __DIR__ . '/../includes/site.php';
$songs = json_decode(file_get_contents(__DIR__ . '/../../music/songs.json'), true) ?: [];
$captions = json_decode(file_get_contents(__DIR__ . '/../assets/radio/captions.json'), true) ?: ['lead' => 0, 'songs' => []];
// Start and end of each lyric line, in the same order as the song's lyrics in songs.json (the text is already there).
$times = [];
foreach ($captions['songs'] as $slug => $lines) {
    $pairs = [];
    foreach ($lines as $ln) { $pairs[] = [$ln[0], $ln[1]]; }
    $times[$slug] = $pairs;
}
function mmss($s) { $s = (int) round($s); return intdiv($s, 60) . ':' . str_pad($s % 60, 2, '0', STR_PAD_LEFT); }
$first = $songs[0] ?? null;
$video = '/music/v/';
$page_title = 'Music from the Shop - AutoHouse Automotive, Fayetteville, AR';
$page_desc = 'Songs about brakes, batteries, timing belts and the people who fix them. The music from the AutoHouse lobby TV.';
$page_path = '/music/';
include __DIR__ . '/../includes/layout-head.php';
$current_page = 'music';
include __DIR__ . '/../includes/header.php';
$hero_kicker = 'Music from the shop';
$hero_title = 'Music from the Shop';
$hero_lede = 'Songs about squealing brakes, dead batteries, timing belts and the people who fix them. We wrote them at AutoHouse and an AI (Suno) sings them. They play on the lobby TV; now they play here too.';
?>
<main id="main">
<?php include __DIR__ . '/../includes/hero.php'; ?>
<div class="wrap music">
  <div class="music-grid">
    <section class="card player" aria-label="Now playing">
      <video id="vid" controls playsinline preload="none"<?php if ($first): ?> src="<?= $video . h($first['slug']) ?>.mp4" poster="<?= $video . h($first['slug']) ?>.jpg"<?php endif; ?>></video>
      <div class="now">
        <h2 id="np-title"><?= h($first['title'] ?? '') ?></h2>
        <span class="sub" id="np-sub"><?= h($first['sub'] ?? '') ?></span>
        <span class="next" id="np-next"></span>
      </div>
      <div class="lyrics-head">
        <h3>Lyrics</h3>
        <label class="follow"><input type="checkbox" id="follow" checked> Follow along</label>
      </div>
      <div class="lyrics" id="lyrics-body" tabindex="0" aria-label="Lyrics">
<?php if ($first): foreach ($first['lyrics'] as $sec): ?>
        <div class="sec"><b><?= h($sec['name']) ?></b><?php foreach ($sec['lines'] as $ln): ?><span class="ln"><?= h($ln) ?></span><?php endforeach; ?></div>
<?php endforeach; endif; ?>
      </div>
    </section>

    <aside class="card tracks-card" aria-label="All the songs">
      <h2 class="tracks-title">All <?= count($songs) ?> songs</h2>
      <ol class="tracks" id="tracks">
<?php foreach ($songs as $i => $s): ?>
        <li id="t-<?= h($s['slug']) ?>"<?= $i === 0 ? ' class="on"' : '' ?>><button type="button" data-i="<?= $i ?>"><span class="n"><?= $i + 1 ?></span><span class="t"><?= h($s['title']) ?><?php if ($s['sub']): ?> <small>(<?= h($s['sub']) ?>)</small><?php endif; ?></span><span class="d"><?= mmss($s['dur']) ?></span></button></li>
<?php endforeach; ?>
      </ol>
      <p class="aside-note">Plays straight through, one song into the next. Hear something on the list you need done? <a href="#" onclick="showScheduler(); return false;">Schedule online</a>.</p>
    </aside>
  </div>
</div>
</main>
<script>window.MUSIC = <?= json_encode(['songs' => $songs, 'times' => $times, 'lead' => $captions['lead'], 'video' => $video], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP) ?>;</script>
<script src="<?= $base ?>/assets/music.js?v=1" defer></script>
<?php include __DIR__ . '/../includes/footer.php'; ?>
