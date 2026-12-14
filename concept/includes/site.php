<?php
/*
 * Shared settings for the redesigned site (preview at autohousenwa.com/concept/, 2026-12-13).
 * Every page in concept/ includes this first, then layout-head.php, header.php ... footer.php.
 *
 * To make the redesign the live site: move concept/* to the root, set $base = '' and $preview = false.
 * $preview = true adds <meta name="robots" content="noindex"> and leaves out Google Tag Manager / Ads,
 * so the preview is not indexed and not counted; false puts the canonical link and the tags back.
 */
$base    = '/concept';
$preview = true;
$site    = 'https://autohousenwa.com';

$phone     = '(479) 301-2880';
$tel       = 'tel:+14793012880';
$email     = 'service@autohousenwa.com';
$quote_url = 'https://autohouse.roengine.com/quote';
$roe_url   = 'https://roengine.com/?utm_source=autohousenwa.com&utm_medium=referral';

if (!function_exists('h')) {
    function h($s) { return htmlspecialchars((string) $s, ENT_QUOTES, 'UTF-8'); }
}
