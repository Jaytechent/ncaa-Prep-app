const { google } = require('googleapis');
const nodemailer = require('nodemailer');

const REQUIRED_ENV = ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'GOOGLE_REFRESH_TOKEN', 'GMAIL_USER'];

let gmailClient = null;

const getGmailClient = () => {
  if (gmailClient) return gmailClient;

  const missing = REQUIRED_ENV.filter((key) => !process.env[key]);
  if (missing.length) {
    throw new Error(`Email is not configured. Missing env vars: ${missing.join(', ')}`);
  }

  const auth = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    'https://developers.google.com/oauthplayground'
  );
  auth.setCredentials({ refresh_token: process.env.GOOGLE_REFRESH_TOKEN });

  gmailClient = google.gmail({ version: 'v1', auth });
  return gmailClient;
};

// Builds the raw email only; no SMTP connection is opened.
const mimeBuilder = nodemailer.createTransport({ streamTransport: true, buffer: true, newline: 'unix' });

const toBase64Url = (buffer) =>
  buffer.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

const sendEmail = async ({ to, subject, text, html }) => {
  const gmail = getGmailClient();
  const from = process.env.MAIL_FROM || process.env.GMAIL_USER;
  const { message } = await mimeBuilder.sendMail({ from, to, subject, text, html });
try {
  await gmail.users.messages.send(
    {
      userId: 'me',
      requestBody: {
        raw: toBase64Url(message)
      }
    },
    { timeout: 15000 }
  );
} catch (error) {
  console.error('GMAIL DELIVERY DIAGNOSTIC:', {
    message: error.message,
    code: error.code,
    status: error.response?.status,
    googleError: error.response?.data?.error,
    googleDescription: error.response?.data?.error_description,
    details: error.response?.data?.errors
  });

 throw error;
  }
};
module.exports = sendEmail;
