<?php
include __DIR__ . '/includes/site.php';
include __DIR__ . '/includes/services-data.php';
$page_title = 'AutoHouse Automotive Repair & Diagnostics - Fayetteville, AR';
$page_desc = 'Manufacturer-spec oil service, brakes, advanced engine diagnostics, tires, batteries, A/C and pre-purchase inspections in Fayetteville, AR. Volvo specialist; all makes.';
$page_path = '/services.php';
include __DIR__ . '/includes/layout-head.php';
$current_page = 'services';
include __DIR__ . '/includes/header.php';
$hero_kicker = 'Next exit · Services';
$hero_title = 'Professional Automotive Services';
$hero_lede = 'We focus on accurate diagnostics, clear communication, and repairs based on testing — not guesswork. Our services are designed for modern vehicles where precision matters.';
$hero_ctas = true;
?>
<main id="main">
<?php include __DIR__ . '/includes/hero.php'; ?>
<div class="wrap">
  <ul class="service-grid">
<?php foreach ($services as $id => $s): ?>
    <li class="card service-card">
      <img src="<?= $base ?>/assets/services/<?= $s['image'] ?>.webp" width="800" height="800" alt="" loading="lazy" decoding="async">
      <div class="service-body">
        <h2><?= h($s['name']) ?></h2>
        <p><?= h($s['short']) ?></p>
        <dl class="service-facts">
          <div><dt>Typical range</dt><dd><?= h($s['price']) ?></dd></div>
          <div><dt>Estimated time</dt><dd><?= h($s['time']) ?></dd></div>
        </dl>
        <a class="btn btn-navy" href="<?= $base ?>/service_details.php?id=<?= $id ?>">See What’s Included</a>
      </div>
    </li>
<?php endforeach; ?>
  </ul>
  <p class="fine">Typical ranges give you a rough idea of cost so there are no surprises at pickup. They are not a quote: every car is diagnosed first, and you approve the work before it begins.</p>
<?php include __DIR__ . '/includes/roe-card.php'; ?>
</div>
</main>
<?php include __DIR__ . '/includes/footer.php'; ?>
