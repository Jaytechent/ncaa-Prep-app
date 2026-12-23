const sendEmail = async ({ to, subject, text, html }) => {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.MAIL_FROM;
  const senderName = process.env.MAIL_FROM_NAME || 'NCAA Prep';

  if (!apiKey) {
    throw new Error('Email configuration error: BREVO_API_KEY is missing.');
  }

  if (!senderEmail) {
    throw new Error('Email configuration error: MAIL_FROM is missing.');
  }

  if (!to || !subject || (!text && !html)) {
    throw new Error('Email configuration error: recipient, subject and message content are required.');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'api-key': apiKey,
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        sender: {
          name: senderName,
          email: senderEmail
        },
        to: [{ email: to }],
        subject,
        ...(text ? { textContent: text } : {}),
        ...(html ? { htmlContent: html } : {})
      }),
      signal: controller.signal
    });

    const responseBody = await response.json().catch(() => ({}));

    if (!response.ok) {
      const error = new Error(
        responseBody.message || responseBody.code || `Brevo API returned HTTP ${response.status}`
      );
      error.status = response.status;
      error.providerResponse = responseBody;
      throw error;
    }

    if (!responseBody.messageId) {
      throw new Error('Brevo accepted the request without returning a message ID.');
    }

    return {
      messageId: responseBody.messageId
    };
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('Brevo email request timed out after 15 seconds.');
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
};

module.exports = sendEmail;
