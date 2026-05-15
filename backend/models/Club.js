const mongoose = require('mongoose');

const clubSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  university: { type: String, default: 'Chitkara University', required: true },
  category: { type: String, required: true, enum: ['Technical', 'Cultural', 'Sports', 'Literary', 'Social', 'Science', 'Art', 'Music', 'Media', 'Gaming', 'Other'] },
  logo: { type: String, default: '' },
  banner: { type: String, default: '' },
  admin: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  memberCount: { type: Number, default: 0 },
  maxMembers: { type: Number, default: 100 },
  isRecruiting: { type: Boolean, default: true },
  tags: [{ type: String }],
  socialLinks: {
    website: { type: String, default: '' },
    instagram: { type: String, default: '' },
    twitter: { type: String, default: '' },
    discord: { type: String, default: '' },
  },
  achievements: [{ type: String }],
  meetingSchedule: { type: String, default: '' },
  venue: { type: String, default: '' },
  contactEmail: { type: String, default: '' },
}, { timestamps: true });

clubSchema.pre('save', function (next) {
  this.memberCount = this.members.length;
  next();
});

module.exports = mongoose.model('Club', clubSchema);
