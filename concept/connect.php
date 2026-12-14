<?php
include __DIR__ . '/includes/site.php';
include __DIR__ . '/includes/services-data.php';
$page_title = 'Contact AutoHouse Automotive - Fayetteville, AR';
$page_desc = 'AutoHouse Automotive, 432 N Main Ave, Fayetteville, AR 72701. Call or text (479) 301-2880, Monday–Friday 8–6; calls answered 24/7 for scheduling. Schedule online any time.';
$page_path = '/connect.php';
$with_schema = true;
include __DIR__ . '/includes/layout-head.php';
$current_page = 'connect';
include __DIR__ . '/includes/header.php';
$hero_kicker = 'Your next stop · 432 N Main Ave';
$hero_title = 'Get in Touch';
$hero_lede = 'If you have questions about our services or need help scheduling, we’re happy to help. The fastest way to get started is to schedule online, but you’re always welcome to call or text.';
$hero_ctas = true;
$roe_compact = true;
?>
<main id="main">
<?php include __DIR__ . '/includes/hero.php'; ?>
<div class="wrap">
  <section class="card contact-card" aria-label="Address, phone and hours">
    <div class="contact-info">
      <dl class="contact-list">
        <div><dt>Address</dt><dd>432 N Main Ave<br>Fayetteville, AR 72701</dd></div>
        <div><dt>Phone</dt><dd><a href="<?= $tel ?>"><?= $phone ?></a><br><span class="muted">Calls are answered 24/7 for scheduling: book or change an appointment any time, day or night.</span></dd></div>
        <div><dt>Text</dt><dd><a href="sms:+14793012880"><?= $phone ?></a></dd></div>
        <div><dt>Email</dt><dd><a href="mailto:<?= $email ?>"><?= $email ?></a></dd></div>
        <div><dt>Hours</dt><dd>Monday – Friday · 8:00am – 6:00pm</dd></div>
      </dl>
      <div class="cta-row">
        <a class="btn btn-gold" href="#" onclick="showScheduler(); return false;">Schedule Online</a>
        <a class="btn btn-navy-outline" href="<?= $quote_url ?>" data-roengine-quote>Request a Quote</a>
        <a class="btn btn-navy-outline" href="<?= $tel ?>">Call Now</a>
      </div>
<?php include __DIR__ . '/includes/roe-card.php'; ?>
    </div>
    <div class="map">
      <iframe title="Map: AutoHouse Automotive, 432 N Main Ave, Fayetteville" src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3828.8388527797374!2d-94.17814131188867!3d36.000151341458476!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x87c965949a4c3785%3A0x9955c4e2dbf91b48!2sAutoHouse%20Automotive%20Diagnostics%20%26%20Repair!5e1!3m2!1sen!2sus!4v1742703560709!5m2!1sen!2sus" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
    </div>
  </section>

  <!-- SMS text updates: the one real sign-up is text-updates.php (records consent in RO Engine) -->
  <section class="card sms-card" id="sms-optin" aria-labelledby="sms-title">
    <h2 id="sms-title">Text Message Updates</h2>
    <p>Want updates about your car by text: appointment reminders, service status, and secure links to review and approve estimates? Sign up on our Text Updates page, or just give us your mobile number at drop-off.</p>
    <p><a class="btn btn-navy" href="<?= $base ?>/text-updates.php#opt-in">Sign up for text updates</a></p>
    <p class="fine">Texting is optional and consent is not a condition of purchase or service. Message frequency varies. Msg &amp; data rates may apply. Reply <strong>STOP</strong> to opt out, <strong>HELP</strong> for help, or call <a href="<?= $tel ?>"><?= $phone ?></a>. See our <a href="<?= $base ?>/privacy.php">Privacy Policy</a> and <a href="<?= $base ?>/sms-policy.php">SMS Policy</a>.</p>
  </section>
</div>
</main>
<?php include __DIR__ . '/includes/footer.php'; ?>
