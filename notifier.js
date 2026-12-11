/**
 * Ultrasonic Messenger — Email Notification Module (notifier.js)
 * Uses FormSubmit.co AJAX JSON API with activation detection,
 * deduplication, and per-chat rate limiting.
 */
(function () {
  'use strict';

  const CONFIG = {
    endpoint: 'https://formsubmit.co/ajax/',
    appUrl: 'https://stick489.github.io/Ultrasonic-messenger/',
    cooldownMs: 3 * 60 * 1000, // Minimum 3 minutes between emails per chat
    maxTrackedIds: 250
  };

  const lastSentByChat = new Map();
  const notifiedMsgIds = new Set();
  const activationWarnedEmails = new Set();

  function isValidEmail(email) {
    return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }

  function trackMsgId(msgId) {
    if (!msgId) return;
    notifiedMsgIds.add(msgId);
    if (notifiedMsgIds.size > CONFIG.maxTrackedIds) {
      const oldest = notifiedMsgIds.values().next().value;
      notifiedMsgIds.delete(oldest);
    }
  }

  function showNoticeBanner(htmlMessage, isError = false) {
    const existing = document.getElementById('umsg-notifier-banner');
    if (existing) existing.remove();

    const banner = document.createElement('div');
    banner.id = 'umsg-notifier-banner';
    banner.style.cssText = [
      'position: fixed',
      'bottom: 18px',
      'right: 18px',
      'max-width: 360px',
      'z-index: 99999',
      'padding: 12px 16px',
      'border-radius: 10px',
      'font-family: system-ui, -apple-system, sans-serif',
      'font-size: 13px',
      'line-height: 1.45',
      'box-shadow: 0 8px 24px rgba(0,0,0,0.35)',
      'background: var(--bg-secondary, var(--panel-bg, #1e293b))',
      'color: var(--text-primary, var(--text-main, #f8fafc))',
      `border: 1px solid ${isError ? '#ef4444' : 'var(--accent, #10b981)'}`,
      'display: flex',
      'align-items: flex-start',
      'gap: 10px'
    ].join(';');

    const textWrap = document.createElement('div');
    textWrap.innerHTML = htmlMessage;

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = '×';
    closeBtn.setAttribute('aria-label', 'Dismiss');
    closeBtn.style.cssText = [
      'background: none',
      'border: none',
      'color: inherit',
      'font-size: 18px',
      'line-height: 1',
      'cursor: pointer',
      'opacity: 0.75',
      'padding: 0 2px'
    ].join(';');
    closeBtn.onclick = () => banner.remove();

    banner.appendChild(textWrap);
    banner.appendChild(closeBtn);
    document.body.appendChild(banner);
  }

  async function postToFormSubmit(cleanEmail, payload) {
    const url = CONFIG.endpoint + encodeURIComponent(cleanEmail);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    let data = {};
    try {
      data = await response.json();
    } catch (_) {
      // Non-JSON response (e.g., Cloudflare 521 outage)
    }

    if (!response.ok || data.success === 'false' || data.success === false) {
      const serverMsg = data.message || `HTTP ${response.status}`;

      if (serverMsg.toLowerCase().includes('activation')) {
        console.warn(`[EmailNotifier] Activation required for ${cleanEmail}:`, serverMsg);
        if (!activationWarnedEmails.has(cleanEmail)) {
          activationWarnedEmails.add(cleanEmail);
          showNoticeBanner(
            `<strong>Activate Email Alerts</strong><br>FormSubmit sent a one-time confirmation link to <b>${cleanEmail}</b>. Click it (check Spam/Promotions) to start receiving unread alerts.`
          );
        }
      } else {
        console.error(`[EmailNotifier] Delivery failed (${cleanEmail}):`, serverMsg);
      }
      return { ok: false, message: serverMsg };
    }

    console.info(`[EmailNotifier] Alert sent to ${cleanEmail}`);
    return { ok: true, message: data.message || 'Sent' };
  }

  /**
   * Sends an unread message email alert if cooldown and deduplication checks pass.
   */
  async function notifyUnread({
    toEmail,
    senderName = 'Someone',
    messageText = 'New unread message',
    chatCode = 'general',
    chatName = '',
    msgId = ''
  } = {}) {
    if (!isValidEmail(toEmail)) return { ok: false, skipped: 'invalid_email' };

    const cleanEmail = toEmail.trim().toLowerCase();

    // Skip duplicate MQTT deliveries
    if (msgId && notifiedMsgIds.has(msgId)) {
      return { ok: false, skipped: 'duplicate_msg' };
    }

    // Enforce per-chat cooldown to avoid FormSubmit rate limits
    const now = Date.now();
    const lastSent = lastSentByChat.get(chatCode) || 0;
    if (now - lastSent < CONFIG.cooldownMs) {
      return { ok: false, skipped: 'cooldown' };
    }

    lastSentByChat.set(chatCode, now);
    trackMsgId(msgId);

    const isGroup = /^9\d{7}$/.test(String(chatCode));
    const roomLabel = isGroup
      ? `Group ${chatName || chatCode}`
      : `Direct Message (${senderName})`;

    const trimmedPreview = String(messageText || '').trim().slice(0, 240) || '(New activity)';

    const result = await postToFormSubmit(cleanEmail, {
      _subject: `Ultrasonic Messenger: New message from ${senderName}`,
      _captcha: 'false',
      _template: 'box',
      From: senderName,
      Conversation: roomLabel,
      Preview: trimmedPreview,
      Open_App: CONFIG.appUrl
    });

    // Roll back cooldown if network/service failed so next message can retry
    if (!result.ok) {
      lastSentByChat.delete(chatCode);
    }

    return result;
  }

  /**
   * Triggers an immediate test email (bypasses cooldown) to verify activation.
   */
  async function sendTest(toEmail) {
    if (!isValidEmail(toEmail)) {
      showNoticeBanner('Please enter a valid email address first.', true);
      return { ok: false, message: 'Invalid email' };
    }

    const cleanEmail = toEmail.trim().toLowerCase();
    const result = await postToFormSubmit(cleanEmail, {
      _subject: 'Ultrasonic Messenger: Test Notification',
      _captcha: 'false',
      _template: 'box',
      Status: 'Email notifications are active and working.',
      Open_App: CONFIG.appUrl
    });

    if (result.ok) {
      showNoticeBanner(`Test email sent to <b>${cleanEmail}</b>!`);
    }
    return result;
  }

  window.EmailNotifier = {
    notifyUnread,
    sendTest
  };
})();
