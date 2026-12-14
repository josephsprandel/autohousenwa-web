<?php
// The contact page moved to /connect.php (2026-12-13): the host's bot challenge (HTTP 409, humans_ cookie) is applied
// to common contact-form filenames (contact.php, contact-us.php, contactus.php, contact_us.php), which hid the page from
// 10DLC reviewers and search engines. Browsers pass the challenge and land here; this forwards them.
header('Location: /connect.php', true, 301);
exit;
