<?php
/*
 * <head> for every page of the redesign, then <body>. Set before including:
 *   $page_title, $page_desc   (carried over from the live page)
 *   $page_path                the page's path, e.g. '/services.php' (canonical link, og:url; '/' also gets the Ads tag)
 *   $page_class               body class: 'page' (content pages) or 'drive' (the home page's scenic drive)
 *   $with_schema              true = LocalBusiness JSON-LD (home, about, connect)
 *   $head_extra               optional raw HTML for the head (page-only JSON-LD, preloads)
 */
$page_class  = $page_class ?? 'page';
$with_schema = $with_schema ?? false;
$head_extra  = $head_extra ?? '';
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title><?= h($page_title) ?></title>
<?php if ($page_desc): ?>
<meta name="description" content="<?= h($page_desc) ?>">
<?php endif; ?>
<?php if ($preview): ?>
<meta name="robots" content="noindex">
<?php else: ?>
<link rel="canonical" href="<?= h($site . $page_path) ?>">
<?php endif; ?>
<meta property="og:type" content="website">
<meta property="og:site_name" content="AutoHouse Automotive">
<meta property="og:title" content="<?= h($page_title) ?>">
<?php if ($page_desc): ?>
<meta property="og:description" content="<?= h($page_desc) ?>">
<?php endif; ?>
<meta property="og:url" content="<?= h($site . $page_path) ?>">
<meta property="og:image" content="<?= h($site . $base) ?>/assets/panorama-1600.webp">
<meta name="theme-color" content="#003366">
<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700&family=Overpass:wght@600;800&display=swap">
<link rel="stylesheet" href="<?= $base ?>/assets/site.css?v=1">
<?php if ($page_class === 'drive'): ?>
<link rel="stylesheet" href="<?= $base ?>/assets/drive.css?v=2">
<?php endif; ?>
<?php if ($with_schema): ?>
<?php include __DIR__ . '/schema.php'; ?>
<?php endif; ?>
<?= $head_extra ?>
<?php if (!$preview): ?>
<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-TQRKRB8V');</script>
<?php if ($page_path === '/'): ?>
<!-- Google tag (gtag.js): Google Ads, on the home page only, as on the pre-redesign site -->
<script async src="https://www.googletagmanager.com/gtag/js?id=AW-1006237660"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','AW-1006237660');</script>
<?php endif; ?>
<?php endif; ?>
<script>document.documentElement.classList.add('js')</script>
</head>
<body class="<?= h($page_class) ?>">
<?php if (!$preview): ?>
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-TQRKRB8V" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<?php endif; ?>
<a class="skip-link" href="#main">Skip to content</a>
