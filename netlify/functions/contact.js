const nodemailer = require('nodemailer');

// Escape HTML special chars to prevent XSS in email body
function esc(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method not allowed' };
  }

  try {
    const { name, org, email, phone, service, message } = JSON.parse(event.body);

    if (!name || !email || !message) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Name, email, and message are required' }) };
    }

    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    const smtpHost = process.env.SMTP_HOST;

    if (!smtpUser || !smtpPass || !smtpHost) {
      return { statusCode: 500, body: JSON.stringify({ error: 'Email service not configured' }) };
    }

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: parseInt(process.env.SMTP_PORT) || 465,
      secure: true,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    const mailOptions = {
      from: `"Eagle Info Solutions Website" <${smtpUser}>`,
      to: 'info@eagleinfosolutions.com',
      replyTo: email,
      subject: `EIS Website Inquiry — ${name}${org ? ` (${org})` : ''}`,
      text: `New contact form submission:\n\nName: ${name}\nOrganization: ${org || 'N/A'}\nEmail: ${email}\nPhone: ${phone || 'N/A'}\nService: ${service || 'N/A'}\n\nMessage:\n${message}`,
      html: `
<div style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#1a1a1a">
  <div style="background:#0a0a0f;padding:24px 32px;border-radius:12px 12px 0 0">
    <p style="color:#c9a227;font-weight:700;font-size:13px;letter-spacing:0.1em;text-transform:uppercase;margin:0">Eagle Info Solutions</p>
    <p style="color:#fff;font-size:20px;font-weight:700;margin:6px 0 0">New Website Enquiry</p>
  </div>
  <div style="background:#f9f9f9;border:1px solid #e5e5e5;border-top:none;padding:28px 32px;border-radius:0 0 12px 12px">
    <table style="width:100%;border-collapse:collapse;font-size:14px">
      <tr><td style="padding:8px 0;color:#666;width:130px">Name</td><td style="padding:8px 0;font-weight:600">${esc(name)}</td></tr>
      <tr><td style="padding:8px 0;color:#666">Organisation</td><td style="padding:8px 0">${esc(org) || 'N/A'}</td></tr>
      <tr><td style="padding:8px 0;color:#666">Email</td><td style="padding:8px 0"><a href="mailto:${esc(email)}">${esc(email)}</a></td></tr>
      <tr><td style="padding:8px 0;color:#666">Phone</td><td style="padding:8px 0">${esc(phone) || 'N/A'}</td></tr>
      <tr><td style="padding:8px 0;color:#666">Service</td><td style="padding:8px 0">${esc(service) || 'N/A'}</td></tr>
    </table>
    <hr style="border:none;border-top:1px solid #e5e5e5;margin:20px 0"/>
    <p style="font-size:13px;color:#666;margin:0 0 10px;font-weight:600;text-transform:uppercase;letter-spacing:0.06em">Message</p>
    <p style="font-size:15px;line-height:1.7;margin:0;white-space:pre-wrap">${esc(message)}</p>
    <hr style="border:none;border-top:1px solid #e5e5e5;margin:24px 0 12px"/>
    <p style="font-size:12px;color:#999;margin:0">Sent from eagleinfosolutions.com · Reply directly to this email to respond to ${esc(name)}.</p>
  </div>
</div>
      `,
    };

    await transporter.sendMail(mailOptions);

    return {
      statusCode: 200,
      body: JSON.stringify({ success: true, message: 'Email sent successfully' }),
    };
  } catch (error) {
    console.error('Email error:', error.message);
    return { statusCode: 500, body: JSON.stringify({ error: error.message }) };
  }
};