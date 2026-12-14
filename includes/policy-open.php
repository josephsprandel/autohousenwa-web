<?php
/*
 * Privacy, Terms and SMS Policy: the page frame around the policy text. Each policy page sets $page_title,
 * $page_desc, $page_path, includes this, prints its policy text (inlined verbatim from the pre-redesign pages —
 * 10DLC: change wording only on purpose), then includes policy-close.php.
 */
include __DIR__ . '/layout-head.php';
$current_page = '';
include __DIR__ . '/header.php';
?>
<main id="main" class="policy">
  <div class="policy-strip" aria-hidden="true"></div>
  <div class="wrap narrow">
    <div class="card prose policy-text">
