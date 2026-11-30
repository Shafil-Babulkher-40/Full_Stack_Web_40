const ContactMessage = require('../models/ContactMessage');

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/contact  (public)
const createMessage = async (req, res, next) => {
  try {
    const { name, email, phone, subject, message } = req.body || {};
    const errors = [];
    if (!name || name.trim().length < 2) errors.push('Name is required');
    if (!email || !emailRegex.test(email)) errors.push('Valid email is required');
    if (!phone || !/^[6-9]\d{9}$/.test(phone)) errors.push('Valid 10-digit phone number is required');
    if (!subject || subject.trim().length < 3) errors.push('Subject is required');
    if (!message || message.trim().length < 10) errors.push('Message must be at least 10 characters');
    if (errors.length) return res.status(400).json({ message: errors.join('. '), errors });

    const saved = await ContactMessage.create({
      name: name.trim(), email: email.trim(), phone, subject: subject.trim(), message: message.trim(),
    });
    res.status(201).json({ message: 'Message received. We will reply soon.', id: saved._id });
  } catch (err) {
    next(err);
  }
};

// GET /api/contact  (admin only)
const getMessages = async (req, res, next) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    res.status(200).json(messages);
  } catch (err) {
    next(err);
  }
};

module.exports = { createMessage, getMessages };
