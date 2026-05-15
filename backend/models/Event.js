const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  university: { type: String, default: 'Chitkara University', required: true },
  club: { type: mongoose.Schema.Types.ObjectId, ref: 'Club', required: true },
  organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  endDate: { type: Date },
  time: { type: String, required: true },
  venue: { type: String, required: true },
  banner: { type: String, default: '' },
  category: { type: String, enum: ['Workshop', 'Seminar', 'Competition', 'Cultural', 'Sports', 'Meetup', 'Hackathon', 'Other'], default: 'Other' },
  maxAttendees: { type: Number, default: 100 },
  registeredUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  registrationCount: { type: Number, default: 0 },
  isOpen: { type: Boolean, default: true },
  tags: [{ type: String }],
  requirements: { type: String, default: '' },
  contactEmail: { type: String, default: '' },
}, { timestamps: true });

eventSchema.pre('save', function (next) {
  this.registrationCount = this.registeredUsers.length;
  next();
});

module.exports = mongoose.model('Event', eventSchema);
