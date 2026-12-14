<?php
include __DIR__ . '/includes/site.php';
include __DIR__ . '/includes/faq-data.php';
function faq_slug($s) { return trim(preg_replace('/[^a-z0-9]+/', '-', strtolower($s)), '-'); }
$page_title = 'Odd Questions, Straight Answers - AutoHouse Automotive - Fayetteville, AR';
$page_desc = 'Plain answers to the odd questions drivers ask: lost Volvo wheel lock keys, noises after shutdown, start/stop, warning lights, and more.';
$page_path = '/faq.php';
$head_extra = '<script type="application/ld+json">' . json_encode($schema, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT) . '</script>';
include __DIR__ . '/includes/layout-head.php';
$current_page = 'faq';
include __DIR__ . '/includes/header.php';
$hero_kicker = 'FAQ';
$hero_title = 'Odd Questions, Straight Answers';
$hero_lede = 'The things people ask us at the counter, by text, and in the parking lot. If your car is doing something strange that isn’t on this list, ask us.';
?>
<main id="main">
<?php include __DIR__ . '/includes/hero.php'; ?>
<div class="wrap narrow">
<?php foreach ($faqs as $section => $items): ?>
  <section class="faq-section" aria-labelledby="<?= faq_slug($section) ?>">
    <h2 class="section-title" id="<?= faq_slug($section) ?>"><?= h($section) ?></h2>
<?php foreach ($items as $f): ?>
    <details class="faq" id="<?= faq_slug($f['q']) ?>">
      <summary><?= h($f['q']) ?></summary>
      <div class="faq-a prose"><?= $f['a'] ?></div>
    </details>
<?php endforeach; ?>
  </section>
<?php endforeach; ?>
  <p class="faq-more card">Something else odd going on? Call or text <a href="<?= $phone_link ?>"><?= $phone_display ?></a>.</p>
</div>
</main>
<?php include __DIR__ . '/includes/footer.php'; ?>
