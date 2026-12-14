<?php
/*
 * The painted Ozarks banner at the top of each content page (Gemini illustration, 2026-12-13; the same valley as the
 * home page's drive: river, truss bridge, farmhouse, barn, the dollar store and the shop). Set $hero_kicker,
 * $hero_title, $hero_lede and optionally $hero_ctas = true (Schedule Online + Request a Quote + call).
 * The picture drifts a little slower than the page (site.js); none of that with reduced motion.
 */
$hero_ctas = $hero_ctas ?? false;
$hero_lede = $hero_lede ?? '';
?>
<section class="hero" aria-labelledby="hero-title">
  <div class="hero-art" aria-hidden="true">
    <picture>
      <source media="(max-width: 700px)" srcset="<?= $base ?>/assets/panorama-900.webp" width="900" height="382">
      <img src="<?= $base ?>/assets/panorama-1600.webp" width="1600" height="679" alt="" fetchpriority="high" decoding="async">
    </picture>
  </div>
  <div class="hero-inner">
    <p class="hero-kicker"><span><?= h($hero_kicker) ?></span></p>
    <h1 id="hero-title"><?= $hero_title ?></h1>
<?php if ($hero_lede): ?>
    <p class="hero-lede"><?= $hero_lede ?></p>
<?php endif; ?>
<?php if ($hero_ctas): ?>
    <div class="cta-row">
      <a class="btn btn-gold" href="#" onclick="showScheduler(); return false;">Schedule Online</a>
      <a class="btn btn-light" href="<?= $quote_url ?>" data-roengine-quote>Request a Quote</a>
      <a class="btn btn-ghost" href="<?= $tel ?>">Call <?= $phone ?></a>
    </div>
<?php endif; ?>
  </div>
</section>
