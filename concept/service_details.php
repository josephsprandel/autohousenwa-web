<?php
// The /concept/ preview became the live site on 2026-12-13. Old preview links go to the same page at the root.
$q = $_SERVER['QUERY_STRING'] ?? '';
header('Location: /service_details.php' . ($q !== '' ? '?' . $q : ''), true, 301);
exit;
