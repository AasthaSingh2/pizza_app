const nodemailer = require('nodemailer');

const sendEmail = async ({ to, subject, text, html }) => {
  const { GMAIL_USER, GMAIL_APP_PASSWORD, EMAIL_FROM } = process.env;

  const missing = [];
  if (!GMAIL_USER) missing.push('GMAIL_USER');
  if (!GMAIL_APP_PASSWORD) missing.push('GMAIL_APP_PASSWORD');

  if (missing.length) {
    const msg = `Missing Gmail SMTP env var(s): ${missing.join(', ')}`;
    // Provide a clearer message to the API response logs.
    throw new Error(msg);
  }


  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: GMAIL_USER,
      pass: GMAIL_APP_PASSWORD,
    },
  });

  await transporter.sendMail({
    from: EMAIL_FROM || GMAIL_USER,
    to,
    subject,
    text,
    html,
  });
};

module.exports = sendEmail;
