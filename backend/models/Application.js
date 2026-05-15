const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  club: { type: mongoose.Schema.Types.ObjectId, ref: 'Club', required: true },
  status: { type: String, enum: ['pending', 'accepted', 'rejected', 'interview'], default: 'pending' },
  message: { type: String, default: '' },
  whyJoin: { type: String, required: true },
  skills: { type: String, default: '' },
  experience: { type: String, default: '' },
  portfolioUrl: { type: String, default: '' },
  cvUrl: { type: String, default: '' },
  interviewDate: { type: Date, default: null },
  interviewNotes: { type: String, default: '' },
  adminRemarks: { type: String, default: '' },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  reviewedAt: { type: Date, default: null },
}, { timestamps: true });

applicationSchema.index({ student: 1, club: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);
