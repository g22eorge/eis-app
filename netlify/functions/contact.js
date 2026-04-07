const nodemailer = require('nodemailer');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method not allowed' };
  }

  try {
    const { name, org, email, phone, service, message } = JSON.parse(event.body);

    if (!name || !email || !message) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Name, email, and message are required' }) };
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'box.eagleinfosolutions.com',
      port: parseInt(process.env.SMTP_PORT) || 465,
      secure: true,
      auth: {
        user: process.env.SMTP_USER || 'george@eagleinfosolutions.com',
        pass: process.env.SMTP_PASS || 'xMPNvDV43XZz',
      },
    });

    const mailOptions = {
      from: 'george@eagleinfosolutions.com',
      to: 'info@eagleinfosolutions.com',
      subject: `EIS Website Inquiry - ${name}${org ? ` (${org})` : ''}`,
      text: `
New contact form submission:

Name: ${name}
Organization: ${org || 'N/A'}
Email: ${email}
Phone: ${phone || 'N/A'}
Service: ${service || 'N/A'}

Message:
${message}
      `,
      html: `
<h2>New Contact Form Submission</h2>
<p><strong>Name:</strong> ${name}</p>
<p><strong>Organization:</strong> ${org || 'N/A'}</p>
<p><strong>Email:</strong> ${email}</p>
<p><strong>Phone:</strong> ${phone || 'N/A'}</p>
<p><strong>Service:</strong> ${service || 'N/A'}</p>
<h3>Message:</h3>
<p>${message.replace(/\n/g, '<br>')}</p>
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