const nodemailer = require('nodemailer');

const MAX_LENGTHS = { name: 100, org: 100, email: 254, phone: 20, service: 50, message: 5000 };
const RATE_LIMIT_WINDOW = 60 * 1000;
const RATE_LIMIT_MAX = 5;
const rateLimitMap = new Map();

function esc(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

function sanitizeInput(str, maxLen) {
  if (!str) return '';
  const trimmed = String(str).trim().slice(0, maxLen);
  return trimmed.replace(/[\x00-\x1F\x7F]/g, '');
}

function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function checkRateLimit(ip) {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW;
  
  if (!rateLimitMap.has(ip)) {
    rateLimitMap.set(ip, []);
  }
  
  const requests = rateLimitMap.get(ip).filter(t => t > windowStart);
  
  if (requests.length >= RATE_LIMIT_MAX) {
    return false;
  }
  
  requests.push(now);
  rateLimitMap.set(ip, requests);
  
  setTimeout(() => {
    const old = rateLimitMap.get(ip) || [];
    const fresh = old.filter(t => Date.now() - t < RATE_LIMIT_WINDOW);
    if (fresh.length === 0) rateLimitMap.delete(ip);
    else rateLimitMap.set(ip, fresh);
  }, RATE_LIMIT_WINDOW + 1000);
  
  return true;
}

function getClientIp(event) {
  return event.headers['x-forwarded-for']?.split(',')[0]?.trim() 
    || event.headers['client-ip']
    || 'unknown';
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method not allowed' };
  }

  const clientIp = getClientIp(event);
  
  if (!checkRateLimit(clientIp)) {
    console.warn(`Rate limit exceeded for IP: ${clientIp}`);
    return { statusCode: 429, body: JSON.stringify({ error: 'Too many requests. Please try again later.' }) };
  }

  try {
    let body;
    try {
      body = JSON.parse(event.body);
    } catch {
      return { statusCode: 400, body: JSON.stringify({ error: 'Invalid JSON' }) };
    }

    const { name, org, email, phone, service, message } = body;

    if (!name || !email || !message) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Name, email, and message are required' }) };
    }

    const cleanName = sanitizeInput(name, MAX_LENGTHS.name);
    const cleanOrg = sanitizeInput(org, MAX_LENGTHS.org);
    const cleanEmail = sanitizeInput(email, MAX_LENGTHS.email).toLowerCase();
    const cleanPhone = sanitizeInput(phone, MAX_LENGTHS.phone);
    const cleanService = sanitizeInput(service, MAX_LENGTHS.service);
    const cleanMessage = sanitizeInput(message, MAX_LENGTHS.message);

    if (!validateEmail(cleanEmail)) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Invalid email format' }) };
    }

    if (cleanMessage.length < 10) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Message too short' }) };
    }

    const spamPatterns = /(<a href=|http:\/\/|https:\/\/bit\.ly|click here|free money|buy now|viagra|casino|porn|xxx)/i;
    if (spamPatterns.test(cleanMessage) || spamPatterns.test(cleanName)) {
      console.warn(`Spam attempt blocked from IP: ${clientIp}`);
      return { statusCode: 400, body: JSON.stringify({ error: 'Invalid content detected' }) };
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

    const safeSubject = cleanName.slice(0, 50).replace(/[\r\n]/g, '') + (cleanOrg ? ` (${cleanOrg.slice(0, 30)})` : '');

    const mailOptions = {
      from: `"Eagle Info Solutions Website" <${smtpUser}>`,
      to: 'info@eagleinfosolutions.com',
      replyTo: cleanEmail,
      subject: `EIS Website Inquiry — ${safeSubject}`,
      text: `New contact form submission:\n\nName: ${cleanName}\nOrganization: ${cleanOrg || 'N/A'}\nEmail: ${cleanEmail}\nPhone: ${cleanPhone || 'N/A'}\nService: ${cleanService || 'N/A'}\n\nMessage:\n${cleanMessage}`,
      html: `
<div style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#1a1a1a">
  <div style="background:#0a0a0f;padding:24px 32px;border-radius:12px 12px 0 0">
    <p style="color:#c9a227;font-weight:700;font-size:13px;letter-spacing:0.1em;text-transform:uppercase;margin:0">Eagle Info Solutions</p>
    <p style="color:#fff;font-size:20px;font-weight:700;margin:6px 0 0">New Website Enquiry</p>
  </div>
  <div style="background:#f9f9f9;border:1px solid #e5e5e5;border-top:none;padding:28px 32px;border-radius:0 0 12px 12px">
    <table style="width:100%;border-collapse:collapse;font-size:14px">
      <tr><td style="padding:8px 0;color:#666;width:130px">Name</td><td style="padding:8px 0;font-weight:600">${esc(cleanName)}</td></tr>
      <tr><td style="padding:8px 0;color:#666">Organisation</td><td style="padding:8px 0">${esc(cleanOrg) || 'N/A'}</td></tr>
      <tr><td style="padding:8px 0;color:#666">Email</td><td style="padding:8px 0"><a href="mailto:${esc(cleanEmail)}">${esc(cleanEmail)}</a></td></tr>
      <tr><td style="padding:8px 0;color:#666">Phone</td><td style="padding:8px 0">${esc(cleanPhone) || 'N/A'}</td></tr>
      <tr><td style="padding:8px 0;color:#666">Service</td><td style="padding:8px 0">${esc(cleanService) || 'N/A'}</td></tr>
    </table>
    <hr style="border:none;border-top:1px solid #e5e5e5;margin:20px 0"/>
    <p style="font-size:13px;color:#666;margin:0 0 10px;font-weight:600;text-transform:uppercase;letter-spacing:0.06em">Message</p>
    <p style="font-size:15px;line-height:1.7;margin:0;white-space:pre-wrap">${esc(cleanMessage)}</p>
    <hr style="border:none;border-top:1px solid #e5e5e5;margin:24px 0 12px"/>
    <p style="font-size:12px;color:#999;margin:0">Sent from eagleinfosolutions.com · Reply directly to this email to respond to ${esc(cleanName)}.</p>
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
    return { statusCode: 500, body: JSON.stringify({ error: 'Failed to send email' }) };
  }
};