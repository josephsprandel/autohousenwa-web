<?php
/*
 * Site footer, the Schedule Online consent step, and the closing tags — shared by every page.
 * $foot_extra (optional) = raw HTML just before </body>.
 * The policy links (Privacy, Terms, SMS Policy, Text Updates) must stay on every page: the SMS consent step links
 * to them and carrier (10DLC) review checks they are reachable site-wide. On the home page (the scenic drive,
 * a full-screen scene) they sit in the drive's bottom bar instead of a full footer, so the scene stays in view.
 */
$year = date('Y');
?>
<?php if ($page_class === 'drive'): ?>
<footer class="drive-legal" aria-label="Site information">
  <a href="<?= $base ?>/privacy.php">Privacy</a>
  <a href="<?= $base ?>/terms.php">Terms</a>
  <a href="<?= $base ?>/sms-policy.php">SMS Policy</a>
  <a href="<?= $base ?>/text-updates.php">Text Updates</a>
  <span class="drive-legal-copy">&copy; <?= $year ?> AutoHouse Automotive</span>
</footer>
<?php else: ?>
<footer class="site-footer">
  <div class="footer-hills" aria-hidden="true"></div>
  <div class="footer-grid">
    <div class="footer-col">
      <p class="footer-brand">AutoHouse Automotive</p>
      <p>432 N Main Ave<br>Fayetteville, AR 72701</p>
      <p><a href="<?= $tel ?>"><?= $phone ?></a> · answered 24/7 for scheduling<br><a href="mailto:<?= $email ?>"><?= $email ?></a></p>
      <p>Monday – Friday · 8:00am – 6:00pm</p>
    </div>
    <div class="footer-col">
      <p class="footer-head">Explore</p>
      <ul>
        <li><a href="<?= $base ?>/services.php">Services</a></li>
        <li><a href="<?= $base ?>/about.php">About</a></li>
        <li><a href="<?= $base ?>/faq.php">FAQ</a></li>
        <li><a href="<?= $base ?>/connect.php">Contact</a></li>
        <li><a href="<?= $base ?>/music/">Music from the shop</a></li>
      </ul>
    </div>
    <div class="footer-col">
      <p class="footer-head">Get going</p>
      <p><a class="btn btn-gold" href="#" onclick="showScheduler(); return false;">Schedule Online</a></p>
      <p><a class="btn btn-ghost" href="<?= $quote_url ?>" data-roengine-quote>Request a Quote</a></p>
      <p class="footer-roe"><a href="<?= $roe_url ?>" rel="noopener">Customer experience powered by <img src="<?= $base ?>/assets/roe-mark-on-dark.svg" width="52" height="20" alt="RO Engine"></a></p>
    </div>
  </div>
  <div class="footer-links">
    <a href="<?= $base ?>/privacy.php">Privacy Policy</a>
    <span aria-hidden="true">|</span>
    <a href="<?= $base ?>/terms.php">Terms of Service</a>
    <span aria-hidden="true">|</span>
    <a href="<?= $base ?>/sms-policy.php">SMS Policy</a>
    <span aria-hidden="true">|</span>
    <a href="<?= $base ?>/text-updates.php">Text Updates</a>
  </div>
  <p class="footer-copy">&copy; <?= $year ?> AutoHouse Automotive Diagnostics &amp; Repair. All rights reserved.</p>
</footer>
<?php endif; ?>
<?php include __DIR__ . '/scheduler.php'; ?>
<script src="<?= $base ?>/assets/site.js?v=1" defer></script>
<?= $foot_extra ?? '' ?>
</body>
</html>
