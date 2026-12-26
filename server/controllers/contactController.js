const ContactMessage = require('../models/ContactMessage');

async function submitMessage(req, res, next) {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      res.status(400);
      throw new Error('Name, email, subject, and message are all required.');
    }

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (!emailOk) {
      res.status(400);
      throw new Error('Please provide a valid email address.');
    }

    if (String(message).trim().length < 10) {
      res.status(400);
      throw new Error('Message must be at least 10 characters long.');
    }

    const record = await ContactMessage.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      subject: subject.trim(),
      message: message.trim(),
    });

    res.status(201).json({
      message: 'Thanks for reaching out! Our support team will reply within 24 hours.',
      ticket: record,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { submitMessage };
