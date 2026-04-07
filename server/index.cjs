const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

const transporter = nodemailer.createTransport({
  host: 'box.eagleinfosolutions.com',
  port: 465,
  secure: true,
  auth: {
    user: 'george@eagleinfosolutions.com',
    pass: 'xMPNvDV43XZz',
  },
});

app.post('/api/contact', async (req, res) => {
  const { name, org, email, phone, service, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required' });
  }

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

  try {
    await transporter.sendMail(mailOptions);
    res.json({ success: true, message: 'Email sent successfully' });
  } catch (error) {
    console.error('Email error:', error);
    res.status(500).json({ error: 'Failed to send email' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});