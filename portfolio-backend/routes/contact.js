const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const pool = require('../db/pool');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// POST /api/contact
router.post('/', async (req, res) => {
  const { name, company, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email and message are required' });
  }

  // Basic email format check
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRe.test(email)) {
    return res.status(400).json({ error: 'Invalid email address' });
  }

  try {
    // 1. Save to database
    await pool.query(
      'INSERT INTO contact_messages (name, company, email, message) VALUES ($1, $2, $3, $4)',
      [name, company || null, email, message]
    );

    // 2. Send notification email to you
    await transporter.sendMail({
      from: `"Portfolio Contact" <${process.env.SMTP_USER}>`,
      to: process.env.NOTIFY_EMAIL,
      subject: `New message from ${name}${company ? ` (${company})` : ''}`,
      html: `
        <div style="font-family: sans-serif; max-width: 560px;">
          <h2 style="color: #0A1628;">New Contact Message</h2>
          <table style="width:100%; border-collapse:collapse;">
            <tr><td style="padding:8px 0; color:#666; width:100px;">Name</td><td style="padding:8px 0;"><strong>${name}</strong></td></tr>
            ${company ? `<tr><td style="padding:8px 0; color:#666;">Company</td><td style="padding:8px 0;">${company}</td></tr>` : ''}
            <tr><td style="padding:8px 0; color:#666;">Email</td><td style="padding:8px 0;"><a href="mailto:${email}">${email}</a></td></tr>
          </table>
          <div style="margin-top:20px; padding:20px; background:#f5f5f5; border-radius:6px;">
            <p style="margin:0; white-space:pre-wrap;">${message}</p>
          </div>
          <p style="margin-top:20px; color:#999; font-size:12px;">Sent from your portfolio contact form</p>
        </div>
      `
    });

    // 3. Send confirmation email to the sender
    await transporter.sendMail({
      from: `"Manzi Joseph" <${process.env.SMTP_USER}>`,
      to: email,
      subject: 'Got your message — Manzi Joseph',
      html: `
        <div style="font-family: sans-serif; max-width: 560px;">
          <h2 style="color: #0A1628;">Thanks for reaching out, ${name}.</h2>
          <p style="color: #444; line-height: 1.7;">
            I've received your message and will get back to you within 1–2 business days.
          </p>
          <p style="color: #444; line-height: 1.7;">— Manzi</p>
          <hr style="border:none; border-top:1px solid #eee; margin:24px 0;">
          <p style="color:#999; font-size:12px;">Your message: ${message}</p>
        </div>
      `
    });

    res.json({ success: true, message: 'Message sent successfully' });

  } catch (err) {
    console.error('Contact error:', err);
    res.status(500).json({ error: 'Failed to send message. Please try again.' });
  }
});

module.exports = router;
