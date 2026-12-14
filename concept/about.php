<?php
include __DIR__ . '/includes/site.php';
include __DIR__ . '/includes/services-data.php';
$page_title = 'About AutoHouse Automotive - Fayetteville, AR';
$page_desc = 'Founded in 2013 by a two-time Volvo Vista Challenge champion. A diagnostics-first, Volvo-specialist repair shop serving Northwest Arkansas.';
$page_path = '/about.php';
$with_schema = true;
include __DIR__ . '/includes/layout-head.php';
$current_page = 'about';
include __DIR__ . '/includes/header.php';
$hero_kicker = 'About · Since 2013';
$hero_title = 'Who We Are';
$hero_lede = 'Diagnose accurately, communicate clearly, and recommend repairs based on evidence — not assumptions.';
// Make breakdown and Volvo models: 1,388 closed work orders, January–December 2025 (the live about.php).
$makes = [['Volvo', 33.4], ['Audi / VW', 7.0], ['Ford', 6.8], ['Toyota', 6.1], ['Chevrolet', 5.7], ['BMW', 5.3], ['Honda', 4.6], ['Subaru', 3.2], ['Mercedes', 2.4], ['All Others', 25.5]];
$volvos = [['XC90', 165], ['XC60', 107], ['S60', 55], ['XC40', 28], ['XC70', 18], ['S80', 18], ['V70', 16], ['C70', 13], ['S40', 13], ['V90 CC', 11], ['V60', 4], ['C30', 3], ['S90', 3], ['V60 CC', 2], ['C40 Recharge', 2]];
?>
<main id="main">
<?php include __DIR__ . '/includes/hero.php'; ?>
<div class="wrap">
  <section class="card prose two-col">
    <div>
      <p>Founded in 2013, AutoHouse Automotive has served Northwest Arkansas with a simple philosophy: diagnose accurately, communicate clearly, and recommend repairs based on evidence — not assumptions.</p>
      <p>Modern vehicles are complex systems. Successful repairs require more than replacing parts; they require understanding how those systems interact. That’s why we take a diagnostics-first approach to every concern, whether it’s a warning light, drivability issue, or preventative maintenance.</p>
    </div>
    <div>
      <p>We believe trust is built through transparency. You’ll never be pressured into unnecessary repairs, and you’ll always receive a clear explanation of what we found, why it matters, and what your options are.</p>
      <p>Our goal is simple: help you make informed decisions and keep your vehicle reliable for the long term.</p>
    </div>
  </section>

  <section class="vista card" aria-labelledby="vista-title">
    <div class="vista-badge" aria-hidden="true"><span>2×</span><small>Vista<br>Champion</small></div>
    <div>
      <p class="eyebrow">Founded by a Vista Champion</p>
      <h2 id="vista-title">Volvo Vista Challenge</h2>
      <p>AutoHouse was founded by a two-time winner of Volvo’s global technician competition — ranked in the top 1% of factory-trained Volvo technicians worldwide. That standard is in our DNA.</p>
    </div>
  </section>

  <section aria-labelledby="numbers-title">
    <h2 class="section-title" id="numbers-title">By the Numbers</h2>
    <p class="section-sub">No fluff — just the data from 2025.</p>
    <ul class="stat-grid">
      <li class="stat"><b>1,388</b><span>Work Orders Closed in 2025</span><small>Every vehicle diagnosed, documented, and repaired — with thousands more since we opened in 2013.</small></li>
      <li class="stat"><b>4.9</b><span>Average Rating</span><small>Across 150+ verified reviews on Google, CARFAX, Yelp, and Angi.</small></li>
      <li class="stat"><b>747</b><span>Customers Served in 2025</span><small>38% came back more than once. Trust is earned by the work, not the marketing.</small></li>
      <li class="stat"><b>33%</b><span>Volvo — Our #1 Make</span><small>464 Volvo repair orders last year alone. XC90, XC60, S60, XC40, V70, S80, V90 Cross Country — we know every platform.</small></li>
      <li class="stat"><b>51%</b><span>European Vehicles</span><small>More than half our work is European — Volvo, BMW, Audi, VW, Mercedes, Mini, Porsche. This is what we do.</small></li>
      <li class="stat"><b>40</b><span>Makes Serviced</span><small>Volvo is our specialty, but we service everything on the road — European, Japanese, Korean, and domestic.</small></li>
    </ul>
  </section>

  <div class="two-up">
    <section class="card" aria-labelledby="makes-title">
      <h2 id="makes-title">What We Service — Make Breakdown</h2>
      <ul class="bars">
<?php foreach ($makes as $m): ?>
        <li><span class="bar-label"><?= h($m[0]) ?></span><span class="bar-track"><span class="bar-fill" style="width: <?= round($m[1] / 33.4 * 100, 1) ?>%"></span></span><span class="bar-val"><?= number_format($m[1], 1) ?>%</span></li>
<?php endforeach; ?>
      </ul>
      <p class="fine">51.4% European · 23.5% Domestic · 19.7% Japanese · 2.2% Korean</p>
    </section>
    <section class="card" aria-labelledby="volvo-title">
      <h2 id="volvo-title">Volvo Models We Serviced in 2025</h2>
      <ul class="model-list">
<?php foreach ($volvos as $v): ?>
        <li><span><?= h($v[0]) ?></span><b><?= $v[1] ?> ROs</b></li>
<?php endforeach; ?>
      </ul>
    </section>
  </div>

<?php include __DIR__ . '/includes/roe-card.php'; ?>
  <p class="fine">Statistics based on 1,388 closed work orders from AutoHouse service records, January–December 2025.</p>
</div>
</main>
<?php include __DIR__ . '/includes/footer.php'; ?>
