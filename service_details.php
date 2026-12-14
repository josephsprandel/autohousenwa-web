<?php
include __DIR__ . '/includes/site.php';
include __DIR__ . '/includes/services-data.php';
$id = isset($_GET['id']) ? (int) $_GET['id'] : 0;
$s = $services[$id] ?? null;
$page_title = 'AutoHouse Automotive Repair & Diagnostics - Fayetteville, AR';
$page_desc = $s ? $s['intro'] : '';
$page_path = '/service_details.php?id=' . $id;
include __DIR__ . '/includes/layout-head.php';
$current_page = 'services';
include __DIR__ . '/includes/header.php';
$hero_kicker = 'Services';
$hero_title = $s ? h($s['name']) : 'Service Details';
$hero_lede = '';
?>
<main id="main">
<?php include __DIR__ . '/includes/hero.php'; ?>
<div class="wrap">
<?php if ($s): ?>
  <article class="card detail-card">
    <div class="detail-text">
      <p class="detail-intro"><?= h($s['intro']) ?></p>
      <h2>What’s included</h2>
      <ul class="check-list">
<?php foreach ($s['list'] as $item): ?>
        <li><?= h($item) ?></li>
<?php endforeach; ?>
      </ul>
      <dl class="service-facts">
        <div><dt>Typical range</dt><dd><?= h($s['price']) ?></dd></div>
        <div><dt>Estimated time</dt><dd><?= h($s['time']) ?></dd></div>
      </dl>
      <div class="cta-row">
        <a class="btn btn-gold" href="#" onclick="showScheduler(); return false;">Schedule Online</a>
        <a class="btn btn-navy-outline" href="<?= $quote_url ?>" data-roengine-quote>Request a Quote</a>
        <a class="btn btn-navy-outline" href="<?= $base ?>/services.php">All services</a>
      </div>
    </div>
    <img class="detail-photo" src="<?= $base ?>/assets/services/<?= $s['image'] ?>.webp" width="800" height="800" alt="<?= h($s['name']) ?>">
  </article>
<?php else: ?>
  <div class="card prose">
    <p>Nothing selected. See <a href="<?= $base ?>/services.php">all our services</a>.</p>
  </div>
<?php endif; ?>
</div>
</main>
<?php include __DIR__ . '/includes/footer.php'; ?>
