<?php
/*
 * Shared settings for the site (the 2026-12 redesign, live at the root since 2026-12-13; previewed at /concept/).
 * Every page includes this first, then layout-head.php, header.php ... footer.php.
 *
 * $base is the path prefix for site links and assets ('' at the root). $preview = true would add
 * <meta name="robots" content="noindex"> and leave out Google Tag Manager / Ads (for a preview copy);
 * false (live) puts the canonical link and the tags in.
 */
$base    = '';
$preview = false;
$site    = 'https://autohousenwa.com';

$phone     = '(479) 301-2880';
$tel       = 'tel:+14793012880';
$email     = 'service@autohousenwa.com';
$quote_url = 'https://autohouse.roengine.com/quote';
$roe_url   = 'https://roengine.com/?utm_source=autohousenwa.com&utm_medium=referral';

if (!function_exists('h')) {
    function h($s) { return htmlspecialchars((string) $s, ENT_QUOTES, 'UTF-8'); }
}
