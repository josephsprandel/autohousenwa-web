<?php
/*
 * Portal bar + site header + main navigation, shared by every page. Set $current_page first
 * ('home', 'services', 'about', 'faq', 'connect', or '' for none).
 *
 * The portal bar and the RO Engine website script (portal bar, booking, Request a Quote, website chat) come from
 * the live site's own includes/portal-bar.php, so there is one copy. "Schedule Online" calls showScheduler() from
 * includes/scheduler.php (the SMS-consent step, then RO Engine booking), which footer.php includes.
 * Once concept/ moves to the root, these two paths lose their '/..'.
 */
$current_page = $current_page ?? '';
$nav_items = [
    'home'     => ['/', 'Home'],
    'services' => ['/services.php', 'Services'],
    'about'    => ['/about.php', 'About'],
    'faq'      => ['/faq.php', 'FAQ'],
    'connect'  => ['/connect.php', 'Contact'],
];
include __DIR__ . '/../../includes/portal-bar.php';
?>
<header class="site-header">
  <a class="brand" href="<?= $base ?>/">
    <img src="<?= $base ?>/assets/autohouse-logo.webp" width="400" height="400" alt="">
    <span class="brand-name">AutoHouse Automotive<small>Fayetteville, Arkansas · Since 2013</small></span>
  </a>
  <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav"><span class="menu-bars" aria-hidden="true"></span><span class="menu-label">Menu</span></button>
  <nav class="site-nav" id="site-nav" aria-label="Main">
    <ul>
<?php foreach ($nav_items as $key => $item): ?>
      <li><a href="<?= $base . $item[0] ?>"<?php if ($key === $current_page): ?> aria-current="page"<?php endif; ?>><?= $item[1] ?></a></li>
<?php endforeach; ?>
    </ul>
    <div class="nav-actions">
      <a class="header-phone" href="<?= $tel ?>" aria-label="Call AutoHouse at <?= $phone ?>"><?= $phone ?></a>
      <a class="btn btn-gold header-cta" href="#" onclick="showScheduler(); return false;">Schedule Online</a>
    </div>
  </nav>
</header>
