/**
 * Email service — sends transactional emails.
 *
 * Strategy (in order):
 * 1. Polsia company email proxy (uses POLSIA_API_KEY — always available on platform)
 * 2. Postmark HTTP API (uses POSTMARK_API_KEY if set)
 * 3. Console.log fallback (dev/test mode)
 */

const FROM_ADDRESS = 'outreach@screenshield.dev';

async function sendEmail({ to, subject, htmlBody, textBody }) {
  const polsiaApiKey = process.env.POLSIA_API_KEY || process.env.POLSIA_API_TOKEN;
  const postmarkKey = process.env.POSTMARK_API_KEY;

  // --- Strategy 1: Polsia company email proxy ---
  if (polsiaApiKey) {
    try {
      const polsiaBase = process.env.POLSIA_R2_BASE_URL || 'https://polsia.com';
      const response = await fetch(`${polsiaBase}/api/company-email/send`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${polsiaApiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          to,
          subject,
          html: htmlBody,
          text: textBody || stripHtml(htmlBody),
          transactional: true
        })
      });

      if (response.ok) {
        console.log(`[Email] Sent via Polsia proxy to ${to}`);
        return { success: true };
      }

      // If endpoint not found (404), fall through to next strategy silently
      if (response.status !== 404) {
        const err = await response.json().catch(() => ({}));
        console.warn('[Email] Polsia proxy error:', response.status, err.message || err);
      }
    } catch (err) {
      // Network error — fall through
      console.warn('[Email] Polsia proxy unreachable:', err.message);
    }
  }

  // --- Strategy 2: Postmark HTTP API ---
  if (postmarkKey) {
    try {
      const response = await fetch('https://api.postmarkapp.com/email', {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'X-Postmark-Server-Token': postmarkKey
        },
        body: JSON.stringify({
          From: FROM_ADDRESS,
          To: to,
          Subject: subject,
          HtmlBody: htmlBody,
          TextBody: textBody || stripHtml(htmlBody),
          MessageStream: 'outbound'
        })
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        console.error('[Email] Postmark error:', response.status, err.Message || err);
        return { success: false, error: err.Message || 'Email send failed' };
      }

      console.log(`[Email] Sent via Postmark to ${to}`);
      return { success: true };
    } catch (err) {
      console.error('[Email] Postmark fetch error:', err.message);
      return { success: false, error: err.message };
    }
  }

  // --- Strategy 3: Dev/console fallback ---
  console.log('[Email] No email provider configured. Would have sent:');
  console.log(`  To: ${to}`);
  console.log(`  Subject: ${subject}`);
  console.log(`  Body (text): ${(textBody || stripHtml(htmlBody)).substring(0, 200)}`);
  return { success: true, dev: true };
}

function stripHtml(html) {
  return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

/**
 * Send password reset email
 */
async function sendPasswordResetEmail({ to, resetUrl, name }) {
  const subject = 'Reset your ScreenShield password';
  const htmlBody = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background-color:#0a0e17;font-family:'Inter',-apple-system,BlinkMacSystemFont,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#0a0e17;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;">

          <!-- Logo -->
          <tr>
            <td style="padding-bottom:32px;text-align:center;">
              <span style="font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:20px;color:#f1f5f9;">
                🛡️ ScreenShield
              </span>
            </td>
          </tr>

          <!-- Card -->
          <tr>
            <td style="background:#111827;border:1px solid rgba(148,163,184,0.1);border-radius:16px;padding:40px;">

              <h1 style="margin:0 0 8px;font-size:24px;font-weight:700;color:#f1f5f9;font-family:'Space Grotesk',sans-serif;">
                Reset your password
              </h1>
              <p style="margin:0 0 24px;color:#94a3b8;font-size:15px;line-height:1.6;">
                ${name ? `Hi ${name}, we` : 'We'} received a request to reset the password for your ScreenShield account.
                Click the button below to set a new password.
              </p>

              <!-- CTA Button -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding-bottom:24px;">
                    <a href="${resetUrl}" style="display:inline-block;background:#22d3ee;color:#0a0e17;text-decoration:none;font-weight:600;font-size:15px;padding:14px 32px;border-radius:8px;font-family:'Space Grotesk',sans-serif;">
                      Reset Password
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 8px;color:#64748b;font-size:13px;line-height:1.6;">
                This link expires in <strong style="color:#94a3b8;">1 hour</strong> and can only be used once.
              </p>
              <p style="margin:0 0 24px;color:#64748b;font-size:13px;line-height:1.6;">
                If you didn't request a password reset, you can safely ignore this email — your password won't change.
              </p>

              <!-- Fallback URL -->
              <div style="background:#1a2332;border-radius:8px;padding:12px 16px;">
                <p style="margin:0 0 4px;color:#64748b;font-size:11px;text-transform:uppercase;letter-spacing:0.05em;">
                  Or copy this link into your browser
                </p>
                <p style="margin:0;color:#22d3ee;font-size:12px;word-break:break-all;">
                  ${resetUrl}
                </p>
              </div>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding-top:24px;text-align:center;">
              <p style="margin:0;color:#475569;font-size:12px;">
                ScreenShield — Export Compliance Screening
              </p>
              <p style="margin:4px 0 0;color:#475569;font-size:12px;">
                Sent from outreach@screenshield.dev
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();

  const textBody = `Reset your ScreenShield password

${name ? `Hi ${name}, we` : 'We'} received a request to reset the password for your ScreenShield account.

Reset your password here:
${resetUrl}

This link expires in 1 hour and can only be used once.

If you didn't request a password reset, you can safely ignore this email.

—
ScreenShield | outreach@screenshield.dev
`;

  return sendEmail({ to, subject, htmlBody, textBody });
}

module.exports = { sendEmail, sendPasswordResetEmail };
