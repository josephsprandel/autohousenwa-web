<?php
/*
 * Privacy, Terms and SMS Policy in the new layout. The text is read from the live page itself ($policy_file in the
 * site root: its <div class="content-card"> … up to </main>), so the policy wording stays word for word in one
 * place; only the in-site links are pointed at the redesign. Set $policy_file, $page_title, $page_desc, $page_path.
 * Once concept/ replaces the root pages, paste each policy's text into its page and drop this reader.
 */
$src = file_get_contents(__DIR__ . '/../../' . $policy_file);
$start = strpos($src, '<div class="content-card">');
$end = strrpos($src, '</main>');
$policy_html = ($start !== false && $end !== false) ? substr($src, $start, $end - $start) : '';
$policy_html = str_replace(['href="/privacy.php"', 'href="privacy.php"'], ['href="' . $base . '/privacy.php"', 'href="' . $base . '/privacy.php"'], $policy_html);
include __DIR__ . '/layout-head.php';
$current_page = '';
include __DIR__ . '/header.php';
?>
<main id="main" class="policy">
  <div class="policy-strip" aria-hidden="true"></div>
  <div class="wrap narrow">
    <div class="card prose policy-text">
<?= $policy_html ?>
    </div>
  </div>
</main>
<?php include __DIR__ . '/footer.php'; ?>
