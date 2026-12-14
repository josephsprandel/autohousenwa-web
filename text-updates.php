<?php
include __DIR__ . '/includes/site.php';
$page_title = 'Text Updates (SMS Opt-In) - AutoHouse Automotive';
$page_desc = 'Sign up for appointment and vehicle service text messages from AutoHouse Automotive in Fayetteville, AR. Optional; reply STOP to opt out.';
$page_path = '/text-updates.php';
include __DIR__ . '/includes/layout-head.php';
$current_page = '';
include __DIR__ . '/includes/header.php';
// Text Updates: the standalone SMS opt-in (same form as the live text-updates.php). A live, always-visible version
// of the opt-in in the Schedule Online pop-up (includes/scheduler.php), so 10DLC reviewers can verify the call to
// action at a single URL. The form posts to RO Engine (/api/sms/opt-in), which logs the consent as evidence and
// marks a matching customer as opted in. Works with or without JavaScript (no-JS posts come back to the live
// /text-updates.php with ?subscribed=1 or ?error=...). The consent wording is sent with the form and stored as
// shown, so keep $consent_text, the checkbox label and sms-policy.php in step with the live page.
$consent_version = 'web-2026-10-07';
$consent_text = 'I agree to receive automated SMS messages from AutoHouse Automotive regarding my appointment and vehicle service. Message frequency varies (up to 5 messages per service visit, plus occasional maintenance reminders). Msg & data rates may apply. Reply STOP to opt out at any time. Reply HELP for assistance. Consent is not a condition of purchase or service.';
$subscribed = isset($_GET['subscribed']);
$not_subscribed = isset($_GET['not_subscribed']);
$error = isset($_GET['error']) ? substr(strip_tags($_GET['error']), 0, 200) : '';
$hero_kicker = 'Text Updates';
$hero_title = 'Text Updates';
$hero_lede = 'Optional appointment and service text messages from AutoHouse Automotive';
?>
<main id="main">
<?php include __DIR__ . '/includes/hero.php'; ?>
<div class="wrap narrow">
  <div class="card prose">
    <p>Sign up below to get text messages from AutoHouse Automotive about your appointment and your vehicle's service: appointment confirmations and reminders, repair status updates, estimates to approve, and a text when your vehicle is ready for pickup. Signing up is optional and is never required to schedule or receive service.</p>
    <div class="program-box">
      <p><strong>Program:</strong> AutoHouse Automotive appointment and vehicle service updates</p>
      <p><strong>Message frequency:</strong> varies; up to 5 messages per service visit, plus occasional maintenance reminders (typically 2&ndash;4 per year).</p>
      <p><strong>Cost:</strong> Msg &amp; data rates may apply.</p>
      <p><strong>Opt out:</strong> reply <strong>STOP</strong> to any message at any time. <strong>Help:</strong> reply <strong>HELP</strong>, or call <a href="<?= $tel ?>"><?= $phone ?></a>.</p>
      <p><strong>Privacy:</strong> we do not sell or share your mobile number or SMS opt-in consent with third parties for marketing. See our <a href="<?= $base ?>/privacy.php">Privacy Policy</a> and <a href="<?= $base ?>/sms-policy.php">SMS Policy</a>.</p>
    </div>
    <form class="optin-form" id="optin-form" method="post" action="https://autohouse.roengine.com/api/sms/opt-in">
      <h2 id="opt-in">Sign up for text updates</h2>
      <div class="optin-field">
        <label for="optin-name">Name (optional)</label>
        <input type="text" id="optin-name" name="name" autocomplete="name" maxlength="120">
      </div>
      <div class="optin-field">
        <label for="optin-phone">Mobile phone number</label>
        <input type="tel" id="optin-phone" name="phone" autocomplete="tel" inputmode="tel" placeholder="(479) 555-0123" required>
      </div>
      <div class="hp" aria-hidden="true"><label>Website <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
      <p class="optin-note">Text message consent (optional). Leave the box unchecked and we won&rsquo;t text you.</p>
      <label class="optin-consent">
        <input type="checkbox" id="optin-consent" name="consent" value="yes">
        <span><?= h($consent_text) ?> &nbsp;<a href="/sms-policy.php" target="_blank">SMS Policy</a> &nbsp;|&nbsp; <a href="/privacy.php" target="_blank">Privacy Policy</a></span>
      </label>
      <input type="hidden" name="consent_text" value="<?= h($consent_text) ?>">
      <input type="hidden" name="consent_version" value="<?= $consent_version ?>">
      <input type="hidden" name="source_url" value="<?= h($site . $base) ?>/text-updates.php">
      <button type="submit" class="btn btn-gold optin-submit" id="optin-submit">Sign up for text updates</button>
      <div class="optin-msg ok" id="optin-ok" <?= $subscribed ? '' : 'hidden' ?>>You&rsquo;re signed up for AutoHouse Automotive text updates. Reply <strong>STOP</strong> to any message to opt out, or <strong>HELP</strong> for help.</div>
      <div class="optin-msg info" id="optin-none" <?= $not_subscribed ? '' : 'hidden' ?>>You left the box unchecked, so you are <strong>not</strong> signed up for text messages. Check the box and submit again if you&rsquo;d like text updates.</div>
      <div class="optin-msg err" id="optin-err" role="alert" <?= $error ? '' : 'hidden' ?>><?= h($error) ?></div>
    </form>
    <h2>Other ways to sign up</h2>
    <ul>
      <li><strong>When you schedule online:</strong> click <strong>Schedule Online</strong> on any page of this site. The first step, <strong>Text Updates (Optional)</strong>, has the same unchecked checkbox and wording.</li>
      <li><strong>At the shop or by phone:</strong> tell your service advisor you&rsquo;d like text updates.</li>
    </ul>
    <h2>How to stop</h2>
    <p>Reply <strong>STOP</strong> to any message from us and you will receive one final confirmation and no further texts. Reply <strong>HELP</strong> for help, or call us at <a href="<?= $tel ?>"><?= $phone ?></a>. Full details are in our <a href="<?= $base ?>/sms-policy.php">SMS Policy</a>.</p>
  </div>
</div>
</main>
<script>
// Submit in place (JSON) when JavaScript is on; without it, the form posts normally and RO Engine sends the visitor
// back to the live /text-updates.php with the result.
(function () {
  var form = document.getElementById('optin-form'), btn = document.getElementById('optin-submit');
  var ok = document.getElementById('optin-ok'), none = document.getElementById('optin-none'), err = document.getElementById('optin-err');
  form.addEventListener('submit', function (e) {
    if (!window.fetch) return;
    e.preventDefault(); ok.hidden = true; none.hidden = true; err.hidden = true;
    var data = {}; new FormData(form).forEach(function (v, k) { data[k] = v; }); data.consent = document.getElementById('optin-consent').checked;
    btn.disabled = true; btn.textContent = 'Signing up…';
    fetch(form.action, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
      .then(function (j) {
        if (j.ok && j.subscribed === false) { none.hidden = false; }
        else if (j.ok) { ok.hidden = false; form.reset(); }
        else { err.textContent = j.error || 'Sorry, that didn’t go through. Please call us at (479) 301-2880.'; err.hidden = false; }
      })
      .catch(function () { err.textContent = 'Sorry, that didn’t go through. Please call us at (479) 301-2880.'; err.hidden = false; })
      .then(function () { btn.disabled = false; btn.textContent = 'Sign up for text updates'; });
  });
})();
</script>
<?php include __DIR__ . '/includes/footer.php'; ?>
