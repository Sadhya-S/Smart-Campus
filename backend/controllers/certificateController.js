const Certificate = require('../models/Certificate');
const Event = require('../models/Event');
const User = require('../models/User');
const crypto = require('crypto');

// @desc Issue certificate to a student (admin)
const issueCertificate = async (req, res) => {
  try {
    const { studentId, eventId, title } = req.body;

    const existing = await Certificate.findOne({ student: studentId, event: eventId });
    if (existing) return res.status(400).json({ message: 'Certificate already issued' });

    const verificationCode = crypto.randomBytes(8).toString('hex').toUpperCase();

    const cert = await Certificate.create({
      student: studentId,
      event: eventId,
      title,
      verificationCode,
      issuedBy: 'Smart Campus',
    });

    res.status(201).json(cert);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get student's certificates
const getMyCertificates = async (req, res) => {
  try {
    const certs = await Certificate.find({ student: req.user._id })
      .populate('event', 'title date venue')
      .sort({ createdAt: -1 });
    res.json(certs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Verify certificate by code (public)
const verifyCertificate = async (req, res) => {
  try {
    const cert = await Certificate.findOne({ verificationCode: req.params.code })
      .populate('student', 'name email')
      .populate('event', 'title date');
    if (!cert) return res.status(404).json({ message: 'Certificate not found or invalid' });
    res.json({ valid: true, certificate: cert });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { issueCertificate, getMyCertificates, verifyCertificate };
