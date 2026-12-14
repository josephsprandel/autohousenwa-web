<?php
/*
 * Owner review of the regenerated service photos (round 6). Unlinked, noindex.
 * Six services are decided (in ../assets/services/). Inspection is open again: three fresh options, G/H/I. Tap one for full size. Delete this folder once the owner picks.
 */
require __DIR__ . '/../includes/services-data.php';
?><!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Service photo candidates</title>
<style>
  *{box-sizing:border-box}
  body{margin:0;font:16px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#14213d;background:#f4f5f7}
  header,main,footer{max-width:1280px;margin:0 auto;padding:16px}
  h1{font-size:1.4rem;margin:8px 0 4px}
  header p{margin:0;color:#4a5568}
  section{background:#fff;border-radius:10px;padding:14px;margin:0 0 18px;box-shadow:0 1px 3px rgba(0,0,0,.08)}
  h2{font-size:1.1rem;margin:0 0 10px}
  .row{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
  @media (max-width:720px){.row{grid-template-columns:1fr}}
  figure{margin:0}
  figure a{display:block;border-radius:8px;overflow:hidden;background:#dde1e7}
  figure img{display:block;width:100%;height:auto;aspect-ratio:1/1}
  figcaption{font-weight:700;font-size:1.1rem;padding:6px 2px 0}
  footer{font-size:.85rem;color:#4a5568;padding-bottom:96px}
  footer a{color:inherit}
</style>
</head>
<body>
<header>
  <h1>Service photo candidates</h1>
  <p>Pre-purchase &amp; vehicle inspections: three fresh options with the brake hose routed from the frame bracket to the caliper. Tap a photo to see it full size. Reply with one, or “keep C”.</p>
</header>
<main>
<?php foreach ($services as $s): if ($s['image'] === 'inspection'): ?>
  <section>
    <h2><?= htmlspecialchars($s['name']) ?></h2>
    <div class="row">
<?php foreach (['G' => 'g', 'H' => 'h', 'I' => 'i'] as $L => $k): $f = 'img/' . $s['image'] . '-' . $k; ?>
      <figure>
        <a href="<?= $f ?>-full.webp" target="_blank" rel="noopener"><img src="<?= $f ?>.webp" width="800" height="800" alt="<?= htmlspecialchars($s['name']) ?>, option <?= $L ?>" loading="lazy" decoding="async"></a>
        <figcaption><?= $L ?></figcaption>
      </figure>
<?php endforeach; ?>
    </div>
  </section>
<?php endif; endforeach; ?>
</main>
<footer>
  <a href="/privacy.php">Privacy Policy</a> · <a href="/terms.php">Terms</a> · <a href="/sms-policy.php">SMS Policy</a>
</footer>
<script src="https://autohouse.roengine.com/embed/roengine.js" defer></script>
</body>
</html>
