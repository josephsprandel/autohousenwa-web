<?php
/*
 * Online scheduling — shared by every page; include it just before </body>.
 *
 * "Schedule Online" (any link calling showScheduler()) first shows the SMS
 * opt-in step, then opens RO Engine's booking form (autohouse.roengine.com,
 * shown in a popup by embed/book.js). This step is the call-to-action the
 * carriers review for our SMS registration (10DLC). The checkbox is OPTIONAL:
 * unchecked by default, and "Continue to Schedule" works either way — a
 * required box was rejected as a forced opt-in (carrier code 803, 2026-09-30).
 * The choice is passed to the booking form, whose own checkbox records it;
 * keep the wording and the SMS Policy / Privacy Policy links.
 *
 * Replaced Steer's AutoOps scheduler, 2026-09-23/24.
 */
?>
<style>
#sms-consent-modal { display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.65); z-index: 9999; align-items: center; justify-content: center; }
#sms-consent-modal.active { display: flex; }
.sms-modal-box { background: #fff; max-width: 500px; width: 90%; border-radius: 10px; padding: 36px 32px 28px; box-shadow: 0 8px 32px rgba(0,0,0,0.25); font-family: "Newsreader", serif; text-align: left; }
.sms-modal-box h3 { margin: 0 0 10px; color: #003366; font-size: 1.4em; }
.sms-modal-intro { margin: 0 0 20px; color: #555; font-size: 0.95em; line-height: 1.5; }
.sms-consent-label { display: flex; gap: 12px; align-items: flex-start; cursor: pointer; margin-bottom: 16px; padding: 14px; background: #f5f7fa; border-radius: 6px; border: 1px solid #dde3ec; }
.sms-consent-label input[type="checkbox"] { margin-top: 2px; width: 18px; height: 18px; flex-shrink: 0; accent-color: #003366; cursor: pointer; }
.sms-consent-label span { font-size: 0.88em; color: #444; line-height: 1.55; }
.sms-consent-label a { color: #003366; text-decoration: underline; margin: 0; }
.sms-error { display: none; color: #c0392b; font-size: 0.85em; margin-bottom: 12px; }
.sms-modal-actions { display: flex; gap: 12px; justify-content: flex-end; }
.sms-modal-cancel { padding: 10px 20px; border: 1px solid #ccc; background: #fff; border-radius: 5px; cursor: pointer; font-family: "Newsreader", serif; font-size: 1em; color: #555; }
.sms-modal-cancel:hover { background: #f5f5f5; }
.sms-modal-confirm { padding: 10px 22px; background: #003366; color: #fff; border: none; border-radius: 5px; cursor: pointer; font-family: "Newsreader", serif; font-size: 1em; font-weight: 600; }
.sms-modal-confirm:hover { background: #004488; }
/* Small phones: the box was taller than the screen with no way to scroll, so the buttons were out of reach and nobody
   there could book. It scrolls now, and the buttons stay in view. */
.sms-modal-box { box-sizing: border-box; max-height: calc(100vh - 24px); max-height: calc(100dvh - 24px); overflow-y: auto; overscroll-behavior: contain; }
@media (max-width: 520px), (max-height: 640px) {
  .sms-modal-box { width: calc(100% - 24px); padding: 20px 18px 0; }
  .sms-modal-box h3 { font-size: 1.2em; }
  .sms-modal-intro { margin-bottom: 14px; }
  .sms-consent-label { padding: 12px; margin-bottom: 10px; }
  .sms-modal-actions { position: sticky; bottom: 0; background: #fff; margin: 0 -18px; padding: 12px 18px 16px; }
  .sms-modal-cancel { padding: 10px 14px; }
  .sms-modal-confirm { padding: 10px 14px; flex: 1; }
}
</style>

<div id="sms-consent-modal" role="dialog" aria-modal="true" aria-labelledby="sms-modal-title">
  <div class="sms-modal-box">
    <h3 id="sms-modal-title">Text Updates (Optional)</h3>
    <p class="sms-modal-intro">Would you like appointment confirmations, reminders, and vehicle status updates by text? This is optional &mdash; you can schedule either way. Message frequency varies; up to 5 messages per service visit.</p>
    <label class="sms-consent-label">
      <input type="checkbox" id="sms-consent-checkbox">
      <span>I agree to receive automated SMS messages from AutoHouse Automotive regarding my appointment and vehicle service. Message frequency varies (up to 5 messages per service visit, plus occasional maintenance reminders). Msg &amp; data rates may apply. Reply STOP to opt out at any time. Reply HELP for assistance. Consent is not a condition of purchase or service. &nbsp;<a href="/sms-policy.php" target="_blank">SMS Policy</a> &nbsp;|&nbsp; <a href="/privacy.php" target="_blank">Privacy Policy</a></span>
    </label>
    <div class="sms-modal-actions">
      <button class="sms-modal-cancel" onclick="closeConsentModal()">Cancel</button>
      <button class="sms-modal-confirm" onclick="handleConsentConfirm()">Continue to Schedule</button>
    </div>
  </div>
</div>

<script src="https://autohouse.roengine.com/embed/book.js" async></script>
<script>
function showScheduler() {
    document.getElementById('sms-consent-checkbox').checked = false;
    document.getElementById('sms-consent-modal').classList.add('active');
}
function closeConsentModal() {
    document.getElementById('sms-consent-modal').classList.remove('active');
}
function handleConsentConfirm() {
    // Optional: continue whether or not the box is ticked; the booking form's checkbox starts as chosen here.
    var smsConsent = document.getElementById('sms-consent-checkbox').checked;
    closeConsentModal();
    RoEngineBooking.open({ smsConsent: smsConsent });
}
document.getElementById('sms-consent-modal').addEventListener('click', function (e) {
    if (e.target === this) closeConsentModal();
});
document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeConsentModal();
});
</script>
