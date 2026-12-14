<?php
/*
 * "Kept in the loop": what customers get from the shop's RO Engine system, framed as how our people serve you.
 * Features come from $roe_features (services-data.php: live features only). Set $roe_compact = true for the
 * one-line version.
 */
$roe_compact = $roe_compact ?? false;
?>
<?php if ($roe_compact): ?>
<p class="roe-line">Our advisors and technicians use <a href="<?= $roe_url ?>" rel="noopener">RO Engine</a> to keep you in the loop: text updates on your car, a digital inspection with photos, estimates you approve from your phone, and your car’s history in <a href="https://autohouse.roengine.com/my">My account</a>.</p>
<?php else: ?>
<section class="card roe-card" aria-labelledby="roe-title">
  <div class="roe-head">
    <p class="eyebrow">Your car, in the loop</p>
    <h2 id="roe-title">Clear answers, right on your phone</h2>
    <p>The people are still the point: technicians who test before they replace, and advisors who explain what they found. RO Engine helps them show you, not just tell you.</p>
  </div>
  <ul class="roe-list">
<?php foreach ($roe_features as $f): ?>
    <li><strong><?= h($f['t']) ?></strong><span><?= h($f['d']) ?></span></li>
<?php endforeach; ?>
  </ul>
  <p class="roe-powered"><a href="<?= $roe_url ?>" rel="noopener">Powered by <img src="<?= $base ?>/assets/roe-mark.svg" width="62" height="24" alt="RO Engine"></a></p>
</section>
<?php endif; ?>
