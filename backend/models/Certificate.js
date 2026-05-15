const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  club: { type: mongoose.Schema.Types.ObjectId, ref: 'Club' },
  title: { type: String, required: true },
  issuedBy: { type: String, default: 'Smart Campus' },
  verificationCode: { type: String, unique: true },
  issuedAt: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('Certificate', certificateSchema);
