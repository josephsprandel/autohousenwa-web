<?php
/*
 * /book — the link in RO Engine's service reminder texts (shop website + "/book").
 * Opens the scheduler straight away (showScheduler(): the SMS-consent step, then RO Engine booking);
 * the button is there if it was closed. 2026-12 redesign of the page; same behaviour, title and description.
 */
include dirname(__DIR__) . '/includes/site.php';
$page_title = 'Schedule Service - AutoHouse Automotive, Fayetteville, AR';
$page_desc = 'Book your AutoHouse Automotive service appointment online.';
$page_path = '/book/';
include dirname(__DIR__) . '/includes/layout-head.php';
$current_page = '';
include dirname(__DIR__) . '/includes/header.php';
$hero_kicker = 'Schedule';
$hero_title = 'Schedule Your Service';
$hero_lede = 'Pick a day and time that works for you — it takes about a minute.';
?>
<main id="main">
<?php include dirname(__DIR__) . '/includes/hero.php'; ?>
<div class="wrap narrow">
  <div class="card prose">
    <p><a class="btn btn-gold" href="#" onclick="showScheduler(); return false;">Schedule Online</a></p>
    <p>Rather talk to us? Call <a href="<?= $tel ?>"><?= $phone ?></a>.</p>
  </div>
</div>
</main>
<?php
$foot_extra = "<script>document.addEventListener('DOMContentLoaded', function () { showScheduler(); });</script>";
include dirname(__DIR__) . '/includes/footer.php';
